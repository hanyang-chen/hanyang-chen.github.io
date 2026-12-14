import { drawVisitor } from './cat-poses.js';

const random = (min,max) => min + Math.random()*(max-min);
const clamp = (x,min,max) => Math.min(max,Math.max(min,x));
const approach = (x,target,step) => x + clamp(target-x,-step,step);

export function visit(profile, reduced) {
  const portrait = profile.querySelector('.portrait');
  const button = document.createElement('button');
  button.className = 'mail-cat';
  button.type = 'button';
  button.setAttribute('aria-label','Pet the cat');
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 44;
  button.append(canvas);
  profile.append(button);
  const ctx = canvas.getContext('2d');
  const darkness = () => Number(document.documentElement.dataset.theme === 'dark');
  const cat = {
    x:.68, facing:-1, turn:0, speed:0, stride:0, walk:0, loaf:0, look:0, crouch:0,
    clock:0, pose:'sit', elapsed:0, duration:2, pet:0, blink:0, ear:0, dusk:darkness()
  };
  let nextBlink = 2, nextEar = 1, destination, attention = 0, gaze = 0;
  let resting = 0, turnTo = -1, firstWalk = true;
  let visible = false, last, frame, heartTimer;
  let width, left, ground;

  function measure() {
    left = portrait.offsetLeft;
    width = portrait.offsetWidth;
    ground = portrait.offsetTop;
    paint();
  }

  function point() {
    const box = portrait.getBoundingClientRect();
    return { x:box.left+cat.x*box.width, y:box.top };
  }

  function paint() {
    const x = left + Math.round(width*cat.x);
    button.style.transform = 'translate('+(x-22)+'px,'+(ground-28)+'px)';
    drawVisitor(ctx,cat);
  }

  function pose(name,seconds) {
    cat.pose = name;
    cat.elapsed = 0;
    cat.duration = seconds;
  }

  function turn(direction) {
    turnTo = direction;
    cat.turn = .34;
  }

  function stroll(toward) {
    destination = toward;
    const dir = Math.sign(toward-cat.x);
    if (dir && dir !== cat.facing) turn(dir);
    firstWalk = false;
    resting = 0;
    pose('walk',Infinity);
  }

  function choose() {
    if (cat.pose === 'sleep') return pose('stretch',1.7);
    if (cat.pose !== 'sit') return pose('sit',random(1.4,3.2));
    if (attention || button.matches(':focus-visible')) return pose('sit',1);
    const roll = firstWalk || resting >= 2 ? 1 : Math.random();
    resting++;
    if (roll < (cat.dusk>.5 ? .32 : .12)) return pose('sleep',random(6,12));
    if (roll < .48) return pose('wash',random(2.1,3.5));
    if (roll < .59) return pose('stretch',1.6);
    const edge = 21/width;
    const offset = random(edge,.37);
    stroll(cat.x>.5 ? offset : 1-offset);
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
      const distance = Math.abs(destination-cat.x)*width;
      // Brake in time for the edge. The gait follows ground covered, not time.
      cat.speed = approach(cat.speed,Math.min(41,Math.sqrt(2*138*distance)),dt*138);
      const travel = Math.min(distance,cat.speed*dt);
      cat.x += cat.facing * travel/width;
      cat.stride += travel*Math.PI/10;
      if (distance-travel < .25) {
        cat.speed = 0;
        pose('sit',random(2,4));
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
    if (cat.pose !== 'sit' || cat.turn) return;
    if (Math.abs(dx)>55) {
      const edge = 21/width;
      stroll(clamp(cat.x+(dx-16*Math.sign(dx))/width,edge,1-edge));
    } else if (Math.abs(dx)>26 && Math.sign(dx)!==cat.facing) {
      turn(Math.sign(dx));
    }
  }

  button.addEventListener('click', () => {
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
  });
  button.addEventListener('pointermove',watch);
  portrait.addEventListener('pointermove',watch);
  button.addEventListener('focus',() => {
    if (button.matches(':focus-visible')) {
      cat.speed = 0;
      pose('sit',3);
    }
  });
  measure();
  const resize = new ResizeObserver(measure);
  resize.observe(profile);
  resize.observe(portrait);
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, {rootMargin:'48px'});
  view.observe(profile);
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
    arrive() {
      firstWalk = true;
      Object.assign(cat,{ x:.68, facing:-1, turn:0, speed:0, walk:0, loaf:0, crouch:1, pet:1 });
      pose('wave',1.3);
      return point;
    }
  };
}
