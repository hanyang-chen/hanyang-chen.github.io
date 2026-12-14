import { drawVisitor } from './cat-poses.js';

const random = (min,max) => min + Math.random()*(max-min);
const clamp = (x,min,max) => Math.min(max,Math.max(min,x));
const approach = (x,target,step) => x + clamp(target-x,-step,step);

export function visit(masthead, reduced) {
  // Flex layout leaves this strip between the links and the reserved controls.
  const lane = document.createElement('div');
  lane.className = 'mail-lane';
  const ground = document.createElement('span');
  ground.className = 'mail-ground';
  ground.setAttribute('aria-hidden','true');
  ground.innerHTML = `
    <svg width="32" height="20">
      <path opacity=".55" d="M0 16h5v1H0zM8 14h4v2H8zM24 14h4v2h-4zM14 18h9v1h-9z"/>
      <path d="M14 16v-2h-2v-2h2v1h2V9h2v4h2v-2h2v3h-2v2z"/>
      <path class="detail" d="M16 5h2v2h2v2h-2v2h-2V9h-2V7h2z"/>
    </svg>
    <svg width="32" height="20">
      <path opacity=".55" d="M2 14h3v2H2zM7 12h2v2h2v2H7zM24 14h3v2h-3zM28 16h4v1h-4zM11 18h10v1H11z"/>
      <path d="M10 10V4h2V2h8v2h2v6h-5v6h-3v-6z"/>
      <path fill="var(--paper)" d="M11 5h5v3h-5z"/>
      <path class="detail" d="M19 0h5v3h-3v4h-2z"/>
    </svg>`;
  const button = document.createElement('button');
  button.className = 'mail-cat';
  button.type = 'button';
  button.setAttribute('aria-label','Pet the cat');
  button.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight');
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 44;
  button.append(canvas);
  lane.append(ground,button);
  masthead.querySelector('.back-top').before(lane);
  const ctx = canvas.getContext('2d');
  const darkness = () => Number(document.documentElement.dataset.theme === 'dark');
  const cat = {
    x:.5, facing:-1, turn:0, speed:0, stride:0, walk:0, loaf:0, look:0, crouch:0,
    clock:0, pose:'sit', elapsed:0, duration:3.5, pet:0, blink:0, ear:0, dusk:darkness()
  };
  let nextBlink = 2, nextEar = 1, destination, attention = 0, gaze = 0;
  let resting = 0, turnTo = -1, firstWalk = true;
  let visible = false, last, frame, heartTimer;
  let width, range, gesture, called = false;

  function measure() {
    width = lane.clientWidth;
    // At each end leave 22px for the scenery and 20px for a tail flick.
    range = Math.max(0,width-84);
    paint();
  }

  const position = fraction => Math.round(width/2 + (fraction-.5)*range);

  function point() {
    const box = lane.getBoundingClientRect();
    return { x:box.left+position(cat.x), y:ground.getBoundingClientRect().top };
  }

  function paint() {
    button.style.transform = 'translateX('+(position(cat.x)-22)+'px)';
    if (called) lane.style.setProperty('--call-at',position(destination)+'px');
    drawVisitor(ctx,cat);
  }

  function pose(name,seconds) {
    if (name !== 'walk' && called) {
      called = false;
      lane.classList.remove('calling');
    }
    cat.pose = name;
    cat.elapsed = 0;
    cat.duration = seconds;
  }

  function turn(direction) {
    turnTo = direction;
    cat.turn = .34;
  }

  function stroll(toward,call = false) {
    destination = clamp(toward,0,1);
    const dir = Math.sign(destination-cat.x);
    if (dir && dir !== (cat.turn ? turnTo : cat.facing)) turn(dir);
    called = call;
    lane.classList.toggle('calling',called);
    firstWalk = false;
    resting = 0;
    pose('walk',Infinity);
  }

  function choose() {
    if (cat.pose === 'sleep') return pose('stretch',1.7);
    if (cat.pose !== 'sit') return pose('sit',random(2.5,4.5));
    if (attention || button.matches(':focus-visible')) return pose('sit',1);
    const roll = firstWalk || resting >= 2 ? 1 : Math.random();
    resting++;
    if (roll < (cat.dusk>.5 ? .32 : .12)) return pose('sleep',random(6,12));
    if (roll < .48) return pose('wash',random(2.1,3.5));
    if (roll < .59) return pose('stretch',1.6);
    const offset = random(.03,.35);
    stroll(cat.x>=.5 ? offset : 1-offset);
  }

  function move(dt) {
    cat.clock += dt;
    cat.elapsed += dt;
    cat.pet = Math.max(0,cat.pet-dt);
    cat.crouch = Math.max(0,cat.crouch-dt*4);
    if (cat.turn) {
      cat.turn = Math.max(0,cat.turn-dt);
      if (cat.turn < .17) cat.facing = turnTo;
    }
    cat.dusk = approach(cat.dusk,darkness(),dt/.56);
    attention = Math.max(0,attention-dt);
    cat.look = approach(cat.look,attention ? gaze*cat.facing : 0,dt*6);
    cat.ear = Math.max(0,cat.ear-dt);
    cat.blink = Math.max(0,cat.blink-dt);
    if (cat.clock > nextEar) {
      cat.ear = .14;
      nextEar = cat.clock+random(3,8);
    }
    if (cat.clock > nextBlink) {
      cat.blink = .16;
      nextBlink = cat.clock+random(2.4,5);
    }
    if (cat.elapsed >= cat.duration) choose();
    cat.loaf = approach(cat.loaf,Number(cat.pose==='sleep'),dt*2.8);
    if (cat.pose === 'walk' && !cat.turn) {
      const distance = Math.abs(destination-cat.x)*range;
      // Brake in time for the edge. The gait follows ground covered, not time.
      const acceleration = called ? 390 : 138;
      const speed = Math.min(called ? 125 : 32,Math.sqrt(2*acceleration*distance));
      cat.speed = approach(cat.speed,speed,dt*acceleration);
      const travel = Math.min(distance,cat.speed*dt);
      if (range) cat.x += cat.facing * travel/range;
      cat.stride += travel*Math.PI/10;
      if (distance-travel < .25) {
        cat.speed = 0;
        if (called) pose('wave',.85);
        else pose('sit',random(4,7));
      }
    }
    cat.walk = approach(cat.walk,Math.min(1,cat.speed/25),dt*5);
  }

  function animate(now) {
    frame = requestAnimationFrame(animate);
    if (now-last < 1000/30-1) return;
    move(Math.min(.08,(now-last)/1000));
    last = now;
    paint();
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (reduced.matches) {
      pose('sit',2);
      cat.speed = cat.loaf = cat.walk = cat.crouch = cat.blink = cat.ear = cat.turn = cat.pet = 0;
      cat.dusk = darkness();
      paint();
    } else if (visible && !button.hidden && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }

  function watch(event) {
    if (reduced.matches || event.pointerType !== 'mouse' || cat.pose === 'sleep') return;
    const center = point();
    if (Math.abs(event.clientY-center.y)>50) return;
    const dx = event.clientX-center.x;
    attention = 1.5;
    gaze = clamp(dx/24,-1,1);
    if (cat.pose !== 'sit' || cat.turn || button.matches(':focus-visible')) return;
    if (Math.abs(dx)>55 && Math.abs(dx)<150 && range) {
      stroll(cat.x+(dx-16*Math.sign(dx))/range);
    } else if (Math.abs(dx)>26 && Math.sign(dx)!==cat.facing) {
      turn(Math.sign(dx));
    }
  }

  function pet() {
    cat.pet = 1;
    if (reduced.matches) {
      paint();
      clearTimeout(heartTimer);
      heartTimer = setTimeout(() => { cat.pet = 0; paint(); },1050);
      return;
    }
    cat.speed = 0;
    cat.ear = .18;
    pose(cat.pose === 'sleep' ? 'stretch' : 'wave',1.3);
  }

  function callAt(x) {
    if (reduced.matches || !range) return;
    const local = x-lane.getBoundingClientRect().left;
    stroll(.5+(local-width/2)/range,true);
  }

  // Accept a tap or horizontal scrub without intercepting vertical page scroll.
  lane.addEventListener('pointerdown',event => {
    if (!event.isPrimary || event.button !== 0) return;
    gesture = { id:event.pointerId, x:event.clientX, dragged:false };
    event.target.setPointerCapture(event.pointerId);
  });
  lane.addEventListener('pointermove',event => {
    if (!event.isPrimary) return;
    if (!event.buttons) gesture = null;
    if (gesture?.id !== event.pointerId) return watch(event);
    if (Math.abs(gesture.x-event.clientX)>6) gesture.dragged = true;
    if (gesture.dragged) callAt(event.clientX);
  });
  lane.addEventListener('pointercancel',() => { gesture = null; });
  lane.addEventListener('click',event => {
    const dragged = gesture?.dragged;
    gesture = null;
    if (event.detail && dragged) return;
    if (event.target === button) pet();
    else callAt(event.clientX);
  });
  button.addEventListener('keydown',event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key) || reduced.matches) return;
    event.preventDefault();
    const step = event.key === 'ArrowLeft' ? -1 : 1;
    stroll((called ? destination : cat.x)+step*.25,true);
  });
  button.addEventListener('focus',() => {
    if (button.matches(':focus-visible')) {
      cat.speed = 0;
      pose('sit',3);
    }
  });
  measure();
  const resize = new ResizeObserver(measure);
  resize.observe(lane);
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  view.observe(lane);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

  return {
    update(gold,playing) {
      button.hidden = playing;
      cat.gold = gold;
      cat.dusk = darkness();
      measure();
      sync();
    },
    arrive(fromX) {
      firstWalk = true;
      Object.assign(cat,{ x:.5, turn:0, speed:0, walk:0, loaf:0, crouch:1, pet:1 });
      cat.facing = Math.sign(point().x-fromX) || -1;
      pose('wave',1.3);
      return point;
    }
  };
}
