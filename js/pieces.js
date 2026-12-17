/* ================= PIECES ================= */
// Category cards (Figma 617:12052 Total · 617:12803 Fashion · 617:13004 Tech). Positions are relative to each card's own box in its Figma frame.
const PC = [
  {
    k: 'Total',
    n: () => STATE.pieces,
    lab: [138.26, 27, '#adc474'],
    num: 'left:23.35px;top:80px;font:400 135.885px/normal &quot;Zen Dots&quot;,var(--f);letter-spacing:-4.0766px;color:#adc474',
    det: [138.22, 277.88, 9, '#adc474', 10.153, -0.3046],
  },
  {
    k: 'Fashion',
    n: () => 26,
    lab: [138.26, 23, '#00dafc'],
    num: 'left:48.35px;top:-9px;font:400 216.86px/normal sem-ddot,var(--f);letter-spacing:-6.5058px;color:#00dafc',
    det: [138.22, 273.88, 9, '#00dafc', 10.153, -0.3046],
  },
  {
    k: 'Tech',
    n: () => 18,
    lab: [137.5, 19, '#ff7205'],
    num: 'left:135.8px;top:10px;transform:translateX(-50%);text-align:center;font:400 197.409px/normal Anton,var(--f);letter-spacing:-5.9223px;color:#ff7205',
    det: [137.86, 278, 8, '#f7ae75', 11, -0.33],
  },
];
const pcStack = $('#pcStack');
pcStack.innerHTML = PC.map(
  (c, i) =>
    `<div class="pcc" data-i="${i}"><div class="pcm"><div class="pcbg t0"></div><div class="pcbg t1"></div><div class="pcbg t2"></div></div><div class="pcx"><div class="pcl" style="left:${c.lab[0]}px;top:${c.lab[1]}px;color:${c.lab[2]}">${c.k}</div><div class="pcn" id="pcN${i}" style="${c.num}">${c.n()}</div><div class="pcd glass tap" data-hap style="left:${(c.det[0] - 52.8645).toFixed(3)}px;top:${c.det[1]}px"><span style="color:#adc474;font:600 12.5px/normal var(--f);letter-spacing:-.38px">Details</span></div></div></div>`,
).join('');
const PCT = [
  [
    '42,46,12',
    '110,117,32',
    '137,150,1',
    '200,212,58',
    0.781,
    21.869,
    40.613,
  ],
  ['12,41,46', '32,106,117', '1,130,150', '58,191,212', 1, 28, 52],
  ['46,27,12', '117,69,32', '150,66,1', '212,125,58', 1, 28, 52],
];
const pcCardSVG = (id) =>
  `<svg viewBox="0 0 275.701 317.876">` +
  PCT.map(
    (
      t,
      i,
    ) => `<g class="lt${i}"><defs><clipPath id="${id}c${i}"><rect width="275.701" height="317.876" rx="${t[6]}"/></clipPath>
 <linearGradient id="${id}l${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgb(${t[2]})" stop-opacity="0"/><stop offset="1" stop-color="rgb(${t[2]})"/></linearGradient>
 <radialGradient id="${id}a${i}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="10" gradientTransform="matrix(13.785 0 0 10.172 115.79 133.51)"><stop stop-color="rgb(${t[0]})" stop-opacity=".7"/><stop offset="1" stop-color="rgb(${t[0]})" stop-opacity="0"/></radialGradient>
 <radialGradient id="${id}b${i}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="10" gradientTransform="matrix(23.435 0 0 12.715 137.85 -6.3575)"><stop stop-color="rgb(${t[1]})" stop-opacity=".6"/><stop offset="1" stop-color="rgb(${t[1]})" stop-opacity="0"/></radialGradient>
 <filter id="${id}r${i}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${t[5] / 2}"/></filter></defs>
 <g clip-path="url(#${id}c${i})"><rect width="275.701" height="317.876" fill="#000"/><rect width="275.701" height="317.876" fill="url(#${id}l${i})"/><rect width="275.701" height="317.876" fill="url(#${id}b${i})"/><rect width="275.701" height="317.876" fill="url(#${id}a${i})"/><rect width="275.701" height="317.876" rx="${t[6]}" fill="none" stroke="rgba(${t[3]},.55)" stroke-width="${t[5] * 0.5}" filter="url(#${id}r${i})"/></g></g>`,
  ).join('') +
  `</svg>`;
