// SpectraPulse Studio - Core Engine Client
(function() {
  'use strict';

  // State Management
  const state = {
    activeTab: 'studio',
    fps: 60,
    frameCount: 0,
    lastFpsUpdate: performance.now(),
    audioActive: false,
    audioContext: null,
    analyser: null,
    audioData: new Uint8Array(128),
    devices: [],
    effects: [],
    activeEffect: 'SpectraPulse Studio',
    ws: null,
    params: {
      visMode: 'Spectrum Bars',
      colorMode: 'Spectra Glow',
      color1: '#00F0FF',
      color2: '#FF007F',
      colorCycle: false,
      colorCycleSpeed: 35,
      bassFlashStyle: 'Vignette Edge Pulse',
      bassFlashIntensity: 60,
      bassShake: false,
      barSens: 45,
      volumeBoost: 6,
      decay: 4,
      modeDensity: 50,
      modeSpeed: 50,
      modeThickness: 50,
      modeStyle: 'Style A - Harmonic'
    }
  };

  // DOM Elements
  const canvas = document.getElementById('effectCanvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const eqCanvas = document.getElementById('eqVisualizer');
  const eqCtx = eqCanvas.getContext('2d');
  const fpsDisplay = document.getElementById('fpsDisplay');
  const audioToggleBtn = document.getElementById('audioToggleBtn');
  const audioStatusText = document.getElementById('audioStatusText');
  const spatialArea = document.getElementById('spatialArea');
  const libraryGrid = document.getElementById('libraryGrid');
  const hardwareList = document.getElementById('hardwareList');

  // WebSocket Setup
  function initWebSocket() {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    state.ws = new WebSocket(`${proto}//${window.location.host}`);

    state.ws.onopen = () => {
      console.log('[WebSocket] Connected to SpectraPulse backend');
      document.getElementById('statusText').innerText = 'Hardware Synced';
      document.getElementById('statusPill').style.borderColor = 'rgba(0, 255, 136, 0.4)';
    };

    state.ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'INIT_STATE') {
          state.devices = msg.devices || [];
          renderSpatialDevices();
          renderHardwareList();
        }
      } catch (e) {}
    };

    state.ws.onclose = () => {
      document.getElementById('statusText').innerText = 'Reconnecting...';
      setTimeout(initWebSocket, 2000);
    };
  }

  // Audio Engine (Web Audio API)
  async function initAudio() {
    try {
      if (!state.audioContext) {
        state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        state.analyser = state.audioContext.createAnalyser();
        state.analyser.fftSize = 256;
        state.analyser.smoothingTimeConstant = 0.8;
      }

      if (state.audioContext.state === 'suspended') {
        await state.audioContext.resume();
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const source = state.audioContext.createMediaStreamSource(stream);
      source.connect(state.analyser);

      state.audioActive = true;
      audioToggleBtn.innerHTML = '<span>🔊</span> Audio Active (Live)';
      audioToggleBtn.style.background = 'var(--accent-green)';
      audioToggleBtn.style.color = '#000';
      audioStatusText.innerText = 'Capturing real-time system/mic audio stream';
    } catch (err) {
      console.warn('[Audio] User denied or mic unavailable; running procedural synthesizer:', err);
      audioStatusText.innerText = 'Procedural Wave Synthesizer (Mic permission denied/unavailable)';
    }
  }

  audioToggleBtn.addEventListener('click', () => {
    initAudio();
  });

  // UI Event Bindings
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.view-container').forEach(v => v.classList.remove('active'));

      btn.classList.add('active');
      const tab = btn.getAttribute('data-tab');
      state.activeTab = tab;
      document.getElementById(`view-${tab}`).classList.add('active');
    });
  });

  function bindInput(id, paramKey, isBool = false, isNum = false, suffix = '') {
    const el = document.getElementById(id);
    const valEl = document.getElementById(`val_${paramKey}`);
    if (!el) return;

    el.addEventListener('input', (e) => {
      let val = e.target.value;
      if (isBool) {
        val = Boolean(Number(val));
        if (valEl) valEl.innerText = val ? 'Enabled' : 'Disabled';
      } else if (isNum) {
        val = Number(val);
        if (valEl) valEl.innerText = `${val}${suffix}`;
      } else {
        if (valEl) valEl.innerText = val;
      }
      state.params[paramKey] = val;
    });
  }

  bindInput('ctrl_visMode', 'visMode');
  bindInput('ctrl_colorMode', 'colorMode');
  bindInput('ctrl_color1', 'color1');
  bindInput('ctrl_color2', 'color2');
  bindInput('ctrl_colorCycle', 'colorCycle', true);
  bindInput('ctrl_colorCycleSpeed', 'colorCycleSpeed', false, true);
  bindInput('ctrl_bassFlashStyle', 'bassFlashStyle');
  bindInput('ctrl_bassFlashIntensity', 'bassFlashIntensity', false, true, '%');
  bindInput('ctrl_bassShake', 'bassShake', true);
  bindInput('ctrl_barSens', 'barSens', false, true);
  bindInput('ctrl_volumeBoost', 'volumeBoost', false, true, 'x');
  bindInput('ctrl_decay', 'decay', false, true);
  bindInput('ctrl_modeDensity', 'modeDensity', false, true, '%');
  bindInput('ctrl_modeSpeed', 'modeSpeed', false, true, '%');
  bindInput('ctrl_modeThickness', 'modeThickness', false, true, '%');
  bindInput('ctrl_modeStyle', 'modeStyle');

  // Load Library Effects
  async function loadLibrary() {
    try {
      const res = await fetch('/api/effects');
      state.effects = await res.json();
      renderLibraryGrid();
    } catch (e) {}
  }

  function renderLibraryGrid() {
    libraryGrid.innerHTML = '';
    state.effects.forEach(eff => {
      const card = document.createElement('div');
      card.className = `effect-card ${eff.name === state.activeEffect ? 'active' : ''}`;
      card.innerHTML = `
        <div class="effect-thumb">
          ${eff.thumbnail ? `<img src="${eff.thumbnail}" alt="${eff.name}">` : `<div style="color:var(--accent-cyan); font-weight:700;">${eff.name}</div>`}
        </div>
        <div class="effect-info">
          <div class="effect-title">${eff.name}</div>
          <div class="effect-badge">Studio Master</div>
        </div>
      `;
      card.addEventListener('click', () => {
        document.querySelectorAll('.effect-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        state.activeEffect = eff.name;
      });
      libraryGrid.appendChild(card);
    });
  }

  // Render Spatial Device Controls
  function renderSpatialDevices() {
    spatialArea.innerHTML = '';
    state.devices.forEach(dev => {
      const el = document.createElement('div');
      el.className = 'canvas-device';
      el.id = `spatial-dev-${dev.id}`;
      el.style.left = `${dev.position[0]}%`;
      el.style.top = `${dev.position[1]}%`;

      let bodyHtml = '';
      if (dev.type === 'keyboard' && dev.names) {
        bodyHtml = `<div class="keyboard-grid" id="kb-grid-${dev.id}"></div>`;
      } else if (dev.type === 'motherboard' && dev.zones) {
        bodyHtml = `<div style="display:flex; flex-wrap:wrap; gap:4px; max-width:240px;" id="mobo-grid-${dev.id}"></div>`;
      } else if (dev.type === 'gpu' && dev.zones) {
        bodyHtml = `<div style="display:flex; gap:8px;" id="gpu-grid-${dev.id}"></div>`;
      } else if (dev.type === 'ram' && dev.sticks) {
        bodyHtml = `<div style="display:flex; gap:6px;" id="ram-grid-${dev.id}"></div>`;
      }

      el.innerHTML = `
        <div class="device-header">
          <span>${dev.name}</span>
          <span style="color:var(--text-muted);">${dev.type.toUpperCase()}</span>
        </div>
        ${bodyHtml}
      `;

      // Drag and drop positioning
      let isDragging = false;
      let startX, startY, origLeft, origTop;

      el.addEventListener('mousedown', (e) => {
        if (e.target.classList.contains('keycap')) return;
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        origLeft = el.offsetLeft;
        origTop = el.offsetTop;
        document.body.style.cursor = 'grabbing';
      });

      window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        const newX = Math.max(0, Math.min(spatialArea.clientWidth - el.clientWidth, origLeft + dx));
        const newY = Math.max(0, Math.min(spatialArea.clientHeight - el.clientHeight, origTop + dy));
        
        const pctX = Math.round((newX / spatialArea.clientWidth) * 100);
        const pctY = Math.round((newY / spatialArea.clientHeight) * 100);

        el.style.left = `${newX}px`;
        el.style.top = `${newY}px`;
        dev.position = [pctX, pctY];
      });

      window.addEventListener('mouseup', () => {
        if (isDragging) {
          isDragging = false;
          document.body.style.cursor = 'default';
          if (state.ws && state.ws.readyState === WebSocket.OPEN) {
            state.ws.send(JSON.stringify({
              type: 'UPDATE_POSITION',
              deviceId: dev.id,
              position: dev.position
            }));
          }
        }
      });

      spatialArea.appendChild(el);

      // Populate interactive keys / zones
      if (dev.type === 'keyboard' && dev.names) {
        const grid = document.getElementById(`kb-grid-${dev.id}`);
        for (let i = 0; i < dev.names.length; i++) {
          const cap = document.createElement('div');
          cap.className = 'keycap';
          cap.id = `key-${dev.id}-${i}`;
          cap.innerText = dev.names[i] || '';
          const pos = dev.positions[i] || [0, 0];
          cap.style.gridColumnStart = pos[0] + 1;
          cap.style.gridRowStart = pos[1] + 1;
          grid.appendChild(cap);
        }
      } else if (dev.type === 'motherboard' && dev.zones) {
        const grid = document.getElementById(`mobo-grid-${dev.id}`);
        dev.zones.forEach((z, i) => {
          const zoneEl = document.createElement('div');
          zoneEl.className = 'keycap';
          zoneEl.id = `zone-${dev.id}-${i}`;
          zoneEl.style.width = '28px';
          zoneEl.style.height = '28px';
          zoneEl.title = z.name;
          grid.appendChild(zoneEl);
        });
      } else if (dev.type === 'gpu' && dev.zones) {
        const grid = document.getElementById(`gpu-grid-${dev.id}`);
        dev.zones.forEach((z, i) => {
          const zoneEl = document.createElement('div');
          zoneEl.className = 'keycap';
          zoneEl.id = `gpu-${dev.id}-${i}`;
          zoneEl.style.width = '32px';
          zoneEl.style.height = '32px';
          zoneEl.style.borderRadius = '50%';
          zoneEl.title = z.name;
          grid.appendChild(zoneEl);
        });
      } else if (dev.type === 'ram' && dev.sticks) {
        const grid = document.getElementById(`ram-grid-${dev.id}`);
        dev.sticks.forEach((st, sIdx) => {
          const stickEl = document.createElement('div');
          stickEl.style.display = 'flex';
          stickEl.style.flexDirection = 'column';
          stickEl.style.gap = '2px';
          st.leds.forEach((l, lIdx) => {
            const ledEl = document.createElement('div');
            ledEl.className = 'keycap';
            ledEl.id = `ram-${dev.id}-${sIdx}-${lIdx}`;
            ledEl.style.width = '16px';
            ledEl.style.height = '6px';
            stickEl.appendChild(ledEl);
          });
          grid.appendChild(stickEl);
        });
      }
    });
  }

  function renderHardwareList() {
    hardwareList.innerHTML = '';
    state.devices.forEach(dev => {
      const card = document.createElement('div');
      card.style.background = 'var(--bg-secondary)';
      card.style.border = '1px solid var(--border-color)';
      card.style.borderRadius = '8px';
      card.style.padding = '16px 20px';
      card.style.display = 'flex';
      card.style.justifyContent = 'space-between';
      card.style.alignItems = 'center';

      card.innerHTML = `
        <div>
          <div style="font-weight:700; color:var(--text-main); font-size:1rem; margin-bottom:4px;">${dev.name}</div>
          <div style="font-size:0.8rem; color:var(--text-muted); font-family:monospace;">
            Type: ${dev.type.toUpperCase()} | VID: 0x${(dev.vendorId || 0).toString(16)} | PID: 0x${(dev.productId || 0).toString(16)}
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <span style="font-size:0.8rem; color:var(--accent-green); background:rgba(0,255,136,0.1); padding:4px 8px; border-radius:4px;">Active</span>
        </div>
      `;
      hardwareList.appendChild(card);
    });
  }

  // Effect Engine Canvas Rendering
  let animTime = 0;
  let lastTime = performance.now();
  const barsData = new Array(64).fill(0);

  function hexToRgb(hex) {
    const res = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return res ? [parseInt(res[1], 16), parseInt(res[2], 16), parseInt(res[3], 16)] : [0, 240, 255];
  }

  function renderEffect() {
    const now = performance.now();
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;
    animTime += dt * (state.params.modeSpeed / 50);

    // FPS calculation
    state.frameCount++;
    if (now - state.lastFpsUpdate >= 1000) {
      state.fps = state.frameCount;
      fpsDisplay.innerText = `${state.fps} FPS`;
      state.frameCount = 0;
      state.lastFpsUpdate = now;
    }

    // Audio frequency retrieval or procedural synthesis
    let bassLevel = 0;
    if (state.audioActive && state.analyser) {
      state.analyser.getByteFrequencyData(state.audioData);
      let bassSum = 0;
      for (let i = 0; i < 8; i++) bassSum += state.audioData[i];
      bassLevel = (bassSum / (8 * 255)) * (state.params.volumeBoost / 5);
    } else {
      // Procedural synthesizer
      const simBass = Math.pow(Math.max(0, Math.sin(animTime * 4.2)), 5);
      for (let i = 0; i < 64; i++) {
        const wave = Math.sin(animTime * 3 + i * 0.2) * 0.35 + 0.35;
        const kick = (1 - i / 64) * simBass * 255;
        state.audioData[i] = Math.min(255, wave * 140 + kick);
      }
      bassLevel = simBass * 1.5;
    }

    const w = canvas.width;
    const h = canvas.height;

    // Background clearing
    ctx.fillStyle = '#08090d';
    ctx.fillRect(0, 0, w, h);

    const c1 = hexToRgb(state.params.color1);
    const c2 = hexToRgb(state.params.color2);

    // Mode: Spectrum Bars
    if (state.params.visMode === 'Spectrum Bars') {
      const numBars = Math.round(16 + (state.params.modeDensity / 100) * 48);
      const barW = (w / numBars) * (state.params.modeThickness / 100);
      const gap = (w / numBars) - barW;

      for (let i = 0; i < numBars; i++) {
        const freqIdx = Math.floor((i / numBars) * 64);
        const raw = (state.audioData[freqIdx] / 255) * (state.params.barSens / 30);
        barsData[i] += (raw - barsData[i]) * (state.params.decay * 0.1);

        const bH = barsData[i] * h * 0.85;
        const x = i * (barW + gap) + gap / 2;
        const y = h - bH;

        const grad = ctx.createLinearGradient(x, y, x, h);
        grad.addColorStop(0, `rgb(${c2[0]}, ${c2[1]}, ${c2[2]})`);
        grad.addColorStop(1, `rgb(${c1[0]}, ${c1[1]}, ${c1[2]})`);

        ctx.fillStyle = grad;
        ctx.shadowColor = `rgba(${c1[0]}, ${c1[1]}, ${c1[2]}, 0.5)`;
        ctx.shadowBlur = 12;
        ctx.fillRect(x, y, barW, bH);
      }
      ctx.shadowBlur = 0;
    } 
    // Mode: Center Wave
    else if (state.params.visMode === 'Center Wave') {
      ctx.beginPath();
      const midY = h / 2;
      ctx.moveTo(0, midY);

      for (let x = 0; x <= w; x += 8) {
        const p = x / w;
        const freqIdx = Math.floor(Math.abs(p - 0.5) * 2 * 64);
        const amp = (state.audioData[freqIdx] / 255) * (h * 0.4);
        const waveY = midY + Math.sin(animTime * 5 + x * 0.02) * amp;
        ctx.lineTo(x, waveY);
      }

      ctx.strokeStyle = `rgb(${c1[0]}, ${c1[1]}, ${c1[2]})`;
      ctx.lineWidth = 4 + (state.params.modeThickness / 20);
      ctx.shadowColor = `rgb(${c2[0]}, ${c2[1]}, ${c2[2]})`;
      ctx.shadowBlur = 18;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    // Mode: Neon Galaxy / Vortex
    else {
      const centerX = w / 2;
      const centerY = h / 2;
      const rings = Math.round(6 + (state.params.modeDensity / 100) * 16);

      for (let r = 0; r < rings; r++) {
        const radius = (r + 1) * (Math.min(w, h) / (rings * 2.2));
        const freqIdx = Math.floor((r / rings) * 64);
        const pulse = (state.audioData[freqIdx] / 255) * 20;

        ctx.beginPath();
        ctx.arc(centerX, centerY, radius + pulse, 0, Math.PI * 2);
        ctx.strokeStyle = r % 2 === 0 ? `rgb(${c1[0]}, ${c1[1]}, ${c1[2]})` : `rgb(${c2[0]}, ${c2[1]}, ${c2[2]})`;
        ctx.lineWidth = 2 + (state.params.modeThickness / 30);
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = 10;
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    }

    // Bass Beat Flash / Vignette
    if (bassLevel > 0.4) {
      const flashIntensity = Math.min(1.0, (bassLevel - 0.4) * (state.params.bassFlashIntensity / 50));
      const grad = ctx.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, w * 0.7);
      grad.addColorStop(0, `rgba(${c1[0]}, ${c1[1]}, ${c1[2]}, 0)`);
      grad.addColorStop(1, `rgba(${c1[0]}, ${c1[1]}, ${c1[2]}, ${flashIntensity * 0.7})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Render Bottom EQ Visualizer
    renderEqGraph();

    // Sample spatial canvas pixels and send to hardware & UI preview
    sampleAndSyncHardware();

    requestAnimationFrame(renderEffect);
  }

  function renderEqGraph() {
    eqCtx.clearRect(0, 0, eqCanvas.width, eqCanvas.height);
    const barCount = 48;
    const barW = eqCanvas.width / barCount;
    for (let i = 0; i < barCount; i++) {
      const val = (state.audioData[i] / 255) * eqCanvas.height;
      eqCtx.fillStyle = '#00F0FF';
      eqCtx.fillRect(i * barW, eqCanvas.height - val, barW - 2, val);
    }
  }

  // 60 FPS Pixel Sampler for Spatial Layout & Hardware Bridge
  let lastSampleTime = 0;
  function sampleAndSyncHardware() {
    const now = performance.now();
    if (now - lastSampleTime < 30) return; // ~33 FPS hardware throttle
    lastSampleTime = now;

    if (!state.devices.length) return;

    const canvasW = canvas.width;
    const canvasH = canvas.height;
    const frameColors = {};

    state.devices.forEach(dev => {
      const devColors = [];
      const devX = (dev.position[0] / 100) * canvasW;
      const devY = (dev.position[1] / 100) * canvasH;
      const scale = (dev.scale || 1.0) * 1.5;

      if (dev.type === 'keyboard' && dev.positions) {
        for (let i = 0; i < dev.positions.length; i++) {
          const pos = dev.positions[i];
          const px = Math.min(canvasW - 1, Math.max(0, Math.floor(devX + pos[0] * scale)));
          const py = Math.min(canvasH - 1, Math.max(0, Math.floor(devY + pos[1] * scale)));

          const pixel = ctx.getImageData(px, py, 1, 1).data;
          devColors.push([pixel[0], pixel[1], pixel[2]]);

          // Live UI keycap glow update
          const keyEl = document.getElementById(`key-${dev.id}-${i}`);
          if (keyEl) {
            keyEl.style.backgroundColor = `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`;
            keyEl.style.boxShadow = `0 0 8px rgba(${pixel[0]}, ${pixel[1]}, ${pixel[2]}, 0.8)`;
          }
        }
      } else if (dev.type === 'motherboard' && dev.zones) {
        dev.zones.forEach((z, i) => {
          const px = Math.min(canvasW - 1, Math.max(0, Math.floor(devX + z.pos[0] * scale)));
          const py = Math.min(canvasH - 1, Math.max(0, Math.floor(devY + z.pos[1] * scale)));
          const pixel = ctx.getImageData(px, py, 1, 1).data;
          devColors.push([pixel[0], pixel[1], pixel[2]]);

          const zEl = document.getElementById(`zone-${dev.id}-${i}`);
          if (zEl) {
            zEl.style.backgroundColor = `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`;
            zEl.style.boxShadow = `0 0 10px rgba(${pixel[0]}, ${pixel[1]}, ${pixel[2]}, 0.8)`;
          }
        });
      } else if (dev.type === 'gpu' && dev.zones) {
        dev.zones.forEach((z, i) => {
          const px = Math.min(canvasW - 1, Math.max(0, Math.floor(devX + z.pos[0] * scale)));
          const py = Math.min(canvasH - 1, Math.max(0, Math.floor(devY + z.pos[1] * scale)));
          const pixel = ctx.getImageData(px, py, 1, 1).data;
          devColors.push([pixel[0], pixel[1], pixel[2]]);

          const gpuEl = document.getElementById(`gpu-${dev.id}-${i}`);
          if (gpuEl) {
            gpuEl.style.backgroundColor = `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`;
            gpuEl.style.boxShadow = `0 0 12px rgba(${pixel[0]}, ${pixel[1]}, ${pixel[2]}, 0.9)`;
          }
        });
      } else if (dev.type === 'ram' && dev.sticks) {
        dev.sticks.forEach((st, sIdx) => {
          st.leds.forEach((l, lIdx) => {
            const px = Math.min(canvasW - 1, Math.max(0, Math.floor(devX + (sIdx * 12) + l.pos[0] * scale)));
            const py = Math.min(canvasH - 1, Math.max(0, Math.floor(devY + l.pos[1] * scale)));
            const pixel = ctx.getImageData(px, py, 1, 1).data;
            devColors.push([pixel[0], pixel[1], pixel[2]]);

            const ramEl = document.getElementById(`ram-${dev.id}-${sIdx}-${lIdx}`);
            if (ramEl) {
              ramEl.style.backgroundColor = `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`;
              ramEl.style.boxShadow = `0 0 6px rgba(${pixel[0]}, ${pixel[1]}, ${pixel[2]}, 0.8)`;
            }
          });
        });
      }

      frameColors[dev.id] = devColors;
    });

    // Send frame colors over WebSocket to hardware backend
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      state.ws.send(JSON.stringify({
        type: 'FRAME_SYNC',
        colors: frameColors
      }));
    }
  }

  // Initialize System
  initWebSocket();
  loadLibrary();
  requestAnimationFrame(renderEffect);

})();
