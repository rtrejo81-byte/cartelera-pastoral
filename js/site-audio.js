/* =========================================================
   Canción de la página: botón discreto, silencio por defecto
   y fin automático en la fecha configurada.
   ========================================================= */

import { icon } from './icons.js';
import { site, toast } from './ui.js';

const END_SUFFIX = 'T23:59:59-06:00';
const CHECK_MS = 30 * 1000;

let audio = null;
let button = null;
let host = null;
let lastUrl = '';
let timer = null;
let initialized = false;

function audioConfig() {
  const s = site();
  if (!s.audio_url || !s.audio_until) return null;

  const until = new Date(`${s.audio_until}${END_SUFFIX}`);
  if (!Number.isFinite(until.getTime()) || Date.now() > until.getTime()) return null;
  return { url: s.audio_url, until };
}

function paint() {
  if (!button || !audio) return;
  const playing = !audio.paused;
  button.innerHTML = `${icon(playing ? 'volume-2' : 'music', 16)}<span>${playing ? 'Silenciar' : 'Música'}</span>`;
  button.setAttribute('aria-label', playing ? 'Silenciar la música' : 'Activar la música');
  button.setAttribute('aria-pressed', String(playing));
  button.classList.toggle('is-playing', playing);
}

function clearTimer() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

function stop() {
  if (audio) {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  }
  lastUrl = '';
  if (host) host.hidden = true;
  clearTimer();
  paint();
}

function ensureTimer() {
  if (timer) return;
  timer = setInterval(() => {
    if (!audioConfig()) stop();
  }, CHECK_MS);
}

export function refreshSiteAudio() {
  if (!initialized) initSiteAudio();
  if (!initialized || !host || !audio) return;

  const cfg = audioConfig();
  if (!cfg) {
    stop();
    return;
  }

  host.hidden = false;
  if (lastUrl !== cfg.url) {
    audio.pause();
    audio.src = cfg.url;
    audio.load();
    lastUrl = cfg.url;
  }
  paint();
  ensureTimer();
}

export function initSiteAudio() {
  if (initialized) return;
  host = document.querySelector('#site-audio');
  if (!host) return;

  audio = new Audio();
  audio.loop = true;
  audio.preload = 'none';
  audio.volume = 0.24;

  button = document.createElement('button');
  button.type = 'button';
  button.className = 'site-audio-btn';
  button.addEventListener('click', async () => {
    if (!audioConfig()) return;

    if (!audio.paused) {
      audio.pause();
      paint();
      return;
    }

    try {
      await audio.play();
    } catch {
      toast('No se pudo reproducir la canción. Revisa tu conexión e inténtalo de nuevo.', 'error', 5000);
    }
    paint();
  });

  audio.addEventListener('play', paint);
  audio.addEventListener('pause', paint);
  host.append(button);
  initialized = true;
  refreshSiteAudio();
}
