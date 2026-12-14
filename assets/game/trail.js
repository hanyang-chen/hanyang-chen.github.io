import { wildlife, moveEnemy, submerged, waterline } from './wildlife.js';

// Each shelf is [left edge, surface, width]. Skills are permanent for this run.
// Mailboxes restart the current stretch, including its enemies and companion orbs.
const shelves = [
  [0,151,166], [196,141,243], [557,137,191], [793,132,207],
  [1040,151,200], [1464,139,180], [1866,137,200],
  [2110,151,189], [2340,126,123], [2512,153,153], [2776,139,178],
  [3000,152,170], [3208,151,624]
];
const flags = [4, 7, 11];
const letters = [
  [116,129], [324,77], [480,75], [686,113], [932,109],
  [1295,81], [1368,81], [1570,79], [1700,70], [1774,70],
  [2386,104], [2606,131], [2715,82], [2903,117], [3370,81]
];
const feather = { x:393, y:141 };
const bow = { x:1510, y:139 };
const bell = { x:1970, y:65 };
const gate = 3584;
const companionLife = 12;
const sparkGravity = 340;
export const step = 1 / 120;

function ferry(start, end, y, phase) {
  return { x:start, y, w:68, start, end, phase };
}
function guardian() {
  return { x:3460, y:151, height:28, facing:-1, hit:0, boss:true, hp:6, state:'waiting', timer:0 };
}
function player(x, y) {
  return { x, y, vx:0, vy:0, drift:0, facing:1, grounded:true, ride:null, dash:0, charged:true,
    safe:0, hearts:3, shot:0, draw:0, gliding:false, swimming:false };
}
function crossing(index, top) {
  const [x, , w] = shelves[index];
  const left = x + w, right = shelves[index + 1][0];
  return { left, right, center:(left + right) / 2, top, light:0, pool:index === 4 || index === 5,
    leftBank:shelves[index][1], rightBank:shelves[index + 1][1] };
}
export function newRun(night = false) {
  const end = shelves[shelves.length - 1];
  return {
    shelves, flags, feather, bow, bell, gate, night, finish:3634, trailWidth:end[0] + end[2],
    crossings:[crossing(1,122), crossing(4,125), crossing(5,116), crossing(9,124)],
    checkpoint:0, score:0, time:0, view:0, age:0, player:player(58, shelves[0][1]),
    letters:letters.map(([x,y]) => ({x, y, taken:false, spent:false})),
    ferries:[ferry(1266,1374,151,0), ferry(1664,1778,150,Math.PI)],
    enemies:wildlife(shelves),
    boss:guardian(), storm:null, bolts:[], particles:[],
    orbs:[{x:608,y:114,type:'Pip'}, {x:1193,y:128,type:'Sol'}, {x:1918,y:114,type:'Pip'},
      {x:2414,y:103,type:'Sol'}, {x:3128,y:129,type:'Pip'}],
    orb:null, toss:null, buddy:null, foundOrb:false, wind:false, armed:false,
    burrow:false, rang:false, bounces:0, retries:0, coyote:0, buffer:0,
    started:false, won:false, noteTime:0
  };
}

export function hint(run) {
  const p = run.player;
  if (p.swimming) return 'Jump to climb out of the water.';
  const alert = run.enemies.find(b => b.hp && b.state === 'warning' && Math.abs(b.x - p.x) < 118);
  if (alert?.kind === 'kite') return 'Dodge the red landing mark!';
  if (alert?.kind === 'runner') return 'Stomp the charging lizard!';
  if (alert?.kind === 'fish') return 'Watch for jumping fish!';
  if (p.gliding) return 'Let go of Jump to drop.';
  if (!run.boss.hp) return 'Take the mail to the door!';
  if (run.boss.state !== 'waiting') {
    if (run.boss.state === 'resting') return 'Shell open! Fire or stomp.';
    return run.night ? 'Dash into the glowing shell.' : 'Jump over the roll or stomp!';
  }
  if (run.checkpoint === 3) return 'Watch the beetle at the gate.';
  if (run.storm !== null) return 'Stay ahead of the sandstorm!';
  if (run.checkpoint === 2) return 'The windsock marks the start.';
  if (p.x > 1810 && !run.rang) return 'Try hitting the bell midair.';
  if ((p.x > 1520 && p.x < 1810) || (p.x > 1080 && p.x < 1464)) {
    return run.night ? 'Dash through the fireflies.' : 'Hold Jump to glide.';
  }
  if (p.x > 778 && p.x < 980) return 'Watch for a dive from above.';
  if (run.buddy) return run.orb ? 'Spare orb in your bag.' : run.buddy.type + ' is flying with you.';
  if (run.orb) return 'Throw to call ' + run.orb + ' for 12s.';
  if (run.wind && p.x < 557) return 'Jump twice to dash.';
  if (run.wind) return 'Letters recharge your dash.';
  if (p.x > 332) return 'Reach the feather.';
  return 'Bounce off the beetle!';
}

