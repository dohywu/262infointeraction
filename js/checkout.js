/* ================= CHECKOUT / SHEET ================= */
const sheet = $('#sheet'),
  scrim = $('#scrim');
let sheetState = 'closed',
  piecePaid = false;
function setSheet(st) {
  sheetState = st;
  const A = $('#paneA'),
    B = $('#paneB');
  scrim.classList.toggle('on', st !== 'closed');
  if (st === 'closed') {
    sheet.classList.remove('up');
    return;
  }
  sheet.classList.add('up');
  /* the sheet sits on the bottom edge; tall/slide shrink on short viewports (Safari bars) */
  const room = $('#checkout .stage').clientHeight - (mobile ? 14 : 198);
  if (st === 'card') {
    sheet.style.height = '440px';
    A.classList.remove('off');
    B.classList.add('off');
    $('#sLogo').style.top = '30px';
    $('#pName').style.top = '98px';
    $('#pPrice').style.top = '121px';
    $('#card').style.top = '190px';
    $('#real1').style.top = '377px';
    $('#side').style.opacity = 0;
    $('#tot').style.opacity = 0;
  }
  if (st === 'tall') {
    const th = Math.min(654, room),
      d = 654 - th;
    sheet.style.height = th + 'px';
    A.classList.remove('off');
    B.classList.add('off');
    $('#sLogo').style.top = '35px';
    $('#pName').style.top = 198 - d + 'px';
    $('#pPrice').style.top = 221 - d + 'px';
    $('#card').style.top = 288 - d + 'px';
    $('#real1').style.top = 589 - d + 'px';
    $('#tot').style.top = 487 - d + 'px';
    $('#side').style.top = Math.max(64, 92 - d) + 'px';
    $('#side').style.opacity = 1;
    $('#tot').style.opacity = 1;
  }
  if (st === 'slide') {
    sheet.style.height = Math.min(509, room) + 'px';
    A.classList.add('off');
    B.classList.remove('off');
    $('#sLogo').style.top = '30px';
  }
}
let tallTimer;
$$('#checkout .pay').forEach((b) =>
  b.addEventListener('click', (e) => {
    tapHap(e, 'medium');
    resetSlide();
    setSheet('card');
    clearTimeout(tallTimer);
    tallTimer = setTimeout(() => {
      if (sheetState === 'card') {
        setSheet('tall');
        Hap.tick();
      }
    }, 1100);
  }),
);
$('#sheetX').addEventListener('click', (e) => {
  tapHap(e);
  if (piecePaid) {
    piecePaid = false;
    setSheet('closed');
    setTimeout(() => go('home', 'fade'), 250);
  } else setSheet('closed');
});
scrim.addEventListener('click', () => {
  if (!piecePaid) setSheet('closed');
});
['#real1', '#real2'].forEach((s) =>
  $(s).addEventListener('click', (e) => {
    tapHap(e, 'warn');
    toast('Handing you back to the store’s own checkout');
    STATE.bought++;
    setTimeout(() => setSheet('closed'), 600);
  }),
);
/* double-tap the card = the side-button double-click of a wallet */
let lastTap = 0;
const card = $('#card');
card.addEventListener('pointerup', (e) => {
  const n = performance.now();
  if (n - lastTap < 380) {
    lastTap = 0;
    payCard();
  } else {
    lastTap = n;
    Hap.tick();
    if (sheetState === 'card') {
      setSheet('tall');
    }
  }
});
card.addEventListener('dblclick', (e) => e.preventDefault());
function payCard() {
  if (sheetState !== 'tall' && sheetState !== 'card') return;
  card.classList.remove('pay');
  void card.offsetWidth;
  card.classList.add('pay');
  audioInit();
  payBlip();
  Hap.medium();
  setTimeout(() => {
    setSheet('slide');
  }, 520);
}
/* slide to pay */
const sl = $('#slide'),
  knob = $('#slKnob'),
  fill = $('#slFill');
let sx = 0,
  sdrag = false,
  spos = 0,
  sstep = -1,
  snote = -1;
