/* ================= HOME ================= */
const STATE = {
  pieces: 32,
  saved: 3990.21,
  hold: (1 * 24 + 12) * 3600 + 31 * 60 + 0,
  bought: 0,
};
const NS = 'http://www.w3.org/2000/svg';
function cardSVG(
  id,
  { w, h, l, r, top, base, g0, g1, rad, glow, inner },
  split,
) {
  const d = rpoly(trap(w, h, l, r), 42.27);
  const out = `<svg class="shape" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="left:${(393 - w) / 2}px;top:${top}px">
  <defs>
   <linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g0}" stop-opacity="0"/><stop offset="1" stop-color="${g1}"/></linearGradient>
   <radialGradient id="${id}r" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="${rad}" stop-opacity=".6"/><stop offset="1" stop-color="${rad}" stop-opacity="0"/></radialGradient>
   <radialGradient id="${id}s" cx=".5" cy=".3" r=".5"><stop offset="0" stop-color="#fff" stop-opacity="${base === '#C8FF3D' ? 0.35 : 0.07}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
   <filter id="${id}g" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="40"/></filter>
   <filter id="${id}i" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur in="SourceAlpha" stdDeviation="14" result="b"/><feComposite in="SourceAlpha" in2="b" operator="out" result="o"/><feFlood flood-color="${inner}" flood-opacity=".75"/><feComposite in2="o" operator="in"/></filter>
   <clipPath id="${id}c"><path d="${d}"/></clipPath>
  </defs>
  <path d="${d}" fill="${glow}" opacity=".32" filter="url(#${id}g)"/>
  <path d="${d}" fill="${base}"/>
  <path d="${d}" fill="url(#${id}l)"/>
  <path d="${d}" fill="url(#${id}r)"/>
  <g clip-path="url(#${id}c)"><ellipse class="sheen" cx="${w / 2}" cy="${h * 0.3}" rx="${w * 0.55}" ry="${h * 0.5}" fill="url(#${id}s)"/></g>
  <path d="${d}" fill="#000" filter="url(#${id}i)"/>
  <path d="${d}" fill="none" stroke="rgba(230,255,158,.28)" stroke-width="1"/>
  </svg>`;
  if (!split) return out;
  /* same drawing in three stacked SVGs (below sheen / sheen / above sheen): only the light middle one repaints when the sheen moves */
  const head = out.slice(0, out.indexOf('</defs>') + 7);
  const parts = out.slice(head.length).split(/\n\s*/).filter(Boolean);
  const below = parts
      .filter(
        (p) =>
          p.startsWith('<path') &&
          !/filter="url\(#[^)]*i\)"|stroke=/.test(p),
      )
      .join(''),
    sheen = parts.find((p) => p.startsWith('<g clip-path')),
    above = parts
      .filter((p) => /filter="url\(#[^)]*i\)"|stroke=/.test(p))
      .join('');
  const op = base === '#C8FF3D' ? 0.35 : 0.07,
    clip = `path('${d}')`;
  const sh = `<div class="sheenL" style="left:${(393 - w) / 2}px;top:${top}px;width:${w}px;height:${h}px;clip-path:${clip};-webkit-clip-path:${clip}"><i class="sheen" data-rx="${w * 0.55}" data-ry="${h * 0.5}" style="width:${w * 1.1}px;height:${h}px;background:radial-gradient(50% 50% at 50% 30%,rgba(255,255,255,${op}),rgba(255,255,255,0));transform:translate3d(${w / 2 - w * 0.55}px,${h * 0.3 - h * 0.5}px,0)"></i></div>`;
  return head + below + '</svg>' + sh + head + above + '</svg>';
}
const MONTHS = ['JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const CUM = [
  310, 620, 1108, 1520, 2180, 3010, 3578, 3990.21,
]; /* Jun..Dec(+now) */
const HOME_CARDS = {
  saved: {
    w: 373,
    h: 387.79,
    l: 87.17,
    r: 285.83,
    top: 143,
    base: '#C8FF3D',
    g0: '#E9FF00',
    g1: '#E9FF00',
    rad: '#707A00',
    glow: '#E6F24A',
    inner: '#C8D43A',
  },
  col: {
    w: 373,
    h: 236.42,
    l: 87,
    r: 285.65,
    top: 487.08,
    base: '#151804',
    g0: '#899601',
    g1: '#C9E010',
    rad: '#0d0f00',
    glow: '#E6F24A',
    inner: '#C8D43A',
  },
};
function buildHome() {
  /* saved card */
  $('#Lsaved').innerHTML =
    cardSVG('cs', HOME_CARDS.saved, 1) +
    `<div class="t-c" style="top:174px;font-size:16.9px;color:#425C00;letter-spacing:-.5px">Saved Money</div>
    <div class="t-c" id="hNum" style="top:197px;font-size:52.4px;color:#425C00;letter-spacing:-1.57px;font-variant-numeric:tabular-nums">$3,990.21</div>
    <svg id="hGraph" class="abs" width="393" height="160" viewBox="0 0 393 160" style="left:0;top:262px;touch-action:none;overflow:visible"></svg>
    <div class="chip" id="hChip" style="top:310px;left:190px">+$412</div>
    <div class="glass tap" data-hap data-go="saved" style="left:142px;top:435px;color:#425C00">Details</div>`;
  /* collected card */
  $('#Lcol').innerHTML =
    cardSVG('cc', HOME_CARDS.col, 1).replace(
      'opacity=".32"',
      'opacity=".22"',
    ) +
    `<div class="t-c" style="top:531px;font-size:16.9px;color:#ADC474;letter-spacing:-.5px">Collected Shapes</div>
    <div class="t-c" id="hPieces" style="top:561px;font-size:52.4px;color:#ADC474;letter-spacing:-1.57px">32</div>
    <div class="glass tap" data-hap data-go="pieces" style="left:142px;top:634.5px;color:#ADC474">Details</div>`;
  /* left times */
  $('#Lleft').innerHTML =
    cardSVG(
      'cl',
      {
        w: 373,
        h: 130.5,
        l: 86,
        r: 284.65,
        top: 690.5,
        base: '#000',
        g0: '#899601',
        g1: '#282C00',
        rad: '#202300',
        glow: '#9CA528',
        inner: '#50551A',
      },
      1,
    ).replace('opacity=".32"', 'opacity=".25"') +
    `<div class="abs tap" data-go="pieces" style="left:40px;top:690px;width:313px;height:131px"></div>
    <div class="abs" style="left:90px;top:712px;font:600 16.9px var(--f);color:#767D2F;letter-spacing:-.5px;pointer-events:none">Left times of</div>
    <div class="abs" style="left:198px;top:710px;display:flex;gap:3px;align-items:center;padding:3px 7px 3px 8px;border-radius:24px;box-shadow:0 0 0 .8px rgba(173,196,116,.45);font:600 13px var(--f);color:rgba(173,196,116,.7);pointer-events:none"><svg width="9" height="10" viewBox="0 0 9 10"><use href="#biIco" fill="rgba(173,196,116,.7)"/></svg>iPhone Duo</div>
    <div class="t-c" id="hLeft" style="top:749px;font-size:36.2px;color:#767D2F;letter-spacing:-1.08px;pointer-events:none">1d 12h 31m</div>`;
  armTaps($('#home'));
  drawHomeGraph(3);
}
/* graph inside the saved card: cumulative line Jun..Dec with month scrub */
let hSel = 3;
function drawHomeGraph(t) {
  hSel = t;
  const sel = clamp(Math.round(t), 1, 6);
  const g = $('#hGraph'),
    X = (i) => -2 + i * (397 / 7),
    max = 4200,
    Y = (v) => 110 - (v / max) * 95;
  const P = CUM.map((v, i) => [X(i), Y(v)]);
  const line = spline(P),
    area = line + `L${X(7)},140L${X(0)},140Z`;
  const clip = rpoly(trap(373, 387.79, 87.17, 285.83), 42.27);
  let ticks = '';
  for (let x = 74; x <= 319; x += 4.9) {
    ticks += `<line x1="${x}" x2="${x}" y1="139" y2="${Math.round((x - 74) / 4.9) % 5 === 0 ? 147 : 144}" stroke="#6B8A00" stroke-width=".8" opacity="${1 - Math.abs(x - 196) / 140}"/>`;
  }
  const labs = MONTHS.map((m, i) => {
    const x = X(i + 1);
    const o = clamp(1 - Math.abs(x - 196) / 150, 0, 1);
    return `<text x="${x}" y="158" text-anchor="middle" font-size="8.5" font-weight="${i + 1 === sel ? 700 : 500}" fill="${i + 1 === sel ? '#2c3a00' : '#6B8A00'}" opacity="${o}" letter-spacing=".4">${m}</text>`;
  }).join('');
  /* point on the same spline segment: x is linear in u because the control points are evenly spaced */
  const P2 = P,
    i = clamp(Math.floor(t), 0, 6),
    u = t - i,
    p0 = P2[i - 1] || P2[i],
    p1 = P2[i],
    p2 = P2[i + 1],
    p3 = P2[i + 2] || p2;
  const c1 = p1[1] + (p2[1] - p0[1]) / 6,
    c2 = p2[1] - (p3[1] - p1[1]) / 6,
    w = 1 - u;
  const mx = X(t),
    my =
      w * w * w * p1[1] +
      3 * w * w * u * c1 +
      3 * w * u * u * c2 +
      u * u * u * p2[1];
  g.innerHTML = `<defs><linearGradient id="ha" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#425C00" stop-opacity=".34"/><stop offset="1" stop-color="#425C00" stop-opacity="0"/></linearGradient><linearGradient id="hl" gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="340" y2="0"><stop offset="0" stop-color="#3f5a00" stop-opacity=".1"/><stop offset=".55" stop-color="#3f5a00" stop-opacity=".7"/><stop offset="1" stop-color="#3f5a00"/></linearGradient><linearGradient id="hm" gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="340" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="hmk" maskUnits="userSpaceOnUse" x="-20" y="-20" width="440" height="200"><rect x="-20" y="-20" width="440" height="200" fill="url(#hm)"/></mask><clipPath id="hc"><path d="${clip}" transform="translate(10 -119)"/></clipPath></defs>
   <g clip-path="url(#hc)"><path d="${area}" fill="url(#ha)" mask="url(#hmk)"/><path d="${line}" fill="none" stroke="url(#hl)" stroke-width="1.6" stroke-linecap="round"/>
   <line x1="${mx}" x2="${mx}" y1="${my + 6}" y2="${150}" stroke="#425C00" stroke-dasharray="2 2.5" stroke-width="1"/>
   ${ticks}${labs}
   <circle cx="${mx}" cy="${my}" r="5.5" fill="#F4FFD0" stroke="#3f5a00" stroke-width="2"/></g>`;
  const chip = $('#hChip');
  chip.style.left = mx + 'px';
  chip.style.top = 262 + my - 30 + 'px';
  chip.textContent = '+$' + fmt(CUM[sel] - CUM[sel - 1]);
}
function homeGraphDrag() {
  const g = $('#hGraph');
  let on = false;
  const pick = (e) => {
    const p = local(e, $('#homeStage'));
    const t = clamp((p.x + 2) / (397 / 7), 1, 6),
      was = Math.round(hSel);
    drawHomeGraph(t);
    if (Math.round(t) !== was) {
      Hap.tick();
      softTick();
    }
  };
  g.addEventListener('pointerdown', (e) => {
    on = true;
    $('#hChip').style.transition = 'none';
    g.setPointerCapture(e.pointerId);
    pick(e);
    e.stopPropagation();
  });
  g.addEventListener('pointermove', (e) => {
    if (on) pick(e);
  });
  const up = () => {
    on = false;
    $('#hChip').style.transition = '';
  };
  g.addEventListener('pointerup', up);
  g.addEventListener('pointercancel', up);
}
/* liquid glass for the Details pills: the card under the pill is drawn again inside it and
   bent by a displacement map shaped like a rounded glass bezel (edges refract inward, slight
   magnification in the middle), with a small RGB split like real glass. Works in Safari too,
   because it filters an element instead of using backdrop-filter:url(). */