function takeOff(run, speed) {
  const p = run.player;
  run.buffer = run.coyote = 0;
  if (p.ride) p.drift = p.ride.vx;
  p.grounded = false;
  p.swimming = false;
  p.ride = null;
  p.vy = -speed;
}

function move(run, dt, {direction, holdJump}, fx) {
  const p = run.player;
  const oldX = p.x;
  for (const lift of run.ferries) {
    const old = lift.x;
    lift.x = lift.start + (lift.end - lift.start) * (.5 - .5 * Math.cos(run.time * 1.72 + lift.phase));
    lift.vx = (lift.x - old) / dt;
    if (p.ride === lift) p.x += lift.x - old;
  }
  p.safe = Math.max(0, p.safe - dt);
  p.shot = Math.max(0, p.shot - dt);
  p.draw = Math.max(0, p.draw - dt);
  p.dash = Math.max(0, p.dash - dt);
  if (!p.dash) {
    const change = (p.grounded ? 1350 : 940) * dt;
    const speed = p.swimming ? 67 : 119;
    p.vx += Math.max(-change, Math.min(change, direction * speed - p.vx));
    if (direction) p.facing = direction;
  }
  // Short grace periods for takeoffs and for a jump pressed just before landing.
  run.coyote = p.grounded ? .095 : run.coyote - dt;
  if (run.buffer > 0 && run.coyote > 0) {
    takeOff(run, p.swimming ? 234 : 268);
    fx.burst(p.x, p.y, 5, '#ffce88');
    fx.chime([370,554]);
  } else if (run.buffer > 0 && run.wind && p.charged && !p.dash) {
    p.dash = .17;
    p.charged = false;
    p.vy = Math.min(p.vy, -56);
    run.buffer = 0;
    fx.burst(p.x, p.y - 12, 8, '#8affdf');
    fx.chime([659,988]);
  }
  run.buffer -= dt;
  const limit = run.boss.hp ? gate - 13 : run.finish;
  p.x = Math.max(9, Math.min(limit, p.x + (p.dash ? p.facing * 320 : p.vx + p.drift) * dt));
  p.drift *= Math.exp(-5 * dt);
  const oldY = p.y;
  // Let an existing glide or bridge finish if the device changes theme mid-jump.
  let glide = false;
  for (const gap of run.crossings) {
    gap.light = Math.max(0, gap.light - dt);
    if (!run.wind || p.x < gap.left || p.x > gap.right) continue;
    if (run.night && p.dash && Math.abs(p.x - gap.center) < 58 && p.y <= gap.top && !gap.light) {
      gap.light = 3;
      fx.burst(gap.center,gap.top,14,'#c2fff0');
      fx.chime([880,1175]);
    }
    if ((!run.night || p.gliding) && holdJump && !p.dash && p.vy >= 0 && p.y < gap.top + 10) glide = true;
  }
  if (glide && !p.gliding) fx.chime([587,784]);
  p.gliding = glide;
  if (!p.dash) {
    p.vy += glide ? (22 - p.vy) * dt * 12 : 640 * dt;
    p.y += p.vy * dt;
  }
  // A knockback or weak jump below the lip must not send a swimmer
  // through the bank. They can jump again as soon as they resurface.
  for (const gap of run.crossings) {
    if (!gap.pool || oldX < gap.left || oldX > gap.right) continue;
    if (p.y > gap.leftBank) p.x = Math.max(p.x,gap.left+1);
    if (p.y > gap.rightBank) p.x = Math.min(p.x,gap.right-1);
  }
  const wasSwimming = p.swimming;
  p.swimming = p.grounded = false;
  p.ride = null;
  function land(x, y, w, lift = null) {
    if (oldY > y || p.y < y || p.x < x - 5 || p.x > x + w + 5) return;
    if (p.vy > 105) fx.burst(p.x, y, 6, '#ffda9b');
    p.y = y;
    p.vy = p.dash = p.drift = 0;
    p.grounded = p.charged = true;
    p.gliding = false;
    p.ride = lift;
  }
  for (const [x,y,w] of shelves) land(x,y,w);
  for (const gap of run.crossings) if (gap.light) land(gap.center - 40,gap.top,80);
  for (const lift of run.ferries) land(lift.x,lift.y,lift.w,lift);
  // The lower route is slower but recoverable. The water supports the
  // swimmer below the raft deck, so a jump is needed to climb back out.
  for (const gap of run.crossings) {
    if (!gap.pool || p.grounded || p.y < waterline + 9 || p.vy < 0 ||
        p.x < gap.left - 5 || p.x > gap.right + 5) continue;
    p.x = Math.max(gap.left + 4, Math.min(gap.right - 4, p.x));
    p.y = waterline + 9;
    p.vy = p.drift = 0;
    p.swimming = p.grounded = p.charged = true;
    if (!wasSwimming) {
      fx.burst(p.x,waterline,10,'#c4fffc');
      run.noteTime = 0;
    }
  }
  // Keep both ears visible on a high rebound.
  if (p.y < 31) { p.y = 31; p.vy = Math.max(0,p.vy); }
  return oldY;
}

