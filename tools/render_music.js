const fs = require('node:fs');
const assert = require('node:assert/strict');
const { createCanvas } = require('@napi-rs/canvas');
const { session, pixels, hash } = require('./render_effects');
const name = 'Music Studio';
const scenes = session(name).controls.find(c => c.property === 'scene').values.split(',');
const sheet = createCanvas(1340, 1440), c = sheet.getContext('2d');
const grid = createCanvas(22,6).getContext('2d');
grid.imageSmoothingQuality='high';
c.fillStyle='#090d19'; c.fillRect(0,0,1340,1440);
const hashes = new Set();
const signal = Int8Array.from({ length:200 }, (_,i) => 30+24*Math.sin(i*.22)+22*Math.cos(i*.04));
function render(scene, data, settings={}) {
  const s = session(name, {scene,...settings});
  s.sandbox.engine.audio.freq=data.buffer;
  s.step(10);
  return s;
}
const silent = new Int8Array(200);
function black(s) { return !pixels(s).some((v,i)=>i%4!==3 && v); }
for(const [i,scene] of scenes.entries()) {
  const s = render(scene, signal,{outputProfile:'PC Original'});
  const x = 10+i%4*332, y = 8+Math.floor(i/4)*240;
  c.drawImage(s.canvas,x,y);
  c.fillStyle='#f0f3ff'; c.font='bold 16px sans-serif'; c.fillText(scene,x+4,y+223);
  if (!i) fs.writeFileSync(name+'.png',s.canvas.toBuffer('image/png'));
  const mono = render(scene,signal,{palette:'Custom',color0:'#FFFFFF',color1:'#FFFFFF',color2:'#FFFFFF'});
  assert(!hashes.has(hash(mono)),scene+' duplicate geometry');
  hashes.add(hash(mono));
  grid.drawImage(render(scene,signal).canvas,0,0,22,6);
  const pixels22=grid.getImageData(0,0,22,6).data;
  for(let row=0; row<6; row++) {
    const rowValues=pixels22.slice(row*88,(row+1)*88);
    assert(rowValues.some((v,i)=>i%4!==3 && v>=10),scene+' dark row '+row);
  }
  const baseline = render(scene,silent,{idleLight:100});
  const variants = new Set([hash(baseline)]);
  for(const [start,end] of [[0,25],[25,91],[91,200]]) {
    variants.add(hash(render(scene,silent.slice().fill(-82,start,end),{idleLight:100})));
  }
  assert.equal(variants.size,4,scene+' indistinct band response');
  assert(black(render(scene,silent,{idleLight:0})));
  assert(black(render(scene,signal,{masterBrightness:0})));
  const kick=signal.slice().fill(100,0,25);
  assert.notEqual(hash(render(scene,kick,{beatStrength:0})),hash(render(scene,kick)),scene+' no kick accent');
  const before=hash(baseline); baseline.step(8);
  assert.notEqual(hash(baseline),before,scene+' frozen during silence');
}
fs.writeFileSync('docs/media/music.png',sheet.toBuffer('image/png'));
console.log('PASS '+scenes.length+' unique monochrome renders, six active rows, isolated bands, idle motion and black levels');
