import { createRenderer } from './art.js';
import { newRun, advance, step, hint } from './trail.js';
import { createSoundtrack } from './music.js';
import { catColors, drawCat } from './calico.js';

const keys = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', KeyX: 'fire', KeyC: 'toss'
};

// The module, stylesheet and artwork load only after the gamepad is pressed.
function loadStyles() {
  const styles = document.createElement('link');
  styles.rel = 'stylesheet';
  styles.href = new URL('game.css', import.meta.url);
  return new Promise((resolve, reject) => {
    styles.onload = resolve;
    styles.onerror = () => {
      styles.remove();
      ready = null;
      reject(new Error('Meow Mail stylesheet unavailable'));
    };
    document.head.append(styles);
  });
}
let ready;
let soundEnabled = true;

// During the handoff the hero stays in the dialog's top layer. The rest of
// the dialog can fade while the cat travels to the navigation bar.
function leapHome(dialog, canvas, run, visitor) {
  const elm = document.createElement('canvas');
  elm.className = 'mail-flight';
  elm.width = 64;
  elm.height = 44;
  elm.setAttribute('aria-hidden','true');
  const ctx = elm.getContext('2d');
  const box = canvas.getBoundingClientRect();
  const scale = box.height/canvas.height;
  const x = box.left + (run.player.x-run.view)*box.width/canvas.width;
  const y = box.top + run.player.y*scale;
  const destination = visitor.arrive(x);
  const hero = { x:32, y:44, facing:run.player.facing, grounded:true, vx:0 };
  const fur = catColors(run.night);
  dialog.append(elm);
  dialog.classList.add('heading-home');
  return new Promise(resolve => {
    const start = performance.now();
    function fly(now) {
      const elapsed = (now-start)/1000;
      const u = Math.min(1,Math.max(0,(elapsed-.09)/.64));
      const target = destination();
      const px = x+(target.x-x)*u*u*(3-2*u);
      // The smaller navigation sprite is 22 pixels tall at rest.
      const size = scale + (.78-scale)*u;
      // The landing spot is close to the top of the viewport. Keep both ears in view.
      const py = Math.max(32*size,target.y+(y-target.y)*(1-u)**2-60*u*(1-u));
      const crouch = u ? 1 : 1-.09*Math.sin(Math.PI*elapsed/.09);
      elm.style.transform = 'translate('+Math.round(px-32)+'px,'+Math.round(py-44)+'px) scale('+size+','+size*crouch+')';
      hero.grounded = !u;
      if (elapsed > .045) hero.facing = Math.sign(target.x-x) || -1;
      hero.vy = py-target.y > 0 ? -1 : 1;
      ctx.clearRect(0,0,64,44);
      drawCat(ctx,run.age+elapsed,hero,run.burrow,fur);
      if (u < 1 && dialog.open && !document.hidden) requestAnimationFrame(fly);
      else {
        elm.remove();
        resolve();
      }
    }
    fly(start);
  });
}

