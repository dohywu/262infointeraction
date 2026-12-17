/* ================= SOUND (ding) ================= */
let AC = null;
function audioInit() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    const b = AC.createBuffer(1, 1, 22050),
      s = AC.createBufferSource();
    s.buffer = b;
    s.connect(AC.destination);
    s.start(0);
  } catch (e) {}
}
function ding() {
  if (!AC) return;
  const t = AC.currentTime;
  [
    [1318.5, 0.22, 1.6],
    [2637, 0.06, 0.9],
    [1975.5, 0.08, 1.2],
  ].forEach(([f, g, d], i) => {
    const o = AC.createOscillator(),
      v = AC.createGain();
    o.type = 'sine';
    o.frequency.value = f;
    v.gain.setValueAtTime(0, t + i * 0.004);
    v.gain.linearRampToValueAtTime(g, t + 0.01 + i * 0.004);
    v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v).connect(AC.destination);
    o.start(t);
    o.stop(t + d + 0.05);
  });
}
function tone(f0, f1, gain, dur, delay = 0, type = 'sine') {
  if (!AC) return;
  const t = AC.currentTime + delay,
    o = AC.createOscillator(),
    v = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  v.gain.setValueAtTime(0.0001, t);
  v.gain.exponentialRampToValueAtTime(gain, t + 0.006);
  v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(v).connect(AC.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}
/* slide to pay: a click that climbs in pitch with the knob (k = 0..1) */
function slideSound(k) {
  const f = 420 * Math.pow(2, k * 1.6);
  tone(f, f * 1.12, 0.16, 0.07, 0, 'triangle');
}
/* knob let go too early: falling note */
function slideBack() {
  tone(620, 260, 0.12, 0.22, 0, 'triangle');
}
/* card double tap: two quick rising notes */
function payBlip() {
  tone(880, 880, 0.14, 0.09);
  tone(1318.5, 1318.5, 0.14, 0.16, 0.09);
}
function softTick() {
  if (!AC || (isIOS === false && 'vibrate' in navigator)) return;
  const t = AC.currentTime,
    o = AC.createOscillator(),
    v = AC.createGain();
  o.frequency.value = 2400;
  v.gain.setValueAtTime(0.025, t);
  v.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
  o.connect(v).connect(AC.destination);
  o.start(t);
  o.stop(t + 0.04);
}
