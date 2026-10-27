// Offline review harness; the effect HTML remains self-contained.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const effects = require('../effects.json').map(name => {
  const html = fs.readFileSync(path.join(root, name + '.html'), 'utf8');
  const controls = [...html.matchAll(/<meta property="[^"]+"[^>]*>/g)].map(m => Object.fromEntries([...m[0].matchAll(/(\w+)="([^"]*)"/g)].map(a => [a[1], a[2]])));
  return { name, html, controls };
});
const data = JSON.stringify(effects).replace(/</g, '\\u003c');
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>OmniSpectrum Review Studio</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#090d18;color:#eaf3ff;font:15px system-ui}main{max-width:1180px;margin:auto;padding:28px}h1{font-size:28px;margin:0 0 8px}p{color:#9bacc8;line-height:1.6}select,input{accent-color:#5bd9ed;background:#182136;color:#eaf3ff;border:1px solid #35435e;border-radius:6px;padding:8px}#effect{font-size:17px;min-width:250px}article{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:24px;margin-top:24px}iframe{width:100%;aspect-ratio:1.6;border:0;background:#000;pointer-events:auto}canvas{width:100%;height:auto;margin-top:20px;background:#000;border-radius:12px}aside{background:#101828;padding:20px;border-radius:12px;max-height:740px;overflow:auto}label{display:grid;gap:8px;margin-bottom:18px;font-size:13px;color:#c4d1e9}input[type=range]{width:100%}small{color:#8194b5}button{background:#243953;color:#fff;border:1px solid #526e91;padding:10px;border-radius:7px;margin-top:10px;cursor:pointer}@media(max-width:850px){article{grid-template-columns:1fr}aside{max-height:none}}
</style></head><body><main><h1>OmniSpectrum Review Studio</h1><p>Nine curated studios, with scenes and palettes kept separate. The key grid shows averaged colors on a 22 by 6 layout. Click the visual to test gravity wells, fluid refraction, and circuit powers. Hardware appearance depends on your device layout.</p>
<select id="effect" aria-label="Effect"></select><article><section><iframe id="preview" title="Live effect preview" sandbox="allow-scripts allow-same-origin"></iframe><canvas id="keys" width="792" height="216" aria-label="Keyboard matrix preview"></canvas><button id="audio">Test audio: off</button><p><small>Test audio is a synthetic signal. Enable the effect's audio control to see its response. This review page does not connect to hardware.</small></p></section><aside id="controls" aria-label="Effect controls"></aside></article></main>
<script>const effects=${data};
const selector=document.getElementById('effect'),frame=document.getElementById('preview'),panel=document.getElementById('controls');
const keys=document.getElementById('keys'),ctx=keys.getContext('2d'),sample=document.createElement('canvas');sample.width=22;sample.height=6;const sc=sample.getContext('2d',{willReadFrequently:true});
let audio=false;
for(const effect of effects){const option=document.createElement('option');option.textContent=effect.name;selector.append(option)}
function load(){const effect=effects[selector.selectedIndex];const defaults=Object.fromEntries(effect.controls.map(c=>[c.property,['number','boolean'].includes(c.type)?Number(c.default):c.default]));
const injection='<style>html,body{margin:0;width:100%;height:100%;overflow:hidden}canvas{width:100%!important;height:100%!important;display:block}</style><scr'+'ipt>Object.assign(window,'+JSON.stringify(defaults)+');window.engine={audio:{freq:new Uint8Array(128).buffer}};</scr'+'ipt>';
frame.srcdoc=effect.html.replace(/<head>/i,'<head>'+injection);panel.replaceChildren();
for(const c of effect.controls){const label=document.createElement('label');label.title=c.tooltip||'';const caption=document.createElement('span');caption.textContent=c.label;label.append(caption);let input;
if(c.type==='combobox'){input=document.createElement('select');for(const value of c.values.split(',')){const o=document.createElement('option');o.textContent=value;input.append(o)}input.value=c.default}
else{input=document.createElement('input');input.type=c.type==='boolean'?'checkbox':c.type==='number'?'range':'color';input.value=c.default;if(c.type==='boolean')input.checked=c.default==='1';if(c.type==='number'){input.min=c.min;input.max=c.max;caption.textContent=c.label+' · '+c.default}}
input.addEventListener('input',()=>{const value=c.type==='boolean'?Number(input.checked):c.type==='number'?Number(input.value):input.value;frame.contentWindow[c.property]=value;if(c.type==='number')caption.textContent=c.label+' · '+value});label.append(input);panel.append(label)}}
selector.addEventListener('change',load);load();document.getElementById('audio').onclick=function(){audio=!audio;this.textContent='Test audio: '+(audio?'on':'off')};
function draw(t){const win=frame.contentWindow;const source=win.document.querySelector('canvas');if(source){sc.imageSmoothingEnabled=true;sc.imageSmoothingQuality='high';sc.drawImage(source,0,0,22,6);const colors=sc.getImageData(0,0,22,6).data;ctx.fillStyle='#000';ctx.fillRect(0,0,792,216);for(let i=0;i<132;i++){ctx.fillStyle='rgb('+colors[i*4]+','+colors[i*4+1]+','+colors[i*4+2]+')';ctx.fillRect(i%22*36+3,Math.floor(i/22)*36+3,30,30)}}if(win.engine){const freq=new Uint8Array(128);if(audio)for(let i=0;i<128;i++)freq[i]=Math.max(0,Math.sin(t/250-i/20))*210;win.engine.audio.freq=freq.buffer}requestAnimationFrame(draw)}requestAnimationFrame(draw);
</script></body></html>`;
fs.writeFileSync(path.join(root, 'Preview.html'), html);
console.log('Built offline Preview.html');
