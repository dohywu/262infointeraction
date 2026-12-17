/* ================= MENU (hold / pill) ================= */
const menu = $('#menu'),
  bubs = $$('#menu .bub');
/* Figma 606:8651: frame 1 = idle, frame 2 = one bubble picked. The picked one grows, the other two shrink AND slide away from it.
   The design shows Saved picked; Goals is its mirror, Pieces (top) pushes both side bubbles outward. */
const BASE = {
  pieces: [132, 586, 127, 77, 17],
  saved: [33, 670, 115, 77, 17],
  goals: [250, 670, 115, 77, 17],
  home: [134, 769, 125, 49, 17],
};
const SEL = {
  saved: {
    saved: [40, 639, 146, 98.4, 22],
    pieces: [212, 617, 84.6, 51.3, 11.5],
    goals: [269.2, 682.9, 76.6, 51.3, 11.5],
    home: BASE.home,
  },
  goals: {
    goals: [207, 639, 146, 98.4, 22],
    pieces: [96.4, 617, 84.6, 51.3, 11.5],
    saved: [47.2, 682.9, 76.6, 51.3, 11.5],
    home: BASE.home,
  },
  pieces: {
    pieces: [123.5, 560, 146, 98.4, 22],
    saved: [40, 682.9, 76.6, 51.3, 11.5],
    goals: [276.4, 682.9, 76.6, 51.3, 11.5],
    home: BASE.home,
  },
  home: { ...BASE, home: [124, 760, 145, 60, 19] },
};
let menuOn = false,
  menuSel = null,
  menuOrigin = null,
  menuViaTilt = false,
  tiltRef = { x: 0, y: 0 };
function menuY() {
  return mobile ? H - 852 + 0 : 0;
} /* bubbles keep their distance from the bottom edge */
function placeBubs() {
  const dy = H - 852;
  bubs.forEach((b) => {
    const k = b.dataset.to;
    const r = (menuSel == null ? BASE : SEL[menuSel])[k];
    b.style.left = r[0] + 'px';
    b.style.top = r[1] + dy + 'px';
    b.style.width = r[2] + 'px';
    b.style.height = r[3] + 'px';
    b.style.fontSize = r[4] + 'px';
    b.style.borderRadius = Math.min(r[3] / 2, 38) + 'px';
  });
}
function openMenu() {
  if (menuOn) return;
  menuOn = true;
  menuSel = null;
  tiltRef = { x: M.x, y: M.y };
  placeBubs();
  menu.classList.add('on');
  Hap.medium();
  bubs.forEach((b, i) => (b.style.transitionDelay = i * 30 + 'ms'));
  setTimeout(
    () => bubs.forEach((b) => (b.style.transitionDelay = '0ms')),
    300,
  );
}
function closeMenu(go2) {
  if (!menuOn) return;
  menuOn = false;
  menu.classList.remove('on');
  if (go2) {
    Hap.medium();
    go(go2, go2 === 'home' ? 'fade' : 'push');
  }
  menuSel = null;
}
function selectBub(k) {
  if (k === menuSel) return;
  menuSel = k;
  placeBubs();
  if (k) {
    Hap.tick();
    softTick();
  }
}
function bubAt(e) {
  const p = local(e, dev);
  const dy = H - 852;
  let best = null,
    bd = 1e9;
  bubs.forEach((b) => {
    const k = b.dataset.to,
      r = BASE[k];
    const cx = r[0] + r[2] / 2,
      cy = r[1] + dy + r[3] / 2;
    const d = Math.hypot(p.x - cx, p.y - cy);
    if (d < bd) {
      bd = d;
      best = k;
    }
  });
  return bd < 95 ? best : null;
}
/* hold anywhere on Home, or press the Home pill, then slide to a bubble and lift */
let menuJust = 0,
  holdT = null,
  holdStart = null,
  dragMenu = false;
function armHold(el, instantOnPill) {
  el.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.tap') && !instantOnPill) return;
    if (e.target.closest('#hGraph')) return;
    holdStart = {
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId,
      pill: instantOnPill,
    };
    clearTimeout(holdT);
    holdT = setTimeout(
      () => {
        openMenu();
        dragMenu = true;
      },
      instantOnPill ? 260 : 420,
    );
  });
}
{
  const mv = (e) => {
    if (!holdStart || e.pointerId !== holdStart.id) return;
    if (
      !menuOn &&
      Math.hypot(e.clientX - holdStart.x, e.clientY - holdStart.y) > 10
    ) {
      clearTimeout(holdT);
      if (!holdStart.pill) {
        holdStart = null;
        return;
      } else if (e.clientY < holdStart.y - 14) {
        openMenu();
        dragMenu = true;
      }
    }
    if (menuOn && dragMenu) selectBub(bubAt(e));
  };
  const up = (e) => {
    if (!holdStart || e.pointerId !== holdStart.id) return;
    clearTimeout(holdT);
    if (menuOn && dragMenu) {
      dragMenu = false;
      const k = menuSel;
      if (k) {
        closeMenu(k);
        menuJust = performance.now();
      } else menuSel = null;
    }
    holdStart = null;
  };
  addEventListener('pointermove', mv, true);
  addEventListener('pointerup', up, true);
  addEventListener(
    'pointercancel',
    (e) => {
      if (holdStart && e.pointerId === holdStart.id) {
        clearTimeout(holdT);
        holdStart = null;
        dragMenu = false;
      }
    },
    true,
  );
}
armHold($('#homeStage'), false);
$$('.navpill').forEach((p) => {
  armHold(p, true);
  p.addEventListener('click', (e) => {
    if (menuOn || performance.now() - menuJust < 500) return;
    Hap.tap();
    go('home', 'fade');
  });
});
bubs.forEach((b) =>
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    tapHap(e, 'medium');
    closeMenu(b.dataset.to);
  }),
);
menu
  .querySelector('.blur')
  .addEventListener('click', () => closeMenu());
menu.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse' && menuOn && !dragMenu)
    selectBub(bubAt(e));
});
/* tilt to choose a bubble while the menu is open */
function menuFrame() {
  if (!menuOn || dragMenu) return;
  const dx = M.x - tiltRef.x,
    dy = M.y - tiltRef.y;
  if (!M.live) return;
  let k = null;
  if (Math.hypot(dx, dy) > 0.35) {
    const a = (Math.atan2(dy, dx) * 180) / Math.PI;
    k =
      a > -135 && a < -45
        ? 'pieces'
        : a >= -45 && a <= 45
          ? 'goals'
          : a > 45 && a < 135
            ? 'home'
            : 'saved';
  }
  if (k !== menuSel) selectBub(k);
}
bubs.forEach((b) => armTaps(b.parentNode));
bubs.forEach((b) => b.setAttribute('data-hap', ''));
armTaps(menu);
