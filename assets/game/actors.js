import { waterline } from './wildlife.js';

// Pixel grid shared by the trail markers, critters and the player's equipment.
const ink = '#37223f', cream = '#fff4c7', gold = '#ffbf51', mint = '#66ffe1', red = '#ff6260';
const colors = {
  k: ink, w: cream, g: gold, m: mint, r: red, a: '#da7643', t: '#158e91',
  s: '#9da3ba', b: '#27557a', v: '#524477', p: '#bb7ad8', l: '#adebf4', h: '#96394e'
};
const bug = [
  '.............k....k..',
  '......kkkkkk..k..k...',
  '....kkpppppvkkkkk....',
  '...kplpppvvvkwwwkk...',
  '..kppppvvvkkwkkwwk...',
  '.kpvvvkvvkkwwkkwkkk..',
  '.kvvvvkvvkkwwwwwkrk..',
  'kvvvvkvvkkkkkkkkkkk..',
  'kggggggggkkvvvvvvk...',
  '.kaaaaaaakkkkkkkk....',
  '..kkkkkkkkkkkkk......'
];
const runner = [
  '...............kk..kk..',
  '..............kgkkkgk..',
  '..........k..kawwwwwkk.',
  '.......k.kgkkarrrwwwwk.',
  '......kgkgarrrrwwwkkwk.',
  '...kkkgarrrraarwwwkkwkk',
  'kkkaraarrraaaahhaaaaaak',
  'khaaaahawwwwwwwkrrrrkk.',
  '.kkkkkkahhhhwwwwkkkk...',
  '.......kkkkkkkkk.......'
];
const kite = [
  '.........kkk.........',
  '........krak..kk.....',
  '.....kkkkrakkkak.....',
  '....kvbvvvrrraaakk...',
  '...kvbbbvvvkkwwwkk...',
  'kkkvbbbbvvwwrkkwwk...',
  'kvvvbbvvvwwwrkkwgkk..',
  '.kkvvvvvvvwwwwgggggk.',
  '..kksvvvvvwwwwkkggk..',
  '....kkksvvvwwk..kk...',
  '.......kkkkkk........',
  '........kgkgk........'
];
const fish = [
  '..........kkk........',
  '........kkgrk........',
  'kk....kkrrrakkk......',
  'kgk..krwrrgggggkk....',
  'kgrkkrrwrgggwwwgk....',
  '.krrkggrgggwkkwwk....',
  '.kgrkggrgakwkkwwkk...',
  'kgrkkgggaaawwwwkrk...',
  'kgk..kwwwwwwwwwkk....',
  'kk....kkwwwkkgk......',
  '........kkkk.k.......'
];
const wing = [
  '.........kkk', '.......kkmwk', '.....kkmmwmk', '....kmmwwmk.',
  '...kmtwmmtk.', '..kmmwttkk..', '..kmwtkk....', '.kmwmk......',
  '.kwkk.......', 'kwk.........', 'kk..........'
];
const heart = [
  '..kkk.kkk..', '.krrrkhhhk.', 'krwrrrrrrhk', 'krwrrrrrrhk',
  'krrrrrrrrhk', '.krrrrrrhk.', '..krrrrhk..', '...krrhk...', '....khk....', '.....k.....'
];
const emptyHeart = [
  '..kkk.kkk..', '.ksssksssk.', 'kswwssssssk', 'kswsssssssk',
  'ksssssssssk', '.ksssssssk.', '..ksssssk..', '...ksssk...', '....ksk....', '.....k.....'
];
const bow = [
  '..kk........', '..kgkk......','..kkggkk....', '..k.kkaak...',
  '.k.....kgk..', '.k......kgk.', 'k........ktk','k........kmk',
  'k........ktk','.k......kgk.', '.k.....kgk..','..k.kkaak...',
  '..kkggkk....','..kgkk......', '..kk........'
];
const pip = [
  '..kk........kk..','..kmkk....kkmk..','..ktmmkkkkmmtk..',
  '..ktmmmmmmmmtk..','.ktwwwwttwwwwtk.','.kmwkkwggwkkwmk.',
  '.ktwkkwggwkkwtk.', '..ktwwwwwwwwtk..','..kbtwwwwwwtbk..',
  '...kbtmtmtbbk...', '....kkbbbbkk....','......kkkk......'
];
const sol = [
  '.kk..........kk.', '.kgk........kgk.', '.kgakk....kkagk.',
  '.kgwwkkkkkkwwgk.', '..kaggggggggak..','..kggggwwggggk..',
  '.kagkkgwwgkkgak.', '.kwwkkwkkwkkwwk.', '..kwwwwwwwwwwk..',
  '...kkawwwggkk...', '.....kkkkkk.....'
];

