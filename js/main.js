/* ================= SHEET CARD TILT ================= */
function checkoutFrame() {
  const ci = $('#cardIn');
  ci.style.transform = `rotateX(${-M.y * 16}deg) rotateY(${M.x * 20}deg) translateZ(0)`;
  $('#cardShine').style.background =
    `radial-gradient(60% 80% at ${50 + M.x * 55}% ${40 + M.y * 55}%,rgba(255,255,255,.75),rgba(255,255,255,0) 60%)`;
}

/* ================= LOOP ================= */
let lt0 = performance.now(),
  dbg = null;
if (DEBUG) {
  dbg = document.createElement('div');
  dbg.id = 'dbg';
  document.body.appendChild(dbg);
}
function loop(t) {
  const dt = Math.min(50, t - lt0);
  lt0 = t;
  M.x += (M.tx - M.x) * 0.14;
  M.y += (M.ty - M.y) * 0.14;
  if (cur === 'home') homeFrame();
  else if (cur === 'saved') savedFrame();
  else if (cur === 'goals') goalsFrame(dt);
  else if (cur === 'pieces') piecesFrame();
  else if (cur === 'checkout') checkoutFrame();
  if (menuOn) menuFrame();
  if (dbg)
    dbg.textContent = `live:${M.live} g:${M.gamma.toFixed(1)} b:${M.beta.toFixed(1)} base:${(M.base || 0).toFixed(1)}\nx:${M.x.toFixed(2)} y:${M.y.toFixed(2)} ios:${isIOS} S:${S.toFixed(2)} H:${H.toFixed(0)}`;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ================= BOOT ================= */
armTaps();
const start = location.hash.slice(1);
if (['checkout', 'home', 'saved', 'goals', 'pieces'].includes(start)) {
  $('#intro').classList.remove('on');
  cur = 'intro';
  go(start, 'fade');
}
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener(
  'touchmove',
  (e) => {
    if (menuOn || !e.target.closest('.scroll,.ckbody')) e.preventDefault();
  },
  { passive: false },
);