let lgMap = {};
function liquidMap(W, H) {
  const key = W + 'x' + H;
  if (lgMap[key]) return lgMap[key];
  const k = 3,
    c = document.createElement('canvas');
  c.width = W * k;
  c.height = H * k;
  const ctx = c.getContext('2d'),
    im = ctx.createImageData(c.width, c.height);
  const hw = W / 2,
    hh = H / 2,
    r = Math.min(hw, hh),
    bez = 11;
  const sdf = (x, y) => {
    const qx = Math.abs(x - hw) - (hw - r),
      qy = Math.abs(y - hh) - (hh - r);
    return (
      Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
      Math.min(Math.max(qx, qy), 0) -
      r
    );
  };
  for (let j = 0; j < c.height; j++)
    for (let i = 0; i < c.width; i++) {
      const x = (i + 0.5) / k,
        y = (j + 0.5) / k,
        d = -sdf(x, y);
      let dx = 0,
        dy = 0;
      if (d >= 0) {
        const gx = sdf(x + 0.25, y) - sdf(x - 0.25, y),
          gy = sdf(x, y + 0.25) - sdf(x, y - 0.25),
          gl = Math.hypot(gx, gy) || 1;
        if (d < bez) {
          const t = 1 - d / bez,
            m = 1 - Math.sqrt(1 - t * t);
          dx = (-gx / gl) * m;
          dy = (-gy / gl) * m;
        } /* circular bezel profile */
        dx += (-(x - hw) / hw) * 0.12;
        dy += (-(y - hh) / hh) * 0.12; /* gentle lens magnification */
      }
      const o = (j * c.width + i) * 4;
      im.data[o] = 128 + clamp(dx, -1, 1) * 127;
      im.data[o + 1] = 128 + clamp(dy, -1, 1) * 127;
      im.data[o + 2] = 128;
      im.data[o + 3] = 255;
    }
  ctx.putImageData(im, 0, 0);
  return (lgMap[key] = c.toDataURL());
}
function liquidGlass(
  btn,
  id,
  card,
  cardLeft,
  cardTop,
  W = 112,
  H = 31,
) {
  const bx = parseFloat(btn.style.left) - cardLeft,
    by = parseFloat(btn.style.top) - cardTop;
  const inner = card
    .replace(/^\s*<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '');
  const ch = (n, sc, row) =>
    `<feDisplacementMap in="SourceGraphic" in2="m" scale="${sc}" xChannelSelector="R" yChannelSelector="G" result="d${n}"/><feColorMatrix in="d${n}" type="matrix" values="${row} 0 0 0 1 0" result="c${n}"/>`;
  btn.insertAdjacentHTML(
    'afterbegin',
    `<svg class="lens" width="${W}" height="${H}" viewBox="${bx} ${by} ${W} ${H}" aria-hidden="true">
   <defs><filter id="${id}f" filterUnits="userSpaceOnUse" x="${bx}" y="${by}" width="${W}" height="${H}" color-interpolation-filters="sRGB">
    <feImage href="${liquidMap(W, H)}" x="${bx}" y="${by}" width="${W}" height="${H}" preserveAspectRatio="none" result="m"/>
    ${ch('r', 30, '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0')}${ch('g', 33, '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0')}${ch('b', 36, '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0')}
    <feComposite in="cr" in2="cg" operator="arithmetic" k2="1" k3="1" result="rg"/><feComposite in="rg" in2="cb" operator="arithmetic" k2="1" k3="1" result="rgb"/>
    <feColorMatrix in="rgb" type="saturate" values="1.25"/><feComponentTransfer><feFuncR type="linear" slope="1.06"/><feFuncG type="linear" slope="1.06"/><feFuncB type="linear" slope="1.06"/></feComponentTransfer>
   </filter></defs>
   <g filter="url(#${id}f)">${inner}</g></svg>`,
  );
}
buildHome();
homeGraphDrag();
liquidGlass(
  $('#Lsaved .glass'),
  'lgs',
  cardSVG('lgsc', HOME_CARDS.saved),
  10,
  143,
);
liquidGlass(
  $('#Lcol .glass'),
  'lgc',
  cardSVG('lgcc', HOME_CARDS.col).replace(
    'opacity=".32"',
    'opacity=".22"',
  ),
  10,
  487.08,
);
let homeFirst = true;
hooks.home = {
  enter() {
    countUp($('#hNum'), STATE.saved, 1300, (v) => money(v));
    countUp($('#hPieces'), STATE.pieces, 900, (v) => Math.round(v));
    homeFirst = false;
  },
};
setInterval(() => {
  STATE.hold = Math.max(0, STATE.hold - 1);
  const s = STATE.hold,
    d = Math.floor(s / 86400),
    h = Math.floor((s % 86400) / 3600),
    m = Math.floor((s % 3600) / 60);
  const el = $('#hLeft');
  if (el) el.textContent = `${d}d ${h}h ${m}m`;
}, 1000);
/* tilt rendering for the home stack */
const lay = [$('#Lsaved'), $('#Lcol'), $('#Lleft')];
function homeFrame() {
  /* sizes and proportions stay as designed: each tile only slides and turns in-plane, by its own depth */
  const x = M.x,
    y = M.y;
  const hk = x.toFixed(3) + ',' + y.toFixed(3);
  if (homeFrame.k === hk) return;
  homeFrame.k = hk;
  $('#stack').style.transform = 'none';
  const DX = [14, 24, 34],
    DY = [11, 17, 23],
    RZ = [1.8, -2.4, 3.0];
  lay.forEach((L, i) => {
    L.style.transformOrigin = '196.5px ' + [337, 605, 756][i] + 'px';
    L.style.transform = `translate3d(${(x * DX[i]).toFixed(2)}px,${(y * DY[i]).toFixed(2)}px,0) rotate(${(x * RZ[i]).toFixed(2)}deg)`;
    const cx = (373 / 2 - x * 160).toFixed(1),
      cy = ((i ? 60 : 130) - y * 120).toFixed(1);
    if (L._sx !== cx || L._sy !== cy) {
      L._sx = cx;
      L._sy = cy;
      L.querySelectorAll('.sheenL .sheen').forEach((sh) => {
        sh.style.transform = `translate3d(${(cx - sh.dataset.rx).toFixed(1)}px,${(cy - sh.dataset.ry).toFixed(1)}px,0)`;
      });
    }
  });
}
