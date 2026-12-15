import {showClickParticles} from './click-particles.js';
const galleryScore='./assets/jinyang-score-D7ODOJii.m4a';
const tigerScore='./assets/tiger-score-BEtb5E-x.m4a';
const birdScore='./assets/bird-score-ChayasEX.m4a';
const guardiansScore='./assets/guardians-score-XnIhznSC.m4a';

const scores = {
  gallery: {url: galleryScore, title: '晋阳序'},
  tiger: {url: tigerScore, title: '灶间烟火'},
  bird: {url: birdScore, title: '青羽'},
  guardians: {url: guardiansScore, title: '守望'}
};
const room = document.body.dataset.museumRoom || 'gallery';
const score = scores[room] ?? scores.gallery;

const root = document.documentElement;
root.dataset.museumUi = document.querySelector('#collection') ? 'gallery'
  : document.querySelector('.chapter') ? 'topic'
  : document.querySelector('.game-shell') ? 'game' : 'assembly';

const musicKey = 'museum-music';
const effectsKey = 'museum-effects';
const positionKey = room === 'gallery' ? 'museum-score-position' : `museum-score-position-${room}`;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const AudioContextClass = window.AudioContext || window.webkitAudioContext;
const panels = [];

function read(storage, key) {
  try { return window[storage].getItem(key); } catch { return null; }
}

function save(storage, key, value) {
  try { window[storage].setItem(key, String(value)); } catch {}
}

let musicEnabled = read('localStorage', musicKey) === 'true';
let effectsEnabled = read('localStorage', effectsKey) !== 'false';
function savedPosition() {
  const value = Number(read('sessionStorage', positionKey));
  return Number.isFinite(value) && value > 0 ? value : 0;
}
let position = savedPosition();
let context;
let audioBuffer;
let loading = false;
let loadFailed = false;
let playback;
let lastClickAt = -Infinity;

function updatePanel() {
  const musicStatus = loadFailed ? '播放失败，可重试' : loading && musicEnabled ? '加载中'
    : playback ? '已开启' : musicEnabled ? '点击页面后播放' : '已关闭';
  for (const {details, music, effects} of panels) {
    details.dataset.playing = String(Boolean(playback));
    music.setAttribute('aria-pressed', String(musicEnabled && !loadFailed));
    effects.setAttribute('aria-pressed', String(effectsEnabled));
    music.lastElementChild.textContent = musicStatus;
    effects.lastElementChild.textContent = effectsEnabled ? '已开启' : '已关闭';
  }
}

async function startMusic() {
  if (!musicEnabled || document.hidden || !context || context.state !== 'running' || playback || loading || loadFailed) return;
  if (!audioBuffer) {
    loading = true;
    updatePanel();
    try {
      const response = await fetch(score.url);
      if (!response.ok) throw new Error('Score unavailable');
      audioBuffer = await context.decodeAudioData(await response.arrayBuffer());
      loadFailed = false;
    } catch {
      loadFailed = musicEnabled;
    } finally {
      loading = false;
      updatePanel();
    }
  }
  if (!musicEnabled || document.hidden || !audioBuffer || context.state !== 'running' || playback) return;
  const source = context.createBufferSource();
  const volume = context.createGain();
  const startedAt = context.currentTime;
  position %= audioBuffer.duration;
  source.buffer = audioBuffer;
  source.loop = true;
  source.connect(volume).connect(context.destination);
  volume.gain.setValueAtTime(0, startedAt);
  volume.gain.linearRampToValueAtTime(.44, startedAt + .4);
  source.start(startedAt, position);
  source.onended = () => { source.disconnect(); volume.disconnect(); };
  playback = {source, volume, startedAt};
  updatePanel();
}

function stopMusic() {
  if (!playback) return;
  const {source, volume, startedAt} = playback;
  const now = context.currentTime;
  position = (position + Math.max(0, now - startedAt)) % audioBuffer.duration;
  save('sessionStorage', positionKey, position);
  volume.gain.cancelScheduledValues(now);
  volume.gain.setTargetAtTime(0, now, .022);
  source.stop(now + .12);
  playback = null;
  updatePanel();
}

function wakeAudio() {
  if (!AudioContextClass || document.hidden) return;
  try {
    context ??= new AudioContextClass();
    if (context.state === 'running') {
      void startMusic();
      return;
    }
    return context.resume().then(() => { void startMusic(); }).catch(() => {});
  } catch {}
}

const clickTone = [[520, .048, .14], [783, .022, .092], [1163, .010, .066]];
const artifactTones = {
  tiger: [[232, .071, .29], [548, .036, .18], [941, .014, .082], [1498, .006, .042]],
  bird: [[478, .066, .34], [976, .026, .24], [1620, .011, .105], [2563, .006, .047]],
  guardians: [[310, .071, .12], [423, .025, .087], [681, .020, .06], [1022, .011, .036], [1490, .006, .025]]
};

export function playArtifactSound(kind) {
  playTone(artifactTones[kind], 120);
}

function playClick() {
  playTone(clickTone, 65);
}

function playTone(partials, spacing) {
  if (!partials || !effectsEnabled || document.hidden) return;
  const clickedAt = performance.now();
  if (clickedAt - lastClickAt < spacing) return;
  lastClickAt = clickedAt;

  function chime() {
    if (!effectsEnabled || context?.state !== 'running' || document.hidden || performance.now() - clickedAt > 180) return;
    const now = context.currentTime;
    for (const [pitch, peak, duration] of partials) {
      const partial = context.createOscillator();
      const envelope = context.createGain();
      partial.frequency.value = pitch;
      envelope.gain.setValueAtTime(.0001, now);
      envelope.gain.exponentialRampToValueAtTime(peak, now + .006);
      envelope.gain.exponentialRampToValueAtTime(.0001, now + duration);
      partial.connect(envelope).connect(context.destination);
      partial.start(now);
      partial.stop(now + duration);
      partial.onended = () => { partial.disconnect(); envelope.disconnect(); };
    }
  }

  if (context?.state === 'running') chime();
  else Promise.resolve(wakeAudio()).then(chime);
}

