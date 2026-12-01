const reader = document.getElementById('reader');
  const segments = [...document.querySelectorAll('.segment')];
  const picker = document.getElementById('section-picker');
  const play = document.getElementById('play');
  const status = document.getElementById('status');
  const size = document.getElementById('size');
  const speed = document.getElementById('speed');
  const back = document.getElementById('back');
  const next = document.getElementById('next');
  let current = 0;
  let running = false;
  let frame = null;
  let previousTime = null;
  let wakeLock = null;
  let scrollPosition = 0;

  segments.forEach((segment, index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = segment.dataset.title;
    picker.append(option);
  });

  async function releaseWakeLock() {
    const lock = wakeLock;
    wakeLock = null;
    if (lock) await lock.release().catch(() => {});
  }

  function pause(message = 'Paused') {
    running = false;
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    previousTime = null;
    play.textContent = 'Start';
    play.setAttribute('aria-pressed', 'false');
    status.textContent = message;
    releaseWakeLock();
  }

  function tick(time) {
    if (!running) return;
    if (previousTime !== null) {
      scrollPosition += Number(speed.value) * Math.min((time - previousTime) / 1000, 0.1);
      reader.scrollTop = scrollPosition;
    }
    previousTime = time;
    if (reader.scrollTop + reader.clientHeight >= reader.scrollHeight - 2) {
      pause('Section finished');
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  async function start() {
    if (reader.scrollTop + reader.clientHeight >= reader.scrollHeight - 2) {
      status.textContent = 'Section finished';
      return;
    }
    running = true;
    scrollPosition = reader.scrollTop;
    previousTime = null;
    play.textContent = 'Pause';
    play.setAttribute('aria-pressed', 'true');
    status.textContent = 'Scrolling';
    frame = requestAnimationFrame(tick);
    if ('wakeLock' in navigator) {
      try {
        const lock = await navigator.wakeLock.request('screen');
        if (running) wakeLock = lock;
        else await lock.release();
      } catch (_) { /* Manual reading works when screen wake lock is unavailable. */ }
    }
  }

  function showSection(index) {
    pause();
    current = Math.max(0, Math.min(index, segments.length - 1));
    segments.forEach((segment, sectionIndex) => { segment.hidden = sectionIndex !== current; });
    picker.value = String(current);
    reader.scrollTop = 0;
    back.disabled = current === 0;
    next.disabled = current === segments.length - 1;
    document.getElementById('position').textContent = `${current + 1} of ${segments.length}`;
  }

  play.addEventListener('click', () => running ? pause() : start());
  picker.addEventListener('change', () => showSection(Number(picker.value)));
  back.addEventListener('click', () => showSection(current - 1));
  next.addEventListener('click', () => showSection(current + 1));
  reader.addEventListener('pointerdown', () => pause());
  reader.addEventListener('touchstart', () => pause(), { passive: true });
  reader.addEventListener('wheel', () => pause(), { passive: true });
  size.addEventListener('input', () => {
    pause();
    document.documentElement.style.setProperty('--script-size', `${size.value}px`);
    document.getElementById('size-value').value = size.value;
  });
  speed.addEventListener('input', () => { document.getElementById('speed-value').value = speed.value; });
  reader.addEventListener('keydown', event => {
    if (event.target.closest('a')) return;
    if (event.code === 'Space') {
      event.preventDefault();
      running ? pause() : start();
    }
    if (event.code === 'ArrowRight') { event.preventDefault(); showSection(current + 1); }
    if (event.code === 'ArrowLeft') { event.preventDefault(); showSection(current - 1); }
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.code)) pause();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('pagehide', () => pause());
  showSection(0);

document.addEventListener('meeting-time-up', () => pause('Time to wrap up'));