function discover(run, fx) {
  const p = run.player;
  // Cross the pedestal to learn the move, even if a beetle bounced us over it.
  if (!run.wind && p.x >= feather.x - 12) {
    run.wind = true;
    fx.message('Jump again in midair to dash!', 3.2);
    fx.burst(p.x,p.y - 16,16,'#79ffed');
    fx.chime([523,784,1047]);
  }
  if (!run.armed && p.x >= bow.x - 12 && p.y <= bow.y + 1) {
    run.armed = true;
    fx.message('Bow found! Hold Fire to shoot.', 3);
    fx.burst(p.x,p.y - 16,16,'#fff7ad');
    fx.chime([659,988,1319]);
  }
  if (!run.burrow && p.x < 19 && p.grounded) {
    run.burrow = true;
    fx.message('A hidden den! A golden scarf!');
    fx.burst(22,126,14,'#ffea89');
    fx.chime([523,659,784,1047]);
  }
  for (const letter of run.letters) {
    if (letter.spent || Math.abs(p.x - letter.x) > 15 || Math.abs(p.y - 14 - letter.y) > 20) continue;
    if (!letter.taken) run.score++;
    letter.taken = letter.spent = true;
    if (!p.charged && run.wind) {
      p.charged = true;
      fx.chime([988,1319,1568]);
    } else fx.chime([784,1047]);
    fx.burst(letter.x,letter.y,11,'#fff9bf');
  }
  for (const orb of run.orbs) {
    if (run.orb || orb.used || Math.abs(p.x - orb.x) > 17 || Math.abs(p.y - orb.y - 14) > 24) continue;
    orb.used = true;
    run.orb = orb.type;
    if (!run.foundOrb) fx.message('Throw to call ' + run.orb + ' for 12s.', 2.2);
    run.foundOrb = true;
    fx.burst(orb.x,orb.y,12,'#a6fff3');
    fx.chime([659,880,1319]);
  }
  const next = shelves[flags[run.checkpoint]];
  if (next && p.x >= next[0] + 46 && p.y <= next[1] + 1) {
    run.checkpoint++;
    p.hearts = 3;
    run.storm = null;
    fx.burst(next[0] + 48, next[1] - 20, 12, '#fff4b4');
    fx.message(['Ride the raft or swim.', 'Run past the windsock!', 'Giant beetle ahead!'][run.checkpoint - 1], run.checkpoint === 1 ? .75 : 2.2);
    fx.chime([523,659,784]);
  }
}

function hitsScenery(run, x, y) {
  if (x < 0 || x > run.trailWidth) return true;
  if (run.boss.hp && Math.abs(x - gate) < 5 && y >= 84) return true;
  if (run.crossings.some(g => g.light && Math.abs(x - g.center) <= 40 && y >= g.top && y <= g.top + 4)) return true;
  for (const [left, top, width] of shelves) {
    if (y >= top && x >= left && x <= left + width) return true;
  }
  return run.ferries.some(l => x >= l.x && x <= l.x + l.w && y >= l.y && y <= l.y + 9);
}

