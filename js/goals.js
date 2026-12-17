/* ================= SET GOALS ================= */
/* Figma 612:274 "Set Goals · glow". The BI shell and the previous-goal outline keep their design size;
   the wheel is a 3D drum of $300 ticks and only the liquid level answers to it. */
const G = {
  v: 20,
  vel: null,
  drag: false,
  prev: 15,
  saved: 3990.21,
  lastStep: 20,
  slosh: 0,
  sloshV: 0,
  lvl: null,
  lvlV: 0,
  lvlT: null,
  px: 0,
};
const STEP = 300,
  VMIN = 5,
  VMAX = 50,
  CY = 440,
  R = 150,
  DEG = (6 * Math.PI) / 180,
  PXV = R * Math.sin(DEG);
function rarc(pts, r) {
  /* polygon with true circular corners, like Figma's corner radius */
  const n = pts.length;
  let d = '';
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n],
      p1 = pts[i],
      p2 = pts[(i + 1) % n];
    const u = [p0[0] - p1[0], p0[1] - p1[1]],
      v = [p2[0] - p1[0], p2[1] - p1[1]],
      lu = Math.hypot(...u),
      lv = Math.hypot(...v);
    const th = Math.acos(
        clamp((u[0] * v[0] + u[1] * v[1]) / (lu * lv), -1, 1),
      ),
      R0 = Array.isArray(r) ? r[i] : r,
      t = Math.min(R0 / Math.tan(th / 2), lu * 0.49, lv * 0.49),
      rr = t * Math.tan(th / 2);
    const a = [p1[0] + (u[0] / lu) * t, p1[1] + (u[1] / lu) * t],
      b = [p1[0] + (v[0] / lv) * t, p1[1] + (v[1] / lv) * t];
    const cw =
      (p1[0] - p0[0]) * (p2[1] - p1[1]) -
        (p1[1] - p0[1]) * (p2[0] - p1[0]) >
      0
        ? 1
        : 0;
    d +=
      (i ? 'L' : 'M') +
      a[0].toFixed(2) +
      ' ' +
      a[1].toFixed(2) +
      'A' +
      rr.toFixed(2) +
      ' ' +
      rr.toFixed(2) +
      ' 0 0 ' +
      cw +
      ' ' +
      b[0].toFixed(2) +
      ' ' +
      b[1].toFixed(2);
  }
  return d + 'Z';
}
const BI = rarc(
  [
    [20, 290],
    [272, 290],
    [166.916, 479],
    [272, 590],
    [20, 590],
  ],
  [26, 26, 36, 26, 26],
);
const PREV = rarc(
  [
    [20, 380],
    [197, 380],
    [123.19, 512.3],
    [197, 590],
    [20, 590],
  ],
  [25, 25, 34, 25, 25],
);
const gSvg = $('#gSvg'),
  wSvg = $('#wSvg');
