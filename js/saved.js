/* ================= SAVED MONEY ================= */
const RANGES = {
  '1W': {
    x: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    v: [3870, 3890, 3902, 3915, 3941, 3968, 3990.21],
    d: '▲ $46.10 vs last week',
  },
  '1M': {
    x: ['Nov 1', 'Nov 8', 'Nov 15', 'Nov 22', 'Nov 30'],
    v: [
      3778, 3786, 3790, 3772, 3760, 3768, 3790, 3830, 3880, 3935,
      3990.21,
    ],
    d: '▲ $212.25 vs last month',
  },
  '1Y': {
    x: ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov'],
    v: [
      400, 520, 690, 840, 1010, 1240, 1520, 1860, 2330, 2900, 3460,
      3990.21,
    ],
    d: '▲ $3,590 vs last year',
  },
  All: {
    x: ["'24", "'25", "'26"],
    v: [0, 90, 240, 410, 700, 1030, 1500, 2100, 2800, 3400, 3990.21],
    d: 'Since you started with sem',
  },
};
let rKey = '1M',
  rCur = RANGES['1M'].v.slice(),
  scrubI = null;
function resample(a, n) {
  return Array.from({ length: n }, (_, i) => {
    const t = (i / (n - 1)) * (a.length - 1),
      j = Math.floor(t),
      f = t - j;
    return a[j] + ((a[j + 1] ?? a[j]) - a[j]) * f;
  });
}
let smM = null,
  smLUT = null;
