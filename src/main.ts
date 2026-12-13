import './style.css';
import { HolidayAudioEngine } from './audioEngine';
import { resolvePreset, UI_TREES, type TreePreset } from './presets';
import { TreeEngine } from './treeEngine';

const DEFAULT_LINK = 'https://github.com/Anand0295';

const stageEl = document.getElementById('stage') as HTMLButtonElement;
const canvas = document.getElementById('tree') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const hintEl = document.getElementById('hint')!;
const urlInput = document.getElementById('url') as HTMLInputElement;
const shareBtn = document.getElementById('share') as HTMLButtonElement;
const menuEl = document.getElementById('menu')!;
const treesEl = document.getElementById('trees')!;
const treeNameEl = document.getElementById('tree-name')!;
const snowToggle = document.getElementById('snow') as HTMLInputElement;
const baublesToggle = document.getElementById('baubles') as HTMLInputElement;
const soundToggle = document.getElementById('sound-toggle') as HTMLButtonElement;
const soundLabel = document.getElementById('sound-label')!;
const toastEl = document.getElementById('toast')!;

interface AppState {
  link: string;
  preset: TreePreset | null;
  view: 'qr' | 'tree';
}

const params = new URLSearchParams(window.location.search);
const initialLink = params.get('link') ?? '';
const initialPreset = resolvePreset(params.get('tree'));

const state: AppState = {
  link: initialLink || DEFAULT_LINK,
  preset: initialPreset,
  view: initialPreset ? 'tree' : 'qr',
};

if (initialLink) {
  urlInput.value = initialLink;
}

const engine = new TreeEngine(state.link);
const audio = new HolidayAudioEngine();
if (state.preset) {
  engine.setPreset(state.preset);
  engine.setView('tree');
}

function syncSoundLabel(): void {
  soundToggle.setAttribute('aria-pressed', audio.isEnabled() ? 'true' : 'false');
  if (!audio.isEnabled()) {
    soundLabel.textContent = 'Muted';
  } else if (state.preset) {
    soundLabel.textContent = `♪ ${audio.getTrackLabel(state.preset.key)}`;
  } else {
    soundLabel.textContent = 'Sound on';
  }
}
syncSoundLabel();

let toastTimer: number | null = null;
function showToast(msg: string): void {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  if (toastTimer !== null) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.add('hidden'), 1800);
}

function syncUrl(): void {
  const next = new URLSearchParams();
  if (urlInput.value.trim()) {
    next.set('link', urlInput.value.trim());
  }
  if (state.preset) {
    next.set('tree', state.preset.key);
  }
  const query = next.toString();
  const target = query ? `${window.location.pathname}?${query}` : window.location.pathname;
  window.history.replaceState(null, '', target);
}

function syncHint(): void {
  let msg = 'Pick a tree to grow it from your QR code';
  if (state.preset) {
    msg = state.view === 'tree' ? 'Tap the tree to see QR code' : 'Tap to see the tree';
  }
  hintEl.textContent = msg;
  stageEl.setAttribute('aria-label', msg);
  treeNameEl.textContent = state.preset ? state.preset.label : '';
}

function syncTreeButtons(): void {
  const buttons = Array.from(treesEl.querySelectorAll<HTMLButtonElement>('.chip'));
  buttons.forEach((btn) => {
    const active = state.preset?.key === btn.dataset.tree;
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

// Render 10 tree chips
UI_TREES.forEach((preset) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'chip';
  btn.dataset.tree = preset.key;
  btn.setAttribute('aria-pressed', state.preset?.key === preset.key ? 'true' : 'false');

  const dot = document.createElement('span');
  dot.className = 'dot';
  dot.style.setProperty('--c', preset.dotColor);

  const label = document.createElement('span');
  label.className = 'chip-label';
  label.textContent = preset.label;

  btn.append(dot, label);
  btn.addEventListener('click', () => {
    const firstPick = state.preset === null;
    state.preset = preset;
    if (firstPick) {
      state.view = 'tree';
    }
    engine.setPreset(preset);
    engine.setView(state.view);
    audio.playThemeMusic(preset.key);
    syncTreeButtons();
    syncHint();
    syncSoundLabel();
    syncUrl();
  });
  treesEl.appendChild(btn);
});

syncHint();
syncTreeButtons();

// Stage click toggles QR <-> Tree once a tree is picked
stageEl.addEventListener('click', () => {
  if (!state.preset) {
    showToast('Pick a tree style first');
    return;
  }
  state.view = state.view === 'tree' ? 'qr' : 'tree';
  engine.setView(state.view);
  audio.playMorphSfx(state.view);
  syncHint();
});

// Debounced URL input (450ms)
let inputTimer: number | null = null;
urlInput.addEventListener('input', () => {
  if (inputTimer !== null) window.clearTimeout(inputTimer);
  inputTimer = window.setTimeout(() => {
    const val = urlInput.value.trim();
    state.link = val || DEFAULT_LINK;
    engine.setUrl(state.link);
    syncUrl();
  }, 450);
});

// Toggles
snowToggle.addEventListener('change', () => {
  engine.setSnow(snowToggle.checked);
  audio.playToggleSfx(snowToggle.checked);
});

baublesToggle.addEventListener('change', () => {
  engine.setBaubles(baublesToggle.checked);
  audio.playToggleSfx(baublesToggle.checked);
});

soundToggle.addEventListener('click', () => {
  audio.setEnabled(!audio.isEnabled());
  syncSoundLabel();
});

// Share dropdown menu
function closeMenu(): void {
  menuEl.classList.add('hidden');
  shareBtn.setAttribute('aria-expanded', 'false');
}

shareBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const open = menuEl.classList.contains('hidden');
  menuEl.classList.toggle('hidden', !open);
  shareBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
});

document.addEventListener('click', (e) => {
  if (!menuEl.contains(e.target as Node) && e.target !== shareBtn) {
    closeMenu();
  }
});

menuEl.addEventListener('click', async (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  closeMenu();

  const shareUrl = window.location.href;
  const tweetText = 'My QR code grew into a Christmas tree ✨';

  if (action === 'copy') {
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Link copied');
    } catch {
      showToast('Copy failed');
    }
  } else if (action === 'download') {
    const dataUrl = engine.exportQrPng();
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = state.preset ? `christmas-qr-${state.preset.key}.png` : 'christmas-qr.png';
    a.click();
    showToast('QR downloaded');
  } else if (action === 'x') {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}&url=${encodeURIComponent(shareUrl)}`,
      '_blank',
      'noopener,noreferrer'
    );
  } else if (action === 'facebook') {
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      '_blank',
      'noopener,noreferrer'
    );
  } else if (action === 'whatsapp') {
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${tweetText} ${shareUrl}`)}`,
      '_blank',
      'noopener,noreferrer'
    );
  }
});

// Canvas resize & render loop
let width = 0;
let height = 0;

function resize(): void {
  const rect = stageEl.getBoundingClientRect();
  width = Math.max(300, Math.floor(rect.width));
  height = Math.max(300, Math.floor(rect.height));
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener('resize', resize);
new ResizeObserver(resize).observe(stageEl);
resize();

let lastTs = performance.now();
function frame(now: number): void {
  const dt = Math.min(0.05, (now - lastTs) / 1000);
  lastTs = now;
  engine.render(ctx, width, height, dt, now / 1000);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
