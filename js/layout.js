/* ================= LAYOUT / SCALE ================= */
const dev = $('#dev');
let S = 1,
  H = 852,
  mobile = false;
function layout() {
  const w = innerWidth,
    h = innerHeight;
  mobile =
    w < 560 || (matchMedia('(pointer:coarse)').matches && w < 900);
  document.body.classList.toggle('mob', mobile);
  document.body.classList.toggle('desk', !mobile);
  let crop = 0,
    fit = 1;
  let safeT = 0;
  if (mobile) {
    S = w / 393;
    H = h / S;
    /* top inset in design px: the real status bar (home-screen app) or 0 in Safari. ?inset=59 fakes it for testing */
    const q = new URLSearchParams(location.search).get('inset');
    safeT = (q != null ? +q : $('#safeProbe').offsetHeight) / S;
    /* the design's own 54px status bar is replaced by the real one: line content up just under it */
    crop = 54 - Math.max(safeT, 10);
    dev.style.left = '0px';
    dev.style.top = '0px';
  } else {
    H = 852;
    S = Math.min(1, (h - 48) / 852);
    dev.style.left = (w - 393 * S) / 2 + 'px';
    dev.style.top = (h - 852 * S) / 2 + 'px';
  }
  dev.style.height = H + 'px';
  dev.style.transform = `scale(${S})`;
  document.documentElement.style.setProperty('--crop', crop + 'px');
  document.documentElement.style.setProperty('--fit', fit);
  document.documentElement.style.setProperty('--safeT', safeT + 'px');
  /* fixed 393x852 screens: on a short viewport they scroll at full width instead of shrinking */
  $$('.stagebox').forEach((b) => {
    b.style.height = 852 - crop + 'px';
  });
  /* Home keeps the same width (and side margins) as every other screen. On a short viewport (Safari with its toolbars)
     the tiles overlap a little more so all three stay visible: sizes and shapes never change. */
  const need = mobile ? Math.max(0, 825 - (H + crop)) : 0; /* 825 = just under the bottom card (ends at 821), so its edge isn't cut */
  const up = Math.min(Math.max(0, need - 30), 24) /* title + all tiles */,
    c = Math.min((need - up) / 2, 18) /* 2nd tile over the 1st */,
    l = Math.min(need - up - c, 22); /* 3rd tile over the 2nd */
  const lift = { '#home .h1': up, '#Lsaved': up, '#Lcol': up + c, '#Lleft': up + c + l };
  for (const k in lift) $(k).style.marginTop = -lift[k] + 'px';
  const hb = $('#home .stagebox');
  /* very short screens (need left over) can still scroll */
  if (hb) hb.style.height = (need ? Math.max(H, 825 - up - c - l - crop) : 852 - crop) + 'px';
}
$$('#home>.stage,#goals>.stage').forEach((st) => {
  const sc = document.createElement('div');
  sc.className = 'scroll stagescroll';
  const bx = document.createElement('div');
  bx.className = 'stagebox';
  st.parentNode.insertBefore(sc, st);
  sc.appendChild(bx);
  bx.appendChild(st);
});
addEventListener('resize', layout);
layout();
/* convert a client point to stage (393x852) coords of an element's stage */
function local(e, el) {
  const r = el.getBoundingClientRect();
  const k = r.width / (el.offsetWidth || 1);
  return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
}
