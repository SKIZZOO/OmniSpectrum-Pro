const assert = require('node:assert/strict');
const fs = require('node:fs');
const {createCanvas} = require('@napi-rs/canvas');
const {session, pixels, hash} = require('./render_effects');
const name = 'Music Studio';
const {sandbox,controls} = session(name);
const scenes = controls.find(c=>c.property==='scene').values.split(',');
const profiles = ['PC Original','Keyboard Soft','Keyboard Night'];
const sample = createCanvas(22,6).getContext('2d');
sample.imageSmoothingQuality='high';
const sheet = createCanvas(1176,530), c = sheet.getContext('2d');
c.fillStyle='#0a0f1b'; c.fillRect(0,0,1176,530);
function run(settings) {
  const s=session(name,settings);
  s.sandbox.engine.audio.freq=new Int8Array(200).fill(105).buffer;
  s.step(8);
  return s;
}
const totals=[];
for (const [col,outputProfile] of profiles.entries()) {
  const x=18+col*386;
  c.fillStyle='#f0f3ff'; c.font='bold 21px sans-serif'; c.fillText(outputProfile,x,36);
  let peak=0, energy=0, chroma=0, value=0;
  for(const [i,scene] of scenes.entries()) {
    const s=run({scene,outputProfile});
    // Test the actual output ceiling before external resampling (filters can overshoot).
    const cap=[255,116,56][col];
    assert(pixels(s).every((v,k)=>k%4===3 || v<=cap),scene+' '+outputProfile);
    sample.drawImage(s.canvas,0,0,22,6);
    const data=sample.getImageData(0,0,22,6).data;
    const row=[0,8,14].indexOf(i), y=77+row*155;
    if(row>=0) {
      c.fillStyle='#a5b3ca'; c.font='15px sans-serif'; c.fillText(scene,x,y);
    }
    for(let k=0;k<132;k++) {
      const [r,g,b]=data.subarray(k*4,k*4+3);
      const top=Math.max(r,g,b);
      energy+=(r+g+b)/3;
      chroma+=top-Math.min(r,g,b); value+=top;
      peak=Math.max(peak,top);
      if(row>=0) {
        c.fillStyle='rgb('+r+','+g+','+b+')';
        c.fillRect(x+k%22*16,y+11+Math.floor(k/22)*19,14,16);
      }
    }
  }
  totals.push({outputProfile,mean:energy/(132*scenes.length),peak,saturation:chroma/value});
}
console.table(totals);
assert(totals[1].mean<totals[0].mean*.6 && totals[2].mean<totals[1].mean*.55);
assert(totals[1].saturation>totals[0].saturation);
assert(totals[1].peak<totals[0].peak*.55 && totals[2].peak<totals[1].peak*.55);
const intensive = run({keyboardFit:'Full Matrix Intense (High Contrast)',glow:100,pixelRes:10});
intensive.sandbox.onCanvasTapped(120,80); intensive.step(1);
assert(pixels(intensive).every((v,i)=>i%4===3 || v<=116));
const off=run({keyLevel:0});
assert(pixels(off).every((v,i)=>i%4===3 || v===0));
fs.writeFileSync('docs/media/keyboard.png',sheet.toBuffer('image/png'));
const swatches=Object.entries(sandbox.musicPalettes);
const card=createCanvas(1080,6*95+16), ctx=card.getContext('2d');
ctx.fillStyle='#0a0f1b'; ctx.fillRect(0,0,1080,card.height);
const seen=new Set();
for(const [i,[palette,colors]] of swatches.entries()) {
  const x=20+i%3*356,y=16+Math.floor(i/3)*95;
  ctx.fillStyle='#eef4ff'; ctx.font='bold 18px sans-serif'; ctx.fillText(palette,x,y+20);
  colors.forEach((color,j)=>{ctx.fillStyle=color;ctx.fillRect(x+j*108,y+32,104,40);});
  const signature=hash(run({palette}));
  assert(!seen.has(signature),palette); seen.add(signature);
}
assert.equal(seen.size,18);
fs.writeFileSync('docs/media/presets.png',card.toBuffer('image/png'));
