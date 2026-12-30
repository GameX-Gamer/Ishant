import { CONFIG } from '../config.js';
import { sound } from './audio.js';

/**
 * Formats seconds as M:SS
 */
function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

/** Puts a video in true full screen (falls back to the iPhone player). */
function goFullscreen(video) {
  if (video.requestFullscreen) video.requestFullscreen().catch(() => {});
  else if (video.webkitEnterFullscreen && video.readyState > 0) video.webkitEnterFullscreen();
}

function exitFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}

/**
 * Builds the WhatsApp share link containing the configured share URL.
 */
export function buildWhatsAppShareUrl() {
  const { whatsappMessage, shareUrl } = CONFIG.video;
  const text = `${whatsappMessage}\n${shareUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/**
 * Placeholder animated canvas reel controller (used cleanly when CONFIG.video.src is empty).
 * Implements the exact same play / pause / seek / time / ended interface as a real video.
 */
class PlaceholderReel {
  constructor(canvas, { onTimeUpdate, onEnded, duration = 12 }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.duration = duration;
    this.currentTime = 0;
    this.playing = false;
    this.raf = null;
    this.lastTs = 0;
    this.onTimeUpdate = onTimeUpdate;
    this.onEnded = onEnded;

    this.resize();
    this.draw();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.canvas.clientWidth || 640;
    const h = this.canvas.clientHeight || 360;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.w = w;
    this.h = h;
  }

  play() {
    if (this.currentTime >= this.duration) this.currentTime = 0;
    this.playing = true;
    this.lastTs = performance.now();
    this.tick(this.lastTs);
  }

  pause() {
    this.playing = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
  }

  seek(time) {
    this.currentTime = Math.max(0, Math.min(this.duration, time));
    this.draw();
    this.onTimeUpdate?.(this.currentTime, this.duration);
  }

  destroy() {
    this.pause();
  }

  tick(ts) {
    if (!this.playing) return;
    const dt = (ts - this.lastTs) / 1000;
    this.lastTs = ts;
    this.currentTime += dt;

    if (this.currentTime >= this.duration) {
      this.currentTime = this.duration;
      this.draw();
      this.onTimeUpdate?.(this.currentTime, this.duration);
      this.pause();
      this.onEnded?.();
      return;
    }

    this.draw();
    this.onTimeUpdate?.(this.currentTime, this.duration);
    this.raf = requestAnimationFrame((next) => this.tick(next));
  }

  draw() {
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    const t = this.currentTime;
    const progress = t / this.duration;

    const palette = ['#4968FF', '#FF5A36', '#242329', '#B7F34A'];
    const seg = Math.min(3, Math.floor(progress * 4));
    ctx.fillStyle = palette[seg];
    ctx.fillRect(0, 0, w, h);

    // Moving halftone diagonal stripes
    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = '#F5EBD8';
    const offset = (t * 60) % 48;
    for (let x = -h; x < w + h; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x + offset, 0);
      ctx.lineTo(x + offset + 18, 0);
      ctx.lineTo(x + offset - h * 0.4 + 18, h);
      ctx.lineTo(x + offset - h * 0.4, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Film frame border
    ctx.strokeStyle = '#F5EBD8';
    ctx.lineWidth = Math.max(2, w * 0.006);
    ctx.strokeRect(w * 0.04, h * 0.07, w * 0.92, h * 0.86);

    // Animated kinetic headlines
    const lines = [
      'ISHANT.EXE // EDIT',
      'BHAI KI DTC ENERGY',
      'PLACEHOLDER REEL',
      'DROP MP4 IN ASSETS'
    ];
    const textColor = seg === 3 ? '#242329' : '#F5EBD8';
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const scale = 1 + Math.sin(t * 6) * 0.035;
    ctx.save();
    ctx.translate(w / 2, h / 2 - h * 0.04);
    ctx.scale(scale, scale);
    ctx.font = `900 ${Math.max(18, Math.round(w * 0.085))}px Anton, Impact, sans-serif`;
    ctx.fillText(lines[seg], 0, 0);
    ctx.restore();

    // Sub label
    ctx.font = `700 ${Math.max(10, Math.round(w * 0.026))}px "Space Grotesk", sans-serif`;
    ctx.fillText(
      `PREVIEW ${fmtTime(t)} / ${fmtTime(this.duration)}  •  SET config.video.src FOR REAL EDIT`,
      w / 2,
      h * 0.72
    );

    // Small REC dot
    ctx.beginPath();
    ctx.arc(w * 0.085, h * 0.145, Math.max(4, w * 0.01), 0, Math.PI * 2);
    ctx.fillStyle = Math.floor(t * 2) % 2 === 0 ? '#FF5A36' : '#F5EBD8';
    ctx.fill();
  }
}

/**
 * Creates the INLINE playable video thumbnail inside the "Ishant's Own Edit" card
 * right after Ishant purchases it. Includes play/pause, progress bar, mute, and fullscreen icon.
 */
export function createInlineThumbPlayer({ onFullscreen }) {
  const hasRealVideo = Boolean(CONFIG.video.src);
  const wrap = document.createElement('div');
  wrap.className = 'thumb-player';

  const playSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"/></svg>`;
  const pauseSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`;
  const fullSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>`;

  wrap.innerHTML = `
    <span class="thumb-player__unlocked-badge">UNLOCKED • PLAYABLE</span>
    ${
      hasRealVideo
        ? `<video class="thumb-player__video" src="${CONFIG.video.src}" ${
            CONFIG.video.poster ? `poster="${CONFIG.video.poster}"` : ''
          } playsinline preload="metadata"></video>`
        : `<canvas class="thumb-player__canvas"></canvas>`
    }
    <button type="button" class="thumb-player__center-play" aria-label="Play Ishant's Own Edit">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="7,4 20,12 7,20"/></svg>
    </button>
    <div class="thumb-player__controls">
      <button type="button" class="thumb-player__btn" data-act="toggle" aria-label="Play or pause">${playSvg}</button>
      <div class="thumb-player__progress" role="slider" aria-label="Playback progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <div class="thumb-player__bar"></div>
      </div>
      <span class="thumb-player__time">0:00</span>
      <button type="button" class="thumb-player__btn" data-act="fullscreen" title="Open fullscreen player" aria-label="Open fullscreen video player">${fullSvg}</button>
    </div>
  `;

  const toggleBtn = wrap.querySelector('[data-act="toggle"]');
  const centerPlay = wrap.querySelector('.thumb-player__center-play');
  const fullBtn = wrap.querySelector('[data-act="fullscreen"]');
  const bar = wrap.querySelector('.thumb-player__bar');
  const progressTrack = wrap.querySelector('.thumb-player__progress');
  const timeEl = wrap.querySelector('.thumb-player__time');

  let controller;
  let playing = false;

  const updateUI = (cur, dur) => {
    const pct = dur > 0 ? (cur / dur) * 100 : 0;
    bar.style.width = `${pct}%`;
    progressTrack.setAttribute('aria-valuenow', String(Math.round(pct)));
    timeEl.textContent = fmtTime(cur);
  };

  const setPlayingState = (state) => {
    playing = state;
    wrap.classList.toggle('is-playing', state);
    toggleBtn.innerHTML = state ? pauseSvg : playSvg;
  };

  if (hasRealVideo) {
    const video = wrap.querySelector('.thumb-player__video');
    video.addEventListener('timeupdate', () => updateUI(video.currentTime, video.duration || 0));
    video.addEventListener('play', () => {
      setPlayingState(true);
      sound.holdBg(true);
    });
    video.addEventListener('pause', () => {
      setPlayingState(false);
      sound.holdBg(false);
    });
    video.addEventListener('ended', () => {
      setPlayingState(false);
      onFullscreen?.({ startAtEnd: true });
    });
    controller = {
      play: () => video.play().catch(() => {}),
      pause: () => video.pause(),
      seek: (pct) => {
        if (video.duration) video.currentTime = video.duration * pct;
      },
      destroy: () => {
        video.pause();
        sound.holdBg(false);
      }
    };
  } else {
    const canvas = wrap.querySelector('.thumb-player__canvas');
    // Defer resize slightly so layout dimensions are ready
    const reel = new PlaceholderReel(canvas, {
      onTimeUpdate: updateUI,
      onEnded: () => {
        setPlayingState(false);
        onFullscreen?.({ startAtEnd: true });
      }
    });
    requestAnimationFrame(() => {
      reel.resize();
      reel.draw();
    });
    controller = {
      play: () => reel.play(),
      pause: () => reel.pause(),
      seek: (pct) => reel.seek(reel.duration * pct),
      destroy: () => reel.destroy()
    };
  }

  const togglePlay = () => {
    sound.play('click');
    if (playing) {
      controller.pause();
      setPlayingState(false);
    } else {
      controller.play();
      setPlayingState(true);
    }
  };

  toggleBtn.addEventListener('click', togglePlay);
  centerPlay.addEventListener('click', togglePlay);

  progressTrack.addEventListener('click', (e) => {
    const rect = progressTrack.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    controller.seek(pct);
  });

  fullBtn.addEventListener('click', () => {
    sound.play('click');
    controller.pause();
    setPlayingState(false);
    const at = wrap.querySelector('video')?.currentTime || 0;
    onFullscreen?.({ startAtEnd: false, fullscreen: true, at });
  });

  return { element: wrap, destroy: () => controller.destroy() };
}

