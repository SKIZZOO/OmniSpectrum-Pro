const fs = require('fs');

const html = fs.readFileSync('SpectraPulse Studio.html', 'utf8');
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
if (!scriptMatch) {
  console.error("No script tag found!");
  process.exit(1);
}

const scriptCode = scriptMatch[1];

let errors = [];
let nanCalls = [];

function checkNaN(name, args) {
  for (let i = 0; i < args.length; i++) {
    if (typeof args[i] === 'number' && isNaN(args[i])) {
      nanCalls.push({ method: name, argIndex: i, args: Array.from(args) });
    }
  }
}

// Canvas mock
const mockCtx = {
  save() {},
  restore() {},
  translate(x, y) { checkNaN('translate', arguments); },
  scale(x, y) { checkNaN('scale', arguments); },
  rotate(a) { checkNaN('rotate', arguments); },
  fillRect(x, y, w, h) { checkNaN('fillRect', arguments); },
  rect(x, y, w, h) { checkNaN('rect', arguments); },
  beginPath() {},
  closePath() {},
  moveTo(x, y) { checkNaN('moveTo', arguments); },
  lineTo(x, y) { checkNaN('lineTo', arguments); },
  stroke() {},
  fill() {},
  arc(x, y, r, sa, ea) {
    checkNaN('arc', arguments);
    if (r < 0) errors.push(`Negative arc radius: ${r}`);
  },
  ellipse(x, y, rx, ry, rot, sa, ea) {
    checkNaN('ellipse', arguments);
    if (rx < 0 || ry < 0) errors.push(`Negative ellipse radius: rx=${rx}, ry=${ry}`);
  },
  createLinearGradient(x0, y0, x1, y1) {
    checkNaN('createLinearGradient', arguments);
    return { addColorStop() {} };
  },
  createRadialGradient(x0, y0, r0, x1, y1, r1) {
    checkNaN('createRadialGradient', arguments);
    if (r0 < 0 || r1 < 0) errors.push(`Negative radial gradient radius: r0=${r0}, r1=${r1}`);
    return { addColorStop() {} };
  },
  shadowBlur: 0,
  shadowColor: '',
  fillStyle: '',
  strokeStyle: '',
  lineWidth: 1,
  globalAlpha: 1.0
};

const mockCanvas = {
  getContext(type) { return mockCtx; }
};

const mockDocument = {
  getElementById(id) { return mockCanvas; }
};

let frameCallbacks = [];
const mockWindow = {
  requestAnimationFrame(cb) {
    frameCallbacks.push(cb);
  }
};

const context = {
  console: console,
  document: mockDocument,
  window: mockWindow,
  setTimeout: () => {},
  Float32Array: Float32Array,
  Math: Math,
  Date: Date,
  parseInt: parseInt,
  isNaN: isNaN,
  Boolean: Boolean,
  Number: Number,
  engine: {
    audio: {
      freq: new Array(200).fill(120)
    }
  }
};

const vm = require('vm');
vm.createContext(context);

try {
  vm.runInContext(scriptCode, context);
  console.log("Script loaded and compiled successfully.");
} catch (e) {
  console.error("Compilation error:", e);
  process.exit(1);
}

// Initialize engine
context.onEngineReady();

const modes = [
  "Spectrum Bars", "Center Wave", "Radial Pulse", "Cyber Rain", "Dual Mirror",
  "Frequency Dots", "Bass Shockwave", "Audio Starfield", "Matrix Stream",
  "Vortex 3D", "Electric Lightning", "Plasma Firestorm", "Laser Rave Show",
  "Lava Metaballs", "Hexagon Hive"
];

const themes = [
  "Spectra Glow", "Cyberpunk", "Neon Flame", "Matrix Emerald", "Electric Violet",
  "Ice and Frost", "Sunset Vaporwave", "Rainbow Flow", "Custom Dual Gradient", "Solid Color"
];