$$('#pcStack .pcd').forEach((d, k) =>
  liquidGlass(d, 'pcg' + k, pcCardSVG('pcs' + k), 0, 0, 105.729, 29),
);
const pcCards = $$('#pcStack .pcc').map((el) => ({
  el,
  m: el.querySelector('.pcm'),
  bg: [...el.querySelectorAll('.pcbg')],
  x: el.querySelector('.pcx'),
  d: el.querySelector('.pcd'),
  lt: [...el.querySelectorAll('.lens .lt0,.lens .lt1,.lens .lt2')],
}));
const pcWrap = (d) => ((((d + 1.5) % 3) + 3) % 3) - 1.5;
let pcPos = 0,
  pcTarget = 0,
  pcDrag = null,
  pcIdx = 0;
const pcK = { oy: 0, vy: 0 };
const DETC = [
  [173, 196, 116],
  [0, 218, 252],
  [247, 174, 117],
];
function pcLayout() {
  const w = [0, 1, 2].map((t) =>
      Math.max(0, 1 - Math.abs(pcWrap(t - pcPos))),
    ),
    lo = w.indexOf(Math.max(...w));
  pcCards.forEach((c, k) => {
    const p = pcWrap(k - pcPos),
      ap = Math.abs(p);
    const tx = M.x * 8 * (1 - 0.4 * Math.min(ap, 1)),
      ty = M.y * 6 + pcK.oy * (1 - 0.3 * Math.min(ap, 1)),
      rz = M.x * 1.4;
    c.el.style.transform = `translate(${(p * 314 + tx).toFixed(2)}px,${(ap * 44.03 + ty).toFixed(2)}px) rotate(${(p * 9.8 + rz).toFixed(2)}deg)`;
    c.el.style.zIndex = 10 - Math.round(ap * 3);
    c.m.style.transform = p > 0.5 ? 'scaleX(-1)' : '';
    const f = w.findIndex((v) => v > 0.001),
      ok = lo + '|' + f + '|' + w.map((v) => v.toFixed(3)).join();
    if (c._o !== ok) {
      c._o = ok;
      c.bg.forEach((b, t) => {
        b.style.opacity = t === lo ? 1 : w[t];
        b.style.zIndex = t === lo ? 0 : 1;
      });
      c.lt.forEach((g, t) =>
        g.setAttribute('opacity', t === f ? 1 : w[t].toFixed(3)),
      );
      /* Details lettering follows the card theme (lime / cyan / orange) */
      const sum = w[0] + w[1] + w[2] || 1;
      c.d.querySelector('span').style.color = `rgb(${[0, 1, 2].map((n) => Math.round((w[0] * DETC[0][n] + w[1] * DETC[1][n] + w[2] * DETC[2][n]) / sum))})`;
    }
    c.x.style.opacity = clamp(1 - ap * 1.6, 0, 1);
    c.d.style.pointerEvents = ap < 0.3 ? 'auto' : 'none';
  });
}
function pcSettle(i) {
  const was = pcIdx;
  pcIdx = ((i % 3) + 3) % 3;
  if (pcIdx !== was) {
    Hap.medium();
    novAll = false;
    renderLive();
    renderNov();
    renderEarlier();
    const c = PC[pcIdx];
    countUp($('#pcN' + pcIdx), c.n(), 700, (v) => Math.round(v));
  }
}
pcStack.addEventListener('pointerdown', (e) => {
  if (e.target.closest('.pcd')) return;
  const p = local(e, pcStack);
  pcDrag = {
    id: e.pointerId,
    x0: p.x,
    y0: p.y,
    p0: pcPos,
    lock: 0,
    lx: p.x,
    lt: performance.now(),
    v: 0,
    card: e.target.closest('.pcc'),
  };
});
addEventListener('pointermove', (e) => {
  if (!pcDrag || e.pointerId !== pcDrag.id) return;
  const p = local(e, pcStack),
    dx = p.x - pcDrag.x0,
    dy = p.y - pcDrag.y0;
  if (!pcDrag.lock) {
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      pcDrag.lock = 1;
      try {
        pcStack.setPointerCapture(e.pointerId);
      } catch (_) {}
    } else if (Math.abs(dy) > 8) {
      pcDrag = null;
      return;
    } else return;
  }
  const now = performance.now(),
    was = Math.round(pcPos);
  pcDrag.v = (p.x - pcDrag.lx) / Math.max(1, now - pcDrag.lt);
  pcDrag.lx = p.x;
  pcDrag.lt = now;
  pcPos = pcDrag.p0 - dx / 314;
  pcTarget = pcPos;
  if (Math.round(pcPos) !== was) {
    Hap.tick();
    softTick();
  }
});
const pcUp = (e) => {
  if (!pcDrag || e.pointerId !== pcDrag.id) return;
  const d = pcDrag;
  pcDrag = null;
  if (d.lock) {
    const base = Math.round(d.p0);
    pcTarget = clamp(
      Math.round(pcPos - (d.v * 140) / 314),
      base - 1,
      base + 1,
    );
    pcSettle(pcTarget);
  } else if (d.card && e.type === 'pointerup') {
    const k = +d.card.dataset.i,
      p = pcWrap(k - pcPos);
    if (Math.abs(p) > 0.5) {
      pcTarget = Math.round(pcPos + p);
      Hap.tap();
      pcSettle(pcTarget);
    }
  }
};
addEventListener('pointerup', pcUp);
addEventListener('pointercancel', pcUp);
pcCards.forEach((c) =>
  c.d.addEventListener('click', (e) => {
    tapHap(e);
    const sc = $('#pcScroll');
    sc.scrollTo({
      top: $('#pcLive').offsetTop - sc.clientHeight * 0.12,
      behavior: 'smooth',
    });
  }),
);
let pf = 'all';
const SEG = [
  ['all', 'All', ''],
  [
    'l',
    'Let go',
    '<svg width="7" height="7" viewBox="0 0 7 7" fill="none"><circle cx="3.5" cy="3.5" r="3.5" fill="#C8FF3D"/></svg>',
  ],
  [
    'h',
    'Holding',
    '<svg width="7" height="7" viewBox="0 0 7 7" fill="none"><circle cx="3.5" cy="3.5" r="2.75" stroke-width="1.5" stroke="#C8FF3D"/></svg>',
  ],
  [
    's',
    'Shipping',
    '<svg width="7" height="7" viewBox="0 0 7 7" fill="none"><circle cx="3.5" cy="3.5" r="3.5" fill="#B69CFF"/></svg>',
  ],
];
$('#pcSeg').insertAdjacentHTML(
  'beforeend',
  SEG.map(
    ([k, t, d], i) =>
      `<div class="sg tap${i ? '' : ' on'}" data-hap data-f="${k}">${d}${t}</div>`,
  ).join(''),
);
$$('#pcSeg .sg').forEach((s, i) =>
  s.addEventListener('click', (e) => {
    if (pf === s.dataset.f) return;
    tapHap(e);
    pf = s.dataset.f;
    novAll = false;
    renderLive();
    $$('#pcSeg .sg').forEach((x) => x.classList.toggle('on', x === s));
    $('#pcInd').style.transform = `translateX(${i * 87.25}px)`;
    renderNov();
  }),
);
const LIVE = {
  h: [
    ['Linen Shirt', 62 * 3600, 72 * 3600, '$45.90', 'f'],
    ['Running Cap', 18 * 3600, 72 * 3600, '$29.00', 'f'],
  ],
  s: [
    ['Air Max 90', 'Packed', 1, '$89.00', 'f'],
    ['Desk Lamp', 'In transit', 2, '$58.00', 't'],
  ],
};
/* track width: half card 140.5, full-width card 321 */
let trkW = 140.5;
const hTrack = (p, y) => {
  const w = +(trkW * p).toFixed(4);
  return `<svg width="${trkW}" height="24" viewBox="0 0 ${trkW} 24" fill="none" style="left:16px;top:${y}px;overflow:visible"><rect y="11" width="${trkW}" height="2" rx="1" fill="#1F2218"/><rect y="11" width="${w}" height="2" rx="1" fill="#C8FF3D"/><circle cx="${w}" cy="12" r="4" fill="#C8FF3D" filter="url(#pcGlowL)"/></svg>`;
};
const sTrack = (st, y) => {
  const S = [2, trkW / 3, (trkW * 2) / 3, trkW - 2],
    f = [0, trkW / 3, (trkW * 2) / 3, trkW][st];
  return `<svg width="${trkW}" height="24" viewBox="0 0 ${trkW} 24" fill="none" style="left:16px;top:${y}px;overflow:visible"><rect y="11" width="${trkW}" height="2" rx="1" fill="#1F2218"/><rect y="11" width="${f}" height="2" rx="1" fill="#B69CFF"/>${S.filter(
            (_, i) => i !== st,
          )
            .map(
              (x) =>
                `<circle cx="${x}" cy="12" r="2" fill="${x < f ? '#B69CFF' : '#2C3024'}"/>`,
            )
            .join(
              '',
            )}<circle cx="${f}" cy="12" r="4" fill="#B69CFF" filter="url(#pcGlowP)"/></svg>`;
};
/* category of the centred card: 0 Total, 1 Fashion, 2 Tech */
const inCat = (c) => !pcIdx || c === [null, 'f', 't'][pcIdx];
function renderLive() {
  const item = (r, i, trk) => {
    const y = i * 68;
    return `<div class="pc-nm" style="top:${49 + y}px">${r[0]}</div><div class="pc-tm" style="top:${52 + y}px">${r[1]}</div>${trk(66 + y)}<div class="pc-pr" style="top:${88 + y}px">${r[3]}</div>`;
  };
  /* Live follows both the category card and the segmented filter */
  const h = pf === 'all' || pf === 'h' ? LIVE.h.filter((r) => inCat(r[4])) : [];
  const sh = pf === 'all' || pf === 's' ? LIVE.s.filter((r) => inCat(r[4])) : [];
  trkW = h.length && sh.length ? 140.5 : 321;
  $('#live').innerHTML =
    `<div class="pccard"><svg width="8" height="8" viewBox="0 0 8 8" fill="none" style="left:16px;top:21px"><circle cx="4" cy="4" r="3.25" stroke-width="1.5" stroke="#C8FF3D"/></svg><div class="pc-st" style="color:#adc474">Holding</div>${h.map((r, i) => item([r[0], Math.ceil(r[1] / 3600) + 'h left', 0, r[3]], i, (y) => hTrack(1 - r[1] / r[2], y))).join('')}</div>` +
    `<div class="pccard"><svg width="8" height="8" viewBox="0 0 8 8" fill="none" style="left:16px;top:21px"><circle cx="4" cy="4" r="4" fill="#B69CFF"/></svg><div class="pc-st" style="color:#b69cff">Shipping</div>${sh.map((r, i) => item(r, i, (y) => sTrack(r[2], y))).join('')}</div>`;
  const [holding, shipping] = $('#live').children;
  if (!h.length) holding.remove();
  if (!sh.length) shipping.remove();
  const n = h.length + sh.length;
  $('#pcLive .pcsh span').textContent = n + (n === 1 ? ' piece' : ' pieces');
  if (!n)
    $('#live').innerHTML =
      `<div class="pccard pcempty"><b>Nothing live here</b><span>${pf === 'l' ? 'Pieces you let go are already done.' : 'Nothing is counting down in this view.'}</span></div>`;
}
setInterval(() => {
  LIVE.h.forEach((r) => (r[1] = Math.max(0, r[1] - 60)));
  if (cur === 'pieces') renderLive();
}, 60000);
const NOV = [
  ['Keyboard K2', 'Nov 29 · 11:58 PM', '$169.00', 'l', 't'],
  ['Ceramic Mug Set', 'Nov 29 · 9:30 PM', '$32.00', 'l', 'o'],
  ['Wireless Earbuds', 'Nov 29 · 1:20 AM', '$129.00', 'b', 't'],
  ['Air Fryer', 'Nov 24 · 10:12 PM', '$79.90', 'l', 'o'],
  ['Denim Jacket', 'Nov 21 · 12:40 AM', '$98.00', 'l', 'f'],
  ['Tote Bag', 'Nov 18 · 11:02 PM', '$54.00', 'l', 'f'],
  ['Lip Tint', 'Nov 16 · 1:44 AM', '$18.50', 'l', 'o'],
  ['Smart Watch', 'Nov 14 · 10:30 PM', '$320.00', 'b', 't'],
  ['Hoodie', 'Nov 12 · 9:10 PM', '$62.00', 'l', 'f'],
  ['Candle Set', 'Nov 9 · 12:20 AM', '$27.00', 'l', 'o'],
  ['Phone Case', 'Nov 7 · 11:41 PM', '$19.90', 'l', 't'],
  ['Sneakers', 'Nov 5 · 10:05 PM', '$139.00', 'l', 'f'],
  ['Running Cap', 'Nov 3 · 8:50 PM', '$29.00', 'h', 'f'],
  ['Desk Lamp', 'Nov 1 · 11:15 PM', '$58.00', 's', 't'],
];
let novAll = false;
function renderNov() {
  const mine = NOV.filter((r) => inCat(r[4]));
  let rows = mine.filter((r) => pf === 'all' || r[3] === pf);
  const kept = mine
    .filter((r) => r[3] === 'l')
    .reduce((a, r) => a + +r[2].replace(/[$,]/g, ''), 0);
  $('#nov').previousElementSibling.querySelector('span').textContent =
    (pcIdx ? money(kept) : '$612.40') + ' kept';
  const total = rows.length;
  if (!novAll) rows = rows.slice(0, 5);
  const lab = {
    l: 'Let go',
    b: 'Bought anyway',
    h: 'Holding',
    s: 'Shipping',
  };
  $('#nov').innerHTML =
    rows
      .map(
        (r, i) =>
          `<div class="pcrow${r[3] === 'b' ? ' b' : ''}"><svg class="mk" width="36" height="36" viewBox="0 0 36 36"><use href="#pm${r[3].toUpperCase()}"/></svg><div class="nm">${r[0]}</div><div class="dt">${r[1]}</div><div class="am">${r[2]}</div><div class="sx">${lab[r[3]]}</div>${total > 5 || i < rows.length - 1 ? '<div class="ln"></div>' : ''}</div>`,
      )
      .join('') +
    (total > 5
      ? `<div class="pcmore tap" data-hap id="novMore"><div>${novAll ? 'Show less' : `See all ${total} pieces`}</div></div>`
      : '') +
    (total === 0
      ? `<div class="pcempty">No ${lab[pf].toLowerCase()} pieces in November</div>`
      : '');
  armTaps($('#nov'));
  const m = $('#novMore');
  if (m)
    m.addEventListener('click', (e) => {
      tapHap(e);
      novAll = !novAll;
      renderNov();
    });
}
const ERL = [
  ['October', '$400.10', 8, 'llllllxl', 'fftffotf', { f: 214.6, t: 139 }],
  ['September', '$1,642.30', 14, 'lllxllllllxlll', 'ftfotfftfotfft', { f: 688.4, t: 811.9 }],
  ['August', '$1,335.41', 12, 'lllllxllllll', 'ftfotfftfotf', { f: 524.11, t: 673.3 }],
];
function renderEarlier() {
  let all = 0;
  $('#earlier').innerHTML = ERL.map((r, j) => {
  const y = j * 70;
    const dots = [...r[3]].filter((_, i) => inCat(r[4][i]));
    all += dots.length;
    const amt = pcIdx ? money(r[5][[null, 'f', 't'][pcIdx]]) : r[1];
  return (
    `<div class="mo" style="top:${17 + y}px">${r[0]}</div><div class="am" style="top:${17 + y}px">${amt}</div>` +
    dots
      .map(
        (c, i) =>
          `<svg width="7" height="7" viewBox="0 0 7 7" fill="none" style="left:${18 + i * 11}px;top:${49 + y}px">${c === 'x' ? '<circle opacity="0.7" cx="3.5" cy="3.5" r="2.9" stroke-width="1.2" stroke="#FF6B5E"/>' : '<circle cx="3.5" cy="3.5" r="3.5" fill="#C8FF3D"/>'}</svg>`,
      )
      .join('') +
    `<div class="ct" style="top:${46 + y}px">${dots.length} pieces</div>` +
    (j < 2 ? `<div class="ln" style="top:${79 + y}px"></div>` : '')
  );
}).join('');
  $('#earlier').previousElementSibling.querySelector('span').textContent =
    all + ' pieces';
}
renderEarlier();
hooks.pieces = {
  enter() {
    $('#pcScroll').scrollTop = 0;
    pcPos = pcTarget = 0;
    pcIdx = 0;
    renderLive();
    renderNov();
    renderEarlier();
    PC.forEach((c, i) =>
      countUp($('#pcN' + i), c.n(), 900, (v) => Math.round(v)),
    );
    pcK.oy = -26;
    pcK.vy = 0;
  },
};
addEventListener('semshake', () => {
  if (cur === 'pieces') {
    pcK.vy += (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 4);
    Hap.heavy();
  }
  if (cur === 'goals') {
    G.sloshV += 0.25;
    Hap.medium();
  }
});
function piecesFrame() {
  if (!pcDrag || !pcDrag.lock) {
    pcPos += (pcTarget - pcPos) * 0.16;
    if (Math.abs(pcTarget - pcPos) < 0.0005) pcPos = pcTarget;
  }
  pcK.vy += -pcK.oy * 0.12;
  pcK.vy *= 0.82;
  pcK.oy += pcK.vy;
  if (Math.abs(pcK.oy) < 0.01 && Math.abs(pcK.vy) < 0.01) {
    pcK.oy = 0;
    pcK.vy = 0;
  }
  const k = [
    pcPos.toFixed(4),
    pcK.oy.toFixed(2),
    M.x.toFixed(3),
    M.y.toFixed(3),
  ].join();
  if (piecesFrame.k === k) return;
  piecesFrame.k = k;
  pcLayout();
}
pcLayout();