function companion(run, dt, toss, fx) {
  const p = run.player;
  if (toss && run.orb && !run.buddy && !run.toss) {
    run.toss = {x:p.x,y:p.y - 15,vx:p.facing * 126 + p.vx * .4,vy:-138 + p.vy * .35,type:run.orb,age:0};
    run.noteTime = 0;
    run.orb = null;
    fx.chime([440,740]);
  }
  const ball = run.toss;
  if (ball) {
    ball.x = Math.max(12, ball.x + ball.vx * dt);
    ball.y = Math.max(22, ball.y + ball.vy * dt);
    ball.vy += 610 * dt;
    ball.age += dt;
    if (ball.age >= .38 || hitsScenery(run,ball.x,ball.y + 5)) {
      run.buddy = { x:ball.x, y:ball.y, type:ball.type, life:companionLife, shot:0 };
      run.toss = null;
      fx.burst(ball.x,ball.y,16,'#fff4a2');
      fx.chime([659,830,988,1319]);
    }
    return;
  }
  const buddy = run.buddy;
  if (!buddy) return;
  buddy.life = Math.max(0,buddy.life - dt);
  if (buddy.life < .00001) {
    fx.burst(buddy.x,buddy.y,12,'#ffe6ab');
    fx.chime([988,659]);
    run.buddy = null;
    return;
  }
  buddy.x += (p.x - p.facing * 23 - buddy.x) * dt * 9;
  buddy.y += (Math.max(33,p.y - 32) + Math.sin(run.time * 5) * 3 - buddy.y) * dt * 9;
  buddy.shot -= dt;
  if (buddy.shot > 0) return;
  const target = run.enemies.concat(run.boss).filter(b => b.hp && !submerged(b) && Math.abs(b.x - p.x) < 102 &&
    (!b.boss || b.state === 'resting')).sort((a,b) => Math.abs(a.x-p.x) - Math.abs(b.x-p.x))[0];
  if (!target) return;
  const gold = buddy.type === 'Sol';
  run.bolts.push({ x:buddy.x, y:buddy.y, target, type:buddy.type, life:.85 });
  buddy.shot = gold ? 1.25 : .82;
  fx.chime([gold ? 784 : 988]);
}

function guard(run, dt) {
  const b = run.boss;
  if (!b.hp) return;
  b.timer -= dt;
  if (b.state === 'waiting' && run.player.x > 3250) {
    b.state = 'warning';
    b.timer = 1.35;
  } else if (b.state === 'warning' && b.timer <= 0) {
    b.state = 'rolling';
    b.facing = b.x <= 3246 ? 1 : b.x >= 3548 ? -1 : Math.sign(run.player.x - b.x) || -1;
  } else if (b.state === 'rolling') {
    b.x += b.facing * dt * 158;
    if (b.x <= 3246 || b.x >= 3548) {
      b.x = Math.max(3246,Math.min(3548,b.x));
      b.state = 'resting';
      b.timer = 2;
    }
  } else if (b.state === 'resting' && b.timer <= 0) {
    b.state = 'warning';
    b.timer = .92;
  }
}

function hit(b, amount, fx) {
  b.hp = Math.max(0,b.hp - amount);
  b.hit = .22;
  fx.burst(b.x,b.y - 12,b.hp ? 6 : 16,'#ffd775');
  fx.chime(b.hp ? [330,440] : [494,740,988]);
  if (b.boss && !b.hp) fx.message('Gate open! Deliver the mail.', 2);
}