export function createActors(ctx, reduced) {
  const round = Math.round;
  function rect(x,y,w,h,color) {
    ctx.fillStyle = color;
    ctx.fillRect(round(x),round(y),w,h);
  }
  function sprite(rows,x,y) {
    rows.forEach((row,j) => {
      for (let i=0; i<row.length; i++) {
        if (row[i] !== '.') rect(x+i,y+j,1,1,colors[row[i]]);
      }
    });
  }
  function orb(x,y,type) {
    const warm = type === 'Sol';
    const main = warm ? gold : mint;
    rect(x-4,y-6,9,13,ink);
    rect(x-6,y-4,13,9,ink);
    rect(x-5,y-3,11,7,warm ? '#c95440' : '#1d717f');
    rect(x-3,y-5,7,11,warm ? '#e68135' : '#25b9b1');
    rect(x-4,y-3,8,5,main);
    rect(x-3,y-3,3,2,'#ffffff');
    rect(x-1,y-4,2,2,'#ffffff');
    for (let i=0; i<4; i++) {
      rect(x-9+i*5,y+3-i*2,5,2,ink);
      rect(x-9+i*5,y+3-i*2,5,1,cream);
    }
  }
  function ally(friend,t) {
    const x = round(friend.x), y = round(friend.y);
    const flap = Math.sin(t*18)>0;
    for (const dir of [-1,1]) {
      for (let i=0; i<4; i++) {
        rect(x + (dir>0?7+i:-9-i), y + (flap?-i:i), 3, 4, ink);
        rect(x + (dir>0?7+i:-8-i), y + (flap?-i:i)+1, 2, 2, cream);
      }
    }
    sprite(friend.type === 'Sol' ? sol : pip,x-8,y-6);
  }
  function crawler(b,t,night) {
    if (!b.hp) return;
    ctx.save();
    ctx.translate(round(b.x),b.y);
    ctx.scale(b.facing * (b.boss?2:1),b.boss?2:1);
    if (b.hit && !reduced) ctx.globalAlpha = .55;
    const roll = b.state === 'rolling';
    if (roll) {
      rect(-8,-14,16,12,ink);
      rect(-6,-16,12,16,ink);
      rect(-7,-13,14,10,colors.v);
      rect(-5,-15,10,14,colors.v);
      for (let i=0; i<12; i++) {
        const a = i * Math.PI / 6 + t * 10;
        rect(Math.cos(a)*6-1,Math.sin(a)*6-9,2,2,i%3 ? colors.p : night ? mint : gold);
      }
      rect(-3,-11,6,6,ink);
      rect(-2,-10,4,4,night ? mint : gold);
    } else {
      const tired = b.state === 'resting';
      const charge = b.state === 'warning';
      for (let i=0; i<3; i++) {
        const leg = -8 + 6*i;
        rect(leg,-5,2,4,ink);
        rect(leg + (Math.sin(t*18+i*3)>0 ? 0 : -2),-2,4,2,ink);
      }
      if (charge || tired) ctx.translate(0,2);
      sprite(bug,-10,-14);
      if (b.boss) {
        for (const x of [-6,-1,4]) {
          rect(x-1,-16,3,4,ink);
          rect(x,-17,1,4,gold);
        }
        if (charge) {
          rect(-1,-26,4,8,ink);
          rect(0,-25,2,4,red);
          rect(0,-20,2,1,cream);
          for (let i=0;i<3;i++) {
            const x = 14 + 6*i;
            rect(x,-5,2,2,red);rect(x+2,-3,2,2,red);rect(x,-1,2,1,red);
          }
        }
        if (tired) {
          rect(-7,-10,8,4,red);
          rect(-5,-12,4,8,cream);
          for (let j=0;j<3;j++) {
            const x = 9*Math.sin(t*3+j*2);
            rect(x-1,-21,3,1,gold); rect(x,-22,1,3,cream);
          }
        }
      }
    }
    ctx.restore();
  }
  function hunter(b,t) {
    if (!b.hp) return;
    const attack = b.state === 'attack', warning = b.state === 'warning';
    ctx.save();
    ctx.translate(round(b.x),round(b.y));
    ctx.scale(b.facing,1);
    if (b.hit && !reduced) ctx.globalAlpha = .55;
    if (warning) {
      const y = b.kind === 'fish' ? -34 : -28;
      rect(-2,y,5,11,ink);
      rect(-1,y+1,3,6,red);
      rect(-1,y+8,3,2,cream);
      if (b.kind === 'kite') {
        const aim = round((b.aim-b.x)*b.facing);
        const ground = b.floor-round(b.y)-3;
        rect(aim-9,ground,18,3,ink);
        rect(aim-8,ground,16,2,red);
        rect(aim-2,ground-1,4,3,cream);
      }
    }
    if (b.kind === 'fish') {
      sprite(fish,-10,-11);
      if (!attack) {
        for (let i=0;i<4;i++) {
          const size = warning ? 3 : 1;
          rect(-12-i*3,-6+(i%2)*4-round((t*13+i*4)%9),size,size,'#cffbff');
        }
      }
    } else if (b.kind === 'kite') {
      sprite(kite,-10,-13);
      const flap = attack ? -1 : Math.sin(t * (warning ? 23 : 13));
      for (let i=0;i<6;i++) {
        const x = -3-i*2, y = -11+round(flap*i*2);
        rect(x,y,4,9-i,ink);
        rect(x+1,y+1,2,7-i,colors.v);
        rect(x,y+1,2,2,i>3?gold:colors.p);
      }
      if (attack) {
        rect(-15,-18,2,6,cream);
        rect(-10,-22,1,5,gold);
      }
    } else {
      const stride = Math.sin(t*(attack ? 34 : 18)) > 0 ? 2 : -2;
      for (const i of [-1,1]) {
        rect(i*5,-6,3,5,ink);
        rect(i*(5+stride)-1,-2,6,2,ink);
      }
      sprite(runner,-12,warning?-12:-14);
      if (b.hp > 1) {
        rect(-4,-11,6,6,ink);
        rect(-3,-10,4,4,colors.t);
        rect(-3,-10,3,1,mint);
      }
      if (attack) {
        for (let i=0;i<4;i++) rect(-16-i*4,-2-round((t*30+i*4)%8),5,2,cream);
      }
    }
    ctx.restore();
  }
  function lagoon(gap,night,t) {
    const w = gap.right - gap.left;
    const y = waterline;
    const hues = night ? ['#55d6d4','#237596','#22456f','#222f5b'] : ['#aeffee','#35cdca','#239cb7','#296c94'];
    for (let i=0; i<4; i++) rect(gap.left,y+[0,2,9,23][i],w,36,hues[i]);
    for (let i=0; i<34; i++) {
      const x = gap.left + 4 + (i*61)%(w-20);
      const depth = i*13%33;
      rect(x+Math.sin(t*2+i)*4,y+depth,4+(i*31)%9,1,depth<9?cream:hues[1]);
    }
    for (const side of [gap.left+3,gap.right-13]) {
      for (let i=0; i<6; i++) {
        const h = 6+i*9%17;
        rect(side+i*2,y-h,2,h,colors.t);
        if (i%2) rect(side+i*2,y-h,2,3,gold);
      }
    }
  }
  function raft(l) {
    const x = round(l.x), y = l.y;
    rect(x,y,l.w,9,ink);
    rect(x+1,y+1,l.w-2,3,mint);
    rect(x+2,y+4,l.w-4,4,'#ae613e');
    for (let i=4;i<l.w-4;i+=9) {
      rect(x+i,y+4,6,2,'#f1b75c');
      rect(x+i+6,y+1,1,6,ink);
    }
    for (const a of [x+12,x+l.w-12]) {
      rect(a-3,y-1,7,10,ink);
      rect(a-2,y,5,8,gold);
      rect(a,y,1,8,'#98554a');
    }
    for (const a of [x-4,x+l.w-5]) rect(a,y+8,8,2,cream);
  }
  function crossing(gap, night, t) {
    const {left, right, center, top, light} = gap;
    const time = reduced ? 0 : t;
    if (light > 0) {
      const warning = light < .8;
      for (let i=0; i<10; i++) {
        const x = center - 40 + i*8;
        rect(x,top,8,5,colors.b);
        rect(x,top,8,2,warning ? gold : cream);
        rect(x+1,top+2,6,2,warning ? red : mint);
      }
      rect(center-40,top+6,round(80*light/3),1,mint);
    }
    if (night) {
      for (let i=0; i<14; i++) {
        const x = center + (i%7-3)*13 + 4*Math.cos(i+time*2);
        const y = top - (i<7 ? 8 : 33) + 7*Math.sin(i*5+time*2.3);
        rect(x-2,y-2,6,6,'#59ffba28');
        rect(x-1,y-1,4,4,'#59ffc755');
        rect(x,y,2,2,i%3 ? mint : cream);
      }
    } else {
      for (let x=left+20; x<right-10; x+=38) {
        const y = top + 30 - (time*34 + x*3) % 72;
        const drift = x + 4*Math.sin(y/8);
        rect(drift,y,1,10,'#fff0a297');
        for (let i=0; i<4; i++) {
          rect(drift-i,y+i,1,2,cream);
          rect(drift+i,y+i,1,2,cream);
        }
        rect(drift+9,y-9,1,4,'#fff7bea1');
        rect(drift-10,y+16,2,2,gold);
      }
    }
  }
  function landscape(run,t) {
    const bob = reduced ? 0 : round(2*Math.sin(t*4));
    for (const gap of run.crossings) {
      if (gap.pool) lagoon(gap,run.night,reduced ? 0 : t);
      crossing(gap,run.night,t);
    }
    for (const l of run.ferries) raft(l);
    for (const o of run.orbs) if (!o.used) orb(o.x,o.y+bob,o.type);
    if (!run.wind) sprite(wing,run.feather.x-6,run.feather.y-30+bob);
    if (!run.armed) sprite(bow,run.bow.x-6,run.bow.y-31+bob);
    for (const {x,y} of [run.feather,run.bow]) {
      rect(x-8,y-5,16,5,ink);
      rect(x-6,y-7,12,5,colors.b);
      rect(x-5,y-7,10,1,mint);
    }
    for (const [x,y] of [[422,126],[1220,136],[1628,124],[2648,138]]) {
      for (const d of [0,6]) {
        for (let i=0; i<4; i++) {
          rect(x+i+d-2,y-5+i,5,11-2*i,ink);
        }
        for (let i=0;i<4;i++) rect(x+i+d,y-4+i,2,9-2*i,mint);
      }
    }
    if (run.burrow) {
      rect(0,131,13,20,ink);
      rect(0,129,10,3,ink);
      sprite(pip,-3,137+bob);
    }
    const bell = run.bell;
    rect(bell.x,0,1,bell.y-5,'#643b51');
    rect(bell.x-5,bell.y-6,11,10,ink);
    rect(bell.x-7,bell.y+2,15,4,ink);
    rect(bell.x-4,bell.y-5,9,9,run.rang?mint:gold);
    rect(bell.x-2,bell.y-4,2,5,cream);
    rect(bell.x-6,bell.y+3,13,2,run.rang?mint:gold);
    rect(bell.x-1,bell.y+6,3,2,ink);
    // A windsock marks the exact start of the chase.
    rect(2220,103,3,48,ink);
    for (let i=0;i<6;i++) {
      rect(2223+i*5,104+i+Math.sin(t*6+i)*2,5,13-i,i%2?cream:red);
    }
    if (run.boss.hp) {
      const x = run.gate;
      rect(x-4,90,10,61,ink);
      rect(x-2,92,5,58,colors.a);
      for (let i=0;i<6;i++) rect(x-3,97+9*i,8,4,gold);
      rect(x-9,84,20,14,ink);
      rect(x-4,81,10,9,ink);
      rect(x-2,83,6,4,cream);
      rect(x-6,87,14,9,gold);
      rect(x,89,3,5,ink);
    }
    for (const b of run.enemies) {
      if (b.x < run.view - 40 || b.x > run.view + ctx.canvas.width + 40) continue;
      if (b.kind === 'beetle') crawler(b,t,run.night);
      else hunter(b,t);
    }
    crawler(run.boss,t,run.night);
  }
  // Project each pixel onto the direction of travel. Integer cells keep the
  // same sharp edges as the rest of the scene even at shallow angles.
  function lightArrow(s) {
    if (!reduced) {
      for (let i=8; i<=s.trail.length; i+=5) {
        const [x,y] = s.trail[s.trail.length-i];
        rect(x,y,i===8 ? 3 : 2,1,i===8 ? '#effff0e0' : '#9affe4aa');
      }
    }
    const speed = Math.hypot(s.vx, s.vy);
    const dx = s.vx / speed, dy = s.vy / speed;
    function dot(along, side, color) {
      rect(s.x + along*dx - side*dy, s.y + along*dy + side*dx, 1, 1, color);
    }
    for (let i=-15; i<=0; i++) {
      dot(i,-1,colors.b);
      dot(i,1,colors.b);
      dot(i,0,cream);
    }
    for (let j=-2; j<=2; j++) {
      dot(-13-Math.abs(j),j,gold);
      dot(-12-Math.abs(j),j,gold);
      for (let i=-4; i<=-Math.abs(j); i++) dot(i,j,mint);
    }
    dot(-1,0,cream);
    dot(0,0,cream);
  }
  function effects(run,t) {
    const p = run.player;
    if (p.swimming) {
      rect(p.x-12,waterline,25,10,'#349aaa99');
      rect(p.x-16,waterline,32,2,'#e1fff3');
      rect(p.x-20,waterline+3,10,1,mint);
      rect(p.x+6,waterline+3,14,1,mint);
    }
    if (run.toss) orb(run.toss.x,run.toss.y,run.toss.type);
    if (run.buddy) ally(run.buddy,t);
    for (const s of run.bolts) {
      if (s.target) {
        rect(s.x-4,s.y-1,9,3,s.type==='Sol'?gold:mint);
        rect(s.x-1,s.y-4,3,9,cream);
      } else {
        lightArrow(s);
      }
    }
    if (p.dash) {
      for (let i=0;i<5;i++) {
        const w = 13 + i%3*9;
        rect(p.x - (p.facing===1?w+3:-3),p.y-21+i*4,w,2,i%2?cream:mint);
      }
    }
    if (p.gliding) {
      for (const side of [-1,1]) {
        for (let i=0; i<4; i++) {
          const x = p.x + side*(15+2*i);
          rect(x-2,p.y-14-2*i,5,3,cream);
          rect(x-2,p.y-11-2*i,5,1,gold);
        }
      }
    }
    if (p.draw) {
      ctx.save();
      ctx.translate(round(p.x),round(p.y));
      ctx.scale(p.facing,1);
      sprite(bow,8,-19);
      ctx.restore();
    }
  }
  function hud(run,t,width) {
    const p = run.player;
    if (run.storm !== null) {
      const edge = Math.max(3,round(run.storm-run.view));
      for (let i=0;i<48;i++) {
        const offset = round(4*Math.sin(i*.34+t*3)+3*Math.sin(i*1.6-t*4));
        rect(0,i*4,edge+offset+10,4,'#ffaa6755');
        rect(0,i*4,edge+offset+4,4,'#e27946');
        rect(0,i*4,edge+offset-1,4,'#973f46');
        rect(0,i*4,edge+offset-7,4,'#672e47');
        if (!reduced && i%3===0) {
          rect(edge+(t*86+i*29)%75,i*4,3+(i%7),1,'#ffe6b6');
        }
      }
    }
    for (let i=0;i<3;i++) sprite(i<p.hearts ? heart : emptyHeart, 9+i*14, 9);
    if (run.wind) {
      ctx.globalAlpha = p.charged ? 1 : .35;
      sprite(wing,54,8);
      ctx.globalAlpha = 1;
    }
    if (run.boss.hp && run.boss.state !== 'waiting') {
      const x = round(width/2)-29;
      for (let i=0;i<6;i++) {
        const dx = x+i*10;
        rect(dx+1,10,6,8,ink);
        rect(dx,11,8,6,ink);
        rect(dx+1,12,6,4,i<run.boss.hp ? gold : colors.v);
        rect(dx+2,11,4,6,i<run.boss.hp ? gold : colors.v);
        if (i<run.boss.hp) rect(dx+2,11,4,1,cream);
      }
      const bossX = run.boss.x - run.view;
      if (bossX < 0 || bossX > width) {
        const dir = bossX < 0 ? 1 : -1;
        for (let j=0; j<6; j++) {
          const left = (dir === 1 ? 4 : width - 5) + dir*j;
          rect(left,132-j,2,2*j+3,ink);
          if (j>0) rect(left,133-j,1,2*j+1,gold);
        }
      }
    }
  }
  return {landscape,effects,hud};
}
