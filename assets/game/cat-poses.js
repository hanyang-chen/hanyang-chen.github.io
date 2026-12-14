import { catColors, face, sprite } from './calico.js';

const haunch = [
  '.......kkkkkkkkkk....',
  '....kkkoowwwwwwwwkk..',
  '..kkdoooowwwwwwwwwkk.',
  '.kgddooowwwwwwwwwwsk.',
  'kgdddoowwwwwwwwwwwsk.',
  'kdddoowwwwwwwwwwwwsk.',
  'kdooowwwwwwwwwwwwssk.',
  'kooowwwwwwwwwwwwsssk.',
  'kowwwwwwwwwwwwwsssk..',
  '.kswwwwwwwwwwssssk...',
  '..kkssssssssskkkk....',
  '....kkkkkkkkk........'
];
const heart = ['.rr.rr.', 'rpppppr', 'rpppppr', '.rpppr.', '..rpr..', '...r...'];
const forward = [
  ...face.slice(0,9),
  'kswwwkwkwwwwkwkwwwsk',
  'kswwwkkkwwwwkkkwwwsk',
  'kwwppkekwwwwkekppwwk',
  '.ksppwwwwffwwwwppsk.',
  ...face.slice(13)
];
const round = Math.round;

// All poses pivot at the paws. Keep the fur markings and scarf from the game.
export function drawVisitor(ctx, cat) {
  const { clock, stride, facing, dusk, gold, pose, elapsed, duration, pet } = cat;
  const fur = catColors(dusk);
  const gait = cat.walk;
  const pivot = Math.sin(cat.turn*Math.PI/.34);
  const front = pivot>.7;
  const amount = Math.min(1,elapsed*3.5,(duration-elapsed)*3.5);
  const stretch = pose === 'stretch' ? amount : 0;
  const loaf = cat.loaf;
  const grooming = pose === 'wash';
  const lick = grooming ? Math.max(0, Math.sin(elapsed*8))*amount : 0;
  const lift = pose === 'wave' ? amount : grooming ? amount*.8 : 0;
  const breath = Math.sin(clock*(loaf > .5 ? 2.4 : 3.1));
  const bob = round(gait*Math.cos(stride*2) + (1-gait)*.55*breath);
  const shoulder = round(8*loaf+4*gait+7*stretch+2*lick+cat.crouch*4);
  const neck = round(6*gait+7*stretch+3*loaf);
  const rump = round(4*loaf-3*stretch);
  function rect(x,y,w,h,color) {
    ctx.fillStyle = color;
    ctx.fillRect(round(x),round(y),w,h);
  }
  ctx.clearRect(0,0,64,44);
  ctx.save();
  ctx.translate(32,44);
  ctx.scale(facing,1);

  // The base of the tail follows the hips. Its tip lags behind the sweep.
  const tail = [];
  for (let i=0;i<=20;i++) {
    const u = i/20;
    const flick = Math.sin(clock*2.2-u*3)*u*u;
    const curl = (1-gait)*(1-stretch);
    const x = -8-u*15+flick*3+curl*(5*u-6*Math.sin(u*2.85));
    const y = -6-12*u*u+Math.sin(u*5)*2+flick*3+curl*8*u;
    tail.push([round(x*(1-pivot*.85)),Math.min(-3,round(y))]);
  }
  for (const [x,y] of tail) rect(x-2,y-2,5,5,fur.k);
  tail.forEach(([x,y],i) => rect(x-1,y-1,3,3,i>=17 ? fur.w : i>=13 || i===7 ? fur.d : fur.o));

  // Diagonal paws alternate. Stride phase comes from distance, including braking.
  function foot(x,phase,far,front) {
    const swing = stride+phase;
    const step = round(3*Math.sin(swing)*gait);
    const reach = front ? round(stretch*7) : 0;
    const rise = round(Math.max(0,Math.cos(swing))*gait*2);
    const toe = x+step+reach;
    rect(x-2,-8,5,7,fur.k);
    rect(x-1,-8,3,6,far?fur.f:fur.s);
    rect(Math.min(x,toe)-2,-4-rise,6+Math.abs(toe-x),4,fur.k);
    rect(Math.min(x,toe)-1,-3-rise,4+Math.abs(toe-x),2,far?fur.s:fur.w);
  }
  foot(-6,Math.PI,true,false);
  foot(6+neck,0,true,true);
  sprite(ctx,haunch,-12,-14+rump+bob,fur);
  rect(-3,-15+shoulder/2,10+neck,10-round(shoulder/2),fur.w);
  rect(-6,-6,12+neck,4,fur.k);
  rect(-6,-6,11+neck,3,fur.s);
  foot(-8,0,false,false);
  if (lift<.15) foot(2+neck,Math.PI,false,true);

  const hx = front ? -10 : -7+neck+round(cat.look*2);
  const hy = -28+shoulder-bob;
  const ribbon = gold ? fur.a : fur.t;
  const trim = gold ? fur.r : fur.b;
  for (let i=0;i<11;i++) {
    const y = hy+14+round(i*.24+Math.sin(clock*4-i*.42)*(.5+gait));
    rect(neck-4-i,y,2,4,fur.k);
    rect(neck-4-i,y+1,2,2,i<8?ribbon:trim);
  }
  rect(neck-5,hy+13,15,6,fur.k);
  rect(neck-4,hy+14,13,4,trim);
  rect(neck-4,hy+14,13,3,ribbon);
  rect(neck+5,hy+17,4,3,fur.k);
  rect(neck+6,hy+17,2,2,fur.a);
  sprite(ctx,front ? forward : face,hx,hy,fur);
  if (cat.ear > 0) {
    // Fold just the tip, leaving the base attached to the brow.
    ctx.clearRect(hx+1,hy-1,5,4);
    rect(hx,hy+2,5,2,fur.k);
    rect(hx+2,hy+3,2,1,fur.p);
  }
  if (cat.blink > 0 || loaf>.75 || lick>.25 || stretch>.5 || pet>.5) {
    for (const x of (front ? [5,12] : [8,15])) {
      rect(hx+x,hy+9,3,4,fur.w);
      rect(hx+x,hy+11,3,1,fur.k);
      if (pet>.5) rect(hx+x+1,hy+10,1,1,fur.k);
    }
  }
  if (lift>=.15) {
    const x = neck+2+round(lift*(grooming?6:9));
    const y = -3-round(lift*(grooming?8:9))+round(lick*2);
    for (const [r,color] of [[2,fur.k],[1,fur.s]]) {
      for (let i=0;i<=8;i++) {
        const u = i/8;
        rect((neck+2)*(1-u)+x*u-r,-7*(1-u)+y*u-r+Math.sin(u*Math.PI)*2,2*r+1,2*r+1,color);
      }
    }
    rect(x-2,y-3,6,6,fur.k);
    rect(x-1,y-2,4,4,fur.w);
    if (grooming && lick>.4) rect(x,y-4,2,3,fur.p);
    if (!grooming) rect(x,y,2,2,fur.p);
  }
  if (pet>0) sprite(ctx,heart,15,-24-round(4*(1-pet)),{r:fur.r,p:dusk>.5?'#ec9295':'#f46964'});
  ctx.restore();
}