function combat(run, dt, fire, oldY, fx) {
  const p = run.player;
  guard(run,dt);
  for (const b of run.enemies) moveEnemy(b,p,dt,run.time,fx);
  if (run.armed && fire && !p.shot) {
    p.shot = .45;
    p.draw = .18;
    // A light arrow inherits motion at release. Only companion sparks home in.
    run.bolts.push({
      x:p.x + 11 * p.facing, y:p.y - 13,
      vx:285 * p.facing + (p.vx + p.drift) * .6, vy:-80 + p.vy * .3, life:1.6, trail:[]
    });
    fx.chime([880,587]);
  }
  const enemies = run.enemies.concat(run.boss);
  for (const shot of run.bolts) {
    shot.life -= dt;
    if (shot.target) {
      const b = shot.target;
      if (!b.hp || submerged(b)) { shot.life = 0; continue; }
      const dx = b.x - shot.x, dy = b.y - 9 - shot.y;
      const scale = 234 * dt / Math.max(1,Math.hypot(dx,dy));
      shot.x += dx * scale;
      shot.y += dy * scale;
    } else {
      shot.trail.push([shot.x, shot.y]);
      if (shot.trail.length > 18) shot.trail.shift();
      shot.x += shot.vx * dt;
      shot.y += (shot.vy + sparkGravity * dt / 2) * dt;
      shot.vy += sparkGravity * dt;
      if (hitsScenery(run, shot.x, shot.y)) {
        shot.life = 0;
        fx.burst(shot.x, shot.y, 4, '#a8ffe8');
        continue;
      }
      if (!run.rang && Math.abs(shot.x - bell.x) < 9 && Math.abs(shot.y - bell.y) < 11) {
        run.rang = true;
        run.orb = 'Sol';
        run.foundOrb = true;
        fx.message('Secret bell! You found Sol.');
        fx.chime([1047,1568,2093]);
        fx.burst(bell.x,bell.y,22,'#fff1a5');
        shot.life = 0;
        continue;
      }
    }
    for (const b of enemies) {
      if (!b.hp || submerged(b) || Math.abs(shot.x - b.x) > (b.boss ? 20 : 11) ||
        shot.y < b.y - b.height - 3 || shot.y > b.y) continue;
      shot.life = 0;
      if (b.boss && b.state !== 'resting') fx.burst(shot.x, shot.y, 4, '#bad6ee');
      else if (!b.hit) hit(b, shot.type === 'Sol' ? 2 : 1, fx);
      break;
    }
  }
  run.bolts = run.bolts.filter(s => s.life > 0);
  for (const b of enemies) {
    b.hit = Math.max(0,b.hit - dt);
    if (!b.hp || (b.boss && b.hit) || (submerged(b) && !p.swimming) || Math.abs(p.x - b.x) > (b.boss ? 23 : 14)) continue;
    const top = b.y - b.height;
    if (p.y < top || p.y - 23 > b.y) continue;
    if (run.night && b.state === 'rolling' && p.dash) {
      b.state = 'resting';
      b.timer = 2;
      p.safe = 1;
      p.dash = 0;
      p.charged = true;
      takeOff(run, 230);
      hit(b, 1, fx);
    } else if (oldY <= top + 5 && p.vy >= 0 && !p.grounded) {
      p.y = top;
      p.charged = true;
      takeOff(run, b.boss ? 302 : 315);
      hit(b,2,fx);
      run.bounces++;
    } else if (!p.safe) {
      p.hearts--;
      p.safe = 1.05;
      p.dash = 0;
      p.vx = p.x > b.x ? 150 : -150;
      takeOff(run,152);
      fx.chime([294,196]);
      fx.burst(p.x,p.y - 14,8,'#ff956a');
    }
  }
}

function resetTrail(run, text, fx) {
  const index = run.checkpoint ? flags[run.checkpoint - 1] : 0;
  const [x,y] = shelves[index];
  run.player = player(x + 58,y);
  run.coyote = run.buffer = 0;
  run.storm = run.toss = run.buddy = null;
  for (const gap of run.crossings) gap.light = 0;
  run.bolts = [];
  run.retries++;
  // Collected mail leaves a reusable dash refill after a fall, never extra points.
  for (const l of run.letters) if (l.x > x) l.spent = false;
  for (const o of run.orbs) if (o.x > x) o.used = false;
  run.enemies = wildlife(shelves).map((b,i) => b.home > x ? b : run.enemies[i]);
  if (run.boss.hp) run.boss = guardian();
  fx.message(text, 1.5);
  fx.chime([262,196]);
}

export function advance(run, dt, input, fx) {
  run.age += dt;
  if (!run.started) return;
  run.time += dt;
  run.noteTime -= dt;
  const oldY = move(run,dt,input,fx);
  const p = run.player;
  if (p.y > 225) return resetTrail(run, run.wind ? 'Jump again in midair to dash.' : 'Try a running jump.',fx);
  discover(run,fx);
  companion(run,dt,input.toss,fx);
  combat(run,dt,input.fire,oldY,fx);
  if (!p.hearts) return resetTrail(run,'Hearts refilled at the mailbox.',fx);
  if (run.checkpoint === 2 && p.x > 2220 && run.storm === null) {
    run.storm = p.x - 138;
    run.noteTime = 0;
    fx.chime([220,277,330]);
  }
  if (run.storm !== null) {
    run.storm = Math.max(run.storm + dt * 78, p.x - 132);
    if (p.x <= run.storm) return resetTrail(run,'Caught in the sandstorm!',fx);
  }
  if (p.x >= run.finish && p.grounded && !run.boss.hp) run.won = true;
}
