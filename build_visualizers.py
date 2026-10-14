import os
import math
from PIL import Image, ImageDraw

DOCS_EFFECTS = r"C:\Users\SKIZZOO\Documents\WhirlwindFX\Effects"
APP_EFFECTS = r"C:\Users\SKIZZOO\AppData\Local\VortxEngine\app-2.5.74\Signal-x64\Effects\Dynamic"
LOCAL_DIR = r"g:\AntiGraivty\Playground"

SHARED_COLOR_THEMES = "SKI Signature,Cyberpunk,Neon Flame,Matrix Emerald,Electric Violet,Ice & Frost,Sunset Vaporwave,Rainbow Flow,Custom Dual Gradient,Solid Color"

COLOR_ENGINE_JS = """
  function hexToRgb(hex) {
    if (!hex || hex[0] !== '#') return { r: 0, g: 240, b: 255 };
    var c = hex.substring(1);
    if (c.length === 3) c = c.split('').map(function(x) { return x + x; }).join('');
    var num = parseInt(c, 16);
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function hslToRgb(h, s, l) {
    var r, g, b;
    if (s === 0) {
      r = g = b = l;
    } else {
      function hue2rgb(p, q, t) {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1/6) return p + (q - p) * 6 * t;
        if (t < 1/2) return q;
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
        return p;
      }
      var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      var p = 2 * l - q;
      r = hue2rgb(p, q, h + 1/3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1/3);
    }
    return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var h, s, l = (max + min) / 2;
    if (max === min) {
      h = s = 0;
    } else {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    return { h: h, s: s, l: l };
  }

  function getPaletteColor(normPos, normHeight, theme, c1, c2, rbPhase, tintAmount, cyclePhase) {
    normHeight = Math.max(0, Math.min(1, normHeight));
    normPos = Math.max(0, Math.min(1, normPos));

    var baseR = 0, baseG = 0, baseB = 0;

    switch (theme) {
      case "SKI Signature":
        if (normHeight < 0.65) {
          var t = normHeight / 0.65;
          baseR = Math.round(c1.r + (c2.r - c1.r) * t);
          baseG = Math.round(c1.g + (c2.g - c1.g) * t);
          baseB = Math.round(c1.b + (c2.b - c1.b) * t);
        } else {
          var t = (normHeight - 0.65) / 0.35;
          baseR = Math.round(c2.r + (255 - c2.r) * (t * 0.9));
          baseG = Math.round(c2.g + (255 - c2.g) * (t * 0.9));
          baseB = Math.round(c2.b + (255 - c2.b) * (t * 0.9));
        }
        break;

      case "Neon Flame":
        if (normHeight < 0.35) {
          var t = normHeight / 0.35;
          baseR = Math.round(180 + t * 75);
          baseG = Math.round(t * 60);
          baseB = 0;
        } else if (normHeight < 0.75) {
          var t = (normHeight - 0.35) / 0.4;
          baseR = 255;
          baseG = Math.round(60 + t * 180);
          baseB = 0;
        } else {
          var t = (normHeight - 0.75) / 0.25;
          baseR = 255;
          baseG = 255;
          baseB = Math.round(t * 230);
        }
        break;

      case "Matrix Emerald":
        baseG = Math.round(90 + normHeight * 165);
        baseR = Math.round(normHeight * 80);
        baseB = Math.round(normHeight * 80);
        break;

      case "Electric Violet":
        baseR = Math.round(80 + normHeight * 175);
        baseG = Math.round(normHeight * 60);
        baseB = 255;
        break;

      case "Ice & Frost":
        baseR = Math.round(normHeight * 220);
        baseG = Math.round(100 + normHeight * 155);
        baseB = 255;
        break;

      case "Sunset Vaporwave":
        if (normHeight < 0.5) {
          var t = normHeight / 0.5;
          baseR = Math.round(160 + t * 95);
          baseG = Math.round(t * 80);
          baseB = Math.round(220 - t * 100);
        } else {
          var t = (normHeight - 0.5) / 0.5;
          baseR = 255;
          baseG = Math.round(80 + t * 160);
          baseB = Math.round((1 - t) * 120);
        }
        break;

      case "Rainbow Flow":
        var hue = ((rbPhase + normPos * 360) % 360) / 360;
        var rgb = hslToRgb(hue, 1.0, 0.55);
        baseR = rgb.r;
        baseG = rgb.g;
        baseB = rgb.b;
        break;

      case "Custom Dual Gradient":
        baseR = Math.round(c1.r + (c2.r - c1.r) * normHeight);
        baseG = Math.round(c1.g + (c2.g - c1.g) * normHeight);
        baseB = Math.round(c1.b + (c2.b - c1.b) * normHeight);
        break;

      case "Solid Color":
        baseR = c1.r;
        baseG = c1.g;
        baseB = c1.b;
        break;

      case "Cyberpunk":
      default:
        baseR = Math.round(normHeight * 255);
        baseG = Math.round((1.0 - normHeight) * 235);
        baseB = 255;
        break;
    }

    if (theme !== "Custom Dual Gradient" && theme !== "Solid Color" && theme !== "SKI Signature" && tintAmount > 0) {
      var customR = Math.round(c1.r + (c2.r - c1.r) * normHeight);
      var customG = Math.round(c1.g + (c2.g - c1.g) * normHeight);
      var customB = Math.round(c1.b + (c2.b - c1.b) * normHeight);
      var alpha = Math.min(1.0, Math.max(0.0, tintAmount / 100));
      baseR = Math.round(baseR * (1 - alpha) + customR * alpha);
      baseG = Math.round(baseG * (1 - alpha) + customG * alpha);
      baseB = Math.round(baseB * (1 - alpha) + customB * alpha);
    }

    if (cyclePhase !== 0) {
      var hsl = rgbToHsl(baseR, baseG, baseB);
      hsl.h = (hsl.h + cyclePhase) % 1.0;
      var cycled = hslToRgb(hsl.h, hsl.s, hsl.l);
      baseR = cycled.r;
      baseG = cycled.g;
      baseB = cycled.b;
    }

    return "rgb(" + baseR + "," + baseG + "," + baseB + ")";
  }
"""