export async function openGame(dialog, delivered) {
  await (ready ||= loadStyles());
  if (!dialog.isConnected || dialog.open) return;
  const get = selector => dialog.querySelector(selector);
  const canvas = get('canvas');
  const score = get('.post-count span');
  const note = get('#canyon-goal');
  const buddy = get('.post-buddy');
  const fireButton = get('[data-move=fire]');
  const tossButton = get('[data-move=toss]');
  const jumpButton = get('[data-move=jump]');
  const controls = [...dialog.querySelectorAll('[data-move]')];
  const overlay = get('.post-overlay');
  const sound = get('.post-sound');
  const pause = get('.post-pause');
  const resume = get('.post-resume');
  const restart = get('.post-restart');
  const home = get('.post-home');
  const events = new AbortController();
  const listen = (el, type, fn) => el.addEventListener(type, fn, { signal: events.signal });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const inputs = new Map();
  const scene = createRenderer(canvas, reduced);
  let run, mode, music, frame, last, remainder, visitor;
  function cameraTarget() {
    const x = run.player.x;
    const w = canvas.width;
    let target = x - w * .35;
    // Frame both ends of the arena when possible. On phones follow the
    // midpoint of the two actors, keeping the player safely inside the view.
    if (run.boss.hp && run.boss.state !== 'waiting') {
      const center = w >= 380 ? 3397 : (x + run.boss.x) / 2;
      target = Math.min(x - 37, Math.max(x + 37 - w, center - w / 2));
    } else if (!run.boss.hp) {
      target = Math.min(x - 37, (x + run.finish - w) / 2);
    }
    return Math.max(0, Math.min(run.trailWidth - w, target));
  }

  const Audio = window.AudioContext || window.webkitAudioContext;
  sound.hidden = !Audio;
  function updateSound() {
    sound.setAttribute('aria-pressed', soundEnabled);
    sound.title = soundEnabled ? 'Mute (M)' : 'Unmute (M)';
    if (!soundEnabled || mode !== 'playing' || !run.started) {
      music?.stop();
    } else if (!sound.hidden) {
      // Create audio on the first player gesture, never on page or dialog load.
      try {
        music ||= createSoundtrack(new Audio());
        music.start();
      } catch {
        sound.hidden = true;
      }
    }
  }
  function toggleSound() {
    soundEnabled = !soundEnabled;
    updateSound();
    if (mode === 'playing') canvas.focus({ preventScroll: true });
  }

  function burst(x, y, count, color) {
    if (reduced) return;
    for (let i = 0; i < count; i++) {
      run.particles.push({ x, y, vx: Math.random() * 82 - 41, vy: -20 - Math.random() * 58,
        life: .16 + Math.random() * .28, color });
    }
  }
  function message(text, seconds = 2) {
    note.textContent = text;
    run.noteTime = seconds;
  }
  const fx = { burst, chime: notes => music?.chime(notes), message };
  const input = { direction:0, fire:false, toss:false, holdJump:false };
  function updateHUD() {
    const count = run.score + '/' + run.letters.length;
    if (score.textContent !== count) score.textContent = count;
    if (run.noteTime <= 0) {
      const tip = hint(run);
      if (note.textContent !== tip) note.textContent = tip;
    }
    const friend = run.buddy;
    const status = friend ? friend.type + ' ' + Math.ceil(friend.life) + 's' : run.orb ? run.orb + ' orb' : '';
    if (buddy.textContent !== status) {
      buddy.textContent = status;
      buddy.hidden = !status;
      buddy.classList.toggle('expiring', !!friend && friend.life <= 3);
      buddy.classList.toggle('sun-orb', (friend?.type || run.orb) === 'Sol');
      buddy.style.setProperty('--life', friend ? Math.ceil(friend.life) / 12 : 1);
    }
    if (fireButton.hidden === run.armed) fireButton.hidden = !run.armed;
    if (tossButton.hidden === run.foundOrb) tossButton.hidden = !run.foundOrb;
    const unavailable = mode !== 'playing' || !run.orb || !!friend || !!run.toss;
    if (tossButton.disabled !== unavailable) tossButton.disabled = unavailable;
    tossButton.classList.toggle('stocked', !!run.orb);
    jumpButton.classList.toggle('can-dash', run.wind && !run.player.grounded && run.player.charged);
  }

  function simulate(dt) {
    const oldPlayer = run.player;
    const held = [...inputs.values()];
    input.direction = Number(held.includes('right')) - Number(held.includes('left'));
    input.holdJump = held.includes('jump');
    input.fire ||= held.includes('fire');
    advance(run, dt, input, fx);
    input.fire = input.toss = false;
    if (oldPlayer !== run.player) {
      run.view = cameraTarget();
      run.particles.length = 0;
    }
    for (const dot of run.particles) {
      dot.x += dot.vx * dt;
      dot.y += dot.vy * dt;
      dot.vy += 215 * dt;
      dot.life -= dt;
    }
    run.particles = run.particles.filter(dot => dot.life > 0);
    run.view += (cameraTarget() - run.view) * Math.min(1, dt * 12);
    if (run.won) showState('won');
  }

  function tick(now) {
    if (mode !== 'playing') return;
    remainder += Math.min((now - last) / 1000, .06);
    last = now;
    // Avoid dropping a simulation step to rounding at exact frame boundaries.
    while (remainder + 1e-9 >= step && mode === 'playing') {
      simulate(step);
      remainder -= step;
    }
    updateHUD();
    scene.paint(run);
    if (mode === 'playing') {
      music?.play(run);
      frame = requestAnimationFrame(tick);
    }
  }
  function showState(next) {
    cancelAnimationFrame(frame);
    mode = next;
    updateSound();
    inputs.clear();
    run.buffer = 0;
    input.fire = input.toss = false;
    showKeys();
    overlay.hidden = next === 'playing';
    dialog.classList.toggle('delivered', next === 'won');
    pause.disabled = next !== 'playing';
    for (const button of controls) button.disabled = pause.disabled;
    updateHUD();
    if (next === 'playing') {
      canvas.focus({ preventScroll: true });
      last = performance.now();
      remainder = 0;
      if (!reduced || run.started) frame = requestAnimationFrame(tick);
      return;
    }
    const won = next === 'won';
    if (won) {
      visitor = delivered(run.burrow);
      run.view = cameraTarget();
      if (soundEnabled && music) {
        music.start();
        music.chime([523, 659, 784, 1047, 1319]);
      }
    }
    get('.post-overlay h3').textContent = !won ? 'Paused' :
      run.score === run.letters.length ? 'Perfect delivery!' : 'Mail delivered!';
    get('.post-time').textContent = run.time.toFixed(1) + 's';
    get('.post-secrets').textContent = (Number(run.rang) + Number(run.burrow)) + '/2';
    resume.hidden = won;
    restart.textContent = won ? 'Replay' : 'Restart';
    (won ? home : resume).focus({ preventScroll: true });
  }
  function start() {
    music?.stop(true);
    run = newRun(document.documentElement.dataset.theme === 'dark');
    showState('playing');
    scene.paint(run);
  }
  function showKeys() {
    const held = [...inputs.values()];
    controls.forEach(b => b.classList.toggle('pressed', held.includes(b.dataset.move)));
  }
  function press(id, action) {
    if (mode !== 'playing' || inputs.has(id)) return;
    if ((action === 'fire' && !run.armed) || (action === 'toss' && tossButton.disabled)) return;
    if (!run.started && reduced) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    if (!run.started) {
      run.started = true;
      updateSound();
    }
    inputs.set(id, action);
    if (action === 'jump') run.buffer = .13;
    if (action === 'fire') input.fire = true;
    if (action === 'toss') input.toss = true;
    showKeys();
  }
  function release(id) {
    if (inputs.delete(id)) showKeys();
  }
  for (const button of [...controls, canvas]) {
    listen(button, 'pointerdown', e => {
      if (e.button !== 0) return;
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      press(e.pointerId, button === canvas ? 'jump' : button.dataset.move);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      listen(button, type, e => release(e.pointerId));
    }
    listen(button, 'contextmenu', e => e.preventDefault());
  }
  // Some mobile browsers grant audio playback only on touch release.
  listen(dialog, 'touchend', () => {
    if (soundEnabled && mode === 'playing') music?.unlock();
  });
  listen(dialog, 'keydown', e => {
    if (dialog.classList.contains('heading-home')) return;
    if (e.metaKey || e.altKey || e.ctrlKey) return;
    if (e.code === 'KeyM' && !sound.hidden) {
      e.preventDefault();
      if (!e.repeat) toggleSound();
    } else if (e.code === 'KeyP' && mode !== 'won') {
      e.preventDefault();
      if (!e.repeat) showState(mode === 'playing' ? 'paused' : 'playing');
    } else if (mode === 'playing' && keys[e.code]) {
      if (e.code === 'Space' && e.target.matches('header button')) return;
      e.preventDefault();
      if (!e.repeat) press(e.code, keys[e.code]);
    }
  });
  listen(dialog, 'keyup', e => release(e.code));
  listen(pause, 'click', () => showState('paused'));
  listen(resume, 'click', () => showState('playing'));
  listen(restart, 'click', start);
  listen(home, 'click', async () => {
    if (mode !== 'won' || dialog.classList.contains('heading-home')) return;
    const cat = await visitor;
    if (!dialog.open || events.signal.aborted || mode !== 'won') return;
    if (cat && !reduced) {
      restart.disabled = true;
      scene.paint(run,false);
      await leapHome(dialog,canvas,run,cat);
      if (events.signal.aborted || !dialog.open) return;
    }
    dialog.close();
    document.querySelector('main')?.focus({ preventScroll:true });
  });
  listen(get('.post-close'), 'click', () => dialog.close());
  listen(dialog, 'click', e => { if (e.target === dialog) dialog.close(); });
  listen(sound, 'click', toggleSound);
  function suspend() {
    if (mode === 'playing' && run.started) showState('paused');
  }
  listen(window, 'blur', suspend);
  listen(document, 'visibilitychange', () => { if (document.hidden) suspend(); });
  listen(window, 'popstate', () => dialog.close());
  const resize = new ResizeObserver(() => {
    if (!dialog.open || !canvas.clientHeight) return;
    scene.resize();
    run.view = cameraTarget();
    scene.paint(run,!dialog.classList.contains('heading-home'));
  });
  const theme = new MutationObserver(() => {
    if (!dialog.open) return;
    run.night = document.documentElement.dataset.theme === 'dark';
    updateHUD();
    scene.paint(run,!dialog.classList.contains('heading-home'));
  });
  listen(dialog, 'close', () => {
    dialog.classList.remove('heading-home');
    restart.disabled = false;
    cancelAnimationFrame(frame);
    events.abort();
    resize.disconnect();
    theme.disconnect();
    music?.close();
  });
  dialog.classList.toggle('keep-gutter',window.innerWidth > document.documentElement.clientWidth);
  dialog.showModal();
  scene.resize();
  start();
  resize.observe(canvas);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
