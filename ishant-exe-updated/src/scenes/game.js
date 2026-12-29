import gsap from 'gsap';
import { CONFIG } from '../config.js';
import { sound } from '../components/audio.js';
import { prefersReducedMotion, showToast } from '../components/transitions.js';

/**
 * BHAI KI DTC — THE LAST ROUTE
 * Three-act mini-game placed between Chapter 01 (DTC) and The Chaos:
 *   Act 1 (0–60%): Full baketi arcade mode (potholes, traffic, tickets, Hinglish jokes)
 *   Act 2 (60–85%): Golden-hour familiar route passing Ishant → Rudra → रोशन → GX Art
 *   Act 3 (85–100%): Twilight emotional ending → "CHAL AB UTTAR. INVESTIGATION ABHI BAAKI HAI."
 */
export function renderGame(container, { goTo }) {
  const { game } = CONFIG;

  container.innerHTML = `
    <section class="scene game-scene" aria-label="Mini-Game — Bhai Ki DTC: The Last Route">
      <div class="game-shell">
        <div class="game-topbar">
          <div class="game-title-group">
            <h1 class="game-title">${game.title}</h1>
            <span class="game-subtitle">// ${game.subtitle}</span>
          </div>
          <div class="game-stats">
            <span class="game-pill game-pill--gold" id="game-tickets">TICKETS: 0</span>
            <span class="game-pill" id="game-act">ACT 1 • BAKETI</span>
            <button type="button" class="game-pill game-pill--loop" id="game-dtc-loop" aria-pressed="false" title="Loop Ishant saying DTC (drop public/assets/audio/ishant-dtc.mp3)">
              ${game.dtcLoopLabel}: OFF
            </button>
          </div>
        </div>

        <div class="game-route-bar" aria-label="Four route stops">
          ${game.stops
            .map(
              (s, i) => `<div class="game-stop-chip" data-stop-chip="${i}">0${i + 1}. ${s.name}</div>`
            )
            .join('')}
        </div>

        <div class="game-stage-wrap">
          <canvas class="game-canvas" id="game-canvas"></canvas>

          <div class="game-banner" id="game-banner" hidden></div>

          <!-- Start Overlay -->
          <div class="game-overlay" id="game-intro-overlay">
            <div class="game-card">
              <span class="pill" style="background:var(--yellow);">ROUTE 420 • LIVE ARCADE</span>
              <h2>${game.introTitle}</h2>
              <p><strong>${game.introLine}</strong></p>
              <p style="font-size:0.9rem;color:var(--ink-soft);">
                Jump over potholes &amp; traffic, grab golden tickets, and make it through all 4 stops.
                <br /><strong>Controls:</strong> Tap canvas, <code>Space</code>, or <code>↑</code>
              </p>
              <div style="display:flex;flex-wrap:wrap;gap:0.65rem;justify-content:center;">
                <button type="button" class="btn btn--orange" id="game-start-btn">START ROUTE →</button>
                <button type="button" class="btn btn--sm btn--ghost" id="game-skip-btn">SKIP TO CHAOS</button>
              </div>
            </div>
          </div>

          <!-- Emotional Act 3 End Overlay -->
          <div class="game-overlay game-overlay--warm" id="game-end-overlay" hidden>
            <div class="game-card game-card--end">
              <span class="pill" style="background:var(--lime);">${game.ending.badge}</span>
              <h2>${game.ending.headline}</h2>
              <p class="game-card__nostalgia">“${game.ending.nostalgia}”</p>
              <p>
                <strong>${game.ending.nextStop}</strong><br />
                ${game.ending.reassure}
              </p>
              <div id="game-end-snap" hidden>
                <span class="game-card__snap">“${game.ending.snap}”</span>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:0.65rem;justify-content:center;margin-top:0.25rem;">
                <button type="button" class="btn btn--blue" id="game-next-btn">ENTER THE CHAOS →</button>
                <button type="button" class="btn btn--sm btn--yellow" id="game-replay-btn">PLAY AGAIN ↻</button>
              </div>
            </div>
          </div>
        </div>

        <div class="game-controls">
          <span class="game-controls__hint">SPACE / ↑ / TAP = JUMP • DOUBLE-HOP ENABLED</span>
          <div class="game-controls__btns">
            <button type="button" class="btn btn--sm btn--yellow" id="game-jump-btn">JUMP ↑</button>
            <button type="button" class="btn btn--sm btn--lime" id="game-horn-btn">HORN / MEME</button>
            <button type="button" class="btn btn--sm btn--ghost" style="color:var(--cream);border-color:rgba(245,235,216,0.45);" id="game-finish-early">
              FINISH ROUTE →
            </button>
          </div>
        </div>
      </div>
    </section>
  `;

  const canvas = container.querySelector('#game-canvas');
  const ctx = canvas.getContext('2d');
  const introOverlay = container.querySelector('#game-intro-overlay');
  const endOverlay = container.querySelector('#game-end-overlay');
  const endSnap = container.querySelector('#game-end-snap');
  const banner = container.querySelector('#game-banner');
  const ticketsEl = container.querySelector('#game-tickets');
  const actEl = container.querySelector('#game-act');
  const dtcLoopBtn = container.querySelector('#game-dtc-loop');
  const stopChips = Array.from(container.querySelectorAll('[data-stop-chip]'));

  let w = 960;
  let h = 420;
  let dpr = 1;
  let rafId = null;
  let lastTs = 0;
  let bannerTimer = null;
  let snapTimer = null;
  let dtcLoopOn = false;

  // Game simulation state (~38s total route!)
  const DURATION = 38;
  const state = {
    mode: 'intro', // 'intro' | 'playing' | 'ended'
    time: 0,
    tickets: 0,
    bumps: 0,
    groundY: 320,
    bus: { x: 140, y: 0, vy: 0, jumps: 0, shake: 0, tilt: 0 },
    obstacles: [],
    collectibles: [],
    stopSigns: [],
    particles: [],
    nextObstacle: 1.4,
    nextTicket: 0.9,
    nextAnnounce: 3.5,
    announceIdx: 0,
    act: 1,
    stopsSpawned: false,
    stopsReached: new Set(),
    roadOffset: 0
  };

  const showBanner = (text, warm = false, duration = 2600) => {
    banner.textContent = text;
    banner.classList.toggle('is-warm', warm);
    banner.hidden = false;
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => {
      banner.hidden = true;
    }, duration);
  };

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    w = Math.max(300, rect.width || 900);
    h = Math.max(260, rect.height || 380);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    state.groundY = h - 78;
    state.bus.x = Math.min(180, Math.max(76, w * 0.16));
    if (state.bus.y === 0) state.bus.y = state.groundY;
  };

  const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
  const lerpHex = (c1, c2, t) => {
    const k = Math.max(0, Math.min(1, t));
    const p = (hex) => [
      parseInt(hex.slice(1, 3), 16),
      parseInt(hex.slice(3, 5), 16),
      parseInt(hex.slice(5, 7), 16)
    ];
    const a = p(c1);
    const b = p(c2);
    const r = Math.round(lerp(a[0], b[0], k));
    const g = Math.round(lerp(a[1], b[1], k));
    const bl = Math.round(lerp(a[2], b[2], k));
    return `rgb(${r},${g},${bl})`;
  };

  const resetGame = () => {
    state.time = 0;
    state.tickets = 0;
    state.bumps = 0;
    state.act = 1;
    state.obstacles = [];
    state.collectibles = [];
    state.stopSigns = [];
    state.particles = [];
    state.nextObstacle = 1.2;
    state.nextTicket = 0.8;
    state.nextAnnounce = 3.2;
    state.stopsSpawned = false;
    state.stopsReached.clear();
    state.bus.y = state.groundY;
    state.bus.vy = 0;
    state.bus.jumps = 0;
    state.bus.shake = 0;
    state.bus.tilt = 0;
    stopChips.forEach((c) => c.classList.remove('is-reached'));
    ticketsEl.textContent = 'TICKETS: 0';
    actEl.textContent = 'ACT 1 • BAKETI';
    endSnap.hidden = true;
    clearTimeout(snapTimer);
    sound.setMood('hype');
  };

  const startGame = () => {
    resetGame();
    state.mode = 'playing';
    introOverlay.hidden = true;
    endOverlay.hidden = true;
    sound.play('horn');
    showBanner('ACT 1: FULL BAKETI MODE — Jump & grab tickets!', false, 2400);
  };

  const triggerEnd = () => {
    state.mode = 'ended';
    sound.setDtcLoop(false);
    dtcLoopOn = false;
    dtcLoopBtn.classList.remove('is-on');
    dtcLoopBtn.setAttribute('aria-pressed', 'false');
    dtcLoopBtn.textContent = `${game.dtcLoopLabel}: OFF`;
    sound.setMood('calm');
    sound.play('chord');
    actEl.textContent = 'ROUTE DONE';
    stopChips.forEach((c) => c.classList.add('is-reached'));
    endOverlay.hidden = false;
    if (!prefersReducedMotion()) {
      gsap.fromTo(
        endOverlay.querySelector('.game-card'),
        { y: 24, opacity: 0, scale: 0.94 },
        { y: 0, opacity: 1, scale: 1, duration: 0.55, ease: 'power2.out' }
      );
    }
    snapTimer = setTimeout(() => {
      endSnap.hidden = false;
      sound.play('meme');
      if (!prefersReducedMotion()) {
        gsap.fromTo(endSnap, { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)' });
      }
    }, 1800);
  };

  const jump = () => {
    if (state.mode !== 'playing') return;
    if (state.bus.jumps < 2) {
      state.bus.vy = state.bus.jumps === 0 ? -560 : -470;
      state.bus.jumps += 1;
      sound.play('jump');
      for (let i = 0; i < 6; i += 1) {
        state.particles.push({
          x: state.bus.x + 26,
          y: state.bus.y,
          vx: -80 - Math.random() * 100,
          vy: -30 - Math.random() * 60,
          life: 0.45,
          color: '#FFCB45',
          size: 5 + Math.random() * 4
        });
      }
    }
  };

  const update = (dt) => {
    const progress = state.time / DURATION;

    // Gentle ambient cruising on intro/ended
    if (state.mode !== 'playing') {
      const idleSpeed = state.mode === 'ended' ? 58 : 130;
      state.roadOffset = (state.roadOffset + idleSpeed * dt) % 88;
      return;
    }

    state.time += dt;
    const p = state.time / DURATION;

    // Act transitions
    if (p >= 0.6 && state.act === 1) {
      state.act = 2;
      actEl.textContent = 'ACT 2 • FAMILIAR ROUTE';
      sound.setMood('calm');
      sound.setDtcLoop(false);
      if (dtcLoopOn) {
        dtcLoopOn = false;
        dtcLoopBtn.classList.remove('is-on');
        dtcLoopBtn.textContent = `${game.dtcLoopLabel}: OFF`;
      }
      sound.play('chord');
      showBanner('The chaos slows down... four familiar stops ahead.', true, 2600);

      // Spawn the 4 stops evenly spaced across Act 2
      if (!state.stopsSpawned) {
        state.stopsSpawned = true;
        game.stops.forEach((s, idx) => {
          state.stopSigns.push({
            idx,
            name: s.name,
            line: s.line,
            x: w + 180 + idx * (Math.max(300, w * 0.44)),
            passed: false
          });
        });
      }
    }

    if (p >= 0.88 && state.act === 2) {
      state.act = 3;
      actEl.textContent = 'ACT 3 • LAST STOP';
    }

    if (state.time >= DURATION) {
      triggerEnd();
      return;
    }

    // Road speed slows gently in Act 2 & 3
    const speed = p < 0.6 ? 330 + p * 110 : lerp(396, 120, (p - 0.6) / 0.4);
    state.roadOffset = (state.roadOffset + speed * dt) % 88;

    // Bus physics
    const gravity = 1520;
    state.bus.vy += gravity * dt;
    state.bus.y += state.bus.vy * dt;
    if (state.bus.y >= state.groundY) {
      state.bus.y = state.groundY;
      state.bus.vy = 0;
      state.bus.jumps = 0;
    }
    state.bus.tilt = Math.max(-0.22, Math.min(0.18, state.bus.vy * 0.00032));
    state.bus.shake = Math.max(0, state.bus.shake - dt * 2.8);

    // Spawn Act 1 obstacles & tickets (stop spawning around 56% so Act 2 is clean!)
    if (p < 0.56) {
      state.nextObstacle -= dt;
      if (state.nextObstacle <= 0) {
        const types = ['pothole', 'auto', 'cone'];
        const type = types[Math.floor(Math.random() * types.length)];
        state.obstacles.push({
          type,
          x: w + 60,
          w: type === 'pothole' ? 68 : type === 'auto' ? 54 : 30,
          h: type === 'pothole' ? 14 : type === 'auto' ? 46 : 36,
          hit: false
        });
        state.nextObstacle = 1.45 + Math.random() * 1.15;
      }

      state.nextTicket -= dt;
      if (state.nextTicket <= 0) {
        state.collectibles.push({
          x: w + 40,
          y: state.groundY - (Math.random() > 0.45 ? 110 : 48),
          taken: false,
          bob: Math.random() * Math.PI * 2
        });
        state.nextTicket = 1.15 + Math.random() * 0.85;
      }

      state.nextAnnounce -= dt;
      if (state.nextAnnounce <= 0) {
        const msg = game.announcements[state.announceIdx % game.announcements.length];
        state.announceIdx += 1;
        showBanner(msg, false, 2300);
        if (Math.random() < 0.25) sound.play('meme');
        state.nextAnnounce = 4.6;
      }
    }

    // Update obstacles (forgiving bumper bounce instead of frustrating game-over!)
    const busBox = {
      x: state.bus.x + 8,
      y: state.bus.y - 54,
      w: 112,
      h: 52
    };
    state.obstacles.forEach((ob) => {
      ob.x -= speed * dt;
      if (!ob.hit) {
        const obTop = ob.type === 'pothole' ? state.groundY - 10 : state.groundY - ob.h;
        const hit =
          busBox.x < ob.x + ob.w - 8 &&
          busBox.x + busBox.w > ob.x + 8 &&
          busBox.y + busBox.h > obTop + 6;
        if (hit) {
          ob.hit = true;
          state.bumps += 1;
          state.bus.shake = 0.65;
          sound.play('bump');
          const quip = game.hitQuips[state.bumps % game.hitQuips.length];
          showBanner(quip, false, 1500);
        }
      }
    });
    state.obstacles = state.obstacles.filter((o) => o.x + o.w > -40);

    // Update golden tickets
    state.collectibles.forEach((c) => {
      c.x -= speed * dt;
      c.bob += dt * 5;
      if (!c.taken) {
        const cy = c.y + Math.sin(c.bob) * 6;
        const hit =
          busBox.x < c.x + 28 &&
          busBox.x + busBox.w > c.x - 10 &&
          busBox.y < cy + 16 &&
          busBox.y + busBox.h > cy - 16;
        if (hit) {
          c.taken = true;
          state.tickets += 1;
          ticketsEl.textContent = `TICKETS: ${state.tickets}`;
          sound.play('ticket');
          for (let i = 0; i < 8; i += 1) {
            state.particles.push({
              x: c.x,
              y: cy,
              vx: (Math.random() - 0.5) * 180,
              vy: (Math.random() - 0.5) * 180,
              life: 0.55,
              color: '#B7F34A',
              size: 5
            });
          }
        }
      }
    });
    state.collectibles = state.collectibles.filter((c) => !c.taken && c.x > -40);

    // Update Act 2 familiar bus stops
    const stopSpeed = 240;
    state.stopSigns.forEach((s) => {
      s.x -= stopSpeed * dt;
      if (!s.passed && s.x <= state.bus.x + 90) {
        s.passed = true;
        state.stopsReached.add(s.idx);
        stopChips[s.idx]?.classList.add('is-reached');
        sound.play('pop');
        showBanner(`${s.name}: “${s.line}”`, true, 2900);
      }
    });

    // Update particles
    state.particles.forEach((pt) => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
    });
    state.particles = state.particles.filter((pt) => pt.life > 0);
  };

  const drawBus = (x, y, tilt) => {
    ctx.save();
    const bob = state.bus.y >= state.groundY ? Math.sin(state.time * 16) * 1.8 : 0;
    ctx.translate(x + 62, y - 34 + bob);
    ctx.rotate(tilt);

    // Main green DTC body
    ctx.fillStyle = '#B7F34A';
    ctx.strokeStyle = '#242329';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-62, -32, 124, 52, 9);
    ctx.fill();
    ctx.stroke();

    // Orange stripe
    ctx.fillStyle = '#FF5A36';
    ctx.fillRect(-60, 2, 120, 16);

    // Roof board
    ctx.fillStyle = '#242329';
    ctx.fillRect(-34, -42, 68, 12);
    ctx.fillStyle = '#FFCB45';
    ctx.font = 'bold 8px "Bebas Neue", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BHAI KI DTC', 0, -33);

    // Windows
    ctx.fillStyle = '#F5EBD8';
    ctx.fillRect(-52, -23, 24, 20);
    ctx.fillRect(-22, -23, 24, 20);
    ctx.fillStyle = '#4968FF';
    ctx.fillRect(8, -23, 44, 20);

    // Wheels
    const spin = state.roadOffset * 0.14;
    [-34, 34].forEach((wx) => {
      ctx.save();
      ctx.translate(wx, 20);
      ctx.rotate(spin);
      ctx.fillStyle = '#242329';
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFCB45';
      ctx.fillRect(-6, -2.5, 12, 5);
      ctx.restore();
    });

    // Headlight glow during sunset / Act 2 & 3
    if (state.time / DURATION > 0.55) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 203, 69, 0.22)';
      ctx.beginPath();
      ctx.moveTo(62, 6);
      ctx.lineTo(220, -28);
      ctx.lineTo(220, 34);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  };

  const draw = () => {
    const p = state.mode === 'ended' ? 1 : state.time / DURATION;
    const shakeX = state.bus.shake > 0 ? (Math.random() - 0.5) * 14 * state.bus.shake : 0;
    const shakeY = state.bus.shake > 0 ? (Math.random() - 0.5) * 10 * state.bus.shake : 0;

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // Sky colour progression: Bright blue/cream → Golden sunset → Warm twilight
    let skyTop = '#4968FF';
    let skyBot = '#F5EBD8';
    if (p > 0.5 && p <= 0.85) {
      const k = (p - 0.5) / 0.35;
      skyTop = lerpHex('#4968FF', '#D97A63', k);
      skyBot = lerpHex('#F5EBD8', '#FFCB45', k);
    } else if (p > 0.85) {
      const k = (p - 0.85) / 0.15;
      skyTop = lerpHex('#D97A63', '#2B3054', k);
      skyBot = lerpHex('#FFCB45', '#D97A63', k);
    }

    const grad = ctx.createLinearGradient(0, 0, 0, state.groundY);
    grad.addColorStop(0, skyTop);
    grad.addColorStop(1, skyBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, state.groundY);

    // Sun descending peacefully
    const sunY = lerp(74, state.groundY - 12, Math.min(1, p * 1.05));
    ctx.fillStyle = p > 0.6 ? '#FFCB45' : '#FFF4C2';
    ctx.beginPath();
    ctx.arc(w * 0.78, sunY, 40, 0, Math.PI * 2);
    ctx.fill();

    // Parallax city / school silhouette blocks
    ctx.fillStyle = p > 0.75 ? 'rgba(36, 35, 41, 0.55)' : 'rgba(36, 35, 41, 0.18)';
    const cityShift = (state.roadOffset * 0.45) % 180;
    for (let x = -180; x < w + 180; x += 90) {
      const idx = Math.floor((x + 180) / 90);
      const bh = 38 + ((idx * 37) % 62);
      ctx.fillRect(x - cityShift, state.groundY - bh, 64, bh);
    }

    // Asphalt road
    ctx.fillStyle = '#242329';
    ctx.fillRect(0, state.groundY, w, h - state.groundY);
    ctx.fillStyle = '#FF5A36';
    ctx.fillRect(0, state.groundY, w, 6);

    // Dashed yellow markings
    ctx.fillStyle = '#FFCB45';
    for (let x = -88; x < w + 88; x += 88) {
      ctx.fillRect(x - state.roadOffset, state.groundY + 34, 48, 7);
    }

    // Draw Act 2 bus stop signposts
    state.stopSigns.forEach((s) => {
      ctx.fillStyle = '#F5EBD8';
      ctx.strokeStyle = '#242329';
      ctx.lineWidth = 3;
      ctx.fillRect(s.x - 3, state.groundY - 120, 6, 120);
      ctx.fillStyle = s.passed ? '#B7F34A' : '#FFCB45';
      ctx.beginPath();
      ctx.roundRect(s.x - 48, state.groundY - 156, 96, 40, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#242329';
      ctx.font = 'bold 14px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(s.name, s.x, state.groundY - 131);
    });

    // Draw obstacles
    state.obstacles.forEach((ob) => {
      if (ob.type === 'pothole') {
        ctx.fillStyle = '#0f0e13';
        ctx.beginPath();
        ctx.ellipse(ob.x + ob.w / 2, state.groundY + 12, ob.w / 2, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FF5A36';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (ob.type === 'auto') {
        ctx.fillStyle = '#FFCB45';
        ctx.strokeStyle = '#242329';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(ob.x, state.groundY - ob.h, ob.w, ob.h - 6, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1E7D5A';
        ctx.fillRect(ob.x + 2, state.groundY - 22, ob.w - 4, 14);
        ctx.fillStyle = '#242329';
        ctx.beginPath();
        ctx.arc(ob.x + 12, state.groundY - 2, 7, 0, Math.PI * 2);
        ctx.arc(ob.x + ob.w - 12, state.groundY - 2, 7, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Traffic cone
        ctx.fillStyle = '#FF5A36';
        ctx.strokeStyle = '#242329';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ob.x, state.groundY);
        ctx.lineTo(ob.x + ob.w / 2, state.groundY - ob.h);
        ctx.lineTo(ob.x + ob.w, state.groundY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#F5EBD8';
        ctx.fillRect(ob.x + 8, state.groundY - 16, ob.w - 16, 6);
      }
    });

    // Draw golden collectible tickets
    state.collectibles.forEach((c) => {
      const cy = c.y + Math.sin(c.bob) * 6;
      ctx.save();
      ctx.translate(c.x, cy);
      ctx.fillStyle = '#FFCB45';
      ctx.strokeStyle = '#242329';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-14, -10, 28, 20, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#242329';
      ctx.font = 'bold 9px "Bebas Neue", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DTC', 0, 3);
      ctx.restore();
    });

    // Draw particles
    state.particles.forEach((pt) => {
      ctx.globalAlpha = Math.max(0, pt.life * 2);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    });
    ctx.globalAlpha = 1;

    // Draw player bus
    drawBus(state.bus.x, state.bus.y, state.bus.tilt);

    // Subtle route progress bar at very top of canvas
    ctx.fillStyle = 'rgba(245, 235, 216, 0.25)';
    ctx.fillRect(0, 0, w, 5);
    ctx.fillStyle = p > 0.6 ? '#B7F34A' : '#FF5A36';
    ctx.fillRect(0, 0, w * Math.min(1, p), 5);

    ctx.restore();
  };

  const loop = (ts) => {
    const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
    lastTs = ts;
    update(dt);
    draw();
    rafId = requestAnimationFrame(loop);
  };

  // Controls
  const onKeyDown = (e) => {
    if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) {
      if (state.mode === 'playing') {
        e.preventDefault();
        jump();
      }
    }
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', resize);

  canvas.addEventListener('pointerdown', () => jump());
  container.querySelector('#game-jump-btn').addEventListener('click', () => jump());
  container.querySelector('#game-start-btn').addEventListener('click', () => startGame());
  container.querySelector('#game-replay-btn').addEventListener('click', () => startGame());
  container.querySelector('#game-skip-btn').addEventListener('click', () => {
    sound.play('click');
    goTo('chaos');
  });
  container.querySelector('#game-next-btn').addEventListener('click', () => {
    sound.play('stamp');
    goTo('chaos');
  });
  container.querySelector('#game-finish-early').addEventListener('click', () => {
    if (state.mode !== 'ended') triggerEnd();
  });

  container.querySelector('#game-horn-btn').addEventListener('click', () => {
    sound.play(Math.random() < 0.45 ? 'meme' : 'horn');
    showToast('POOO-POOO! Bhai ki DTC full speed pe hai.', 'warn');
  });

  dtcLoopBtn.addEventListener('click', () => {
    dtcLoopOn = !dtcLoopOn;
    sound.setDtcLoop(dtcLoopOn);
    dtcLoopBtn.classList.toggle('is-on', dtcLoopOn);
    dtcLoopBtn.setAttribute('aria-pressed', String(dtcLoopOn));
    dtcLoopBtn.textContent = `${game.dtcLoopLabel}: ${dtcLoopOn ? 'ON' : 'OFF'}`;
    if (dtcLoopOn && !sound.enabled) {
      showToast('Toggle SFX ON in the top bar to hear the DTC loop!', 'warn');
    } else if (dtcLoopOn) {
      showToast(
        CONFIG.audio.ishantDtc
          ? 'Looping Ishant DTC audio clip!'
          : 'Looping DTC synth placeholder (drop ishant-dtc.mp3 in assets/audio/).'
      );
    }
  });

  resize();
  lastTs = performance.now();
  rafId = requestAnimationFrame(loop);

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    clearTimeout(bannerTimer);
    clearTimeout(snapTimer);
    sound.setDtcLoop(false);
    sound.setMood('cozy');
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', resize);
  };
}