AUDIO_SAMPLING_JS = """
  // Audio sampling & power curve binning
  var rawFreqs = null;
  var isSignalRGB = (typeof engine !== 'undefined');
  var bassSum = 0;

  if (isSignalRGB && engine.audio && engine.audio.freq) {
    rawFreqs = new Uint8Array(engine.audio.freq);
    for (var b = 0; b < 10; b++) {
      bassSum += rawFreqs[b];
    }
  }

  // Standalone browser preview audio synthesis
  if (!isSignalRGB) {
    rawFreqs = new Uint8Array(200);
    var simBass = Math.pow(Math.max(0, Math.sin(animTime * 4.2)), 5);
    for (var f = 0; f < 200; f++) {
      var wave = Math.sin(animTime * 3 + f * 0.25) * 0.35 + 0.35;
      var bKick = (1 - f / 200) * simBass * 240;
      rawFreqs[f] = Math.max(0, Math.min(255, wave * 140 + bKick));
    }
    bassSum = simBass * 240 * 10;
  }

  var bassRatio = (bassSum / (10 * 255)) * (_boost / 5);
  var bassHit = Math.max(0, bassRatio - 0.45) * 2.2;
  bassSmoothed += (bassHit - bassSmoothed) * 0.25;

  var totalBins = rawFreqs ? rawFreqs.length : 200;
  var sensMul = (_sens / 30) * (_boost / 5);

  var targets = [];
  var curCount = typeof _count !== 'undefined' ? _count : 32;
  for (var i = 0; i < curCount; i++) {
    var p0 = Math.pow(i / curCount, 1.55);
    var p1 = Math.pow((i + 1) / curCount, 1.55);
    var startBin = Math.floor(p0 * totalBins);
    var endBin = Math.max(startBin + 1, Math.floor(p1 * totalBins));
    endBin = Math.min(totalBins, endBin);

    var maxVal = 0;
    if (rawFreqs) {
      for (var b = startBin; b < endBin; b++) {
        if (rawFreqs[b] > maxVal) maxVal = rawFreqs[b];
      }
    }

    var norm = (maxVal / 255) * sensMul;
    if (norm > 1.0) norm = 1.0;
    targets.push(norm);
  }

  var curDecay = typeof _decay !== 'undefined' ? _decay : 4;
  var dropSpeed = (0.015 + (curDecay / 10) * 0.06) * (dt * 60);
  var riseSpeed = 0.45;

  for (var i = 0; i < curCount; i++) {
    var target = targets[i];
    if (target >= barsData[i]) {
      barsData[i] += (target - barsData[i]) * riseSpeed;
    } else {
      barsData[i] = Math.max(0, barsData[i] - dropSpeed);
    }

    if (barsData[i] >= peaksData[i]) {
      peaksData[i] = barsData[i];
      peakVelData[i] = 0;
    } else {
      peakVelData[i] += 0.0025 * (dt * 60);
      peaksData[i] = Math.max(0, peaksData[i] - peakVelData[i]);
    }
  }
"""

