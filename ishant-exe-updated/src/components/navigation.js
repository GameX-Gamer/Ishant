import { CONFIG } from '../config.js';
import { sound } from './audio.js';

const DARK_CHAPTERS = new Set(['finalDrop', 'ending']);

export class NavigationHUD {
  constructor({ onNavigate }) {
    this.hud = document.getElementById('hud');
    this.chapterLabel = document.getElementById('hud-chapter');
    this.progress = document.getElementById('hud-progress');
    this.soundBtn = document.getElementById('hud-sound');
    this.soundLabel = document.getElementById('hud-sound-label');
    this.homeBtn = document.getElementById('hud-home');
    this.onNavigate = onNavigate;
    this.unlocked = new Set(['intro']);
    this.activeId = 'intro';

    this.init();
  }

  init() {
    this.soundBtn.addEventListener('click', () => sound.toggle());
    sound.onChange((enabled) => this.updateSoundUI(enabled));

    this.homeBtn.addEventListener('click', () => {
      sound.play('click');
      this.onNavigate('intro');
    });

    this.renderProgress();
  }

  updateSoundUI(enabled) {
    this.soundBtn.setAttribute('aria-pressed', String(enabled));
    this.soundLabel.textContent = enabled ? 'SFX ON' : 'MUTED';
  }

  unlock(id) {
    this.unlocked.add(id);
  }

  setChapter(id) {
    this.activeId = id;
    this.unlock(id);

    // Hide HUD on Prologue so opening poster stays uncluttered
    this.hud.hidden = id === 'intro';
    this.hud.classList.toggle('hud--dark', DARK_CHAPTERS.has(id));

    const meta = CONFIG.chapters.find((c) => c.id === id);
    if (meta) {
      this.chapterLabel.textContent = `${meta.code} // ${meta.label}`;
    }

    // Update theme color meta for mobile browser chrome
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', DARK_CHAPTERS.has(id) ? '#242329' : '#F5EBD8');
    }

    this.renderProgress();
  }

  renderProgress() {
    this.progress.innerHTML = '';
    CONFIG.chapters.forEach((chapter) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hud__tick';
      const isUnlocked = this.unlocked.has(chapter.id);
      const isActive = chapter.id === this.activeId;

      if (isUnlocked) btn.classList.add('is-unlocked');
      if (isActive) btn.classList.add('is-active');

      btn.disabled = !isUnlocked;
      btn.title = isUnlocked ? `${chapter.code} ${chapter.label}` : `Locked: ${chapter.label}`;
      btn.setAttribute('aria-label', btn.title);
      btn.addEventListener('click', () => {
        if (chapter.id !== this.activeId) {
          sound.play('click');
          this.onNavigate(chapter.id);
        }
      });

      this.progress.appendChild(btn);
    });
  }
}
