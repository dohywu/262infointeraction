/* ================= NAV ================= */
let cur = 'intro';
const hooks = {};
/* going home: the leaving screen is sucked into the Home pill, like the macOS genie */
let genieEnd = null;
function genie(el) {
  const W = 393,
    h = el.offsetHeight,
    ty = h - 58, /* centre of the Home pill */
    DUR = 760;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const smooth = (v) => v * v * (3 - 2 * v);
  let raf = 0;
  Object.assign(el.style, {
    transition: 'none',
    visibility: 'visible',
    opacity: '1',
    zIndex: '50',
    willChange: 'transform, clip-path, opacity',
    transformOrigin: '0 0',
    pointerEvents: 'none',
  });
  /* most screens are see-through; give the leaving one a solid sheet so Home doesn't bleed into it */
  if (getComputedStyle(el).backgroundColor === 'rgba(0, 0, 0, 0)')
    el.style.backgroundColor = '#000';
  /* backdrop blur is re-computed on every frame of the squeeze: drop it while the screen is leaving */
  el.classList.add('genie');
  genieEnd = () => {
    el.classList.remove('genie');
    cancelAnimationFrame(raf);
    genieEnd = null;
    for (const k of [
      'transition',
      'visibility',
      'opacity',
      'zIndex',
      'transformOrigin',
      'pointerEvents',
      'willChange',
      'backgroundColor',
      'transform',
      'clipPath',
    ])
      el.style[k] = '';
  };
  /* time advances at most 2 frames per tick, so a slow frame slows the motion instead of jumping */
  let t = 0,
    last = 0;
  const frame = (now) => {
    if (last) t = clamp01(t + Math.min(34, now - last) / DUR);
    last = now;
    const sq = smooth(clamp01(t / 0.7)) /* sides pinch first */,
      v = clamp01((t - 0.1) / 0.9),
      sl = v * v * (2 - v); /* then it slides down, speeding up like suction */
    const top = sl * ty,
      bot = h + (ty + 6 - h) * sl,
      span = Math.max(1, bot - top),
      neck = 70 * (1 - smooth(clamp01((t - 0.3) / 0.7))) + 6; /* the mouth closes to a point */
    const R = [],
      L = [];
    for (let i = 0; i <= 40; i++) {
      const y = top + (span * i) / 40,
        k = smooth(clamp01(y / ty));
      const half = W / 2 - (W / 2 - neck / 2) * sq * k;
      const ly = ((i / 40) * h).toFixed(2);
      R.push(`${(W / 2 + half).toFixed(2)}px ${ly}px`);
      L.unshift(`${(W / 2 - half).toFixed(2)}px ${ly}px`);
    }
    el.style.clipPath = `polygon(${R.concat(L).join(',')})`;
    el.style.transform = `translate3d(0,${top.toFixed(2)}px,0) scaleY(${(span / h).toFixed(5)})`;
    el.style.opacity = String(1 - smooth(clamp01((t - 0.62) / 0.38)));
    if (t < 1) raf = requestAnimationFrame(frame);
    else genieEnd();
  };
  /* start on the next frame: Home's own setup work must not eat the first part of the motion */
  raf = requestAnimationFrame(frame);
}
function go(id, mode = 'push') {
  if (id === cur) return;
  if (genieEnd) genieEnd();
  const a = $('#' + cur),
    b = $('#' + id);
  const suck =
    id === 'home' &&
    cur !== 'intro' &&
    !matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (suck) mode = 'fade';
  b.classList.remove('from-r', 'to-l', 'from-s');
  b.classList.add(mode === 'push' ? 'from-r' : 'from-s');
  void b.offsetWidth;
  a.classList.remove('on');
  if (mode === 'push') a.classList.add('to-l');
  b.classList.add('on');
  b.classList.remove('from-r', 'from-s');
  if (suck) genie(a);
  setTimeout(() => a.classList.remove('to-l'), 500);
  const prev = cur;
  cur = id;
  hooks[prev] && hooks[prev].leave && hooks[prev].leave();
  hooks[id] && hooks[id].enter && hooks[id].enter();
  $('#chrome').classList.toggle('dark', id === 'checkout');
  $('#chrome').classList.toggle(
    'clear',
    id === 'intro' || id === 'home' || id === 'goals',
  );
  /* don't write the screen into the URL: reopening must always start from the intro, then checkout */
}
document.addEventListener('click', (e) => {
  const g = e.target.closest('[data-go]');
  if (g) {
    tapHap(e);
    go(g.dataset.go, g.dataset.go === 'home' ? 'fade' : 'push');
  }
});
function toast(t) {
  const el = $('#toast');
  el.textContent = t;
  el.classList.add('on');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove('on'), 2000);
}