gSvg.innerHTML = `<defs>
 <filter id="gBl50" filterUnits="userSpaceOnUse" x="-150" y="250" width="560" height="560"><feGaussianBlur stdDeviation="25"/></filter>
 <filter id="gDs" filterUnits="userSpaceOnUse" x="-150" y="120" width="600" height="640"><feGaussianBlur stdDeviation="40"/></filter>
 <filter id="gIn30" filterUnits="userSpaceOnUse" x="-50" y="200" width="420" height="480"><feGaussianBlur stdDeviation="15"/></filter>
 <filter id="gIn3" filterUnits="userSpaceOnUse" x="-50" y="200" width="420" height="480"><feOffset dy="1"/><feGaussianBlur stdDeviation="1.5"/></filter>
 <clipPath id="biClip"><path d="${BI}"/></clipPath>
 <linearGradient id="gTop" x1="0" y1="290" x2="0" y2="590" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#1f2417"/><stop offset="1" stop-color="#14170f" stop-opacity="0"/></linearGradient>
 <linearGradient id="liq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C7FF3D"/><stop offset="1" stop-color="#80AD1A"/></linearGradient>
 <pattern id="dotD" x="20" y="290" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4.8" cy="4.8" r=".8" fill="#f4f6ee" fill-opacity=".16"/></pattern>
 <pattern id="dotL" x="20" y="290" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4.8" cy="4.8" r=".8" fill="#11140a" fill-opacity=".18"/></pattern>
</defs>
<ellipse cx="131" cy="515" rx="101" ry="60" fill="#c8ff3d" opacity=".12" filter="url(#gBl50)"/>
<path d="M176 440H282" stroke="#c8ff3d" stroke-width="1" stroke-dasharray="2 3" opacity=".5"/>
<path d="${BI}" fill="#e6f24a" opacity=".16" filter="url(#gDs)"/>
<path d="${BI}" fill="#15170f"/>
<g clip-path="url(#biClip)">
 <rect x="20" y="290" width="252" height="300" fill="url(#gTop)"/>
 <rect x="20" y="290" width="252" height="300" fill="url(#dotD)"/>
 <path id="liqP" fill="url(#liq)"/>
 <path id="liqD" fill="url(#dotL)"/>
 <path id="liqTop" fill="none" stroke="#e9ff9a" stroke-width="1" opacity="0"/>
 <g opacity=".55">
  <path d="M-200 0H600V1000H-200Z ${BI}" fill-rule="evenodd" fill="#c8d43a" opacity=".30" filter="url(#gIn30)"/>
  <path d="M-200 0H600V1000H-200Z ${BI}" fill-rule="evenodd" fill="#f2f8a8" opacity=".35" filter="url(#gIn3)"/>
 </g>
</g>
<path d="${BI}" fill="none" stroke="#c8ff3d" stroke-width="1" opacity=".45"/>
<g opacity=".55"><path id="prevP" d="${PREV}" fill="none" stroke="#425c00" stroke-opacity=".6" stroke-width="1.2" stroke-dasharray="3 4"/></g>`;
/* wheel drum */
wSvg.innerHTML = `<defs><filter id="gBl18" filterUnits="userSpaceOnUse" x="240" y="370" width="160" height="140"><feGaussianBlur stdDeviation="9"/></filter></defs>
<ellipse cx="326" cy="440" rx="35" ry="22" fill="#c8ff3d" opacity=".16" filter="url(#gBl18)"/>
<path d="M278 436L284 440L278 444Z" fill="#c8ff3d"/><g id="wTk"></g>`;
const kLab = (n) =>
  '$' + ((n * STEP) / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
const TK = [];
{
  const g = $('#wTk'),
    NS = 'http://www.w3.org/2000/svg';
  for (let n = VMIN; n <= VMAX; n++) {
    /* the drum ends at the min and max goal */ const l =
      document.createElementNS(NS, 'line');
    l.setAttribute('x1', 303);
    l.setAttribute('stroke-linecap', 'butt');
    g.appendChild(l);
    let t = null;
    if (n % 5 === 0) {
      t = document.createElementNS(NS, 'text');
      t.setAttribute('x', 337);
      t.setAttribute('dominant-baseline', 'central');
      t.setAttribute('style', 'font:400 11px var(--f)');
      t.textContent = kLab(n);
      g.appendChild(t);
    }
    TK.push({ n, l, t });
  }
}
const goalOf = () => Math.round(G.v) * STEP;
function renderWheel() {
  const wk = G.v.toFixed(4) + '|' + G.prev;
  if (renderWheel.k === wk) return;
  renderWheel.k = wk;
  const c = Math.round(G.v),
    lo = Math.min(G.prev, c),
    hi = Math.max(G.prev, c);
  TK.forEach(({ n, l, t }) => {
    const a = (n - G.v) * DEG;
    if (Math.abs(a) >= Math.PI / 2) {
      l.setAttribute('opacity', 0);
      if (t) t.setAttribute('opacity', 0);
      return;
    }
    const y = CY - R * Math.sin(a),
      co = Math.cos(a),
      isC = n === c && Math.abs(n - G.v) < 0.5,
      major = n % 5 === 0;
    const len = isC ? 36 : major ? 28 : 16,
      lime = n >= lo && n <= hi;
    l.setAttribute('y1', y.toFixed(2));
    l.setAttribute('y2', y.toFixed(2));
    l.setAttribute('x2', 303 + len);
    l.setAttribute('stroke', isC || lime ? '#c8ff3d' : '#f4f6ee');
    l.setAttribute('stroke-width', (isC ? 2.4 : 1.4 * co).toFixed(2));
    l.setAttribute(
      'opacity',
      (isC ? 1 : lime ? 0.66 * co : 0.55 * co * co).toFixed(3),
    );
    if (t) {
      t.setAttribute('y', y.toFixed(2));
      const pv = n === G.prev;
      t.setAttribute('fill', pv ? '#a3a895' : '#6e7364');
      const near = clamp((Math.abs(n - G.v) - 1) / 1.5, 0, 1);
      /* labels step aside for the centre label */ t.setAttribute(
        'opacity',
        (isC ? 0 : (pv ? Math.min(1, co * 1.4) : co) * near).toFixed(3),
      );
    }
  });
  $('#gCen').textContent = kLab(c);
  $('#wheel').setAttribute('aria-valuenow', c * STEP);
}
function renderGoal() {
  const goal = goalOf(),
    y0 = 290,
    y1 = 590,
    pct = clamp(G.saved / goal, 0, 1);
  G.lvlT = y1 - 300 * pct;
  if (G.lvl == null) G.lvl = G.lvlT;
  /* liquid: flat at rest, leans with tilt and sloshes when shaken or when the level moves */
  const tilt = clamp(-M.x * 0.32 + G.slosh, -0.6, 0.6),
    t = performance.now() / 1000,
    amp = Math.min(
      3.5,
      Math.abs(G.sloshV) * 30 + Math.abs(G.lvlV) * 0.35,
    );
  const lvl = G.lvl;
  let top = '';
  for (let i = 0; i <= 28; i++) {
    const x = -39 + (370 * i) / 28,
      off = x - 146;
    const y = lvl + off * tilt + Math.sin(t * 3 + i * 0.7) * amp;
    top += (i ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1);
  }
  const fill = top + 'L331,600L-39,600Z';
  if (renderGoal.f !== fill) {
    renderGoal.f = fill;
    $('#liqP').setAttribute('d', fill);
    $('#liqD').setAttribute('d', fill);
    $('#liqTop').setAttribute('d', top);
    $('#liqTop').setAttribute('opacity', Math.min(0.6, amp * 0.25));
  }
  /* text */
  $('#gNum').textContent = '$' + fmt(goal);
  const pb = G.prev * STEP,
    dlt = goal - pb,
    pc = Math.round((Math.abs(dlt) / pb) * 100);
  $('#gChip').innerHTML =
    dlt === 0
      ? 'Same as before'
      : `${dlt > 0 ? '▲' : '▼'}${pc}%&nbsp;&nbsp;<span style="opacity:.5">${dlt > 0 ? '+' : '−'}$${fmt(Math.abs(dlt))}</span>`;
  $('#gSaved').textContent = 'Saved ' + money(G.saved);
  $('#gPct').textContent =
    pct >= 1 ? 'Goal reached' : Math.round(pct * 100) + '% filled';
  /* a label reads dark when the liquid is behind it, light when it sits on the dark glass */
  const wet = (yc) => lvl < yc;
  $('#gNewL').style.color = wet(319) ? '#425c00' : '#a3a895';
  $('#gNum').style.color = wet(349) ? '#11140a' : '#c8ff3d';
  $('#gPrev').style.color = wet(401) ? '#425c00' : '#a3a895';
  const sw = wet(551),
    pw = wet(569);
  $('#gSaved').style.color = sw ? '#11140a' : '#e6ff9e';
  $('#gPct').style.color = pw ? '#11140a' : '#adc474';
  $('#gPct').style.opacity = pw ? 0.65 : 1;
  renderWheel();
}
function edgeX(w, h, yy) {
  /* right edge of the BI at local y (also used by Pieces) */ const ny =
    yy / h;
  return ny <= 0.63
    ? w - (w - w * 0.583) * (ny / 0.63)
    : w * 0.583 + (w - w * 0.583) * ((ny - 0.63) / 0.37);
}
(() => {
  const wh = $('#wheel');
  let ly = 0,
    lt = 0;
  wh.addEventListener('pointerdown', (e) => {
    G.drag = true;
    G.vel = 0;
    ly = e.clientY;
    lt = performance.now();
    wh.setPointerCapture(e.pointerId);
  });
  wh.addEventListener('pointermove', (e) => {
    if (!G.drag) return;
    const k = wh.getBoundingClientRect().height / 380;
    const dy = (e.clientY - ly) / k;
    ly = e.clientY;
    const n = performance.now();
    G.v = clamp(G.v + dy / PXV, VMIN, VMAX);
    G.vel = (dy / PXV / Math.max(8, n - lt)) * 16;
    lt = n;
    stepCheck();
  });
  const up = () => {
    if (!G.drag) return;
    G.drag = false;
  };
  wh.addEventListener('pointerup', up);
  wh.addEventListener('pointercancel', up);
  wh.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      G.v = clamp(G.v - e.deltaY / PXV / 2, VMIN, VMAX);
      G.vel = 0;
      stepCheck();
      clearTimeout(wh.t);
      wh.t = setTimeout(() => {
        G.vel = null;
      }, 250);
    },
    { passive: false },
  );
  wh.addEventListener('keydown', (e) => {
    const d = {
      ArrowUp: 1,
      ArrowRight: 1,
      ArrowDown: -1,
      ArrowLeft: -1,
      PageUp: 5,
      PageDown: -5,
    }[e.key];
    if (!d) return;
    e.preventDefault();
    G.v = clamp(Math.round(G.v) + d, VMIN, VMAX);
    G.vel = null;
    stepCheck();
    clearTimeout(wh.k);
    wh.k = setTimeout(commitGoal, 450);
  });
})();
function stepCheck() {
  const s = Math.round(G.v);
  if (s === G.lastStep) return;
  const crossed = G.lastStep < G.prev !== s < G.prev || s === G.prev;
  G.sloshV += (s > G.lastStep ? 1 : -1) * 0.035;
  if (crossed || s % 5 === 0) Hap.medium();
  else Hap.tick();
  softTick();
  G.lastStep = s;
}
let committed = 20;
function commitGoal() {
  const s = Math.round(G.v);
  if (s === committed) return;
  committed = s;
  const g = s * STEP;
  if (g <= G.saved) {
    Hap.success();
    toast('Goal reached · $' + fmt(g));
  } else {
    Hap.heavy();
    toast('Goal set to $' + fmt(g));
  }
}
function goalsFrame() {
  if (!G.drag && G.vel !== null) {
    if (Math.abs(G.vel) > 0.01) {
      G.v = clamp(G.v + G.vel, VMIN, VMAX);
      G.vel *= 0.92;
      stepCheck();
      if (G.v <= VMIN || G.v >= VMAX) G.vel = 0;
    } else {
      const tg = Math.round(G.v);
      G.v += (tg - G.v) * 0.25;
      if (Math.abs(tg - G.v) < 0.003) {
        G.v = tg;
        G.vel = null;
        commitGoal();
      }
    }
  }
  /* slosh spring: driven by tilt changes and level changes */
  G.sloshV += -G.slosh * 0.06 - (M.x - G.px) * 0.22;
  G.sloshV *= 0.9;
  G.slosh += G.sloshV;
  G.px = M.x;
  if (G.lvlT != null && G.lvl != null) {
    G.lvlV += (G.lvlT - G.lvl) * 0.08;
    G.lvlV *= 0.78;
    G.lvl += G.lvlV;
  }
  renderGoal();
}
hooks.goals = {
  enter() {
    G.lvl = null;
    G.lvlV = 0;
    G.slosh = 0;
    G.sloshV = 0;
    G.px = M.x;
    renderGoal();
  },
};
renderGoal();
