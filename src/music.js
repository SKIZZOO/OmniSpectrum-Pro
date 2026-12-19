(function () {
  'use strict';
  const canvas = document.getElementById('exCanvas'), c = canvas.getContext('2d');
  function surface(w,h) {
    const s = document.createElement('canvas');
    s.width = w; s.height = h;
    return s.getContext('2d');
  }
  const matrix = surface(22,6), bloom = surface(24,15);
  const {sin, cos, exp, PI, abs, min, max} = Math, tau = 2*PI;
  const read = key => window[key] === undefined ? musicDefaults[key] : window[key];
  const num = key => Number.isFinite(+read(key)) ? +read(key) : musicDefaults[key];
  const unit = x => max(0,min(1,x));
  const taps = [], spectrum = new Float32Array(24);
  let t = 0, last = null, kick = 0, average = 0, lock = 0, phase = 0;
  let armed = true, blend = 'lighter';
  let low = 0, mid = 0, high = 0, hit = 0, a, b, d;
  function analyse(dt, track) {
    const input = typeof engine !== 'undefined' && engine.audio;
    let data = num('audioOn') ? (input && input.freq || window.audioData) : null;
    // SignalRGB exposes signed bytes. The browser player passes unsigned typed arrays.
    if (Object.prototype.toString.call(data) === '[object ArrayBuffer]') data = new Int8Array(data);
    const n = data && data.length || 0;
    const gain = num('audioSens') / 50 / (Object.prototype.toString.call(data) === '[object Int8Array]' ? 110 : 220);
    const release = track.release * num('audioDecay') / 50;
    let bass = 0, melody = 0, air = 0, raw = 0;
    for (let i=0; i<24; i++) {
      const start = Math.floor(n*i/24), end = Math.floor(n*(i+1)/24);
      let energy = 0;
      for (let j=start; j<end; j++) {
        const sample = Number(data[j]);
        if (Number.isFinite(sample)) energy += min(255,abs(sample)) ** 2;
      }
      const target = unit(Math.sqrt(energy/max(1,end-start))*gain);
      const old = spectrum[i];
      spectrum[i] += (target-old)*(1-exp(-dt/(target>old ? .025 : release)));
      if (i<3) { raw += target/3; bass += spectrum[i]/3; }
      else if (i<11) melody += spectrum[i]/8;
      else air += spectrum[i]/13;
    }
    // A rising bass transient can fire once until energy drops below the rearm level.
    average += (raw-average)*(1-exp(-dt/.22));
    lock -= dt;
    kick *= exp(-dt/(.07+release*.24));
    if (raw < average*.88 || raw < .04) armed = true;
    if (armed && raw-average > track.threshold && lock<=0) {
      kick = min(1,(raw-average)*2);
      if (num('beatStrength')) phase = (phase+1)%24;
      armed = false; lock = .12;
    }
    low = bass; mid = melody; high = air; hit = kick*num('beatStrength')/100;
    t += dt*10.8*num('engineSpeed')/50*(1+.18*low)*track.rate;
  }
  function paint(color,alpha) {
    c.globalAlpha = unit(alpha);
    c.fillStyle = c.strokeStyle = color;
  }
  function path(color,alpha,width,...points) {
    paint(color,alpha); c.beginPath(); c.moveTo(points[0],points[1]);
    for (let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
    if (width) { c.lineWidth = max(2.5,width); c.stroke(); }
    else c.fill();
  }
  function oval(x,y,rx,ry,angle,color,opacity,width=0) {
    paint(color,opacity); c.beginPath();
    c.ellipse(x,y,max(2.5,rx),max(2.5,ry),angle,0,tau);
    if (width) { c.lineWidth=max(2.5,width); c.stroke(); } else c.fill();
  }
  function glow(x,y,r,color,alpha) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,color+'00');
    paint(g,alpha); c.fillRect(x-r,y-r,2*r,2*r);
  }
  function dot(x,y,r,color,alpha=1) {
    glow(x,y,r+16,color,alpha*.65);
    oval(x,y,r,r,0,color,alpha);
  }
  function rect(x,y,w,h,color,alpha) {
    paint(color,alpha); c.fillRect(x,y,w,h);
  }
  function scene(index) {
    const u = t*.1, pulse = low*.65+hit*.55, p = [a,b,d];
    const side = [-1,1];
    switch (index) {
      case 0: // House. Curved blades open around a sub-bass lens.
        for(let i=0;i<24;i++) {
          const q=i*tau/24+u*.48, r=30+22*pulse, s=76+26*sin(q*3-u)+40*spectrum[i];
          const blade=[];
          for(let j=0;j<=10;j++) {
            const f=j/10, v=q+f*f*(.68+mid*.4), l=r+(s-r)*f;
            blade.push(160+1.46*l*cos(v),100+l*sin(v));
          }
          path(p[i%3],.65+.32*spectrum[i],5+high*3,...blade);
          dot(blade[20],blade[21],3,d,.6);
        }
        oval(160,100,34+32*pulse,23+22*pulse,0,a,.95,6);
        break;
      case 1: // Techno. Receding chamfered gates.
        for(let i=0;i<10;i++) {
          const z=((i+u*2)%10)/10, w=8+220*z*z, h=w*.69, k=w*.28;
          const x=160+sin(u)*28*(1-z), y=100+mid*24*(1-z);
          path(i%4===0?d:a,z+.2,3+6*z*pulse,x-w+k,y-h,x+w-k,y-h,x+w,y-h+k,x+w,y+h-k,x+w-k,y+h,x-w+k,y+h,x-w,y+h-k,x-w,y-h+k,x-w+k,y-h);
          rect(x-w,y-h*.35,6,h*.7,b,.4+high);
        }
        break;
      case 2: // Trance. Paired light curtains converge above a rising star.
        for(let i=0;i<22;i++) for(const s of side) {
          const x=160+s*(7+i*8), y=25+55*(1+sin(i*.28-u))+30*mid;
          path(i%3?a:b,.24+spectrum[i]*.42,5,x,212,x,y,160+s*i*4,y*.4-22);
        }
        glow(160,120-60*mid,75,d,.5+pulse);
        dot(160,120-60*mid,9+10*high,d);
        break;
      case 3: // Drum and bass. Opposing streams of syncopated chevrons.
        for(let r=0;r<6;r++) for(let i=0;i<8;i++) {
          const s=r%2?1:-1, x=((i*52+u*(98+r*14))%416-48)*s+(s===1?0:320), y=17+r*33;
          path(p[(r+i)%3],.28+.65*spectrum[r*4+i%4]+.16*sin(i+r+u),6+6*pulse,x-18*s,y-11,x,y,x-18*s,y+11);
        }
        break;
      case 4: // Dubstep. Interlocking teeth close on the drop.
        for(let i=0;i<14;i++) for(const s of side) {
          const x=i*25+(s>0?0:-12), y=100+s*max(4,58-29*pulse+20*sin(i*.8+u*4)-18*mid);
          path(s>0?a:b,.8,0,x,100+s*110,x+12,y,x+24,100+s*110);
          dot(x+12,y,3+high*3,d);
        }
        break;
      case 5: // Hardstyle. Exploding spokes and a diamond kick drum.
        for(let i=0;i<32;i++) {
          const q=tau*i/32+mid*.28, z=(i*.382+u*.56)%1, r=26+z*104+hit*45;
          path(i%2?a:b,1-z,4+high*4,160+1.6*r*cos(q),100+r*sin(q),160+1.6*r*1.35*cos(q),100+r*1.35*sin(q));
        }
        for(let r=15+28*pulse;r<80;r+=22) path(d,.7,4,160-r,100,160,100-r,160+r,100,160,100+r,160-r,100);
        break;
      case 6: // Hip hop. Independently driven speaker surrounds.
        for(const s of side) {
          const x=160+s*80;
          for(let i=0;i<7;i++) {
            const r=22+i*9+low*9+hit*7+4*sin(u*5-i);
            oval(x,100,r,r,0,i%3?b:a,.42+.32*cos(u*5-i),5);
          }
          dot(x,100,15+12*pulse,a);
          for(let i=0;i<12;i++) {
            const q=i*tau/12+s*u*.3;
            dot(x+73*cos(q),100+73*sin(q),3+5*spectrum[i+(s>0?12:0)],d,.75);
          }
        }
        break;
      case 7: // Trap. Staggered treble rolls over a sub floor.
        for(let i=0;i<22;i++) {
          const y=(i*93+u*(65+i%5*21))%300-48, x=7+i*14.55;
          path(i%2?b:d,.7,5,x,y,x,y-22-high*48);
          dot(x,y,4+high*3,d);
          rect(x-5,200,10,-16-50*pulse-24*spectrum[i],a,.86);
        }
        break;
      case 8: // Phonk. Long exposure taillights through a hairpin turn.
        for(let i=0;i<16;i++) {
          const points=[];
          for(let j=0;j<=50;j++) {
            const z=j/50, x=160+sin(z*6-u)*94*(1-z*.6)+(i-7.5)*(3+z*17);
            points.push(x,z*215-5+8*sin(u+i*.2));
          }
          path(i%7===0?d:i<8?a:b,.36+.5*spectrum[i],4+pulse*5,...points);
          const j=2*Math.floor(50*((i*.39+u*.65)%1));
          dot(points[j],points[j+1],4+high*2,d);
        }
        break;
      case 9: // Reggaeton. Offset steps with a traveling accent.
        for(let i=0;i<10;i++) for(let j=0;j<6;j++) {
          const wave=sin(i*.84-j*1.4-u*4);
          rect(i*34-10+j%2*14,j*34+3,28,26,p[(i+2*j)%3],.12+.55*max(0,wave)+.3*spectrum[i+j*2]+(i===phase%10?hit:0));
        }
        break;
      case 10: // Afrobeats. Interlacing ribbons around a solar disc.
        for(let j=0;j<6;j++) for(const s of side) {
          const points=[];
          for(let x=-8;x<=328;x+=4) points.push(x,100+s*(26+j*12+high*14)*sin(x*.036+u*2+j*.24));
          path(s>0?a:d,.45+.25*mid,5+3*spectrum[j],...points);
        }
        dot(160,100,22+pulse*19,b);
        break;
      case 11: // Funk. Articulated quarter-circle tiles.
        for(let i=0;i<8;i++) for(let j=0;j<5;j++) {
          const q=(i+j)*PI/2+u+mid*.7;
          paint(p[(i+j*2)%3],.54+.4*spectrum[i*3+j%3]);
          c.beginPath(); c.arc(20+i*40,20+j*40,12+5*pulse,q,q+PI*1.45); c.lineWidth=8; c.stroke();
        }
        break;
      case 12: // Rock. Moving concert spots and floor monitors.
        for(let i=0;i<7;i++) {
          const x=14+i*49, y=210, target=x+sin(u*1.5+i)*115, w=19+mid*25;
          path(p[i%3],.22+spectrum[i]*.32,0,x-6,0,x+6,0,target+w,y,target-w,y);
          dot(x,9,6+high*5,d);
          glow(target,200,62,a,.4+pulse);
        }
        break;
      case 13: // Metal. A branching fracture tracks the spectrum.
        for(let i=0,x=-5,y=100;i<24;i++) {
          const nx=x+14, ny=100+sin(i*14+u*5)*(18+34*mid)+sin(i+u)*18;
          const s=i%2?1:-1;
          path(i%3?a:b,.85,6+high*6,x,y,x-13,y+45*s,x+20,y+115*s);
          path(d,.9,4+10*pulse,x,y,nx,ny);
          glow(x,y,38,a,.5);
          x=nx; y=ny;
        }
        break;
      case 14: // Punk. Alternating strips of torn tape.
        for(let i=0;i<12;i++) {
          const x=i*33-54, y=100+sin(i*2.7+u*5)*45;
          for(const s of side) {
            const tip=y+s*(19+high*13);
            path(p[(i+(s>0?1:0))%3],.43+.4*spectrum[i]+hit*.25,0,
              x,100+s*110,x+24,100+s*110,x+68,tip,x+52,tip+17*s,x+40,tip-5*s);
          }
        }
        break;
      case 15: // Pop. Bubbles along a figure eight.
        for(let i=0;i<24;i++) {
          const q=u+i*tau/24, x=160+123*sin(q), y=100+70*sin(2*q);
          const r=6+9*(1+cos(q))+8*spectrum[i];
          glow(x,y,32,p[i%3],.38);
          oval(x,y,r,r,0,p[i%3],.86,3+pulse*5);
          oval(x-r*.35,y-r*.35,3,3,0,d,.84);
        }
        break;
      case 16: // Disco. Longitude-dependent mirror facets.
        for(let j=-5;j<=5;j++) {
          const w=(90+mid*22)*Math.sqrt(1-j*j/31);
          for(let i=0;i<12;i++) {
            const q=(i*PI/6+u)%tau;
            if(q>PI) continue;
            const x=160+w*cos(q), y=100+j*16;
            rect(x-12*sin(q),y-6,24*sin(q)+3,13,p[(i+j+6)%3],.24+.52*sin(q)+high*.3);
            if(i%4===0) path(b,.18+.18*pulse,6,x,y,160+(x-160)*3,100+j*42);
          }
        }
        break;
      case 17: // Latin. Twin folding fans.
        for(const s of side) for(let i=0;i<15;i++) {
          const x=160+120*s, q=-PI/2-s*i*(.085+.018*sin(u*3)+.012*mid), r=156+26*spectrum[i];
          path(i%2?a:b,.65,0,x,191,x+r*cos(q),191+r*sin(q),x+r*cos(q-.07*s),191+r*sin(q-.07*s));
          dot(x+r*cos(q),191+r*sin(q),4+4*pulse,d);
        }
        break;
      case 18: // Jazz. Brass bells and drifting syncopated notes.
        for(let i=0;i<9;i++) {
          const x=16+i*36, y=102+sin(u*2+i*.9)*57-29*spectrum[i];
          path(a,.7,7,x-16,210,x-16,y+25,x,y);
          oval(x,y,20+6*mid,10,-.58,b,.85,4);
          dot(x,y,5+5*pulse,d);
          dot(x+10*sin(i+u),y-22-(i*35+u*26)%84,4+high*3,d,.75);
        }
        break;
      case 19: // Soul. Winding pleats with a moving specular edge.
        for(let i=0;i<30;i++) {
          const line=[], q=i*.5+u*1.4;
          for(let y=-10;y<=215;y+=5) line.push(i*13-30+26*sin(q+y*.034)+mid*24*cos(y*.05+u),y);
          path(i%5===0?d:i%2?a:b,.36+.28*cos(q)+.3*spectrum[i%24],7+4*pulse,...line);
        }
        break;
      case 20: // Lo-fi. Apartment lights behind falling droplets.
        for(let i=0;i<12;i++) {
          const roof=55+48*sin(i*8+u*.3);
          rect(i*28-6,roof,26,200,a,.35+.32*low);
          for(let y=roof+6;y<200;y+=21) rect(i*28,y,12,10,i%3?b:d,.38+.32*sin(u+y*i)+mid*.25);
          const x=(i*73+u*4)%324, y=(i*87+u*52)%244-20;
          path(d,.48,3,x,y,x+7,y-28); dot(x,y,3+3*high,d);
        }
        break;
      case 21: // Classical. Harp strings bowed by their own frequency bins.
        for(let i=0;i<24;i++) {
          const x=i*14, y=44+32*cos(i*.29+u), amp=spectrum[i];
          const line=[];
          for(let j=0;j<=16;j++) line.push(x+sin(j*PI/16)*(6+amp*25)*cos(i+u*5),y+j*(199-y)/16);
          path(i%4?a:b,.5+amp*.45,3+3*amp,...line);
          dot(x,y,4+amp*6,d);
          if(i) path(b,.65,5,x-14,44+32*cos((i-1)*.29+u),x,y);
        }
        break;
      case 22: // Ambient. Translucent petals with overlapping lobes.
        for(let i=0;i<18;i++) {
          const q=i*tau/18+u*.4, r=51+18*sin(q*3+u)+mid*14;
          oval(160+r*cos(q)*1.45,100+r*sin(q),52+low*19,14+high*12,q+.4,p[i%3],.16+.1*sin(i+u)+.14*spectrum[i]);
        }
        glow(160,100,80,b,.6);
        break;
      case 23: // Cinematic. A dark planet occludes a rising corona.
        {
          const x=160+sin(u*.7)*42, y=103+cos(u)*19, r=66+14*pulse;
          glow(x,y,155,b,.88);
          for(let i=0;i<24;i++) {
            const q=i*tau/24+u*.2;
            glow(x+r*cos(q),y+r*sin(q),30+40*spectrum[i],i%4?a:d,.38+.25*sin(q*3+u));
          }
          c.globalCompositeOperation='source-over';
          oval(x,y,r-3,r-3,0,'#000000',1);
          c.globalCompositeOperation=blend;
          const edge=y-r*.8;
          dot(x+r*.6,edge,7+9*high,d);
          rect(0,edge-2,320,4,d,.26+mid*.4);
        }
        break;
    }
  }
  window.onCanvasTapped = function (x,y) {
    if (!num('tapEnable') || !Number.isFinite(x+y)) return;
    if (taps.length>=12) taps.shift();
    taps.push({x,y,age:0});
  };
  canvas.addEventListener('pointerdown', event => {
    const box=canvas.getBoundingClientRect();
    window.onCanvasTapped((event.clientX-box.left)*320/box.width,(event.clientY-box.top)*200/box.height);
  });
  function frame(now) {
    const dt=last===null ? 1/60 : min(.05,max(0,(now-last)/1000));
    last=now;
    const index=max(0,musicTracks.findIndex(track=>track.name===read('scene')));
    const track=musicTracks[index];
    analyse(dt,track);
    const palette=read('palette'), profile=read('outputProfile');
    const keyboard=profile!=='PC Original', night=profile==='Keyboard Night';
    [a,b,d]=musicPalettes[palette] || track.colors;
    if(palette==='Reverse') [a,d]=[d,a];
    if(palette==='Custom') [a,b,d]=[0,1,2].map(i=>read('color'+i));
    c.globalCompositeOperation='source-over';
    rect(0,0,320,200,'#000000',1);
    // Keep overlapping strokes from summing to white inside a key's sampling area.
    blend=keyboard ? 'source-over' : 'lighter';
    c.globalCompositeOperation=blend;
    c.lineJoin=c.lineCap='round';
    scene(index);
    if (hit>.005 && index!==23) glow(160,100,85+95*hit,a,hit*.42);
    for(let i=taps.length-1;i>=0;i--) {
      const touch=taps[i];
      touch.age+=dt;
      if(touch.age>=1 || !num('tapEnable')) { taps.splice(i,1); continue; }
      const r=6+touch.age*115;
      oval(touch.x,touch.y,r,r,0,d,1-touch.age,7);
      glow(touch.x,touch.y,60,a,1-touch.age);
    }
    const fit=read('keyboardFit');
    c.globalAlpha=1;
    if(num('glow')) {
      bloom.imageSmoothingQuality='high';
      bloom.drawImage(canvas,0,0,24,15);
      c.globalCompositeOperation='lighter';
      c.globalAlpha=num('glow')/100*(keyboard ? .22 : 1);
      c.drawImage(bloom.canvas,0,0,320,200);
    }
    c.globalCompositeOperation='source-over';
    if(fit.includes('Center')) {
      const shade=c.createLinearGradient(0,0,0,200);
      shade.addColorStop(0,'#000000ee'); shade.addColorStop(.5,'#00000000'); shade.addColorStop(1,'#000000ee');
      rect(0,0,320,200,shade,1);
    }
    const activity=unit(1.7*max(low,mid,high,hit,taps.length?1-taps[taps.length-1].age:0));
    const idle=num('idleLight')/100;
    const gain=num('masterBrightness')/100*(idle+(1-idle)*activity);
    if(!keyboard) rect(0,0,320,200,'#000000',1-gain);
    if(fit.includes('Intense')) {
      c.globalCompositeOperation='lighter'; c.globalAlpha=.42;
      c.drawImage(canvas,0,0); c.globalCompositeOperation='source-over';
    }
    if(num('pixelRes')<100) {
      matrix.imageSmoothingQuality='high'; matrix.drawImage(canvas,0,0,22,6);
      c.save(); c.globalAlpha=(100-num('pixelRes'))/90; c.imageSmoothingEnabled=false;
      c.drawImage(matrix.canvas,0,0,320,200); c.restore();
    }
    // Apply the keyboard ceiling after all highlights, including Intense and taps.
    if(keyboard) {
      const ceiling=unit(num('keyLevel')/100)*(night ? .48 : 1);
      rect(0,0,320,200,'#000000',1-gain*ceiling);
    }
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
}());
