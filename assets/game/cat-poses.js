import { catColors, sprite } from './calico.js';

// Draw at the navigation icons' scale so eyes and whiskers stay on the pixel grid.
const daylight = {
  k:'#475c72', w:'#fffaf0', s:'#e5cbaa', p:'#eb9e85', o:'#e99459',
  d:'#72859a', t:'#60baa9', b:'#397b81', a:'#ffc168', r:'#bd6946'
};
const moonlight = {
  k:'#202431', w:'#d4d4da', s:'#a5a6b8', p:'#d4958c', o:'#cc8d63',
  d:'#768399', t:'#72b0b3', b:'#416580', a:'#e7ba79', r:'#ab6752'
};
const face = [
  '.kk..........kk.',
  '.kok........kdk.',
  '.kpokkkkkkkkpdk.',
  '.koopwwwwwddpdk.',
  '.kooowwwwwddddk.',
  'kooooowwwwwddddk',
  'koowwwwwwwwwwwdk',
  'kswwwwkkwwwwkkwk',
  'kwwwwwkkwwwwkkwk',
  'kwwwppwwwppwwwpk',
  '.kwwwwwwwwwwwwk.',
  '..kkswwwwwwwkk..',
  '....kkkkkkkk....'
];
const forward = [
  ...face.slice(0,7),
  'kswwkkwwwwkkwwsk',
  'kwwwkkwwwwkkwwwk',
  'kwppwwwppwwwppwk',
  ...face.slice(10)
];
const haunch = [
  '.....kkkkkkkkk..',
  '...kkoowwwwwwwk.',
  '..kdoowwwwwwwwwk',
  '.kddoowwwwwwwwsk',
  'kddoowwwwwwwwwsk',
  'kdoowwwwwwwwwssk',
  'koowwwwwwwwwssk.',
  'kswwwwwwwwsssk..',
  '.kssssssskkkk...',
  '..kkkkkkk.......'
];
const heart = ['.rr.rr.', 'rpppppr', 'rpppppr', '.rpppr.', '..rpr..', '...r...'];
const round = Math.round;

export function drawVisitor(ctx, cat) {
  const { clock, stride, facing, dusk, gold, pose, elapsed, duration, pet, loaf } = cat;
  const fur = catColors(dusk,daylight,moonlight);
  const gait = cat.walk;
  const pivot = Math.sin(cat.turn*Math.PI/.34);
  const front = pivot>.7;
  const amount = Math.min(1,elapsed*3.5,(duration-elapsed)*3.5);
  const stretch = pose === 'stretch' ? amount : 0;
  const grooming = pose === 'wash';
  const lick = grooming ? Math.max(0, Math.sin(elapsed*8))*amount : 0;
  const lift = pose === 'wave' ? amount : grooming ? amount*.8 : 0;
  const breath = Math.sin(clock*(loaf > .5 ? 2.4 : 3.1));
  const bob = round(gait*Math.cos(stride*2) + (1-gait)*.55*breath*(1-loaf));
  const shoulder = round(6*loaf+2*gait+5*stretch+2*lick+cat.crouch*3);
  const neck = round(5*gait+5*stretch+2*loaf);
  const rump = round(2*loaf-2*stretch);
  const curl = (1-gait)*(1-stretch);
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
  for (let i=0;i<=16;i++) {
    const u = i/16;
    const flick = Math.sin(clock*2.2-u*3)*u*u;
    const curl = (1-gait)*(1-stretch);
    const x = -6-u*11+flick*2+curl*(5*u-5*Math.sin(u*3.1))-loaf*4*u;
    const y = -6-9*u*u+Math.sin(u*5)*2+flick*2+curl*(6+6*loaf)*u;
    tail.push([round(x*(1-pivot*.85)),Math.min(-3,round(y))]);
  }
  for (const [x,y] of tail) rect(x-2,y-2,4,4,fur.k);
  tail.forEach(([x,y],i) => rect(x-1,y-1,2,2,i>=14 ? fur.w : i>=10 ? fur.d : fur.o));

  // Diagonal paws alternate. Stride phase comes from distance, including braking.
  function foot(x,phase,far,front) {
    const swing = stride+phase;
    const step = round(2*Math.sin(swing)*gait);
    const reach = front ? round(stretch*5) : 0;
    const rise = round(Math.max(0,Math.cos(swing))*gait*2);
    const toe = x+step+reach;
    rect(x-2,-6,4,5,fur.k);
    rect(x-1,-6,2,4,far?fur.d:fur.s);
    rect(Math.min(x,toe)-2,-3-rise,5+Math.abs(toe-x),3,fur.k);
    rect(Math.min(x,toe)-1,-2-rise,3+Math.abs(toe-x),1,far?fur.s:fur.w);
  }
  foot(-4,Math.PI,true,false);
  foot(5+neck,0,true,true);
  sprite(ctx,haunch,-9-round(curl*2),-12+rump,fur);
  rect(-3,-11,9+neck,7,fur.w);
  rect(-5,-5,10+neck,3,fur.k);
  rect(-5,-5,9+neck,2,fur.s);
  foot(-6,0,false,false);
  if (lift<.15) foot(1+neck,Math.PI,false,true);

  const hx = front ? -8 : -6+neck+round(cat.look*2);
  const hy = -22+shoulder-bob;
  const ribbon = gold ? fur.a : fur.t;
  const trim = gold ? fur.r : fur.b;
  for (let i=0;i<7;i++) {
    const y = hy+11+round(i*(.16*curl-.35*gait-.25*stretch)+Math.sin(clock*4-i*.42)*.65);
    rect(neck-3-i,y,2,3,trim);
    rect(neck-3-i,y+1,2,1,ribbon);
  }
  rect(neck-4,hy+10,12,5,trim);
  rect(neck-3,hy+11,10,3,ribbon);
  if (loaf<.8) rect(neck+4,hy+14,2,2,fur.a);
  sprite(ctx,front ? forward : face,hx,hy,fur);
  if (cat.ear > 0) {
    ctx.clearRect(hx+1,hy,3,3);
    rect(hx+1,hy+2,3,1,fur.k);
    rect(hx+1,hy+3,2,1,fur.p);
  }
  if (cat.blink > 0 || loaf>.75 || lick>.25 || stretch>.5 || pet>.5) {
    for (const x of (front ? [4,10] : [6,12])) {
      rect(hx+x,hy+7,2,2,fur.w);
      rect(hx+x,hy+8,2,1,fur.k);
      if (pet>.5) rect(hx+x+1,hy+7,1,1,fur.k);
    }
  }
  if (lift>=.15) {
    const x = neck+1+round(lift*(grooming?5:8));
    const y = -2-round(lift*(grooming?7:8))+round(lick*2);
    for (const [r,color] of [[2,fur.k],[1,fur.s]]) {
      for (let i=0;i<=7;i++) {
        const u = i/7;
        rect((neck+1)*(1-u)+x*u-r,-5*(1-u)+y*u-r+Math.sin(u*Math.PI)*2,2*r,2*r,color);
      }
    }
    rect(x-2,y-2,5,5,fur.k);
    rect(x-1,y-1,3,3,fur.w);
    if (grooming && lick>.4) rect(x,y-3,2,2,fur.p);
    if (!grooming) rect(x,y,1,1,fur.p);
  }
  if (pet>0) sprite(ctx,heart,11,-20-round(4*(1-pet)),{r:fur.r,p:dusk>.5?'#ec9295':'#f46964'});
  ctx.restore();
}