const SMAX = 343 - 8 - 83;
function setSlide(p) {
  spos = clamp(p, 0, SMAX);
  knob.style.transform = `translateX(${spos}px)`;
  fill.style.width = 83 + spos + 'px';
  const k = spos / SMAX;
  fill.style.boxShadow = `0 0 ${18 * k}px rgba(200,255,61,${0.55 * k})`;
  $('#slLab').style.opacity = 1 - k * 3;
  $('#slChev').style.opacity = k > 0.15 && k < 0.98 ? 1 : 0;
  const almost = k > 0.12;
  $('#bTitle').textContent = almost
    ? 'Almost\nthere'
    : 'We took over\nyour pay button';
  $('#bSub').textContent = almost
    ? 'Keep holding and slide to the right edge.\nThe payment finishes with a ding.'
    : "Your cart's iPhone Duo became a sem piece.\nDrag it all the way to the right to pay.";
  const step = Math.floor(k * 10);
  if (step !== sstep) {
    if (sdrag && sstep >= 0) Hap.tick();
    sstep = step;
  }
  /* sound steps twice as fine as the haptic */
  const note = Math.floor(k * 20);
  if (note !== snote) {
    if (sdrag && snote >= 0) slideSound(k);
    snote = note;
  }
}
function resetSlide() {
  hidePayDone();
  piecePaid = false;
  sl.classList.remove('done');
  $('#amt').classList.remove('done');
  $('#amtT').textContent = 'Payment amount';
  $('#amtV').textContent = '$1,999.90';
  knob.style.transition = fill.style.transition = 'none';
  setSlide(0);
  sstep = -1;
  snote = -1;
  $('#real2').textContent = 'Pay for real anyway';
}
knob.addEventListener('pointerdown', (e) => {
  if (piecePaid) return;
  sdrag = true;
  audioInit();
  slideSound(0);
  sx = e.clientX;
  knob.setPointerCapture(e.pointerId);
  knob.style.transition = fill.style.transition = 'none';
  Hap.tap();
});
knob.addEventListener('pointermove', (e) => {
  if (!sdrag) return;
  const k = sl.getBoundingClientRect().width / 343;
  setSlide(spos + (e.clientX - sx) / k);
  sx = e.clientX;
});
const endSlide = () => {
  if (!sdrag) return;
  sdrag = false;
  if (spos > SMAX * 0.94) {
    setSlide(SMAX);
    complete();
  } else {
    knob.style.transition = 'transform .45s cubic-bezier(.3,1.4,.5,1)';
    fill.style.transition = 'width .45s cubic-bezier(.3,1.4,.5,1)';
    setSlide(0);
    slideBack();
    Hap.tick();
  }
};
knob.addEventListener('pointerup', endSlide);
knob.addEventListener('pointercancel', endSlide);
/* dot burst around the check */
const payDone = $('#payDone');
for (let i = 0; i < 28; i++) {
  const d = document.createElement('i'),
    a = (i / 28) * Math.PI * 2,
    r = i % 2 ? 150 : 108;
  d.style.setProperty('--dx', (Math.cos(a) * r).toFixed(1) + 'px');
  d.style.setProperty('--dy', (Math.sin(a) * r).toFixed(1) + 'px');
  payDone.querySelector('.pd-mark').appendChild(d);
}
let payDoneTimer = 0;
function hidePayDone() {
  clearTimeout(payDoneTimer);
  payDone.classList.remove('on');
}
payDone.addEventListener('click', hidePayDone);
function complete() {
  piecePaid = true;
  sl.classList.add('done');
  ding();
  Hap.success();
  $('#bTitle').textContent = 'Ding!\nPayment complete';
  $('#bSub').textContent =
    'sem took your payment. Nothing was actually charged, and $1,999.90 went into your vault.';
  $('#amt').classList.add('done');
  $('#amtT').textContent = 'Added to vault';
  $('#amtV').textContent = '+$1,999.90';
  $('#real2').textContent = 'View in sem';
  STATE.pieces++;
  STATE.hold = 72 * 3600;
  payDone.classList.add('on');
  payDoneTimer = setTimeout(hidePayDone, 2600);
}
$('#real2').addEventListener(
  'click',
  (e) => {
    if (!piecePaid) return;
    e.stopImmediatePropagation();
    setSheet('closed');
    setTimeout(() => go('home', 'push'), 250);
  },
  true,
);
hooks.checkout = {
  enter() {
    setSheet('closed');
    resetSlide();
  },
};