function drawSM(vals) {
  const g = $('#smG'),
    W = 353,
    Hh = 130,
    mn = Math.min(...vals),
    mx = Math.max(...vals),
    pad = (mx - mn) * 0.15 || 1;
  const X = (i) => (i / (vals.length - 1)) * W,
    Y = (v) =>
      Hh - 12 - ((v - mn + pad) / (mx - mn + pad * 2)) * (Hh - 30);
  const P = vals.map((v, i) => [X(i), Y(v)]),
    line = spline(P);
  const end = P[P.length - 1];
  smM = { mn, mx, pad, Hh, W, n: vals.length };
  smLUT = null;
  g.innerHTML = `<defs><linearGradient id="sa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b7d00" stop-opacity=".45"/><stop offset="1" stop-color="#5b7d00" stop-opacity="0"/></linearGradient><linearGradient id="sl" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0"><stop offset="0" stop-color="#3a5200" stop-opacity=".1"/><stop offset=".55" stop-color="#3a5200" stop-opacity=".7"/><stop offset="1" stop-color="#3a5200"/></linearGradient><linearGradient id="sm" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="smk" maskUnits="userSpaceOnUse" x="-10" y="-10" width="${W + 20}" height="${Hh + 20}"><rect x="-10" y="-10" width="${W + 20}" height="${Hh + 20}" fill="url(#sm)"/></mask></defs>
   <path d="${line}L${W},${Hh}L0,${Hh}Z" fill="url(#sa)" mask="url(#smk)"/><path id="smLine" d="${line}" fill="none" stroke="url(#sl)" stroke-width="2" stroke-linecap="round"/>
   <g id="smScrub" style="display:none"><line id="smSL" x1="0" x2="0" y1="0" y2="${Hh}" stroke="#2c3a00" stroke-dasharray="2 3"/><circle id="smSC" cx="0" cy="0" r="5" fill="#F4FFD0" stroke="#2c3a00" stroke-width="2"/></g>
   <circle id="smEnd" cx="${end[0] - 5}" cy="${end[1]}" r="5" fill="#F4FFD0" stroke="#2c3a00" stroke-width="2.2"/>`;
}
/* y on the drawn curve at any x (sampled once per curve), so the scrub dot glides along the same line */
function smYAt(x) {
  if (!smLUT) {
    const p = $('#smLine'),
      L = p.getTotalLength(),
      N = 300;
    smLUT = [];
    for (let i = 0; i <= N; i++) {
      const q = p.getPointAtLength((L * i) / N);
      smLUT.push([q.x, q.y]);
    }
    smLUT.sort((a, b) => a[0] - b[0]);
  }
  let lo = 0,
    hi = smLUT.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (smLUT[m][0] < x) lo = m;
    else hi = m;
  }
  const A = smLUT[lo],
    B = smLUT[hi],
    f = B[0] === A[0] ? 0 : clamp((x - A[0]) / (B[0] - A[0]), 0, 1);
  return A[1] + (B[1] - A[1]) * f;
}
function setRange(k) {
  rKey = k;
  $$('#seg div').forEach((d) =>
    d.classList.toggle('on', d.dataset.r === k),
  );
  $('#smX').innerHTML = RANGES[k].x
    .map((t) => `<span>${t}</span>`)
    .join('');
  {
    const m = RANGES[k].d.match(/^(.*?)\s(vs .*)$/);
    $('#smDelta').innerHTML = m
      ? `${m[1]} <span class="vs">${m[2]}</span>`
      : RANGES[k].d;
  }
  const from = resample(rCur, 24),
    to = resample(RANGES[k].v, 24),
    t0 = performance.now();
  const step = () => {
    const q = clamp((performance.now() - t0) / 520, 0, 1),
      e = 1 - Math.pow(1 - q, 3);
    drawSM(from.map((v, i) => lerp(v, to[i], e)));
    if (q < 1) requestAnimationFrame(step);
    else {
      rCur = RANGES[k].v.slice();
      drawSM(rCur);
    }
  };
  step();
}
$$('#seg div').forEach((d) => {
  d.setAttribute('data-hap', '');
  d.classList.add('tap');
  d.addEventListener('click', (e) => {
    tapHap(e);
    setRange(d.dataset.r);
  });
});
(() => {
  const g = $('#smG');
  let on = false;
  const pick = (e) => {
    const r = g.getBoundingClientRect(),
      m = smM;
    if (!m) return;
    const x = clamp(((e.clientX - r.left) / r.width) * m.W, 0, m.W),
      y = smYAt(x);
    $('#smScrub').style.display = '';
    $('#smEnd').style.display = 'none';
    $('#smSL').setAttribute('x1', x);
    $('#smSL').setAttribute('x2', x);
    $('#smSC').setAttribute('cx', x);
    $('#smSC').setAttribute('cy', y);
    const v =
      m.mn -
      m.pad +
      ((m.Hh - 12 - y) / (m.Hh - 30)) * (m.mx - m.mn + m.pad * 2);
    $('#smNum').textContent = Math.max(0, v).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const i = Math.round((x / m.W) * (m.n - 1));
    if (i !== scrubI) {
      if (scrubI != null) {
        Hap.tick();
        softTick();
      }
      scrubI = i;
    }
  };
  g.addEventListener('pointerdown', (e) => {
    on = true;
    scrubI = null;
    g.setPointerCapture(e.pointerId);
    pick(e);
    Hap.tick();
  });
  g.addEventListener('pointermove', (e) => {
    if (on) pick(e);
  });
  const up = () => {
    if (!on) return;
    on = false;
    scrubI = null;
    $('#smScrub').style.display = 'none';
    $('#smEnd').style.display = '';
    $('#smNum').textContent = '3,990.21';
  };
  g.addEventListener('pointerup', up);
  g.addEventListener('pointercancel', up);
})();
const CATS = [
  ['Fashion', 42, '$257', '#C8FF3D'],
  ['Tech', 28, '$171', '#9ccc2a'],
  ['Home', 18, '$110', '#6f8f1c'],
  ['Beauty', 12, '$74', '#3f5212'],
];
$('#cats').innerHTML = CATS.map(
  (c) =>
    `<div class="cat"><i style="background:${c[3]}"></i><span>${c[0]}</span><span class="p">${c[1]}%</span><span class="a">${c[2]}</span></div>`,
).join('');
$('#stb').innerHTML = CATS.map(
  (c) =>
    `<div style="flex-grow:0;flex-basis:0;background:${c[3]}" data-g="${c[1]}"></div>`,
).join('');
const ACT = [
  [
    'Today',
    '+$134.90',
    [
      [
        'N',
        'Nike Air Max 90',
        'Musinsa · 11:42 PM',
        '+$89',
        'Shipping',
        's',
      ],
      [
        'L',
        'Linen Shirt',
        'Zigzag · 10:15 PM',
        '+$45.90',
        '62h left',
        'h',
      ],
    ],
  ],
  [
    'Yesterday',
    '+$201.00',
    [
      [
        'K',
        'Keyboard K2',
        'Coupang · 11:58 PM',
        '+$169',
        'Let go',
        'l',
      ],
      ['C', 'Ceramic Mug Set', 'Ohou · 9:30 PM', '+$32', 'Let go', 'l'],
      [
        'E',
        'Wireless Earbuds',
        '11st · 1:20 AM',
        '$129',
        'Bought anyway',
        'b',
      ],
    ],
  ],
];
$('#act').innerHTML = ACT.map(
  ([g, s, rows]) =>
    `<div class="gh"><span>${g}</span><span>${s}</span></div><div class="list">${rows.map((r) => `<div class="it${r[5] === 'b' ? ' dim' : ''}"><div class="av">${r[0]}</div><div class="m"><div class="nm">${r[1]}</div><div class="mt">${r[2]}</div></div><div class="rt"><div class="am">${r[3]}</div><span class="tag tg-${r[5]}">${r[4]}</span></div></div>`).join('')}</div>`,
).join('');
hooks.saved = {
  enter() {
    $('#savedScroll').scrollTop = 0;
    setRange(rKey);
    countUp($('#smNum'), 3990.21, 1100, (v) =>
      v.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    );
    $$('#saved [data-count]').forEach((el) => {
      const to = +el.dataset.count,
        f = el.dataset.fmt;
      countUp(el, to, 900, (v) =>
        f === '$2' ? money(v) : Math.round(v),
      );
    });
    $$('#stb div').forEach((d) => (d.style.flexGrow = 0));
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        $$('#stb div').forEach((d) => (d.style.flexGrow = d.dataset.g)),
      ),
    );
  },
};
function savedFrame() {
  const c = $('#smCard');
  c.style.transform = `perspective(900px) rotateX(${-M.y * 6}deg) rotateY(${M.x * 8}deg)`;
  $('#smSheen').style.transform =
    `translate(${-M.x * 70}px,${-M.y * 60}px)`;
}
