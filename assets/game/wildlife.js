// Coordinates refer to the bottom of a creature, just like the cat's feet.
// A hunter commits to a direction when it signals, so the player can dodge.
export const waterline = 158;

export function wildlife(shelves) {
  function animal(kind, shelf, x, y, hp = 1) {
    const [left, floor, width] = shelves[shelf];
    const fish = kind === 'fish';
    return {
      kind, home:x, x, floor, y:y ?? floor, hp, hit:0, facing:-1,
      left:fish ? left + width + 14 : left + 12,
      right:fish ? shelves[shelf + 1][0] - 14 : left + width - 12,
      state:'patrol', phase:x, timer:0, height:fish ? 12 : 14
    };
  }
  return [
    animal('beetle',1,308),
    animal('runner',2,702,137,2),
    animal('kite',3,936,60),
    animal('fish',4,1350,174),
    animal('runner',5,1616,139,2),
    animal('fish',5,1756,174),
    animal('kite',6,2010,60),
    animal('kite',8,2420,51),
    animal('runner',9,2628,153,2),
    animal('runner',10,2906,139,2)
  ];
}

export function submerged(b) {
  return b.kind === 'fish' && b.y - b.height >= waterline;
}

const clamp = (b, x) => Math.min(b.right, Math.max(b.left, x));

export function moveEnemy(b, player, dt, t, fx) {
  if (!b.hp) return;
  const fish = b.kind === 'fish', bird = b.kind === 'kite';
  const dx = player.x - b.x;
  b.timer = Math.max(0, b.timer - dt);
  if (b.state === 'patrol') {
    const wave = t * (fish ? 1.25 : 2.1) + b.phase;
    b.x = b.home + Math.sin(wave) * (fish ? 57 : b.kind === 'beetle' ? 24 : 12);
    b.facing = Math.sign(Math.cos(wave)) || 1;
    if (bird) b.y = b.floor - 73 + Math.sin(wave * 2) * 7;
    if (fish) b.y = waterline + 18 + Math.sin(wave * 3) * 3;
    if (b.kind === 'beetle' || b.timer || Math.abs(dx) > (bird ? 115 : 103)) return;
    b.state = 'warning';
    b.facing = Math.sign(dx) || -1;
    b.timer = bird ? .52 : .4;
    b.fromX = b.x;
    b.fromY = b.y;
    // Kites intercept a moving player, but won't turn mid-dive.
    if (bird) b.aim = clamp(b, player.x + player.vx * .84);
    return;
  }
  if (b.state === 'warning') {
    if (b.timer) return;
    b.state = 'attack';
    b.timer = bird ? .4 : fish ? 1 : .85;
    if (fish) {
      b.vy = -277;
      fx.burst(b.x,waterline,9,'#affff7');
    }
  }
  if (b.state === 'attack') {
    if (bird) {
      const dive = 1 - b.timer / .4;
      b.x = b.fromX + (b.aim - b.fromX) * dive;
      b.y = b.fromY + (b.floor - 6 - b.fromY) * dive * dive;
      if (b.timer) return;
    } else if (fish) {
      b.vy += 570 * dt;
      b.y += b.vy * dt;
      b.x = clamp(b,b.x + b.facing * 64 * dt);
      if (b.y < waterline + 18) return;
      fx.burst(b.x,waterline,10,'#affff7');
    } else {
      const target = b.x + b.facing * 191 * dt;
      b.x = clamp(b,target);
      if (b.x === target && b.timer) return;
      fx.burst(b.x,b.y,5,'#ffe6a6');
    }
    b.state = 'return';
    b.timer = bird ? .95 : 1.25;
  }
  // Swim, climb or walk back to the starting patrol without teleporting.
  const dxHome = b.home - b.x;
  b.facing = Math.sign(dxHome) || b.facing;
  b.x += Math.sign(dxHome) * Math.min(Math.abs(dxHome), dt * (bird ? 114 : fish ? 82 : 47));
  if (bird) b.y = b.floor - 73 + 67 * (b.timer / .95) ** 2;
  if (fish) b.y = waterline + 18;
  if (!b.timer && Math.abs(dxHome) < 1) {
    b.state = 'patrol';
    b.phase = -t * (fish ? 1.25 : 2.1);
    b.timer = .42;
  }
}
