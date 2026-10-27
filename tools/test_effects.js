const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { validate } = require('../validate_meta');
const root = path.resolve(__dirname, '..');
const names = require('../effects.json');
let total = 0;
function attributes(html) {
  return [...html.matchAll(/<meta property="[^"]+"[^>]*>/g)].map(m => Object.fromEntries([...m[0].matchAll(/(\w+)="([^"]*)"/g)].map(a => [a[1], a[2]])));
}
function simulation(html, file) {
  const queue = [];
  let now = 10000, draws = 0, depth = 0;
  const dimensions = [];
  const gradient = { addColorStop(offset) { assert(Number.isFinite(offset) && offset >= 0 && offset <= 1, 'Invalid gradient stop'); } };
  function context() {
    return new Proxy({}, {
      set(target, key, value) {
        if (typeof value === 'number') assert(Number.isFinite(value), 'Non-finite canvas property ' + key);
        target[key] = value; return true;
      },
      get(target, key) {
        if (key in target) return target[key];
        return (...args) => {
          for (const arg of args) if (typeof arg === 'number') assert(Number.isFinite(arg), 'Non-finite argument to ' + key);
          if (key === 'arc') assert(args[2] >= 0, 'Negative arc');
          if (key === 'ellipse') assert(args[2] >= 0 && args[3] >= 0, 'Negative ellipse');
          if (key === 'createRadialGradient') assert(args[2] >= 0 && args[5] >= 0, 'Negative gradient');
          if (key.startsWith('create') && key.endsWith('Gradient')) return gradient;
          if (key === 'save') depth++;
          if (key === 'restore') { depth--; assert(depth >= 0, 'Unbalanced restore'); }
          if (key === 'fill' || key === 'stroke' || key === 'fillRect' || key === 'drawImage') draws++;
          if (key === 'getImageData') return { data: new Uint8ClampedArray((args[2] || 320) * (args[3] || 200) * 4) };
          if (key === 'measureText') return { width: 20 };
        };
      }
    });
  }
  function canvas() {
    const ctx = context();
    const item = { width: 320, height: 200, getContext: () => ctx, addEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 320, height: 200 }) };
    dimensions.push(item); return item;
  }
  const main = canvas();
  class ClockDate extends Date { static now() { return now; } }
  let seed = 42;
  const math = Object.create(Math); math.random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
  const sandbox = { console: { log() {}, clear() {}, warn() {}, error: console.error }, Date: ClockDate, Math: math,
    document: { getElementById: () => main, createElement: () => canvas(), addEventListener() {} },
    requestAnimationFrame: cb => queue.push(cb), setTimeout() {}, addEventListener() {}, performance: { now: () => now },
    engine: { audio: { freq: new Uint8Array(128).buffer, level: 0, density: 0 } } };
  sandbox.window = sandbox;
  const controls = attributes(html);
  for (const c of controls) sandbox[c.property] = ['number', 'boolean'].includes(c.type) ? Number(c.default) : c.default;
  vm.createContext(sandbox);
  for (const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) vm.runInContext(m[1], sandbox, { filename: file });
  if (sandbox.onload) sandbox.onload();
  if (!queue.length && sandbox.onEngineReady) sandbox.onEngineReady();
  if (sandbox.onEngineReady) { sandbox.onEngineReady(); sandbox.onEngineReady(); }
  function frames(count, step = 1000 / 60) {
    for (let i = 0; i < count; i++) {
      assert.equal(queue.length, 1, 'Expected exactly one animation loop');
      now += step; queue.shift()(now); total++;
      assert.equal(depth, 0, 'Unbalanced canvas save/restore');
    }
  }
  frames(10);
  assert(draws > 0, 'No drawing');
  // Exercise every listed selection independently, not just the default scene.
  for (const c of controls.filter(c => c.type === 'combobox')) {
    for (const value of c.values.split(',')) {
      sandbox[c.property] = value;
      if (/tapStyle/i.test(c.property) && sandbox.onCanvasTapped) { sandbox.tapEnable = 1; sandbox.onCanvasTapped(160, 100); }
      frames(5);
    }
    sandbox[c.property] = c.default;
  }
  for (const edge of ['min', 'max']) {
    for (const c of controls) {
      if (c.type === 'number') sandbox[c.property] = Number(c[edge]);
      if (c.type === 'boolean') sandbox[c.property] = edge === 'max' ? '1' : '0';
    }
    for (const c of controls.filter(c => c.type === 'combobox')) {
      for (const value of c.values.split(',')) { sandbox[c.property] = value; frames(3); }
    }
  }
  // Empty buffers, short buffers, silence, loud audio, removal and reconnection.
  for (const data of [new Uint8Array().buffer, new Uint8Array([255]).buffer, new Uint8Array(128).fill(255).buffer, new Uint8Array(128).fill(180), Array(128).fill(180)]) {
    sandbox.engine.audio.freq = data;
    frames(12);
  }
  delete sandbox.engine; frames(12);
  sandbox.audioData = new Uint8Array(128).fill(160); frames(12);
  if (sandbox.onCanvasTapped) {
    for (let i = 0; i < 200; i++) sandbox.onCanvasTapped(i % 320, i % 200);
    frames(90);
  }
  frames(5, 5000);
  return { file, frames: total, controls: controls.length };
}
let failures = 0;
const scriptsSeen = new Map();
for (const name of names) {
  const file = path.join(root, name + '.html');
  try {
    assert.deepEqual(validate(file), []);
    const html = fs.readFileSync(file, 'utf8');
    const script = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]).join('\n');
    assert(!scriptsSeen.has(script), name + ': duplicate runtime of ' + scriptsSeen.get(script));
    scriptsSeen.set(script, name);
    const before = total;
    const result = simulation(html, file);
    console.log('PASS ' + name + ': ' + (total - before) + ' frames, ' + result.controls + ' controls');
  } catch (e) { failures++; console.error('FAIL ' + name + ': ' + e.stack); }
}
console.log(`${total} simulated frames; ${failures} failures.`);
process.exitCode = failures ? 1 : 0;
module.exports = { attributes };
