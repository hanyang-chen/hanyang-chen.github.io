import { catColors, drawCat, sprite } from './calico.js';
import { createActors } from './actors.js';

// Original low-resolution artwork. Landscape layers are painted once per size/theme.
const day = {
  sky: ['#6fc4dc', '#93d8df', '#ffdfa2', '#ffaf73'], cloud: ['#fff7d8','#ffdeae'],
  distant: ['#e6957b','#ce7f78','#bc7173'], middle: ['#ffc17c','#ec8860','#c26058','#ac5562'],
  near: ['#ad5354','#873f53','#643653'], ground: ['#fff0b0','#ffbf65','#e7804d','#bb5150','#8e414b','#633043','#442941'],
  greens: ['#c9db80','#76b083','#317774','#285567'], flowers: ['#ef5060','#fff3a3']
};
const night = {
  sky: ['#19203f','#383c76','#97658f','#fb947c'], cloud: ['#846b9c','#665485'],
  distant: ['#a06a8e','#885987','#714d7d'], middle: ['#b57890','#915989','#734379','#583a72'],
  near: ['#70426b','#493564','#352951'], ground: ['#fed39c','#e3957c','#aa596c','#834365','#603258','#432851','#281e41'],
  greens: ['#aac989','#50988d','#34717a','#213e60'], flowers: ['#ff7378','#ffd67c']
};
const stamp = [
  '.kkkkkkkkkkkkkk.',
  'kwwwwwwwwwwwwwwk',
  'ksswwwwwwwwwwssk',
  'kwwsswwwwwwsswwk',
  'kwwwwssrrsswwwwk',
  'kwwwwwrparwwwwwk',
  'kwwwwwwrrwwwwwwk',
  'kwwsswwwwwwsswwk',
  'ksswwwwwwwwwwssk',
  'kssssssssssssssk',
  '.kkkkkkkkkkkkkk.'
];