const flashStyles = [
  "Ambient Screen Fill", "Vignette Edge Pulse", "Radial Wave Blast", "Center Strobe Flare", "Dual Horizon Burst"
];

console.log(`Starting stress test across ${modes.length} modes, ${themes.length} themes, and variations...`);

let totalFramesSimulated = 0;

for (const mode of modes) {
  for (const theme of themes) {
    context.visMode = mode;
    context.colorMode = theme;
    context.audioOn = (totalFramesSimulated % 2 === 0) ? "1" : "0";
    context.colorCycle = (totalFramesSimulated % 3 === 0) ? "1" : "0";
    context.bassPulse = "1";
    context.bassFlashStyle = flashStyles[totalFramesSimulated % flashStyles.length];
    context.strobeMode = (totalFramesSimulated % 4 === 0) ? "1" : "0";
    context.screenZoom = (50 + (totalFramesSimulated % 5) * 50).toString();
    context.screenPosX = ((totalFramesSimulated % 5) * 20 - 40).toString();
    context.screenPosY = ((totalFramesSimulated % 5) * 15 - 30).toString();
    context.screenRotation = ((totalFramesSimulated % 7) * 45 - 135).toString();
    context.screenMirrorH = (totalFramesSimulated % 2 === 0) ? "1" : "0";
    context.screenMirrorV = (totalFramesSimulated % 3 === 0) ? "1" : "0";
    context.modeDensity = (20 + (totalFramesSimulated % 5) * 20).toString();
    context.modeSpeed = (20 + (totalFramesSimulated % 5) * 20).toString();
    context.modeThickness = (20 + (totalFramesSimulated % 5) * 20).toString();
    context.modeSecondary = (totalFramesSimulated % 2 === 0) ? "1" : "0";
    context.modeStyle = (totalFramesSimulated % 3 === 0) ? "Style B - High Energy" : (totalFramesSimulated % 3 === 1) ? "Style C - Deep Ambient" : "Style A - Harmonic";

    // Run frame
    if (frameCallbacks.length > 0) {
      const cb = frameCallbacks.pop();
      try {
        cb();
        totalFramesSimulated++;
      } catch (err) {
        errors.push(`Error in mode '${mode}', theme '${theme}': ${err.stack}`);
      }
    }
  }
}

console.log("Running extreme boundary test...");
const extremes = [
  { screenZoom: "25", screenPosX: "-150", screenPosY: "-100", screenStretchX: "25", screenStretchY: "25", screenRotation: "-180", modeDensity: "10", modeSpeed: "10", modeThickness: "10", barSens: "5", volumeBoost: "1", decay: "1", bassFlashIntensity: "10", strobeIntensity: "10", glowRadius: "2" },
  { screenZoom: "300", screenPosX: "150", screenPosY: "100", screenStretchX: "250", screenStretchY: "250", screenRotation: "180", modeDensity: "100", modeSpeed: "100", modeThickness: "100", barSens: "100", volumeBoost: "25", decay: "10", bassFlashIntensity: "100", strobeIntensity: "100", glowRadius: "20" }
];

for (const ext of extremes) {
  Object.assign(context, ext);
  for (const mode of modes) {
    context.visMode = mode;
    if (frameCallbacks.length > 0) {
      const cb = frameCallbacks.pop();
      try {
        cb();
        totalFramesSimulated++;
      } catch (err) {
        errors.push(`Boundary error in mode '${mode}': ${err.stack}`);
      }
    }
  }
}

console.log(`Simulated ${totalFramesSimulated} total frames including extreme boundaries.`);
if (nanCalls.length > 0) {
  console.error(`Found ${nanCalls.length} NaN calls:`, nanCalls.slice(0, 5));
} else {
  console.log("No NaN calls found in any canvas context method! (0 NaN errors)");
}

if (errors.length > 0) {
  console.error(`Found ${errors.length} errors:`, errors);
  process.exit(1);
} else {
  console.log("All modes and settings verified with ZERO errors!");
}
