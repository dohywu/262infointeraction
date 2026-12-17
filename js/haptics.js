/* ================= HAPTICS =================
   Android: navigator.vibrate.
   iPhone: Safari has no vibrate(). Two paths, both via <input type=checkbox switch> (iOS 17.4+):
   1) direct taps: an invisible switch sits on top of every tappable, so the finger itself toggles it (works on iOS 26.5+ too)
   2) drags / tilt / timed moments: programmatic label.click() on a hidden switch (works on iOS 17.4–26.4; Apple blocked it in 26.5) */
const Hap = (() => {
  const lab = $('#hapLab'),
    canVib = typeof navigator.vibrate === 'function' && !isIOS;
  let last = 0,
    enabled = true;
  const click = () => {
    try {
      lab.click();
    } catch (e) {}
  };
  const fire = (ms) => {
    if (!enabled) return;
    if (canVib) {
      try {
        navigator.vibrate(ms);
      } catch (e) {}
    } else click();
  };
  const seq = (arr) => {
    if (!enabled) return;
    if (canVib) {
      try {
        navigator.vibrate(arr);
      } catch (e) {}
      return;
    }
    let t = 0;
    arr.forEach((d, i) => {
      if (i % 2 === 0) {
        setTimeout(click, t);
      }
      t += d;
    });
  };
  return {
    tick() {
      const n = performance.now();
      if (n - last < 28) return;
      last = n;
      fire(7);
    },
    tap() {
      fire(12);
    },
    medium() {
      fire(24);
    },
    heavy() {
      seq([40, 70, 40]);
    },
    success() {
      seq([18, 80, 18, 120, 50]);
    },
    warn() {
      seq([30, 60, 30, 60, 30]);
    },
    set on(v) {
      enabled = v;
    },
  };
})();
/* direct-tap switches */
function armTaps(root = document) {
  root.querySelectorAll('[data-hap]').forEach((el) => {
    if (el.querySelector(':scope>.hsw')) return;
    const s = document.createElement('input');
    s.type = 'checkbox';
    s.setAttribute('switch', '');
    s.className = 'hsw';
    s.tabIndex = -1;
    s.setAttribute('aria-hidden', 'true');
    el.appendChild(s);
  });
}
/* when a tap came through a real switch on iOS, the haptic already happened */
const tapHap = (e, kind = 'tap') => {
  if (
    isIOS &&
    e &&
    e.target &&
    e.target.classList &&
    e.target.classList.contains('hsw')
  )
    return;
  Hap[kind]();
};
