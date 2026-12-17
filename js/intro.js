/* ================= INTRO ================= */
$('#intro .mark').style.color = '#fff';
$('#startBtn').addEventListener('click', async (e) => {
  tapHap(e, 'medium');
  audioInit();
  const ok = await askMotion();
  if (!ok) toast('Motion access was declined. Touch still works.');
  else if (!mobile) toast('On a computer, move the mouse to tilt.');
  go('checkout', 'fade');
});
$('#skipBtn').addEventListener('click', (e) => {
  tapHap(e);
  audioInit();
  go('checkout', 'fade');
});
