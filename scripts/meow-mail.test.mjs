// Run with node --test scripts/meow-mail.test.mjs using Node 22.7 or later.
import assert from 'node:assert/strict';
import test from 'node:test';
import { advance, newRun, step } from '../assets/game/trail.js';

const fx = { message() {}, burst() {}, chime() {} };

for (const kind of ['runner', 'kite', 'fish']) {
  test(kind + ' signals before attacking and returns to patrol', () => {
    const run = newRun();
    run.started = true;
    const enemy = run.enemies.find(b => b.kind === kind);
    const fish = kind === 'fish';
    // Watch the leap from the lit bridge, clear of the swimming patrol.
    if (fish) run.crossings[1].light = 3;
    Object.assign(run.player, {
      x:fish ? run.crossings[1].center : enemy.home - 65,
      y:fish ? run.crossings[1].top : enemy.floor
    });
    const states = new Set();
    for (let i = 0; i < 480; i++) {
      advance(run,step,{direction:0},fx);
      states.add(enemy.state);
      if (enemy.state === 'warning') assert.equal(run.player.hearts,3);
      if (enemy.state === 'return') break;
    }
    assert.ok(states.has('warning') && states.has('attack') && states.has('return'));
    assert.equal(run.player.hearts,2);
  });
}

test('both pools allow a swim and a jump back to shore', () => {
  for (const gap of newRun().crossings.filter(g => g.pool)) {
    const run = newRun();
    run.started = run.wind = true;
    run.checkpoint = 1;
    const p = run.player;
    Object.assign(p,{x:gap.left-6,y:gap.leftBank,vx:119});
    let swam = false;
    for (let i = 0; i < 680; i++) {
      if (p.swimming && p.x > gap.right-14) run.buffer = .13;
      advance(run,step,{direction:1},fx);
      swam ||= p.swimming;
      if (p.x >= gap.right && p.grounded) break;
    }
    assert.ok(swam && p.grounded && !p.swimming && p.x >= gap.right);
    assert.equal(p.y,gap.rightBank);
    assert.equal(run.retries,0);
  }
});

// A recording of jump presses at 60 Hz. The two routes take different
// approaches to the sandstorm and the giant beetle.
for (const night of [false,true]) {
  for (const solo of [false,true]) {
    test((night ? 'night' : 'day') + ' delivery ' + (solo ? 'solo' : 'with a companion'), () => {
      const jumps = new Set([46,104,185,206,290,321,448,568,592,607,622,666,722,744,758,774,883,997,1048,1081]);
      const finish = solo ? [1146,1172,1277,1384,1467,1526] : [1182,1208,1313,1420,1503,1562];
      if (solo && !night) finish.push(1602,1854);
      finish.forEach(frame => jumps.add(frame));
      const run = newRun(night);
      run.started = true;
      let summoned = false;
      for (let frame = 0; frame < 2200 && !run.won; frame++) {
        if (jumps.has(frame)) run.buffer = .13;
        const direction = frame < 1550 || frame >= 1720 ? 1 : frame >= 1608 && frame < 1613 ? -1 : 0;
        const input = { direction, fire:frame >= 665, toss:!solo && (frame === 256 || frame === 1605) };
        for (let i = 0; i < 1/60/step; i++) {
          advance(run,step,input,fx);
          input.toss = false;
        }
        summoned ||= !!run.buddy;
      }
      assert.equal(summoned,!solo);
      assert.equal(run.retries,0);
      assert.equal(run.score,run.letters.length);
      assert.ok(run.won);
    });
  }
}