if (AudioContextClass) {
  for (const header of document.querySelectorAll('body > header, #welcome > header')) {
    const details = document.createElement('details');
    details.className = 'museum-sound';
    details.innerHTML = `
      <summary aria-label="声音设置" title="声音设置">
        <span class="museum-sound-icon" aria-hidden="true">♪</span>
        <span class="museum-sound-label" aria-hidden="true">声音</span>
      </summary>
      <div class="museum-sound-panel" role="group" aria-label="展厅声音">
        <button type="button" data-museum-setting="music" aria-label="背景配乐"><span>背景配乐</span><span aria-live="polite"></span></button>
        <p class="museum-track-title">曲目 <strong>《${score.title}》</strong></p>
        <button type="button" data-museum-setting="effects" aria-label="互动音效"><span>互动音效</span><span aria-live="polite"></span></button>
        <p class="museum-sound-hint">点按三维文物，可听模拟触摸音。</p>
      </div>`;
    const music = details.querySelector('[data-museum-setting="music"]');
    const effects = details.querySelector('[data-museum-setting="effects"]');
    music.addEventListener('click', () => {
      musicEnabled = loadFailed || !musicEnabled;
      loadFailed = false;
      save('localStorage', musicKey, musicEnabled);
      if (musicEnabled) wakeAudio();
      else stopMusic();
      updatePanel();
      playClick();
    });
    effects.addEventListener('click', () => {
      effectsEnabled = !effectsEnabled;
      save('localStorage', effectsKey, effectsEnabled);
      updatePanel();
      playClick();
    });
    panels.push({details, music, effects});
    header.append(details);
  }
}
updatePanel();

const pressAnimations = new WeakMap();
const controlSelector = 'button, a[href], summary, [role="button"], [role="tab"]';
let controlPress;
const gestureOptions = {capture: true, passive: true};
window.addEventListener('pointerdown', event => {
  if (!event.isTrusted) return;
  if (!event.isPrimary) {
    if (controlPress) controlPress.cancelled = true;
    return;
  }
  const control = event.target instanceof Element && event.target.closest(controlSelector);
  controlPress = event.button === 0 && control
    ? {id: event.pointerId, x: event.clientX, y: event.clientY, scroll: window.scrollY, cancelled: false}
    : null;
}, gestureOptions);
window.addEventListener('pointermove', event => {
  if (controlPress?.id !== event.pointerId || controlPress.cancelled) return;
  if (Math.hypot(event.clientX - controlPress.x, event.clientY - controlPress.y) > 8) controlPress.cancelled = true;
}, gestureOptions);
window.addEventListener('pointercancel', event => {
  if (controlPress?.id === event.pointerId) controlPress.cancelled = true;
}, gestureOptions);

document.addEventListener('click', event => {
  if (!event.isTrusted || event.button !== 0 || !(event.target instanceof Element)) return;
  for (const {details} of panels) {
    if (details.open && !details.contains(event.target)) details.open = false;
  }
  const control = event.target.closest(controlSelector);
  if (musicEnabled && !control?.hasAttribute('data-museum-setting')) wakeAudio();
  if (!control || control.closest('[inert], [aria-disabled="true"]') || control.matches(':disabled')) return;

  const keyboard = event.detail === 0;
  const cancelled = controlPress && (
    controlPress.cancelled || Math.abs(window.scrollY - controlPress.scroll) >= 2 ||
    Math.hypot(event.clientX - controlPress.x, event.clientY - controlPress.y) > 8
  );
  if (!reduceMotion.matches && (keyboard || !cancelled)) {
    const bounds = keyboard ? control.getBoundingClientRect() : null;
    const x = bounds ? bounds.left + bounds.width / 2 : event.clientX;
    const y = bounds ? bounds.top + bounds.height / 2 : event.clientY;
    showClickParticles(x, y, 'control', control.closest('dialog[open]') ?? document.body);
  }

  if (!reduceMotion.matches && control.animate) {
    pressAnimations.get(control)?.cancel();
    pressAnimations.set(control, control.animate([
      {scale: '.968', filter: 'brightness(1.17)', offset: 0},
      {scale: '1.012', filter: 'brightness(1.08)', offset: .58},
      {scale: '1', filter: 'none'}
    ], {duration: 230, easing: 'cubic-bezier(.2,.7,.25,1)'}));
  }
  if (!control.hasAttribute('data-museum-setting')) playClick();
}, true);

document.addEventListener('keydown', event => {
  if (event.isTrusted && musicEnabled && event.key !== 'Escape' && !event.repeat) wakeAudio();
  if (event.key !== 'Escape') return;
  for (const {details} of panels) {
    if (!details.open) continue;
    const hadFocus = details.contains(document.activeElement);
    details.open = false;
    if (hadFocus) details.querySelector('summary').focus();
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopMusic();
  else if (musicEnabled) wakeAudio();
});
window.addEventListener('pagehide', stopMusic);
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    musicEnabled = read('localStorage', musicKey) === 'true';
    effectsEnabled = read('localStorage', effectsKey) !== 'false';
    if (!musicEnabled) stopMusic();
    if (!playback) position = savedPosition();
    loadFailed = false;
    updatePanel();
  }
  if (musicEnabled) wakeAudio();
});
