// Documentation artwork made from the real effect Canvas output.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { createCanvas } = require('@napi-rs/canvas');
const sharp = require('sharp');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'docs', 'media');
fs.mkdirSync(output, { recursive: true });
function simulation(name, overrides = {}) {
  const html = fs.readFileSync(path.join(root, name + '.html'), 'utf8');
  const controls = [...html.matchAll(/<meta property="[^"]+"[^>]*>/g)].map(m => Object.fromEntries([...m[0].matchAll(/(\w+)="([^"]*)"/g)].map(a => [a[1], a[2]])));
  const queue = [], canvas = createCanvas(320, 200);
  let now = 10000, seed = 42;
  const decorate = c => { c.addEventListener = () => {}; c.getBoundingClientRect = () => ({ left: 0, top: 0, width: 320, height: 200 }); return c; };
  decorate(canvas);
  class Clock extends Date { static now() { return now; } }
  const math = Object.create(Math); math.random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
  const sandbox = { Date: Clock, Math: math, console: { clear() {}, log() {} }, addEventListener() {}, setTimeout() {},
    document: { getElementById: () => canvas, createElement: () => decorate(createCanvas(320, 200)), addEventListener() {} },
    requestAnimationFrame: callback => queue.push(callback), engine: { audio: { freq: new Uint8Array(128).buffer } } };
  sandbox.window = sandbox;
  for (const c of controls) sandbox[c.property] = ['number', 'boolean'].includes(c.type) ? Number(c.default) : c.default;
  if (name === 'Music Studio') sandbox.outputProfile='PC Original';
  Object.assign(sandbox, overrides);
  vm.createContext(sandbox);
  for (const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) vm.runInContext(m[1], sandbox);
  if (sandbox.onload) sandbox.onload();
  if (!queue.length && sandbox.onEngineReady) sandbox.onEngineReady();
  return { canvas, sandbox, step(frames) {
    for (let frame = 0; frame < frames; frame++) {
      now += 1000 / 60;
      const data = new Uint8Array(128);
      for (let bin = 0; bin < data.length; bin++) data[bin] = (30 + 180 * Math.pow(0.5 + Math.sin(bin * 0.13 + now / 750) * 0.5, 2)) * Math.exp(-bin / 170);
      if (name === 'Music Studio') {
        const beat=now/500;
        sandbox.engine.audio.freq=Uint8Array.from({length:200}, (_,i)=>i<25 ? 215*Math.exp(-5*(beat%1)) :
          i<91 ? 38+75*(1+Math.sin(i*.22+beat*2)) : 155*Math.exp(-7*((beat*2+.5)%1)));
      } else sandbox.engine.audio.freq = data.buffer;
      assert.equal(queue.length, 1, name + ': unexpected animation loop count'); queue.shift()(now);
    }
  } };
}
const specs = [
  ['house', 'Music Studio', 'House - Disco Iris', {}, '#6bf6e6'],
  ['synthwave', 'SynthWave Studio', 'Neon Highway Pursuit', { themePreset: 'Neon Highway Pursuit' }, '#FF639B'],
  ['nature', 'Nature Studio', 'Zen Koi Pond and Water Lilies', { themePreset: 'Zen Koi Pond and Water Lilies' }, '#50E5AA'],
  ['cosmic', 'Cosmic Studio', 'Accretion Lens', { scene: 'Accretion Lens' }, '#B699FF'],
  ['liquid', 'Liquid Studio', 'Jellyfish Bloom', { scene: 'Jellyfish Bloom' }, '#5CE0D5'],
  ['kinetic', 'Kinetic Studio', 'Circuit Couriers', { scene: 'Circuit Couriers' }, '#FFC26D'],
  ['aetheria', 'Aetheria Ambient Studio', 'Celestial Aurora', {}, '#8CC6FF'],
  ['sine-wave', 'Sine Wave Studio', 'Harmonic Ribbon', {}, '#FF626F'],
  ['spectrapulse', 'SpectraPulse Studio', 'Spectrum Bars', {}, '#BA8BFF'],
  ['nexus', 'Nexus Spectrum', 'Center Mirror', {}, '#65DDF3']
];
const renders = new Map();
for (const [slug, name, scene, settings, accent] of specs) {
  const s = simulation(name, settings); s.step(90); renders.set(slug, s.canvas);
  const card = createCanvas(640, 470), c = card.getContext('2d');
  c.fillStyle = '#0D1525'; c.fillRect(0, 0, 640, 470);
  c.drawImage(s.canvas, 0, 0, 640, 400);
  c.fillStyle = accent; c.fillRect(0, 400, 640, 3);
  c.fillStyle = '#EEF4FF'; c.font = 'bold 23px sans-serif'; c.fillText(name, 18, 432);
  c.fillStyle = '#97A9C6'; c.font = '15px sans-serif'; c.fillText(scene, 18, 455);
  fs.writeFileSync(path.join(output, slug + '.png'), card.toBuffer('image/png'));
}
// Wide hero, designed to read clearly at GitHub's usual content width.
const hero = createCanvas(1280, 680), h = hero.getContext('2d');
const backdrop = h.createLinearGradient(0, 0, 1280, 680); backdrop.addColorStop(0, '#080D19'); backdrop.addColorStop(1, '#15233D');
h.fillStyle = backdrop; h.fillRect(0, 0, 1280, 680);
h.fillStyle = '#67DCEB'; h.font = 'bold 18px sans-serif'; h.fillText('OMNISPECTRUM PRO  /  FOR SIGNALRGB', 48, 58);
h.fillStyle = '#F4F7FF'; h.font = 'bold 56px sans-serif'; h.fillText('Light up your playlist.', 44, 135);
h.fillStyle = '#A1B5D3'; h.font = '23px sans-serif'; h.fillText('24 music scenes  /  10 studios  /  One SignalRGB collection', 48, 182);
const panels = ['house', 'synthwave', 'cosmic', 'liquid'];
for (let i = 0; i < panels.length; i++) {
  const spec = specs.find(s => s[0] === panels[i]);
  const x = 48 + i * 300;
  h.drawImage(renders.get(panels[i]), x, 226, 284, 178);
  h.fillStyle = spec[4]; h.fillRect(x, 404, 284, 3);
  h.fillStyle = '#F0F5FF'; h.font = 'bold 19px sans-serif'; h.fillText(spec[1], x, 438);
  h.fillStyle = '#91A6C5'; h.font = '15px sans-serif'; h.fillText(spec[2], x, 463);
}
const sample = createCanvas(22, 6), sc = sample.getContext('2d'); sc.imageSmoothingEnabled = true; sc.imageSmoothingQuality = 'high';
sc.drawImage(renders.get('house'), 0, 0, 22, 6); const colors = sc.getImageData(0, 0, 22, 6).data;
for (let i = 0; i < 132; i++) {
  h.fillStyle = `rgb(${colors[i * 4]},${colors[i * 4 + 1]},${colors[i * 4 + 2]})`;
  h.fillRect(48 + i % 22 * 24, 510 + Math.floor(i / 22) * 20, 20, 16);
}
h.fillStyle = '#EAF2FF'; h.font = 'bold 22px sans-serif'; h.fillText('Designed for physical LEDs.', 630, 550);
h.fillStyle = '#A1B5D3'; h.font = '17px sans-serif'; h.fillText('Bold geometry · black backgrounds · matrix sampling', 630, 581);
h.fillStyle = '#7F94B4'; h.font = '14px sans-serif'; h.fillText('Actual effect renders. Matrix illustration is a spatial preview, not a hardware photograph.', 48, 656);
fs.writeFileSync(path.join(output, 'hero.png'), hero.toBuffer('image/png'));
// Installation diagram, explicitly an illustration rather than an app screenshot.
const install = createCanvas(1200, 410), ic = install.getContext('2d');
ic.fillStyle = '#0B1220'; ic.fillRect(0, 0, 1200, 410);
ic.fillStyle = '#F0F5FF'; ic.font = 'bold 30px sans-serif'; ic.fillText('Install once. Keep the files together.', 36, 52);
const steps = [['01', 'DOWNLOAD AND EXTRACT', 'Open the ZIP and extract its contents.'], ['02', 'COPY HTML + PNG', 'Place the pairs directly in Effects.'], ['03', 'RESTART SIGNALRGB', 'Select a studio from your Library.']];
steps.forEach(([n, title, detail], i) => {
  const x = 36 + i * 390;
  ic.fillStyle = '#65DDEC'; ic.font = 'bold 29px sans-serif'; ic.fillText(n, x, 112);
  ic.fillStyle = '#EFF4FF'; ic.font = 'bold 17px sans-serif'; ic.fillText(title, x, 149);
  ic.fillStyle = '#A1B5D3'; ic.font = '16px sans-serif'; ic.fillText(detail, x, 179);
});
ic.fillStyle = '#172339'; ic.fillRect(36, 215, 1128, 155);
ic.fillStyle = '#8CE9E0'; ic.font = '18px monospace'; ic.fillText('%USERPROFILE%\\Documents\\WhirlwindFX\\Effects\\', 58, 248);
ic.fillStyle = '#D8E5FA'; ic.font = '17px monospace'; ic.fillText('SynthWave Studio.html    SynthWave Studio.png', 58, 285); ic.fillText('Cosmic Studio.html       Cosmic Studio.png', 58, 314);
ic.fillStyle = '#97AAC8'; ic.font = '15px sans-serif'; ic.fillText('Folder layout example. No extra ZIP-named subfolder inside Effects.', 58, 345);
fs.writeFileSync(path.join(output, 'install.png'), install.toBuffer('image/png'));
async function animate(slug, name, label, settings) {
  const width = 480, height = 338, frames = 48, delay = 80;
  const s = simulation(name, { engineSpeed: 70, tapEnable: 1, audioOn: 0, ...settings }); s.step(30);
  const frame = createCanvas(width, height), c = frame.getContext('2d'), buffer = Buffer.alloc(width * height * 4 * frames);
  for (let i = 0; i < frames; i++) {
    if (name !== 'Music Studio' && i === 8 && s.sandbox.onCanvasTapped) s.sandbox.onCanvasTapped(115, 105);
    s.step(5);
    c.fillStyle = '#0D1525'; c.fillRect(0, 0, width, height); c.drawImage(s.canvas, 0, 0, width, 300);
    c.fillStyle = '#DCEAFF'; c.font = 'bold 15px sans-serif'; c.fillText(label, 12, 324);
    Buffer.from(c.getImageData(0, 0, width, height).data).copy(buffer, i * width * height * 4);
    if (name !== 'Music Studio' && i === 16) fs.writeFileSync(path.join(output, slug + '-interaction.png'), frame.toBuffer('image/png'));
  }
  const target = path.join(output, slug + '.gif');
  await sharp(buffer, { raw: { width, height: height * frames, channels: 4, pageHeight: height } }).gif({ loop: 0, delay, colours: 128, dither: 0.3 }).toFile(target);
  const meta = await sharp(target, { animated: true }).metadata();
  assert.equal(meta.pages, frames, 'GIF frame count'); assert.equal(meta.pageHeight, height, 'GIF dimensions');
  console.log(`Animated ${slug}: ${meta.pages} frames, ${fs.statSync(target).size} bytes`);
}
(async () => {
  for (const [slug, name, label, settings] of [
    ['house', 'Music Studio', 'HOUSE / Disco Iris', { audioOn:1, engineSpeed:50 }],
    ['metal', 'Music Studio', 'METAL / Fault Line', { scene:'Metal - Fault Line', audioOn:1, engineSpeed:50 }],
    ['jazz', 'Music Studio', 'JAZZ / Blue Note', { scene:'Jazz - Blue Note', audioOn:1, engineSpeed:50 }],
    ['phonk', 'Music Studio', 'PHONK / Drift Apex', { scene:'Phonk - Drift Apex', audioOn:1, engineSpeed:50 }],
    ['synthwave', 'SynthWave Studio', 'HIGHWAY PURSUIT / road and traffic', { themePreset: 'Neon Highway Pursuit' }],
    ['cosmic', 'Cosmic Studio', 'ACCRETION LENS / gravity well', { scene: 'Accretion Lens' }],
    ['liquid', 'Liquid Studio', 'JELLYFISH BLOOM / fluid refraction', { scene: 'Jellyfish Bloom' }],
    ['kinetic', 'Kinetic Studio', 'CIRCUIT COURIERS / discharge', { scene: 'Circuit Couriers' }]
  ]) if (!process.argv.includes('--music') || name === 'Music Studio') await animate(slug, name, label, settings);
  console.log('README media built from actual effect output.');
})().catch(error => { console.error(error); process.exitCode = 1; });