/**
 * Opens the full cinematic video player overlay modal with play/pause,
 * progress scrubbing, ending share card, WhatsApp share link, and conditional download.
 */
export function openFullscreenVideoPlayer({ startAtEnd = false, fullscreen = false, at = 0 } = {}) {
  const root = document.getElementById('overlay-root');
  const hasRealVideo = Boolean(CONFIG.video.src);
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', CONFIG.video.title);

  const waUrl = buildWhatsAppShareUrl();

  backdrop.innerHTML = `
    <div class="video-modal">
      <div class="video-modal__head">
        <div>
          <span class="pill" style="background:var(--orange);color:var(--cream);border-color:var(--cream);font-size:0.78rem;">${CONFIG.video.subtitle}</span>
          <h2 class="video-modal__title">${CONFIG.video.title}</h2>
        </div>
        <button type="button" class="btn btn--sm btn--yellow" data-act="close">CLOSE ✕</button>
      </div>

      <div class="video-modal__stage">
        ${
          hasRealVideo
            ? `<video class="video-modal__video" src="${CONFIG.video.src}" ${
                CONFIG.video.poster ? `poster="${CONFIG.video.poster}"` : ''
              } playsinline controls></video>`
            : `<canvas class="video-modal__canvas"></canvas>`
        }
        <div class="video-modal__end" ${startAtEnd ? '' : 'hidden'}>
          <div class="video-modal__end-inner">
            <span class="stamp" style="color:var(--lime);">REEL COMPLETE</span>
            <h3>${CONFIG.video.endHeading}</h3>
            <p style="margin:0;color:rgba(245,235,216,0.82);font-size:0.98rem;">
              Opens WhatsApp with a pre-filled message &amp; shareable video link.
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:0.7rem;justify-content:center;">
              <a class="btn btn--lime" href="${waUrl}" target="_blank" rel="noopener noreferrer">
                SHARE ON WHATSAPP ↗
              </a>
              ${
                hasRealVideo
                  ? `<a class="btn btn--orange" href="${CONFIG.video.src}" download>DOWNLOAD VIDEO ↓</a>`
                  : `<button type="button" class="btn btn--sm btn--ghost" style="color:var(--cream);border-color:rgba(245,235,216,0.5);" disabled>DOWNLOAD (ADD MP4 FIRST)</button>`
              }
              <button type="button" class="btn btn--yellow" data-act="replay">REPLAY</button>
            </div>
            ${
              hasRealVideo
                ? ''
                : `<small style="opacity:0.65;">${CONFIG.video.endSubtext}</small>`
            }
          </div>
        </div>
      </div>

      <div class="video-modal__controls">
        <button type="button" class="btn btn--sm btn--lime" data-act="play">${startAtEnd ? 'PLAY' : 'PAUSE'}</button>
        <div class="video-modal__scrub" data-act="scrub">
          <div class="video-modal__scrub-fill"></div>
        </div>
        <span class="video-modal__time">0:00 / 0:00</span>
        <button type="button" class="btn btn--sm btn--orange" data-act="skip-end">END SCREEN</button>
        ${hasRealVideo ? '<button type="button" class="btn btn--sm btn--yellow" data-act="full">FULL SCREEN ⛶</button>' : ''}
      </div>
    </div>
  `;

  root.appendChild(backdrop);

  const endScreen = backdrop.querySelector('.video-modal__end');
  const playBtn = backdrop.querySelector('[data-act="play"]');
  const scrub = backdrop.querySelector('[data-act="scrub"]');
  const scrubFill = backdrop.querySelector('.video-modal__scrub-fill');
  const timeEl = backdrop.querySelector('.video-modal__time');
  const closeBtn = backdrop.querySelector('[data-act="close"]');
  const replayBtn = backdrop.querySelector('[data-act="replay"]');
  const skipBtn = backdrop.querySelector('[data-act="skip-end"]');

  let controller;
  let playing = false;

  const updateTime = (cur, dur) => {
    const pct = dur > 0 ? (cur / dur) * 100 : 0;
    scrubFill.style.width = `${pct}%`;
    timeEl.textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
  };

  const showEnd = () => {
    playing = false;
    playBtn.textContent = 'PLAY';
    endScreen.hidden = false;
    sound.play('chord');
  };

  if (hasRealVideo) {
    const video = backdrop.querySelector('.video-modal__video');
    video.addEventListener('timeupdate', () => updateTime(video.currentTime, video.duration || 0));
    video.addEventListener('ended', () => {
      exitFullscreen();
      showEnd();
    });
    video.addEventListener('play', () => sound.holdBg(true));
    video.addEventListener('pause', () => sound.holdBg(false));
    if (at) video.addEventListener('loadedmetadata', () => (video.currentTime = at), { once: true });
    backdrop.querySelector('[data-act="full"]').addEventListener('click', () => {
      controller.play();
      goFullscreen(video);
    });
    video.addEventListener('play', () => {
      playing = true;
      playBtn.textContent = 'PAUSE';
    });
    video.addEventListener('pause', () => {
      playing = false;
      playBtn.textContent = 'PLAY';
    });
    controller = {
      play: () => {
        endScreen.hidden = true;
        video.play().catch(() => {});
      },
      pause: () => video.pause(),
      replay: () => {
        endScreen.hidden = true;
        video.currentTime = 0;
        video.play().catch(() => {});
      },
      seekPct: (pct) => {
        if (video.duration) video.currentTime = video.duration * pct;
      },
      destroy: () => {
        video.pause();
        sound.holdBg(false);
      }
    };
  } else {
    const canvas = backdrop.querySelector('.video-modal__canvas');
    const reel = new PlaceholderReel(canvas, {
      duration: 12,
      onTimeUpdate: updateTime,
      onEnded: showEnd
    });
    requestAnimationFrame(() => {
      reel.resize();
      reel.draw();
    });
    controller = {
      play: () => {
        endScreen.hidden = true;
        reel.play();
        playing = true;
        playBtn.textContent = 'PAUSE';
      },
      pause: () => {
        reel.pause();
        playing = false;
        playBtn.textContent = 'PLAY';
      },
      replay: () => {
        endScreen.hidden = true;
        reel.seek(0);
        reel.play();
        playing = true;
        playBtn.textContent = 'PAUSE';
      },
      seekPct: (pct) => {
        endScreen.hidden = true;
        reel.seek(reel.duration * pct);
      },
      destroy: () => reel.destroy()
    };
  }

  const close = () => {
    controller.destroy();
    window.removeEventListener('keydown', onKey);
    backdrop.remove();
  };

  const onKey = (e) => {
    if (e.key === 'Escape') close();
  };

  window.addEventListener('keydown', onKey);
  closeBtn.addEventListener('click', () => {
    sound.play('click');
    close();
  });
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  playBtn.addEventListener('click', () => {
    sound.play('click');
    if (playing) controller.pause();
    else controller.play();
  });

  replayBtn.addEventListener('click', () => {
    sound.play('click');
    controller.replay();
  });

  skipBtn.addEventListener('click', () => {
    sound.play('click');
    controller.pause();
    showEnd();
  });

  scrub.addEventListener('click', (e) => {
    const rect = scrub.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    controller.seekPct(pct);
  });

  if (!startAtEnd) {
    // Called straight from the tap, so the browser allows sound and full screen
    controller.play();
    const video = backdrop.querySelector('video');
    if (fullscreen && video) goFullscreen(video);
  }
}
