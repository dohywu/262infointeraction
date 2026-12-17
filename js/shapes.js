/* ================= SHAPE HELPERS ================= */
function rpoly(pts, r) {
  /* rounded polygon; r can be number or array */
  const n = pts.length;
  let d = '';
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n],
      p1 = pts[i],
      p2 = pts[(i + 1) % n];
    const l1 = Math.hypot(p0[0] - p1[0], p0[1] - p1[1]),
      l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const rr = Math.min(
      Array.isArray(r) ? r[i] : r,
      l1 * 0.45,
      l2 * 0.45,
    );
    const a = [
        p1[0] + ((p0[0] - p1[0]) / l1) * rr,
        p1[1] + ((p0[1] - p1[1]) / l1) * rr,
      ],
      b = [
        p1[0] + ((p2[0] - p1[0]) / l2) * rr,
        p1[1] + ((p2[1] - p1[1]) / l2) * rr,
      ];
    d +=
      (i ? 'L' : 'M') +
      a[0].toFixed(2) +
      ' ' +
      a[1].toFixed(2) +
      'Q' +
      p1[0].toFixed(2) +
      ' ' +
      p1[1].toFixed(2) +
      ' ' +
      b[0].toFixed(2) +
      ' ' +
      b[1].toFixed(2);
  }
  return d + 'Z';
}
const trap = (w, h, l, r) => [
  [0, 0],
  [w, 0],
  [r, h],
  [l, h],
];
const biPts = (w, h) => [
  [0, 0],
  [w, 0],
  [w * 0.583, h * 0.63],
  [w, h],
  [0, h],
];
function spline(P) {
  if (P.length < 2) return '';
  let d = `M${P[0][0]},${P[0][1]}`;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] || P[i],
      p1 = P[i],
      p2 = P[i + 1],
      p3 = P[i + 2] || p2;
    const c1 = [
        p1[0] + (p2[0] - p0[0]) / 6,
        p1[1] + (p2[1] - p0[1]) / 6,
      ],
      c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}
function countUp(el, to, ms, f) {
  const t0 = performance.now(),
    from = 0;
  const st = () => {
    const k = clamp((performance.now() - t0) / ms, 0, 1),
      e = 1 - Math.pow(1 - k, 3);
    el.textContent = f(from + (to - from) * e);
    if (k < 1) requestAnimationFrame(st);
  };
  st();
}
