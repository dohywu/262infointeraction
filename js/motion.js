/* ================= MOTION ================= */
const M = {
  x: 0,
  y: 0,
  tx: 0,
  ty: 0,
  live: false,
  base: null,
  gamma: 0,
  beta: 0,
  shake: 0,
  ax: 0,
  ay: 0,
};
function onOri(e) {
  if (e.gamma == null) return;
  let b = e.beta,
    g = e.gamma;
  const o =
    (screen.orientation && screen.orientation.angle) ||
    window.orientation ||
    0;
  if (o === 90) {
    [b, g] = [-g, b];
  } else if (o === -90 || o === 270) {
    [b, g] = [g, -b];
  }
  if (M.base == null) M.base = clamp(b, 15, 75);
  M.base +=
    (clamp(b, 10, 80) - M.base) *
    0.004; /* slow re-centre so any holding angle feels neutral */
  M.live = true;
  M.gamma = g;
  M.beta = b;
  M.tx = clamp(g / 18, -1, 1);
  M.ty = clamp((b - M.base) / 16, -1, 1);
}
let lastMag = 0;
function onMot(e) {
  const a = e.acceleration || {};
  const mag = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
  if (mag > 14 && lastMag <= 14) {
    M.shake = 1;
    window.dispatchEvent(new Event('semshake'));
  }
  lastMag = mag;
}
async function askMotion() {
  const reqs = [];
  try {
    if (
      window.DeviceOrientationEvent &&
      typeof DeviceOrientationEvent.requestPermission === 'function'
    )
      reqs.push(DeviceOrientationEvent.requestPermission());
  } catch (e) {}
  try {
    if (
      window.DeviceMotionEvent &&
      typeof DeviceMotionEvent.requestPermission === 'function'
    )
      reqs.push(DeviceMotionEvent.requestPermission());
  } catch (e) {}
  let ok = true;
  if (reqs.length) {
    const r = await Promise.allSettled(reqs);
    ok = r[0].status === 'fulfilled' && r[0].value === 'granted';
  }
  if (ok) {
    addEventListener('deviceorientation', onOri, true);
    addEventListener('devicemotion', onMot, true);
  }
  return ok;
}
/* desktop / no-sensor fallback: the pointer tilts the phone */
addEventListener(
  'pointermove',
  (e) => {
    if (M.live) return;
    if (e.pointerType === 'touch') return;
    M.tx = clamp((e.clientX / innerWidth - 0.5) * 2.2, -1, 1);
    M.ty = clamp((e.clientY / innerHeight - 0.5) * 2.2, -1, 1);
  },
  { passive: true },
);
document.addEventListener('mouseleave', () => {
  if (!M.live) {
    M.tx = 0;
    M.ty = 0;
  }
});
/* test hook: window.__tilt(g,b) */
window.__tilt = (g, b) => onOri({ gamma: g, beta: b });