def generate_html_file(title, desc, meta_props, init_js, render_js):
    prop_lines = "\n".join(meta_props)
    html = f"""<head>
  <title>{title}</title>
  <meta description="{desc}" />
  <meta publisher="SKI" />

{prop_lines}
</head>

<body style="margin: 0; padding: 0; background: #000; overflow: hidden">
  <canvas id="exCanvas" width="320" height="200"></canvas>
</body>

<script>
  console.clear();

  var canvas, ctx;
  var width = 320;
  var height = 200;

  var MAX_BARS = 64;
  var barsData = new Float32Array(MAX_BARS);
  var peaksData = new Float32Array(MAX_BARS);
  var peakVelData = new Float32Array(MAX_BARS);

  var animTime = 0;
  var lastTick = Date.now();
  var bassSmoothed = 0;
  var isReady = false;

{init_js}

  function onEngineReady() {
    canvas = document.getElementById("exCanvas");
    if (canvas) {{
      ctx = canvas.getContext("2d");
      isReady = true;
    }}
    window.requestAnimationFrame(update);
  }

  setTimeout(function() {{
    if (!isReady) {{
      onEngineReady();
    }}
  }}, 350);

{COLOR_ENGINE_JS}

  function update() {{
    var now = Date.now();
    var dt = Math.min(0.1, (now - lastTick) / 1000);
    lastTick = now;
    animTime += dt;

    if (!ctx) {{
      canvas = document.getElementById("exCanvas");
      if (canvas) ctx = canvas.getContext("2d");
      if (!ctx) {{
        window.requestAnimationFrame(update);
        return;
      }}
    }}

{render_js}

    window.requestAnimationFrame(update);
  }}
</script>
"""
    return html

def save_and_deploy(filename, html_content, thumbnail_im):
    paths = [
        os.path.join(LOCAL_DIR, filename),
        os.path.join(DOCS_EFFECTS, filename),
        os.path.join(APP_EFFECTS, filename)
    ]
    png_name = filename.replace(".html", ".png")
    png_paths = [
        os.path.join(LOCAL_DIR, png_name),
        os.path.join(DOCS_EFFECTS, png_name),
        os.path.join(APP_EFFECTS, png_name)
    ]

    for p in paths:
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w", encoding="utf-8") as f:
            f.write(html_content)

    for pp in png_paths:
        os.makedirs(os.path.dirname(pp), exist_ok=True)
        thumbnail_im.save(pp, "PNG")

    print(f"Deployed: {filename} & {png_name}")

print("Generator functions prepared.")
