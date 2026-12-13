(() => {
  const canvas = document.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = Math.PI * 2;
  const rad = Math.PI / 180;
  const initial = () => [1, 0, 0, 0];

  // Each wire is a circle in its own 3D plane, defined by two perpendicular radii.
  const rings = Array.from({length: 18}, (_, i) => {
    const t = i / 17;
    const r = 218 - 30 * t;
    const tilt = Math.acos((152 - 114 * t) / r);
    const a = (-33 - 3.4 * Math.sin(.72 + tau * t * .88)) * rad;
    const c = Math.cos(a), s = Math.sin(a);
    return {
      u: [r*c, r*s, 0],
      v: [-r*s*Math.cos(tilt), r*c*Math.cos(tilt), r*Math.sin(tilt)],
      alpha: .98 - .48*t
    };
  });

  // Unit quaternion in screen coordinates avoids singularities when viewed edge-on.
  let orientation = initial();
  function turn(dx, dy) {
    const angle = Math.hypot(dx, dy);
    if (!angle) return;
    const h = Math.sin(angle/2) / angle;
    const w = Math.cos(angle/2), x = dy*h, y = -dx*h;
    const [a,b,c,d] = orientation;
    const next = [w*a-x*b-y*c,w*b+x*a+y*d,w*c+y*a-x*d,w*d+x*c-y*b];
    const len = Math.hypot(...next);
    orientation = next.map(n => n/len);
  }
  function transform([a,b,c]) {
    const [w,x,y,z] = orientation;
    const i = 2*(y*c-z*b), j = 2*(z*a-x*c), k = 2*(x*b-y*a);
    return [a+w*i+y*k-z*j, b+w*j+z*i-x*k, c+w*k+x*j-y*i];
  }
  function draw() {
    ctx.setTransform(canvas.width/500,0,0,canvas.height/452,canvas.width/2,canvas.height/2);
    ctx.clearRect(-250,-226,500,452);
    ctx.lineWidth = 1.55;
    ctx.strokeStyle = ctx.fillStyle = '#c6ff34';
    const projected = rings.map(r => ({u:transform(r.u), v:transform(r.v), alpha:r.alpha}));
    // Split each circle at z=0. Draw rear arcs behind the centre point.
    for (const front of [false,true]) {
      if (front) {
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(0,0,11.5,0,tau);
        ctx.fill();
      }
      for (const {u,v,alpha} of projected) {
        const start = Math.atan2(-u[2],v[2]) + (front ? 0 : Math.PI);
        ctx.globalAlpha = alpha * (front ? 1 : .82);
        ctx.beginPath();
        for (let i=0; i<=96; i++) {
          const a = start + i*Math.PI/96;
          const c = Math.cos(a), s = Math.sin(a);
          ctx.lineTo(u[0]*c+v[0]*s,u[1]*c+v[1]*s);
        }
        ctx.stroke();
      }
    }
  }
  new ResizeObserver(() => {
    const scale = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth*scale);
    canvas.height = Math.round(canvas.clientHeight*scale);
    draw();
  }).observe(canvas);

  let drag, frame;
  function reset() {
    cancelAnimationFrame(frame);
    drag = null;
    orientation = initial();
    draw();
  }
  function coast(vx,vy) {
    let last = performance.now();
    function tick(now) {
      const dt = Math.min(40, Math.max(0, now-last));
      last = now;
      turn(vx*dt,vy*dt);
      draw();
      const decay = Math.exp(-dt/158);
      vx *= decay;
      vy *= decay;
      if (Math.hypot(vx,vy) > .00008) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  canvas.addEventListener('pointerdown', e => {
    if (drag || e.button !== 0) return;
    cancelAnimationFrame(frame);
    canvas.setPointerCapture(e.pointerId);
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,vx:0,vy:0};
  });
  canvas.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const scale = 4.5 / canvas.clientWidth;
    const dx = (e.clientX-drag.x)*scale, dy = (e.clientY-drag.y)*scale;
    const dt = Math.max(8,e.timeStamp-drag.time);
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,
      vx:drag.vx*.6 + dx/dt*.4, vy:drag.vy*.6 + dy/dt*.4};
    turn(dx,dy);
    draw();
  });
  canvas.addEventListener('pointerup', e => {
    if (drag?.id !== e.pointerId) return;
    if (!reduced.matches && e.timeStamp-drag.time < 75) {
      const limit = Math.max(1,Math.hypot(drag.vx,drag.vy)/.006);
      coast(drag.vx/limit, drag.vy/limit);
    }
    drag = null;
  });
  canvas.addEventListener('lostpointercapture', e => {
    if (drag?.id === e.pointerId) drag = null;
  });
  canvas.addEventListener('keydown', e => {
    if (e.key === 'Home') { e.preventDefault(); reset(); return; }
    const delta = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if (!delta) return;
    cancelAnimationFrame(frame);
    e.preventDefault();
    turn(delta[0]*.15,delta[1]*.15);
    draw();
  });
  const resetButton = document.getElementById('reset');
  // A swipe can suppress the synthesized click of the following tap.
  resetButton.addEventListener('pointerup', e => {
    if (e.pointerType === 'touch' && e.isPrimary) reset();
  });
  resetButton.addEventListener('click',reset);
})();
