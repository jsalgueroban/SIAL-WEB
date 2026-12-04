(() => {
  if (window.SIALNotificationFeedback) return;
  let audio = null, lastSound = -Infinity, arrivalTimer = 0;
  const read = (key, fallback) => { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const enabled = () => read('sial-notifications', 'true') !== 'false';
  const soundEnabled = () => read('sial-notification-sound', 'true') !== 'false';
  const permission = () => 'Notification' in window ? Notification.permission : 'unsupported';
  async function unlockAudio() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    try {
      if (!audio || audio.state === 'closed') audio = new Audio();
      if (audio.state === 'suspended') await audio.resume();
      return audio.state === 'running';
    } catch { return false; }
  }
  function unlockFromGesture(event) {
    if (!event.isTrusted || !enabled() || !soundEnabled()) return;
    if (event.type === 'keydown' && (event.repeat || ['Shift','Control','Alt','Meta'].includes(event.key))) return;
    void unlockAudio();
  }
  document.addEventListener('pointerdown', unlockFromGesture, {passive:true});
  document.addEventListener('keydown', unlockFromGesture);
  function chime() {
    if (!soundEnabled() || !audio || audio.state !== 'running' || performance.now() - lastSound < 1800) return false;
    lastSound = performance.now();
    const now = audio.currentTime;
    [880, 1174.66].forEach((frequency, index) => {
      const start = now + index * .14;
      [1, 2].forEach((harmonic, part) => {
        const oscillator = audio.createOscillator(), gain = audio.createGain();
        oscillator.type = 'sine'; oscillator.frequency.value = frequency * harmonic;
        gain.gain.setValueAtTime(.0001, start);
        gain.gain.exponentialRampToValueAtTime(part ? .012 : .065, start + .012);
        gain.gain.exponentialRampToValueAtTime(.0001, start + .27);
        oscillator.connect(gain); gain.connect(audio.destination);
        oscillator.start(start); oscillator.stop(start + .29);
        oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
      });
    });
    return true;
  }
  const live = document.createElement('span');
  live.className = 'sial-notification-live'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite'); live.setAttribute('aria-atomic', 'true');
  document.body.append(live);
  function arrive(detail = {}) {
    if (!enabled()) return;
    const bell = document.querySelector('.sial-alert-bell');
    if (!bell) return;
    const priority = ['Alta','Media','Informativa'].includes(detail.priority) ? detail.priority : 'Informativa';
    bell.dataset.arrivalPriority = priority;
    bell.classList.remove('alert-arrived'); void bell.offsetWidth; bell.classList.add('alert-arrived');
    clearTimeout(arrivalTimer);
    arrivalTimer = setTimeout(() => { bell.classList.remove('alert-arrived'); delete bell.dataset.arrivalPriority; }, 1400);
    const title = detail.title || 'Nueva notificación';
    live.textContent = title;
    const audible = chime();
    if ((document.hidden || !document.hasFocus()) && permission() === 'granted') {
      try {
        const notification = new Notification(title, {body:detail.body || '', tag:detail.id || 'sial-notification', silent:true});
        notification.onclick = () => { window.focus(); notification.close(); bell.click(); };
      } catch { /* Some mobile browsers require a service-worker notification. */ }
    }
    window.dispatchEvent(new CustomEvent('sial:notification-feedback', {detail:{audible, priority}}));
  }
  window.addEventListener('sial:notification-arrived', event => arrive(event.detail));
  function getState() { return {permission:permission(), audioReady:audio?.state === 'running', soundEnabled:soundEnabled()}; }
  function updateControls() { window.dispatchEvent(new CustomEvent('sial:notification-permission-change', {detail:getState()})); }
  async function enableFeedback() {
    write('sial-notifications', 'true'); write('sial-notification-sound', 'true');
    const playback = unlockAudio();
    const request = permission() === 'default' ? Notification.requestPermission().catch(() => permission()) : Promise.resolve(permission());
    await Promise.all([playback, request]); updateControls();
  }
  function mountControls() {
    const summary = document.querySelector('#sial-alert-tray .profile-summary');
    if (!summary) return;
    let host = summary.querySelector('.sial-notification-permissions');
    if (!host) { host = document.createElement('div'); host.className = 'sial-notification-permissions'; summary.append(host); }
    if (!host.dataset.mounted && window.SIALNotificationPermissionUI) { host.dataset.mounted = 'true'; window.SIALNotificationPermissionUI.mount(host); }
  }
  new MutationObserver(mountControls).observe(document.body, {childList:true, subtree:true});
  window.addEventListener('storage', updateControls);
  window.addEventListener('pagehide', () => { clearTimeout(arrivalTimer); if (audio) void audio.close().catch(() => {}); audio = null; });
  window.SIALNotificationFeedback = {arrive, getState, enable:enableFeedback, mountControls, toggleSound(){write('sial-notification-sound', String(!soundEnabled())); if(soundEnabled())void unlockAudio().then(updateControls); updateControls();}};
  mountControls();
})();
