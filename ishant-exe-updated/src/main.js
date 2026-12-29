import './styles/tokens.css';
import './styles/global.css';
import './styles/intro.css';
import './styles/chapters.css';
import './styles/game.css';
import './styles/shop.css';

import { NavigationHUD } from './components/navigation.js';
import { sound } from './components/audio.js';
import { runTransition } from './components/transitions.js';
import { renderIntro } from './scenes/intro.js';
import { renderDtc } from './scenes/dtc.js';
import { renderGame } from './scenes/game.js';
import { renderChaos } from './scenes/chaos.js';
import { renderMemories } from './scenes/memories.js';
import { renderShop } from './shop/shopView.js';
import { renderDelivery } from './shop/delivery.js';
import { renderFinalDrop } from './scenes/finalDrop.js';
import { renderFinale } from './scenes/finale.js';
import { renderEnding } from './scenes/ending.js';

const SCENES = {
  intro: renderIntro,
  dtc: renderDtc,
  game: renderGame,
  chaos: renderChaos,
  memories: renderMemories,
  shop: renderShop,
  delivery: renderDelivery,
  finalDrop: renderFinalDrop,
  finale: renderFinale,
  ending: renderEnding
};

const MOOD_MAP = {
  memories: 'calm',
  finale: 'calm',
  finalDrop: 'calm',
  game: 'hype',
  chaos: 'hype',
  ending: 'hype'
};

const stage = document.getElementById('stage');
let currentCleanup = null;
let isTransitioning = false;

// One surprise meme sound per visit, in a random chapter at a random moment
const surpriseScenes = ['chaos', 'memories', 'shop'];
const surpriseScene = surpriseScenes[Math.floor(Math.random() * surpriseScenes.length)];
let surpriseDone = false;
let surpriseTimer = null;

const hud = new NavigationHUD({
  onNavigate: (target) => goTo(target)
});

function mountScene(id) {
  if (typeof currentCleanup === 'function') {
    currentCleanup();
    currentCleanup = null;
  }

  // Clear any leftover modals when changing chapters
  const overlayRoot = document.getElementById('overlay-root');
  if (overlayRoot) overlayRoot.innerHTML = '';

  const renderer = SCENES[id] || SCENES.intro;
  hud.setChapter(id);
  sound.setMood(MOOD_MAP[id] || 'cozy');
  sound.setScene(id);
  currentCleanup = renderer(stage, { goTo }) || null;

  clearTimeout(surpriseTimer);
  if (id === surpriseScene && !surpriseDone) {
    surpriseTimer = setTimeout(() => {
      if (!sound.enabled) return;
      sound.play('meme');
      surpriseDone = true;
    }, 3000 + Math.random() * 5000);
  }
}

async function goTo(id, { instant = false } = {}) {
  if (!SCENES[id] || isTransitioning) return;
  if (instant) {
    mountScene(id);
    return;
  }
  isTransitioning = true;
  await runTransition(id, () => mountScene(id));
  isTransitioning = false;
}

// Boot directly into Prologue — no unnecessary preloader
goTo('intro', { instant: true });
