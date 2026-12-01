/* Meeting countdown runs independently of the teleprompter scroll. No network calls. */
(() => {
  'use strict';
  const output = document.getElementById('countdown');
  const minutes = document.getElementById('timer-minutes');
  const toggle = document.getElementById('timer-toggle');
  const reset = document.getElementById('timer-reset');
  const note = document.getElementById('timer-note');
  if (!output || !minutes || !toggle || !reset || !note) return;
  const key = `human-teleprompter-timer-v1:${location.pathname}`;
  const duration = () => Math.min(240, Math.max(1, Number(minutes.value) || 45)) * 60000;
  let remaining = duration();
  let deadline = null;
  let lastMessage = '';
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    if (saved && Number.isFinite(saved.minutes) && saved.minutes >= 1 && saved.minutes <= 240 &&
        Number.isFinite(saved.remaining) && saved.remaining >= 0 && saved.remaining <= 14400000 &&
        (saved.deadline === null || Number.isFinite(saved.deadline))) {
      minutes.value = saved.minutes;
      remaining = saved.remaining;
      deadline = saved.deadline;
    }
  } catch (_) { /* Timer also works when storage is blocked. */ }
  const left = () => deadline === null ? remaining : Math.max(0, deadline - Date.now());
  function save() {
    try { sessionStorage.setItem(key, JSON.stringify({minutes: Number(minutes.value), remaining, deadline})); } catch (_) {}
  }
  function render() {
    remaining = left();
    if (deadline !== null && remaining === 0) {
      deadline = null;
      save();
      document.dispatchEvent(new Event('meeting-time-up'));
    }
    const seconds = Math.ceil(remaining / 1000);
    output.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
    output.dataset.warning = remaining === 0 ? 'done' : remaining <= 300000 ? 'soon' : 'normal';
    toggle.textContent = deadline === null ? 'Start timer' : 'Pause timer';
    toggle.setAttribute('aria-pressed', String(deadline !== null));
    toggle.disabled = remaining === 0;
    minutes.disabled = deadline !== null;
    const message = remaining === 0 ? "Time's up. Wrap up or reset the timer." : deadline === null ? 'Timer paused' : 'Meeting clock running';
    if (message !== lastMessage) { note.textContent = message; lastMessage = message; }
  }
  toggle.addEventListener('click', () => {
    remaining = left();
    deadline = deadline === null && remaining > 0 ? Date.now() + remaining : null;
    save(); render();
  });
  reset.addEventListener('click', () => { deadline = null; remaining = duration(); minutes.value = remaining / 60000; save(); render(); });
  minutes.addEventListener('change', () => { if (deadline === null) { remaining = duration(); minutes.value = remaining / 60000; save(); render(); } });
  document.addEventListener('visibilitychange', render);
  window.addEventListener('pagehide', save);
  render();
  setInterval(render, 250);
})();
