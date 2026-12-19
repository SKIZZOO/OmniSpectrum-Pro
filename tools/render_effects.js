// Actual Skia Canvas rendering, separate from the instrumented simulation tests.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { createCanvas } = require('@napi-rs/canvas');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'artifacts');
fs.mkdirSync(out, { recursive: true });
function session(name, overrides = {}) {
  const html = fs.readFileSync(path.join(root, name + '.html'), 'utf8');
  const controls = [...html.matchAll(/<meta property="[^"]+"[^>]*>/g)].map(m => Object.fromEntries([...m[0].matchAll(/(\w+)="([^"]*)"/g)].map(a => [a[1], a[2]])));
  const canvas = createCanvas(320, 200), queue = [];
  function decorate(item) { item.addEventListener = () => {}; item.getBoundingClientRect = () => ({ left: 0, top: 0, width: 320, height: 200 }); return item; }
  decorate(canvas);
  let now = 10000, seed = 42;
  class ClockDate extends Date { static now() { return now; } }
  const math = Object.create(Math); math.random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
  const sandbox = { console: { clear() {}, log() {} }, Math: math, Date: ClockDate, addEventListener() {}, setTimeout() {},
    document: { getElementById: () => canvas, createElement: () => decorate(createCanvas(320, 200)), addEventListener() {} },
    requestAnimationFrame: cb => queue.push(cb), engine: { audio: { freq: new Uint8Array(128).fill(140).buffer } } };
  sandbox.window = sandbox;
  for (const c of controls) sandbox[c.property] = ['number', 'boolean'].includes(c.type) ? Number(c.default) : c.default;
  Object.assign(sandbox, overrides);
  vm.createContext(sandbox);
  for (const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) vm.runInContext(m[1], sandbox);
  if (sandbox.onload) sandbox.onload();
  if (!queue.length && sandbox.onEngineReady) sandbox.onEngineReady();
  return { canvas, sandbox, controls, step(count, delta = 1000 / 60) {
    for (let i = 0; i < count; i++) { assert.equal(queue.length, 1); now += delta; queue.shift()(now); }
  } };
}
function pixels(s) { return s.canvas.getContext('2d').getImageData(0, 0, 320, 200).data; }
function hash(s) { return crypto.createHash('sha256').update(pixels(s)).digest('hex'); }
module.exports = { session, pixels, hash };
if (require.main !== module) return;
const report = [];
const sheets = [];
for (const name of require('../effects.json')) {
  const current = session(name); current.step(30);
  const rgb = pixels(current);
  assert(rgb.some((v, i) => i % 4 !== 3 && v > 0), name + ': blank default');
  const rowEnergy = Array.from({ length: 6 }, (_, row) => {
    let sum = 0, count = 0;
    for (let y = Math.floor(row * 200 / 6); y < Math.floor((row + 1) * 200 / 6); y++) {
      for (let x = 0; x < 320; x++) { const p = (y * 320 + x) * 4; sum += Math.max(rgb[p], rgb[p + 1], rgb[p + 2]); count++; }
    }
    return Number((sum / count).toFixed(2));
  });
  report.push({ name, defaultRowEnergy: rowEnergy });
  const deepStudio = ['Cosmic Studio', 'Liquid Studio', 'Kinetic Studio'].includes(name);
  if (deepStudio || name === 'SynthWave Studio') {
    const modeProperty = deepStudio ? 'scene' : 'themePreset';
    const modes = current.controls.find(c => c.property === modeProperty).values.split(',');
    const hashes = new Set();
    for (const mode of modes) {
      const s = session(name, { [modeProperty]: mode }); s.step(30); hashes.add(hash(s));
      const data = pixels(s);
      assert(data.some((v, i) => i % 4 !== 3 && v > 0), mode + ': blank');
      if (deepStudio || ['Outrun Synthwave', 'Neon Highway Pursuit', 'Retro Arcade Portal', 'Night City Skyline'].includes(mode)) sheets.push({ name, mode, canvas: s.canvas });
      if (mode === modes[0]) fs.writeFileSync(path.join(root, name + '.png'), s.canvas.toBuffer('image/png'));
    }
    assert.equal(hashes.size, modes.length, name + ': duplicate engines');
    report[report.length - 1].distinctModes = modes.length;
    // Every exposed control must alter pixels under its enabling conditions.
    for (const c of current.controls.filter(c => deepStudio || c.property === 'retroPalette')) {
      const common = { audioOn: 1, tapEnable: 1, glowBloom: 1 };
      const baseline = session(name, common);
      const alternate = c.property === 'tapStyle' ? (name === 'Cosmic Studio' ? 'Fluid Refraction' : 'Gravity Well') : c.values && c.values.split(',').at(-1);
      const variant = session(name, { ...common, [c.property]: c.type === 'color' ? '#FF0000' : c.type === 'boolean' ? 0 : c.type === 'combobox' ? alternate : Number(c.min) });
      baseline.sandbox.onCanvasTapped(75, 60); variant.sandbox.onCanvasTapped(75, 60);
      baseline.step(15); variant.step(15);
      if (c.property === 'audioDecay') {
        baseline.sandbox.engine.audio.freq = new Uint8Array(128).buffer;
        variant.sandbox.engine.audio.freq = new Uint8Array(128).buffer;
      }
      baseline.step(15); variant.step(15);
      assert.notEqual(hash(baseline), hash(variant), name + ': inactive control ' + c.property);
    }
    if (deepStudio) {
    // Three-band behavior is checked using isolated frequency ranges.
    const silent = session(name, { audioOn: 1 }); silent.sandbox.engine.audio.freq = new Uint8Array(128).buffer; silent.step(30);
    for (const [start, end] of [[0, 12], [12, 52], [52, 128]]) {
      const band = session(name, { audioOn: 1 }), data = new Uint8Array(128); data.fill(200, start, end);
      band.sandbox.engine.audio.freq = data.buffer; band.step(30);
      assert.notEqual(hash(band), hash(silent), name + ': isolated audio band has no visible effect');
    }
    const black = session(name, { masterBrightness: 0 }); black.step(2);
    assert(pixels(black).every((v, i) => i % 4 === 3 || v === 0), 'Master zero must be OLED black');
    const a = session(name), b = session(name);
    a.step(1); b.step(1); a.step(30, 1000 / 30); b.step(120, 1000 / 120);
    const pa = pixels(a), pb = pixels(b);
    const difference = pa.reduce((sum, v, i) => sum + Math.abs(v - pb[i]), 0) / pa.length;
    assert(difference < 0.1, name + ': frame rate changes animation pace');
    report[report.length - 1].frameRateMeanPixelDifference = difference;
    }
  }
  console.log('RENDER PASS ' + name);
}
const sheet = createCanvas(1340, 1578), ctx = sheet.getContext('2d');
ctx.fillStyle = '#090D18'; ctx.fillRect(0, 0, sheet.width, sheet.height);
ctx.fillStyle = '#ECF4FF'; ctx.font = 'bold 26px sans-serif'; ctx.fillText('OMNISPECTRUM / NEW STUDIOS', 20, 36);
ctx.fillStyle = '#889AB8'; ctx.font = '14px sans-serif'; ctx.fillText('Distinct scene geometry / real Canvas renders / interactive field powers', 20, 62);
// Columns are studios; rows are engines.
for (let i = 0; i < sheets.length; i++) {
  const item = sheets[i];
  const column = ['Cosmic Studio', 'Liquid Studio', 'Kinetic Studio', 'SynthWave Studio'].indexOf(item.name);
  const row = sheets.slice(0, i).filter(s => s.name === item.name).length;
  const x = 16 + column * 332, y = 86 + row * 246;
  ctx.drawImage(item.canvas, x, y, 320, 200);
  ctx.fillStyle = '#EFF5FF'; ctx.font = 'bold 14px sans-serif'; ctx.fillText(item.mode, x, y + 219);
  ctx.fillStyle = '#889AB8'; ctx.font = '11px sans-serif'; ctx.fillText(item.name, x, y + 236);
}
fs.writeFileSync(path.join(out, 'studio-contact-sheet.png'), sheet.toBuffer('image/png'));
fs.writeFileSync(path.join(out, 'render-report.json'), JSON.stringify(report, null, 2) + '\n');
