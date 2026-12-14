import { drawCat } from './calico.js';

// Keep the visitor on the profile's edges so the text and links stay clear.
export function visit(profile, gold, reduced) {
  const canvas = document.createElement('canvas');
  canvas.width = 52;
  canvas.height = 48;
  canvas.className = 'mail-cat';
  canvas.setAttribute('aria-hidden', 'true');
  profile.append(canvas);
  const ctx = canvas.getContext('2d');
  const portrait = profile.querySelector('.portrait');
  const cat = { x:26, y:48, facing:1, vx:0, grounded:true };
  let route, visible = false, frame, last, time = 0, pet = 0;

  function measure() {
    const x = portrait.offsetLeft, y = portrait.offsetTop, w = portrait.offsetWidth;
    const horizontal = profile.querySelector('.identity').offsetLeft > x + w;
    const left = Math.max(7, x - 19);
    const right = horizontal ? x + w - 18 : profile.offsetWidth - 20;
    const bottom = horizontal ? y + w + 21 : profile.offsetHeight + 30;
    // Seconds, destination, height of the arc to this destination.
    route = [
      [0,x+26,y], [2.1,x+26,y], [4.1,x+w-22,y], [7,x+w-22,y],
      [9,x+18,y], [9.85,left,bottom,26], [10.6,left,bottom],
      [13.8,right,bottom], [18.7,right,bottom], [21.9,left,bottom],
      [22.6,left,bottom], [23.5,x+26,y,25]
    ];
    paint();
  }
  function paint() {
    const lap = time % route.at(-1)[0];
    const i = route.findIndex(point => point[0] > lap);
    const [start,x,y] = route[i-1], [end,toX,toY,hop] = route[i];
    const u = (lap-start)/(end-start);
    const airborne = !!hop;
    // A vertical drop stays beside the portrait, away from the face.
    const along = !hop ? u : toY > y ? 1-(1-u)**3 : u**3;
    const vertical = !hop ? u : toY > y ? u*u : 1-(1-u)**2;
    const px = Math.round(x+(toX-x)*along);
    const py = Math.round(y+(toY-y)*vertical-(hop || 0)*4*u*(1-u));
    canvas.style.transform = 'translate(' + (px-26) + 'px,' + (py-48) + 'px)';
    const walking = x !== toX;
    if (walking) cat.facing = Math.sign(toX-x);
    cat.vx = walking ? 40 : 0;
    cat.grounded = !airborne;
    cat.asleep = !pet && lap > 14.4 && lap < 18.3;
    ctx.clearRect(0,0,52,48);
    drawCat(ctx,walking ? time*.65 : time,cat,gold);
    if (pet || cat.asleep) {
      ctx.fillStyle = pet ? '#ed6555' : getComputedStyle(profile).color;
      const pixels = pet ? ['0110110','1111111','1111111','0111110','0011100','0001000']
        : ['11111','00010','00100','01000','11111'];
      pixels.forEach((row,j) => {
        for (let k=0;k<row.length;k++) if (row[k]==='1') ctx.fillRect(28+k,5+j,1,1);
      });
    }
  }
  function animate(now) {
    frame = requestAnimationFrame(animate);
    if (now-last < 1000/24) return;
    const dt = Math.min(.1, (now-last)/1000);
    last = now;
    pet = Math.max(0,pet-dt);
    time += dt;
    paint();
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (reduced.matches) {
      time = pet = 0;
      paint();
    } else if (visible && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }
  function greet(event) {
    if (reduced.matches || !visible) return;
    const box = canvas.getBoundingClientRect();
    if (Math.abs(event.clientX-box.left-26)<22 && Math.abs(event.clientY-box.top-33)<20) pet = 1.25;
  }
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
  document.addEventListener('pointerdown',greet);
  profile.addEventListener('pointerenter',greet);
  return () => {
    cancelAnimationFrame(frame);
    view.disconnect();
    resize.disconnect();
    document.removeEventListener('visibilitychange',sync);
    reduced.removeEventListener('change',sync);
    document.removeEventListener('pointerdown',greet);
    profile.removeEventListener('pointerenter',greet);
    canvas.remove();
  };
}
