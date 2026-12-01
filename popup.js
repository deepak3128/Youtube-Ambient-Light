/**
 * Ambient Light for YouTube
 * Created by Deepak Katiyar
 */
const DEFAULTS = {
  enabled: true, intensity: 70, blur: 40, size: 130, saturation: 180,
  brightness: 100, smoothing: 30, fps: 24, fade: 600, fullscreen: true
};

const CONTROLS = [
  { key: 'intensity',  label: 'Intensity',          min: 0,   max: 100,  step: 1,   unit: '%' },
  { key: 'blur',       label: 'Blur',               min: 0,   max: 150,  step: 1,   unit: 'px' },
  { key: 'size',       label: 'Glow size',          min: 100, max: 220,  step: 1,   unit: '%' },
  { key: 'saturation', label: 'Saturation',         min: 50,  max: 400,  step: 5,   unit: '%' },
  { key: 'brightness', label: 'Brightness',         min: 30,  max: 200,  step: 5,   unit: '%' },
  { key: 'smoothing',  label: 'Color fade speed',   min: 1,   max: 100,  step: 1,   unit: '' },
  { key: 'fps',        label: 'Update rate',        min: 2,   max: 60,   step: 1,   unit: ' fps' },
  { key: 'fade',       label: 'Fade in/out time',   min: 0,   max: 3000, step: 50,  unit: ' ms' }
];

const PRESETS = {
  subtle:   { intensity: 40,  blur: 60, size: 120, saturation: 140, brightness: 100, smoothing: 20, fps: 20, fade: 800 },
  balanced: { intensity: 70,  blur: 40, size: 130, saturation: 180, brightness: 100, smoothing: 30, fps: 24, fade: 600 },
  vivid:    { intensity: 90,  blur: 35, size: 140, saturation: 260, brightness: 115, smoothing: 45, fps: 30, fade: 400 },
  cinema:   { intensity: 100, blur: 80, size: 170, saturation: 200, brightness: 110, smoothing: 12, fps: 24, fade: 1200 }
};

let state = { ...DEFAULTS };
const box = document.getElementById('controls');
const inputs = {};

CONTROLS.forEach((c) => {
  const row = document.createElement('label');
  row.className = 'row';
  row.innerHTML = `<div class="top"><span>${c.label}</span><output></output></div>
    <input type="range" min="${c.min}" max="${c.max}" step="${c.step}">`;
  const input = row.querySelector('input');
  const out = row.querySelector('output');
  input.addEventListener('input', () => {
    state[c.key] = Number(input.value);
    out.textContent = input.value + c.unit;
    chrome.storage.sync.set({ [c.key]: state[c.key] });
  });
  inputs[c.key] = { input, out, unit: c.unit };
  box.appendChild(row);
});

const enabled = document.getElementById('enabled');
const fullscreen = document.getElementById('fullscreen');
enabled.addEventListener('change', () => chrome.storage.sync.set({ enabled: enabled.checked }));
fullscreen.addEventListener('change', () => chrome.storage.sync.set({ fullscreen: fullscreen.checked }));

function render() {
  CONTROLS.forEach((c) => {
    inputs[c.key].input.value = state[c.key];
    inputs[c.key].out.textContent = state[c.key] + c.unit;
  });
  enabled.checked = !!state.enabled;
  fullscreen.checked = !!state.fullscreen;
}

document.querySelectorAll('[data-preset]').forEach((b) =>
  b.addEventListener('click', () => {
    state = { ...state, ...PRESETS[b.dataset.preset] };
    chrome.storage.sync.set(PRESETS[b.dataset.preset]);
    render();
  })
);
document.getElementById('reset').addEventListener('click', () => {
  state = { ...DEFAULTS };
  chrome.storage.sync.set(DEFAULTS);
  render();
});

chrome.storage.sync.get(DEFAULTS, (v) => {
  state = { ...DEFAULTS, ...v };
  render();
});
