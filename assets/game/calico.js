const dayFur = {
  k: '#302035', w: '#fff9e8', s: '#edc59e', p: '#fa9286', f: '#834350',
  b: '#12606d', t: '#47dfc6', a: '#ffbf53', r: '#ab4c30', o: '#f28a40',
  d: '#504061', g: '#8a7090', e: '#44bda5'
};
const nightFur = {
  k: '#151625', w: '#c8c6cf', s: '#9593ac', p: '#c68a93', f: '#764052',
  b: '#214862', t: '#62aba8', a: '#e9ad66', r: '#98513d', o: '#c57e52',
  d: '#56526b', g: '#817a92', e: '#7cbeaf'
};
export function catColors(dusk, light = dayFur, dark = nightFur) {
  if (dusk <= 0) return light;
  if (dusk >= 1) return dark;
  const shades = {};
  for (const key in light) {
    const rgb = [1,3,5].map(i => {
      const day = parseInt(light[key].slice(i,i+2),16);
      const night = parseInt(dark[key].slice(i,i+2),16);
      return Math.round(day+(night-day)*dusk);
    });
    shades[key] = 'rgb(' + rgb.join(',') + ')';
  }
  return shades;
}
export const face = [
  '..kk............kk..',
  '..kok..........kdk..',
  '..kaok........kgdk..',
  '..kopokkkkkkkkgpdk..',
  '..koppowwwwwddppdk..',
  '..koooowwwwwwddddk..',
  '.kaooooowwwwddddddk.',
  '.kooowowwwwwwwddwdk.',
  '.koowwwwwwwwwwwwwwk.',
  'ksoowwwwkwkwwwwkwkwk',
  'kswwwwwwkkkwwwwkkkwk',
  'kwwwwwppkekwwwwkekwk',
  '.kswwppwwwwwffwwppk.',
  'kkkwwwwwwwwwwwwwwwkk',
  '..kkswwwwwwwwwwwwkk.',
  '....kkssssssssskk...',
  '......kkkkkkkkk.....'
];
const coat = [
  '...kkkkkkkkkkkk..',
  '..kdddoowwwwwwwk.',
  '.kdddoowwrrwwwwk.',
  'kgddoowrrwwwookk.',
  'kddoowrrwwwwoook.',
  'kdoowrrwwwwwwwsk.',
  'koowrrwwwwwwwwsk.',
  'kowrrwwwwwwwssk..',
  '.kswwwwwwwsssk...',
  '..kkkkkkkkkkk....'
];
const bag = [
  '.kkkkkkkk.',
  'krraaaarrk',
  'kwwwwwwwwk',
  'kaswwwwsak',
  'kaassssaak',
  'krrraagrrk',
  '.krrrrrrk.',
  '..kkkkkk..'
];

export function sprite(ctx, rows, x, y, colors = dayFur) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === '.') continue;
      ctx.fillStyle = colors[row[i]];
      ctx.fillRect(x + i, y + j, 1, 1);
    }
  });
}

export function drawCat(ctx, t, p, gold, fur = dayFur) {
  const round = Math.round;
  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  const airborne = !p.grounded;
  const running = !airborne && Math.abs(p.vx) > 8;
  const phase = Math.floor(t * 16) % 8;
  const bob = airborne ? 1 : running ? [0,1,2,1,0,1,2,1][phase] : Math.sin(t*3) > .5 ? 1 : 0;
  const motion = airborne || running;
  const scarf = gold ? fur.a : fur.t;
  const shade = gold ? fur.r : fur.b;
  ctx.save();
  ctx.translate(round(p.x), round(p.y));
  ctx.scale(p.facing,1);

  const tail = [];
  for (let i=0; i<=17; i++) {
    const u = i/17;
    const bend = Math.sin(t * (motion ? 10 : 3) - 3*u);
    const x = motion ? -7 - 15*u : -7 - 10*Math.sin(u*2.15) + bend*u*2;
    const y = -7 - bob - (motion ? 3*u + 2.5*bend*u : 12*u*u + 2*u*bend);
    tail.push([round(x), round(y)]);
  }
  for (const [x,y] of tail) rect(x-2,y-2,5,5,fur.k);
  tail.forEach(([x,y],i) => {
    rect(x-1,y-1,3,3,i>14 ? fur.w : i>10 || i===6 ? fur.d : fur.o);
  });

  // Feet swing in opposing pairs. The far paws are in the shadow of the coat.
  function paw(x,offset,lift,far) {
    const end = x + offset;
    const base = -3 - lift;
    rect(x-2,-8-bob,5,5,fur.k);
    rect(Math.min(x,end)-2, base-2, Math.abs(offset)+5,4,fur.k);
    rect(end-2,base,6,3,fur.k);
    rect(x-1,-7-bob,3,4,far ? fur.f : fur.o);
    rect(Math.min(x,end)-1,base-1,Math.abs(offset)+3,2,far ? fur.f : fur.s);
    rect(end-1,base,4,2,far ? fur.s : fur.w);
  }
  const reach = running ? [3,4,3,1,-1,-3,-4,0][phase] : 0;
  const lift = running ? [0,1,2,3,3,1,0,0][phase] : 0;
  paw(-3,airborne ? -2 : reach,airborne ? 4 : lift,true);
  paw(5,airborne ? 2 : -reach,airborne ? 3 : 3-lift,true);
  paw(-6,airborne ? -4 : -reach,airborne ? 3 : running ? 3-lift : 0,false);
  paw(3,airborne ? (p.vy>0 ? 3 : 1) : reach,airborne ? 2 : lift,false);

  ctx.translate(0,-bob);
  sprite(ctx,coat,-9,-14,fur);
  // Scarf, satchel strap and the sealed envelope in its pocket.
  for (let i=0;i<11;i++) {
    const y = -14 + round(Math.sin(t*10-i*.42)*(motion?1.5:.5)) + (motion ? 0 : Math.floor(i*.36));
    rect(-6-i,y,2,4,fur.k);
    rect(-6-i,y+1,2,2,i<8 ? scarf : shade);
  }
  rect(-6,-15,14,5,fur.k);
  rect(-5,-14,12,3,shade);
  rect(-5,-14,11,2,scarf);
  rect(4,-12,2,2,fur.a);
  sprite(ctx,bag,-10,-11,fur);

  const headX = motion ? -6 : -8;
  const headY = p.dash ? -28 : -30;
  sprite(ctx,face,headX,headY,fur);
  if (p.dash || p.asleep || t % 4.1 > 3.95) {
    for (const x of [8,15]) {
      rect(headX+x,headY+9,3,4,fur.w);
      rect(headX+x,headY+11,3,1,fur.k);
    }
  }
  ctx.restore();
}