export function createRenderer(canvas, reduced) {
  const screen = canvas.getContext('2d', { alpha: false });
  const actors = createActors(screen, reduced);
  const H = canvas.height;
  const round = Math.round;
  let ctx = screen, palette, layers, width, t;
  let seed;
  const random = n => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return Math.floor(seed / 4294967296 * n);
  };
  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(round(x), round(y), w, h);
  }
  function disc(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const dx = round(Math.sqrt(radius * radius - j * j));
      rect(x - dx, y + j, dx * 2 + 1, 1, color);
    }
  }
  function sky() {
    const gradient = ctx.createLinearGradient(0, 0, 0, 139);
    palette.sky.forEach((c, i) => gradient.addColorStop([0, .37, .75, 1][i], c));
    rect(0, 0, width, H, gradient);
    const x = round(width * .76);
    if (palette === night) {
      for (let i = 0; i < width / 3; i++) {
        rect(random(width), random(92), 1, 1, ['#ffe6b2','#ddd6ff','#b0aff6'][random(3)]);
      }
      disc(x, 41, 28, '#ffedb80d');
      disc(x, 41, 21, '#ffedb814');
      disc(x, 41, 15, '#fff2c5');
      // Carve a crescent out of the moon.
      for (let j = -13; j <= 13; j++) {
        const dx = round(Math.sqrt(169 - j * j));
        rect(x + 6 - dx, 36 + j, dx * 2 + 1, 1, gradient);
      }
    } else {
      disc(x, 55, 45, '#fff5bb32');
      disc(x, 55, 34, '#fff5bb66');
      disc(x, 55, 25, '#fff8cc');
      rect(x - 23, 62, 47, 2, '#ffe598');
      rect(x - 21, 68, 43, 3, '#ffd68a');
      rect(x - 15, 74, 30, 3, '#ffcf84');
    }
    for (const [left, y, length] of [[-.07,40,64],[.21,24,49],[.32,65,75],[.56,57,33],[.85,33,83],[.74,71,48],[.1,75,32]]) {
      const x = round(left * width);
      const [lit, shade] = palette.cloud;
      rect(x, y, length, 2, lit);
      rect(x + 5, y + 2, length - 14, 2, shade);
      for (let j = 0; j < length / 3; j++) {
        const h = round(Math.sin(j * 3 / length * Math.PI) * length / 9) + random(3);
        rect(x + j * 3, y - h, 5, h + 1, lit);
      }
      rect(x - 7, y + 5, 12, 1, lit);
      rect(x + length - 4, y - 2, 13, 1, lit);
    }
  }

  // Broad, wind-cut aprons below the vertical sandstone towers.
  function tower(x, base, w, h, colors) {
    const [sun, stone, dark, deep = dark] = colors;
    const top = base - h;
    const left = x - (w >> 1);
    for (let j = 0; j < h; j += 2) {
      const spread = Math.max(0, j - h * .51);
      const foot = round(spread * spread / h * 4);
      const a = left - foot - Math.floor(j / 13);
      const b = left + w + foot + Math.floor(j / 16);
      const split = x - Math.floor(w / 7) + Math.floor(j / 8);
      rect(a, top + j, b - a, 2, dark);
      rect(a, top + j, split - a, 2, stone);
      rect(a, top + j, 2 + Math.floor(foot / 3), 2, sun);
      if (j % 14 < 4) rect(split, top + j, (b - split) >> 1, 2, stone);
      if (j % 18 < 6) rect(b - 4, top + j, 4, 2, deep);
    }
    rect(left + 2, top - 2, Math.max(3, w - 5), 2, stone);
    rect(left - 1, top + 1, w + 2, 2, sun);
    for (let i = 0; i < w / 2; i++) {
      const u = random(w);
      rect(left + u, top + 4 + random(h >> 2), random(3) + 1, random(h >> 1) + 3,
        u < w * .37 ? sun : random(2) ? deep : stone);
    }
    for (let i = 0; i < 12; i++) {
      rect(left - random(5), base - random(h >> 1), 3 + random(w), 1 + random(2), random(3) ? stone : dark);
    }
  }
  function horizon(far) {
    const colors = far ? palette.distant : palette.middle;
    const base = far ? 135 : 161;
    rect(0, base - 1, ctx.canvas.width, H - base + 1, colors[2]);
    for (let x = 0; x < ctx.canvas.width + 100; x += 50 + random(46)) {
      if (far) tower(x, base, 17 + random(30), 25 + random(26), colors);
      else tower(x, base, 22 + random(23), 24 + random(22), colors);
    }
    if (far) return;
    let group = 0;
    for (let x = 33; x < ctx.canvas.width + 120; x += 186 + random(65)) {
      const h = 80 + random(25);
      if (group % 3 === 1) {
        tower(x - 32, base, 7, h - 26, colors);
        tower(x - 15, base, 11, h - 15, colors);
        tower(x, base, 15, h - 4, colors);
        tower(x + 20, base, 7, h - 32, colors);
      } else if (group % 3 === 2) {
        tower(x - 25, base, 11, h - 31, colors);
        tower(x + 3, base, 54, h - 25, colors);
        tower(x + 43, base, 15, h - 39, colors);
      } else {
        tower(x - 19, base, 9, h - 21, colors);
        tower(x, base, 23 + random(11), h, colors);
        tower(x + 20, base, 9, h - 11, colors);
        tower(x + 35, base, 8, h - 36, colors);
      }
      group++;
    }
  }
  function balloon(x, y) {
    const stripe = palette === day ? '#e1684b' : '#df6e74';
    const trim = palette === day ? '#955057' : '#7d4d79';
    rect(x - 2, y + 11, 1, 6, trim);
    rect(x + 2, y + 11, 1, 6, trim);
    rect(x - 2, y + 17, 5, 3, trim);
    for (let j = -8; j <= 12; j++) {
      const r = j < 4 ? round(Math.sqrt(81 - j * j)) : 14 - j;
      rect(x - r, y + j, 2 * r + 1, 1, stripe);
      rect(x - round(.7 * r), y + j, Math.ceil(1.2 * r), 1, '#ffe1a1');
      rect(x - round(.3 * r), y + j, Math.ceil(.48 * r), 1, stripe);
    }
    rect(x - 3, y + 12, 7, 2, trim);
  }
  function foothills() {
    for (let x = 0; x < ctx.canvas.width; x += 3) {
      const y = 150 + round(7 * Math.sin(x / 18) + 10 * Math.cos(x / 44)) + random(3);
      rect(x, y, 3, H - y, palette.near[0]);
      if (random(26) === 0) cactus(x, y, .4, palette.near);
      rect(x, y + 12, 3, H - y, palette.near[1]);
      rect(x, 178 + round(7 * Math.cos(x / 26)) + random(3), 3, 24, palette.near[2]);
    }
  }
  function cactus(x, y, scale = 1, colors = palette.greens) {
    const [lit, main, shade] = colors;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scale, scale);
    rect(-4, -42, 8, 42, shade);
    rect(-3, -44, 6, 3, main);
    rect(-2, -45, 4, 44, main);
    rect(-3, -42, 2, 39, lit);
    rect(-13, -18, 10, 6, shade);
    rect(-15, -30, 6, 16, shade);
    rect(-14, -31, 4, 13, main);
    rect(-15, -29, 1, 13, lit);
    rect(-13, -18, 10, 2, main);
    rect(3, -23, 8, 5, shade);
    rect(9, -35, 6, 15, shade);
    rect(10, -36, 4, 14, main);
    rect(9, -34, 1, 12, lit);
    rect(3, -23, 8, 2, main);
    if (scale > .5) {
      rect(-2, -47, 5, 3, palette.flowers[0]);
      rect(0, -49, 2, 3, palette.flowers[1]);
      rect(-13, -33, 4, 3, palette.flowers[0]);
    }
    ctx.restore();
  }
  function grass(x, y, bloom) {
    const [light, leaf, dark] = palette.greens;
    for (let j = -2; j <= 2; j++) {
      const h = 2 + random(4);
      rect(x + j, y - h, 2, h, dark);
      rect(x + j * 2, y - h - 2, 2, h, leaf);
      rect(x + j * 3, y - h - 2, 2, 2, light);
    }
    if (bloom) {
      rect(x, y - 10, 1, 8, dark);
      rect(x - 2, y - 12, 5, 3, palette.flowers[0]);
      rect(x - 1, y - 13, 2, 3, palette.flowers[1]);
    }
  }
  function palm(x,y,lean) {
    const [lit,leaf,shade] = palette === day ? ['#b6db67','#48ab78','#267674'] : ['#60bb91','#347b78','#27526b'];
    const trunk = palette.ground;
    for (let i=0;i<12;i++) {
      const dx = x + lean * round(13*Math.sin(i/8));
      rect(dx-4,y-5-i*4,8,5,trunk[5]);
      rect(dx-3,y-5-i*4,5,3,trunk[3]);
      rect(dx-3,y-5-i*4,2,2,trunk[2]);
    }
    x += lean*13;
    y -= 46;
    for (const side of [-1,1]) {
      for (let j=0;j<3;j++) {
        const len = [10,16,11][j];
        for (let i=0;i<len;i++) {
          const u = i/len;
          const a=x+side*i*2, b=y+round((u*u-u)*[42,68,97][j]+u*[22,8,-9][j]);
          rect(a,b,4,8-(i%3===2?3:0),shade);
          rect(a,b-1,4,5,leaf);
          rect(a,b-1,4,2,lit);
        }
      }
      disc(x+4*side,y+4,4,trunk[5]);
      disc(x+4*side-1,y+3,3,trunk[3]);
    }
  }
  function dunes(x,y,w) {
    const sand = palette === day ? ['#ffdf8f','#fab75f','#de7847','#b45045'] : ['#df9a8c','#b96676','#954468','#6c355f'];
    for (let i=0;i<w;i+=2) {
      const d=(i+w*.2)%w/w;
      const top=y-6-round(22*(d<.5 ? 2*d : (2-2*d)**2));
      rect(x+i,top,2,y-top,d<.5?sand[1]:sand[2]);
      rect(x+i,top,2,2,sand[0]);
      rect(x+i,y,2,7,sand[1]);
      rect(x+i,y,2,2,sand[0]);
      const depth = round(9+3*Math.sin(i/14));
      for (let j=0;j<3;j++) rect(x+i,y+depth+j*8,2,7,sand[j+1]);
      if (i%10===0) rect(x+i,y+depth+3,3,1,sand[2]);
    }
  }
  function ledge(x, y, w, index) {
    const [rim, sand, clay, brick, red, wine, base] = palette.ground;
    rect(x + 4, y + 6, w - 8, H, base);
    for (let j = 0; j < H - y; j += 8) {
      let left = x + 2 + random(4);
      const right = x + w - 2 - random(4);
      while (left < right - 1) {
        const size = Math.min(9 + random(24), right - left);
        const pick = j < 16 ? [red, brick, brick, clay] : j < 32 ? [red, wine, brick] : [wine, red, base, base];
        const color = pick[random(pick.length)];
        rect(left, y + j, size - 1, 8, color);
        rect(left + 1, y + j, size - 2, 1, j < 18 ? clay : red);
        if (size > 8) rect(left + size - 5, y + j + 6, 4, 2, j < 20 ? red : wine);
        left += size;
      }
    }
    rect(x, y, w, 7, sand);
    rect(x, y, w, 2, rim);
    rect(x + 1, y + 6, w - 2, 3, clay);
    for (let i = 0; i < w - 6; i += random(7) + 5) {
      rect(x + i, y + 4, 2 + random(5), 1, random(2) ? rim : clay);
      rect(x + i + 1, y + 6, 2 + random(4), random(4) + 1, sand);
      rect(x + i, y + 9, 2 + random(4), 1 + random(5), random(2) ? clay : brick);
    }
    if (index === 0) {
      cactus(20, y, 1.1);
      // Wayfinding sign, pointing toward the next letter.
      ctx.save();
      ctx.translate(6, 0);
      rect(79, y - 24, 4, 24, wine);
      rect(80, y - 24, 1, 24, clay);
      for (let j = -6; j <= 6; j++) rect(69, y - 19 + j, 27 - Math.abs(j), 1, wine);
      rect(70, y - 24, 20, 11, brick);
      rect(70, y - 24, 20, 1, sand);
      rect(75, y - 20, 13, 3, '#fff6c8');
      for (let i = 0; i < 4; i++) rect(83 + i, y - 23 + i, 2, 9 - 2 * i, '#fff6c8');
      ctx.restore();
    } else if (index >= 4 && index <= 6) {
      palm(x+(index===6 ? 43 : w-66),y,index===5?-1:1);
      const [lit,leaf,shade] = palette.greens;
      for (let i=0;i<w-1;i+=3) {
        const h=6+random(7);
        rect(x+i,y,3,h,shade);
        rect(x+i,y,3,h-3,leaf);
        rect(x+i,y,3,2,lit);
        if (i%24===0) {
          grass(x+i,y,true);
          rect(x+i,y+h,2,10,leaf);
          rect(x+i-1,y+h+6,5,3,lit);
        }
      }
    } else if (index >= 7 && index <= 10) {
      dunes(x,y,w);
    } else if (w > 86) {
      cactus(x + w - 24, y, index % 2 ? .73 : 1);
    }
    grass(x + w - 10, y, index % 2 === 0);
    if (w > 57) grass(x + 10, y, index % 3 === 1);
    for (let i = 0; i < w / 21; i++) {
      rect(x + 4 + random(w - 12), y - 2, 2 + random(5), 2, clay);
    }
  }
  function mailbox(x, y, saved) {
    const dark = '#502f46';
    rect(x - 3, y - 22, 6, 22, dark);
    rect(x - 2, y - 22, 2, 22, '#dd9361');
    rect(x - 11, y - 17, 24, 3, dark);
    rect(x - 9, y - 30, 18, 13, dark);
    rect(x - 7, y - 32, 14, 2, dark);
    rect(x - 8, y - 29, 15, 10, '#b84150');
    rect(x - 7, y - 30, 13, 4, '#fa785b');
    rect(x - 8, y - 27, 6, 8, dark);
    rect(x - 7, y - 26, 4, 1, '#ffce80');
    rect(x + 4, y - 42, 2, 19, dark);
    rect(x + 6, y - 41, 10, 7, saved ? '#45e4bc' : '#f45350');
    rect(x + 6, y - 41, 10, 1, '#fff1b3');
    if (saved) sparkle(x + 11, y - 46, 2);
  }
  function office(x, y) {
    const gold = '#ffc255', cream = '#fff1bc';
    const dark = palette === night;
    const [edge, wood, beam, clay, wall, sun, tile, tileLit, blue, sill, glass] = dark
      ? ['#281e40','#613450','#98506a','#9e5768','#cb817b','#f4b082','#8d394f','#cc5b57','#194259','#3d8388','#ffb54e']
      : ['#482839','#844039','#b35a3c','#d68956','#ffcd87','#ffedb3','#c35336','#ff8950','#205061','#3d938e','#afe3da'];
    ctx.save();
    ctx.translate(x, y);
    function glow(a,b,r,color) {
      const light = ctx.createRadialGradient(a,b,0,a,b,r);
      light.addColorStop(0,color);
      light.addColorStop(1,'#ff993d00');
      rect(a-r,b-r,2*r,2*r,light);
    }
    // Flat adobe wings with timber vigas and an upper, stepped parapet.
    function adobe(a,b,w) {
      rect(a,b,w,-b,edge);
      rect(a+1,b+2,w-2,-b-3,clay);
      rect(a+2,b+2,w-7,-b-6,wall);
      rect(a+2,b+3,2,-b-8,sun);
      rect(a+1,b+3,w-2,3,clay);
      rect(a-1,b,w+2,3,wood);
      rect(a,b,w,1,sun);
      rect(a+1,b+1,w-2,1,tileLit);
      for (let i=a+5;i<a+w-3;i+=9) {
        rect(i,b+5,4,4,clay);
        rect(i-1,b+4,4,4,edge);
        rect(i,b+4,2,2,beam);
      }
    }
    // A copper chimney, a little red pennant and stepped sandstone coping.
    rect(25,-80,12,31,edge);
    rect(26,-79,10,28,clay);
    rect(27,-77,5,26,wall);
    rect(23,-81,16,4,wood);
    rect(24,-81,14,1,tileLit);
    rect(-36,-87,2,33,edge);
    rect(-37,-88,4,3,gold);
    for (let i=0;i<16;i++) {
      const dy = Math.floor(i/5);
      rect(-37-i,-83+dy,1,10-Math.floor(i/2),i<6?'#ee5947':'#b63942');
      rect(-37-i,-83+dy,1,1,tileLit);
    }
    adobe(-49,-60,110);
    adobe(-23,-77,50);
    for (let j=0;j<5;j++) {
      const w = [8,13,16,19,22][j];
      rect(2-w,-93+j*4,w*2,5,edge);
      rect(3-w,-92+j*4,w*2-2,4,tile);
      rect(4-w,-91+j*4,w*2-4,5,wall);
    }
    // Sun medallion.
    disc(2,-83,6,wood);
    disc(2,-83,5,blue);
    rect(1,-86,2,7,cream);
    rect(-1,-84,7,2,cream);
    rect(1,-84,3,3,gold);
    // Indigo enamel sign with hand-lettered "POST" and a wax-sealed envelope.
    rect(-22,-70,48,17,edge);
    rect(-21,-69,46,15,sill);
    rect(-20,-68,44,13,blue);
    sprite(ctx,stamp,-18,-67);
    const sign = ['1110.0110.0111.11111','1001.1001.1000.00100','1001.1001.1000.00100',
      '1110.1001.0110.00100','1000.1001.0001.00100','1000.1001.0001.00100','1000.0110.1110.00100'];
    sign.forEach((line,j) => {
      for (let i=0;i<line.length;i++) if (line[i]==='1') rect(i+1,j-65,1,1,cream);
    });
    // Deep porch shadow and a row of individual overlapping terracotta tiles.
    rect(-48,-48,108,12,clay);
    for (let j=0;j<4;j++) {
      const left = -44 - j*3;
      const top = -52 + j*3;
      const len = 99 + j*6;
      rect(left-1,top-1,len+2,5,edge);
      for (let a=left;a<left+len;a+=6) {
        rect(a,top,5,3,tile);
        rect(a,top,2,2,tileLit);
        rect(a+4,top+1,1,2,wood);
        if (j===3) rect(a,top+3,5,2,wood);
      }
    }
    rect(-53,-38,118,3,edge);
    rect(-52,-38,116,1,beam);
    // Door with a fanlight, recessed teal panels, brass lock and a mail slot.
    disc(0,-25,13,edge);
    disc(0,-25,11,wood);
    disc(0,-25,9,glass);
    rect(-12,-28,25,28,edge);
    rect(-9,-26,19,22,blue);
    for (let i=-8;i<=2;i+=10) {
      rect(i,-25,7,18,sill);
      rect(i+1,-23,5,14,blue);
    }
    rect(-5,-20,11,3,edge);
    rect(-5,-20,11,1,gold);
    rect(6,-14,2,2,gold);
    for (const dx of [-31,34]) {
      rect(dx-12,-31,24,23,clay);
      rect(dx-10,-32,20,22,edge);
      for (let i=0;i<3;i++) {
        const a = dx-8+i*6;
        rect(a,-30,5,17,glass);
        rect(a,-30,5,4,dark ? '#ffda72' : '#6eb1bb');
        rect(a,-26,2,6,dark ? '#fff1ae' : '#e1f3cf');
        rect(a,-16,5,3,dark ? tileLit : sill);
      }
      rect(dx-9,-23,18,2,wood);
      rect(dx-12,-12,24,3,wood);
      rect(dx-12,-12,24,1,sun);
      rect(dx-10,-10,20,1,edge);
      if (dark) glow(dx,-22,20,'#ffb34675');
    }
    // Slender porch posts, stepped braces and strings of lanterns.
    for (const a of [-48,53]) {
      rect(a,-35,5,34,edge);
      rect(a+1,-35,2,33,beam);
      rect(a-1,-9,7,8,wood);
      rect(a-1,-9,7,2,clay);
      for (let i=0;i<5;i++) rect(a+(a<0?5:-9)+i,-36,5,8-i,wood);
    }
    for (const a of [-16,16]) {
      rect(a,-35,1,7,wood);
      rect(a-3,-31,7,8,edge);
      rect(a-2,-30,5,6,gold);
      rect(a-1,-30,3,5,cream);
      rect(a-4,-32,9,2,wood);
      rect(a-2,-22,5,1,beam);
      if (dark) glow(a,-27,17,'#ffb23caf');
    }
    rect(-52,-3,116,3,wood);
    rect(-52,-4,116,2,clay);
    rect(-17,-5,34,5,sill);
    rect(-19,-2,38,2,blue);
    rect(-17,-5,34,1,glass);
    // Parcel stack, flower pots and saguaros complete the delivery stop.
    for (const [a,b] of [[-42,-14],[-30,-14],[-37,-24]]) {
      rect(a,b,12,10,edge);
      rect(a+1,b+1,10,8,clay);
      rect(a+1,b+1,10,2,wall);
      rect(a+5,b+1,2,8,sun);
      rect(a+5,b+4,3,2,wood);
    }
    for (const a of [22,49]) {
      grass(a,-9,true);
      rect(a-4,-9,9,7,wood);
      rect(a-3,-8,6,5,tile);
      rect(a-5,-10,11,2,tileLit);
    }
    cactus(78,0,1.2);
    grass(66,0,true);
    if (dark) glow(1,-42,52,'#ffac3425');
    ctx.restore();
  }
  function sparkle(x, y, r) {
    rect(x - r, y, r * 2 + 1, 1, '#fffbd9');
    rect(x, y - r, 1, r * 2 + 1, '#fffbd9');
  }
  // The tail has its own curve, so the tip follows each change of direction.
  function layer(w, render) {
    const offscreen = document.createElement('canvas');
    offscreen.width = w;
    offscreen.height = H;
    ctx = offscreen.getContext('2d');
    render();
    ctx = screen;
    return offscreen;
  }
  function build(run) {
    seed = 37;
    const end = run.shelves[run.shelves.length - 1];
    const length = run.trailWidth;
    layers = [
      [0, layer(width, sky)],
      [.12, layer(width + Math.ceil(length * .12), () => horizon(true))],
      [.3, layer(width + Math.ceil(length * .3), () => horizon(false))],
      [.6, layer(width + Math.ceil(length * .6), foothills)],
      [1, layer(length, () => {
        run.shelves.forEach(([x, y, w], i) => ledge(x, y, w, i));
        office(run.finish, end[1]);
      })]
    ];
  }
  function paint(run, playerVisible = true) {
    const colors = document.documentElement.dataset.theme === 'dark' ? night : day;
    if (!layers || colors !== palette) {
      palette = colors;
      build(run);
    }
    t = reduced ? run.time : run.age;
    for (const [rate, image] of layers) {
      ctx.drawImage(image, -round(run.view * rate), 0);
      if (rate === 0 && colors === night) {
        for (let i = 0; i < 6; i++) {
          sparkle(24 + i * 61, 10 + (i * 23) % 53, Math.max(0, round(1 + Math.sin(t * 2 + i))));
        }
      }
      if (rate === 0) {
        const drift = reduced ? 0 : round(3 * Math.sin(t));
        balloon(round(width * .45 + (1300 - run.view) * .36), 35 + drift);
        for (let i = 0; i < 3; i++) {
          const x = round(width * .23 - (run.view * .08 + i * 11) % width);
          const y = 48 + (i === 1 ? -5 : i);
          const flap = reduced ? 1 : round(Math.sin(t * 4 + i));
          const color = palette === day ? '#57798a' : '#c298ba';
          rect(x, y, 3, 1, color);
          rect(x - 2, y - flap, 2, 1, color);
          rect(x + 3, y - flap, 2, 1, color);
        }
      }
    }
    ctx.save();
    ctx.translate(-round(run.view), 0);
    run.flags.forEach((index, i) => {
      const [x, y] = run.shelves[index];
      mailbox(x + 48, y, run.checkpoint > i);
    });
    actors.landscape(run,t);
    run.letters.forEach(({x, y, taken, spent}, i) => {
      if (spent || x < run.view - 16 || x > run.view + width + 16) return;
      y += round(2 * Math.sin(t * 3 + i));
      if (taken) {
        rect(x-4,y-1,9,3,'#47e4cd');
        rect(x-1,y-4,3,9,'#47e4cd');
        sparkle(x,y,2);
        return;
      }
      sprite(ctx,stamp, x - 8, y - 5);
      sparkle(x + 10, y - 8, round(1 + Math.sin(t * 5 + i)));
    });
    const p = run.player;
    if (playerVisible) {
      if (p.grounded && !p.swimming) rect(p.x - 10, p.y - 1, 20, 2, '#71323c66');
      if (p.safe && !reduced && !run.won) ctx.globalAlpha = .55 + Math.sin(t * 20) * .22;
      drawCat(ctx,t,run.won ? { ...p, vx:0, dash:0 } : p,run.burrow,catColors(run.night));
      ctx.globalAlpha = 1;
    }
    if (!run.won) actors.effects(run,t);
    for (const dot of run.particles) rect(dot.x, dot.y, 2, 2, dot.color);
    ctx.restore();
    if (!run.won) actors.hud(run,t,width);
  }
  function resize() {
    width = Math.max(232, round(canvas.clientWidth * H / canvas.clientHeight));
    canvas.width = width;
    layers = null;
  }
  return { paint, resize };
}
