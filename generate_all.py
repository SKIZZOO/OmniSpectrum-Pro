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

def make_html(title, desc, meta_tags, init_vars, frame_code):
    meta_str = "\n".join(meta_tags)
    template = """<head>
  <title>__TITLE__</title>
  <meta description="__DESC__" />
  <meta publisher="SKI" />

__META__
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

__INIT__

  function onEngineReady() {
    canvas = document.getElementById("exCanvas");
    if (canvas) {
      ctx = canvas.getContext("2d");
      isReady = true;
    }
    window.requestAnimationFrame(update);
  }

  setTimeout(function() {
    if (!isReady) {
      onEngineReady();
    }
  }, 350);

__COLOR_ENGINE__

  function update() {
    var now = Date.now();
    var dt = Math.min(0.1, (now - lastTick) / 1000);
    lastTick = now;
    animTime += dt;

    if (!ctx) {
      canvas = document.getElementById("exCanvas");
      if (canvas) ctx = canvas.getContext("2d");
      if (!ctx) {
        window.requestAnimationFrame(update);
        return;
      }
    }

__FRAME__

    window.requestAnimationFrame(update);
  }
</script>
"""
    return template.replace("__TITLE__", title).replace("__DESC__", desc).replace("__META__", meta_str).replace("__INIT__", init_vars).replace("__COLOR_ENGINE__", COLOR_ENGINE_JS).replace("__FRAME__", frame_code)


def make_thumbnail(title_clean, visual_fn):
    im = Image.new("RGB", (320, 200), (8, 8, 14))
    draw = ImageDraw.Draw(im)

    # Ambient grid
    for x in range(0, 320, 32):
        draw.line([x, 0, x, 200], fill=(15, 18, 28), width=1)
    for y in range(0, 200, 25):
        draw.line([0, y, 320, y], fill=(15, 18, 28), width=1)

    visual_fn(draw)

    # Bottom bar overlay
    draw.rectangle([0, 166, 320, 200], fill=(4, 4, 8))
    draw.line([0, 166, 320, 166], fill=(0, 240, 255), width=2)
    draw.text((12, 174), title_clean.upper(), fill=(255, 255, 255))
    draw.text((254, 174), "BY SKI", fill=(255, 0, 127))

    return im

def deploy(filename, html, im):
    for folder in [LOCAL_DIR, DOCS_EFFECTS, APP_EFFECTS]:
        os.makedirs(folder, exist_ok=True)
        with open(os.path.join(folder, filename), "w", encoding="utf-8") as f:
            f.write(html)
        png_name = filename.replace(".html", ".png")
        im.save(os.path.join(folder, png_name), "PNG")
    print(f"Deployed: {filename}")

# Shared common audio sampling JS snippet
COMMON_AUDIO = """
    var rawFreqs = null;
    var isSignalRGB = (typeof engine !== 'undefined');
    var bassSum = 0;

    if (isSignalRGB && engine.audio && engine.audio.freq) {
      rawFreqs = new Uint8Array(engine.audio.freq);
      for (var b = 0; b < 10; b++) {
        bassSum += rawFreqs[b];
      }
    }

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

    var curCount = (typeof _count !== 'undefined') ? _count : 32;
    var targets = [];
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

    var curDecay = (typeof _decay !== 'undefined') ? _decay : 4;
    var dropSpeed = (0.015 + (curDecay / 10) * 0.06) * (dt * 60);
    var riseSpeed = 0.45;
    var rainbowPhase = (animTime * 40) % 360;
    var cycleShift = _cycle ? ((animTime * 0.15) % 1.0) : 0;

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

    ctx.save();
    if (_shake && bassHit > 0.22) {
      var shakeMag = bassHit * 4.5;
      ctx.translate((Math.random() - 0.5) * shakeMag, (Math.random() - 0.5) * shakeMag);
    }

    ctx.fillStyle = "rgb(" + bg.r + "," + bg.g + "," + bg.b + ")";
    ctx.fillRect(-8, -8, width + 16, height + 16);

    if (_bPulse && bassSmoothed > 0.05) {
      ctx.fillStyle = "rgba(" + c1.r + "," + c1.g + "," + c1.b + "," + Math.min(0.28, bassSmoothed * 0.35) + ")";
      ctx.fillRect(0, 0, width, height);
    }

    if (_strobe && bassHit > 0.65) {
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.fillRect(0, 0, width, height);
    }

    if (_glow) {
      ctx.shadowBlur = 6;
      ctx.shadowColor = "rgb(" + c1.r + "," + c1.g + "," + c1.b + ")";
    } else {
      ctx.shadowBlur = 0;
    }
"""

print("Generator core ready.")

# ========================================================
# 1. SKI - Spectrum Bars
# ========================================================
def build_spectrum_bars():
    title = "SKI - Spectrum Bars"
    desc = "High-precision audio spectrum equalizer by SKI with Solid, Segmented LED, and Rounded Neon modes, physics peak caps, floor reflections, and custom color override."
    meta = [
        '<meta property="colorMode" label="Color Theme" type="combobox" values="' + SHARED_COLOR_THEMES + '" default="SKI Signature" tooltip="Color palette theme for the visualizer" />',
        '<meta property="color1" label="Primary Color" type="color" min="0" max="360" default="#00F0FF" tooltip="Primary color for custom palette and theme color blending" />',
        '<meta property="color2" label="Secondary Color" type="color" min="0" max="360" default="#FF007F" tooltip="Secondary color for custom palette and theme color blending" />',
        '<meta property="colorTint" label="Custom Color Influence" type="number" min="0" max="100" default="45" tooltip="Blend your custom Color 1 & 2 into ANY active theme (0% = pure theme, 100% = full custom colors)" />',
        '<meta property="topperColor" label="Peak Topper Color" type="color" min="0" max="360" default="#FFFFFF" tooltip="Color of floating peak topper caps" />',
        '<meta property="bgColor" label="Background Color" type="color" min="0" max="360" default="#000000" tooltip="Background canvas color" />',
        '<meta property="barSens" label="Sound Sensitivity" type="number" min="5" max="100" default="45" tooltip="Sensitivity multiplier for incoming audio frequencies" />',
        '<meta property="volumeBoost" label="Volume Boost" type="number" min="1" max="25" default="6" tooltip="Amplification multiplier for quiet audio sources" />',
        '<meta property="decay" label="Drop Speed" type="number" min="1" max="10" default="4" tooltip="How quickly bars return to baseline" />',
        '<meta property="barCount" label="Number of Bars" type="number" min="12" max="64" default="32" tooltip="Number of frequency columns across the canvas" />',
        '<meta property="barGap" label="Bar Spacing" type="number" min="0" max="8" default="2" tooltip="Gap between adjacent bars in pixels" />',
        '<meta property="barCurve" label="Bar Render Style" type="combobox" values="Solid Block,Segmented LED,Rounded Neon" default="Solid Block" tooltip="Render style for spectrum equalizer columns" />',
        '<meta property="peakStyle" label="Peak Cap Style" type="combobox" values="Horizontal Bars,Glowing Orbs,Energy Sparks" default="Horizontal Bars" tooltip="Visual style of floating audio peak toppers" />',
        '<meta property="mirrorMode" label="Mirror from Center" type="boolean" default="1" tooltip="Symmetrically balance audio from the center outwards" />',
        '<meta property="showToppers" label="Show Peak Caps" type="boolean" default="1" tooltip="Toggle floating gravity peak topper caps" />',
        '<meta property="floorReflect" label="Floor Reflection" type="boolean" default="1" tooltip="Subtle mirrored reflection underneath the baseline" />',
        '<meta property="bassPulse" label="Bass Beat Flash" type="boolean" default="1" tooltip="Subtle background flash on heavy sub-bass hits" />',
        '<meta property="bassShake" label="Bass Screen Shake" type="boolean" default="1" tooltip="Violent screen vibration and impact shake on heavy bass drops" />',
        '<meta property="strobeMode" label="Drop Strobe Flash" type="boolean" default="0" tooltip="High-energy rave strobe flashes when audio peaks drop" />',
        '<meta property="colorCycle" label="Dynamic Color Cycle" type="boolean" default="0" tooltip="Smoothly animates and shifts colors through the spectrum over time" />',
        '<meta property="glowBloom" label="Neon Glow Bloom" type="boolean" default="1" tooltip="Renders a soft ambient glow halo around active visuals" />'
    ]

    frame = """
    var _thm = (typeof colorMode !== 'undefined') ? colorMode : 'SKI Signature';
    var _c1Hex = (typeof color1 !== 'undefined') ? color1 : '#00F0FF';
    var _c2Hex = (typeof color2 !== 'undefined') ? color2 : '#FF007F';
    var _cTint = (typeof colorTint !== 'undefined') ? Number(colorTint) : 45;
    var _topColor = (typeof topperColor !== 'undefined') ? topperColor : '#FFFFFF';
    var _bgHex = (typeof bgColor !== 'undefined') ? bgColor : '#000000';
    var _sens = (typeof barSens !== 'undefined') ? Number(barSens) : 45;
    var _boost = (typeof volumeBoost !== 'undefined') ? Number(volumeBoost) : 6;
    var _decay = (typeof decay !== 'undefined') ? Number(decay) : 4;
    var _count = (typeof barCount !== 'undefined') ? Math.min(MAX_BARS, Math.max(12, Number(barCount))) : 32;
    var _gap = (typeof barGap !== 'undefined') ? Number(barGap) : 2;
    var _curve = (typeof barCurve !== 'undefined') ? barCurve : 'Solid Block';
    var _pStyle = (typeof peakStyle !== 'undefined') ? peakStyle : 'Horizontal Bars';
    var _mirror = (typeof mirrorMode !== 'undefined') ? Boolean(Number(mirrorMode)) : true;
    var _showTop = (typeof showToppers !== 'undefined') ? Boolean(Number(showToppers)) : true;
    var _reflect = (typeof floorReflect !== 'undefined') ? Boolean(Number(floorReflect)) : true;
    var _bPulse = (typeof bassPulse !== 'undefined') ? Boolean(Number(bassPulse)) : true;
    var _shake = (typeof bassShake !== 'undefined') ? Boolean(Number(bassShake)) : true;
    var _strobe = (typeof strobeMode !== 'undefined') ? Boolean(Number(strobeMode)) : false;
    var _cycle = (typeof colorCycle !== 'undefined') ? Boolean(Number(colorCycle)) : false;
    var _glow = (typeof glowBloom !== 'undefined') ? Boolean(Number(glowBloom)) : true;

    var c1 = hexToRgb(_c1Hex);
    var c2 = hexToRgb(_c2Hex);
    var bg = hexToRgb(_bgHex);

""" + COMMON_AUDIO + """

    function drawPeakTopper(px, py, pw) {
      if (!_showTop) return;
      ctx.fillStyle = _topColor;
      if (_pStyle === "Glowing Orbs") {
        ctx.beginPath();
        ctx.arc(px + pw / 2, py, Math.max(1.5, Math.min(pw / 2, 2.5)), 0, Math.PI * 2);
        ctx.fill();
      } else if (_pStyle === "Energy Sparks") {
        ctx.fillRect(px + pw / 2 - 2, py - 1, 4, 2);
        ctx.fillRect(px + pw / 2 - 1, py - 2, 2, 4);
      } else {
        ctx.fillRect(px, py - 1, pw, 2);
      }
    }

    function drawEqualizerBar(bx, by, bw, bh, colorStr) {
      ctx.fillStyle = colorStr;
      if (_curve === "Segmented LED") {
        var segH = 4;
        var segGap = 1.5;
        var totalSteps = Math.floor(bh / (segH + segGap));
        for (var s = 0; s < totalSteps; s++) {
          var sy = by + bh - (s + 1) * (segH + segGap);
          ctx.fillRect(bx, sy, bw, segH);
        }
      } else if (_curve === "Rounded Neon") {
        var radius = Math.min(bw / 2, 4);
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(bx, by, bw, bh, [radius, radius, 0, 0]);
        } else {
          ctx.rect(bx, by, bw, bh);
        }
        ctx.fill();
      } else {
        ctx.fillRect(bx, by, bw, bh);
      }
    }

    var totalGaps = (_count - 1) * _gap;
    var barW = Math.max(1, (width - totalGaps) / _count);
    var maxH = height - 20;

    for (var i = 0; i < _count; i++) {
      var srcIdx = i;
      if (_mirror) {
        var half = _count / 2;
        srcIdx = (i < half) ? Math.floor((1 - (i / half)) * (_count - 1)) : Math.floor(((i - half) / half) * (_count - 1));
      }

      var hVal = barsData[srcIdx] * maxH;
      var pVal = peaksData[srcIdx] * maxH;
      var x = i * (barW + _gap);
      var y = height - hVal - 4;

      var color = getPaletteColor(srcIdx / _count, barsData[srcIdx], _thm, c1, c2, rainbowPhase, _cTint, cycleShift);
      drawEqualizerBar(x, y, barW, hVal, color);

      if (_reflect && hVal > 4) {
        var refH = Math.min(10, hVal * 0.25);
        ctx.fillStyle = "rgba(" + c1.r + "," + c1.g + "," + c1.b + ",0.2)";
        ctx.fillRect(x, height - 2, barW, refH);
      }

      if (pVal > 2) {
        drawPeakTopper(x, height - pVal - 6, barW);
      }
    }

    ctx.fillStyle = "rgba(" + c1.r + "," + c1.g + "," + c1.b + ",0.35)";
    ctx.fillRect(0, height - 3, width, 2);
    ctx.restore();
    ctx.shadowBlur = 0;
"""

    def thumb(draw):
        bar_count = 24
        gap = 2
        bw = (320 - (bar_count - 1) * gap) / bar_count
        for i in range(bar_count):
            h = max(8, 20 + math.sin(i * 0.3) * 60 + (1 - abs(i - 12)/12) * 55)
            x = i * (bw + gap)
            y = 160 - h
            t = i / bar_count
            r = int(0 * (1 - t) + 255 * t)
            g = int(240 * (1 - t) + 0 * t)
            b = int(255 * (1 - t) + 127 * t)
            draw.rectangle([x, y, x + bw, 160], fill=(r, g, b))
            draw.rectangle([x, y - 4, x + bw, y - 2], fill=(255, 255, 255))

    html = make_html(title, desc, meta, "", frame)
    im = make_thumbnail("Spectrum Bars", thumb)
    deploy(title + ".html", html, im)

build_spectrum_bars()

# ========================================================
# 2. SKI - Vortex 3D
# ========================================================
def build_vortex_3d():
    title = "SKI - Vortex 3D"
    desc = "Hypnotic 3D rotating polygon warp tunnel by SKI that twists, expands, and accelerates to sub-bass hits with full depth perspective and core pulsation controls."
    meta = [
        '<meta property="ringCount" label="Tunnel Rings" type="number" min="8" max="32" default="18" tooltip="Number of depth perspective rings inside the tunnel" />',
        '<meta property="ringSides" label="Ring Polygon Shape" type="combobox" values="Octagon,Hexagon,Circle,Square" default="Octagon" tooltip="Geometric shape of tunnel rings" />',
        '<meta property="rotSpeed" label="Spiral Twist Speed" type="number" min="5" max="100" default="40" tooltip="Rotation velocity of the 3D spiral vortex" />',
        '<meta property="depthWarp" label="Tunnel Depth Warp" type="number" min="10" max="100" default="50" tooltip="Perspective depth distortion intensity" />',
        '<meta property="eyeSize" label="Center Core Radius" type="number" min="2" max="25" default="8" tooltip="Radius of the central singularity reactor core" />',
        '<meta property="showRails" label="Longitudinal Tunnel Rails" type="boolean" default="1" tooltip="Draw longitudinal wireframe rails connecting tunnel rings" />',
        '<meta property="colorMode" label="Color Theme" type="combobox" values="' + SHARED_COLOR_THEMES + '" default="SKI Signature" tooltip="Color palette theme for the visualizer" />',
        '<meta property="color1" label="Primary Color" type="color" min="0" max="360" default="#00F0FF" tooltip="Primary color for custom palette and theme color blending" />',
        '<meta property="color2" label="Secondary Color" type="color" min="0" max="360" default="#FF007F" tooltip="Secondary color for custom palette and theme color blending" />',
        '<meta property="colorTint" label="Custom Color Influence" type="number" min="0" max="100" default="45" tooltip="Blend your custom Color 1 & 2 into ANY active theme (0% = pure theme, 100% = full custom colors)" />',
        '<meta property="bgColor" label="Background Color" type="color" min="0" max="360" default="#000000" tooltip="Background canvas color" />',
        '<meta property="barSens" label="Sound Sensitivity" type="number" min="5" max="100" default="45" tooltip="Sensitivity multiplier for incoming audio frequencies" />',
        '<meta property="volumeBoost" label="Volume Boost" type="number" min="1" max="25" default="6" tooltip="Amplification multiplier for quiet audio sources" />',
        '<meta property="bassShake" label="Bass Screen Shake" type="boolean" default="1" tooltip="Violent screen vibration and impact shake on heavy bass drops" />',
        '<meta property="strobeMode" label="Drop Strobe Flash" type="boolean" default="0" tooltip="High-energy rave strobe flashes when audio peaks drop" />',
        '<meta property="colorCycle" label="Dynamic Color Cycle" type="boolean" default="0" tooltip="Smoothly animates and shifts colors through the spectrum over time" />',
        '<meta property="glowBloom" label="Neon Glow Bloom" type="boolean" default="1" tooltip="Renders a soft ambient glow halo around active visuals" />'
    ]

    frame = """
    var _rings = (typeof ringCount !== 'undefined') ? Math.min(32, Math.max(8, Number(ringCount))) : 18;
    var _shape = (typeof ringSides !== 'undefined') ? ringSides : 'Octagon';
    var _rot = (typeof rotSpeed !== 'undefined') ? Number(rotSpeed) : 40;
    var _warp = (typeof depthWarp !== 'undefined') ? Number(depthWarp) : 50;
    var _eye = (typeof eyeSize !== 'undefined') ? Number(eyeSize) : 8;
    var _rails = (typeof showRails !== 'undefined') ? Boolean(Number(showRails)) : true;

    var _thm = (typeof colorMode !== 'undefined') ? colorMode : 'SKI Signature';
    var _c1Hex = (typeof color1 !== 'undefined') ? color1 : '#00F0FF';
    var _c2Hex = (typeof color2 !== 'undefined') ? color2 : '#FF007F';
    var _cTint = (typeof colorTint !== 'undefined') ? Number(colorTint) : 45;
    var _bgHex = (typeof bgColor !== 'undefined') ? bgColor : '#000000';
    var _sens = (typeof barSens !== 'undefined') ? Number(barSens) : 45;
    var _boost = (typeof volumeBoost !== 'undefined') ? Number(volumeBoost) : 6;
    var _shake = (typeof bassShake !== 'undefined') ? Boolean(Number(bassShake)) : true;
    var _strobe = (typeof strobeMode !== 'undefined') ? Boolean(Number(strobeMode)) : false;
    var _cycle = (typeof colorCycle !== 'undefined') ? Boolean(Number(colorCycle)) : false;
    var _glow = (typeof glowBloom !== 'undefined') ? Boolean(Number(glowBloom)) : true;
    var _bPulse = false;

    var c1 = hexToRgb(_c1Hex);
    var c2 = hexToRgb(_c2Hex);
    var bg = hexToRgb(_bgHex);

""" + COMMON_AUDIO + """

    var cx = width / 2;
    var cy = height / 2;
    var sides = (_shape === 'Square') ? 4 : (_shape === 'Hexagon') ? 6 : (_shape === 'Circle') ? 16 : 8;
    var vortexRot = animTime * (_rot * 0.05);

    for (var r = _rings; r >= 1; r--) {
      var z = r + (animTime * 4.0) % 1.0;
      var scale = (120 + _warp * 2) / (z + 2.0);
      var fIdx = Math.floor((r / _rings) * curCount);
      var energy = barsData[fIdx];
      var radius = scale * (12 + energy * 32 + bassSmoothed * 24);
      var rot = vortexRot + r * 0.22;

      var color = getPaletteColor(r / _rings, energy, _thm, c1, c2, rainbowPhase, _cTint, cycleShift);
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1, 3.2 - (z / _rings) * 2.0 + energy * 2.2);

      ctx.beginPath();
      for (var s = 0; s <= sides; s++) {
        var ang = rot + (s * Math.PI * 2) / sides;
        var vx = cx + Math.cos(ang) * radius;
        var vy = cy + Math.sin(ang) * (radius * 0.75);
        if (s === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.stroke();

      if (_rails && (r % 2 === 0)) {
        ctx.strokeStyle = "rgba(" + c1.r + "," + c1.g + "," + c1.b + ",0.2)";
        ctx.lineWidth = 1;
        for (var s = 0; s < sides; s += 2) {
          var ang = rot + (s * Math.PI * 2) / sides;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(ang) * radius, cy + Math.sin(ang) * (radius * 0.75));
          ctx.stroke();
        }
      }
    }

    var finalEye = _eye + bassSmoothed * 18;
    ctx.beginPath();
    ctx.arc(cx, cy, finalEye, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();

    ctx.restore();
    ctx.shadowBlur = 0;
"""

    def thumb(draw):
        cx, cy = 160, 95
        for r in range(12, 1, -1):
            rad = r * 10
            t = r / 12
            c = (int(0*(1-t) + 255*t), int(240*(1-t)), int(255*(1-t) + 127*t))
            pts = []
            for s in range(8):
                ang = s * (math.pi / 4) + r * 0.25
                pts.append((cx + math.cos(ang) * rad, cy + math.sin(ang) * (rad * 0.75)))
            draw.polygon(pts, outline=c)
        draw.ellipse([cx-8, cy-8, cx+8, cy+8], fill=(255, 255, 255))

    html = make_html(title, desc, meta, "", frame)
    im = make_thumbnail("Vortex 3D", thumb)
    deploy(title + ".html", html, im)

build_vortex_3d()

# ========================================================
# 3. SKI - Electric Lightning
# ========================================================
def build_lightning():
    title = "SKI - Electric Lightning"
    desc = "High-voltage procedural electric lightning arcs by SKI connecting audio nodes with sparks, branch jitter, and sizzling floor discharge."
    meta = [
        '<meta property="boltCount" label="Lightning Bolt Arcs" type="number" min="3" max="12" default="7" tooltip="Number of active lightning discharge columns" />',
        '<meta property="jitterAmt" label="Branch Jitter & Jaggedness" type="number" min="5" max="50" default="25" tooltip="Intensity of procedural erratic lightning branches" />',
        '<meta property="segments" label="Bolt Arc Detail" type="number" min="4" max="12" default="7" tooltip="Subdivision segments along each lightning arc" />',
        '<meta property="sparkFlare" label="Explosive Node Sparks" type="boolean" default="1" tooltip="Draw bright explosive plasma spark dots at ceiling contacts" />',
        '<meta property="floorSizzle" label="Sizzling Floor Spark Line" type="boolean" default="1" tooltip="Draw active sizzling electrical charge along bottom floor" />',
        '<meta property="colorMode" label="Color Theme" type="combobox" values="' + SHARED_COLOR_THEMES + '" default="SKI Signature" tooltip="Color palette theme for the visualizer" />',
        '<meta property="color1" label="Primary Color" type="color" min="0" max="360" default="#00F0FF" tooltip="Primary color for custom palette and theme color blending" />',
        '<meta property="color2" label="Secondary Color" type="color" min="0" max="360" default="#FF007F" tooltip="Secondary color for custom palette and theme color blending" />',
        '<meta property="colorTint" label="Custom Color Influence" type="number" min="0" max="100" default="45" tooltip="Blend your custom Color 1 & 2 into ANY active theme (0% = pure theme, 100% = full custom colors)" />',
        '<meta property="bgColor" label="Background Color" type="color" min="0" max="360" default="#000000" tooltip="Background canvas color" />',
        '<meta property="barSens" label="Sound Sensitivity" type="number" min="5" max="100" default="45" tooltip="Sensitivity multiplier for incoming audio frequencies" />',
        '<meta property="volumeBoost" label="Volume Boost" type="number" min="1" max="25" default="6" tooltip="Amplification multiplier for quiet audio sources" />',
        '<meta property="bassShake" label="Bass Screen Shake" type="boolean" default="1" tooltip="Violent screen vibration and impact shake on heavy bass drops" />',
        '<meta property="strobeMode" label="Drop Strobe Flash" type="boolean" default="0" tooltip="High-energy rave strobe flashes when audio peaks drop" />',
        '<meta property="colorCycle" label="Dynamic Color Cycle" type="boolean" default="0" tooltip="Smoothly animates and shifts colors through the spectrum over time" />',
        '<meta property="glowBloom" label="Neon Glow Bloom" type="boolean" default="1" tooltip="Renders a soft ambient glow halo around active visuals" />'
    ]

    frame = """
    var _bolts = (typeof boltCount !== 'undefined') ? Math.min(12, Math.max(3, Number(boltCount))) : 7;
    var _jitter = (typeof jitterAmt !== 'undefined') ? Number(jitterAmt) : 25;
    var _segs = (typeof segments !== 'undefined') ? Math.min(12, Math.max(4, Number(segments))) : 7;
    var _sparks = (typeof sparkFlare !== 'undefined') ? Boolean(Number(sparkFlare)) : true;
    var _sizzle = (typeof floorSizzle !== 'undefined') ? Boolean(Number(floorSizzle)) : true;

    var _thm = (typeof colorMode !== 'undefined') ? colorMode : 'SKI Signature';
    var _c1Hex = (typeof color1 !== 'undefined') ? color1 : '#00F0FF';
    var _c2Hex = (typeof color2 !== 'undefined') ? color2 : '#FF007F';
    var _cTint = (typeof colorTint !== 'undefined') ? Number(colorTint) : 45;
    var _bgHex = (typeof bgColor !== 'undefined') ? bgColor : '#000000';
    var _sens = (typeof barSens !== 'undefined') ? Number(barSens) : 45;
    var _boost = (typeof volumeBoost !== 'undefined') ? Number(volumeBoost) : 6;
    var _shake = (typeof bassShake !== 'undefined') ? Boolean(Number(bassShake)) : true;
    var _strobe = (typeof strobeMode !== 'undefined') ? Boolean(Number(strobeMode)) : false;
    var _cycle = (typeof colorCycle !== 'undefined') ? Boolean(Number(colorCycle)) : false;
    var _glow = (typeof glowBloom !== 'undefined') ? Boolean(Number(glowBloom)) : true;
    var _bPulse = false;

    var c1 = hexToRgb(_c1Hex);
    var c2 = hexToRgb(_c2Hex);
    var bg = hexToRgb(_bgHex);

""" + COMMON_AUDIO + """

    var nodeDist = width / (_bolts + 1);
    for (var n = 0; n < _bolts; n++) {
      var fIdx = Math.floor((n / _bolts) * curCount);
      var energy = barsData[fIdx];
      var x0 = (n + 1) * nodeDist;
      var y0 = height - 8;
      var x1 = x0 + Math.sin(animTime * 3 + n) * 45;
      var y1 = 15 + Math.cos(animTime * 2 + n) * 15;

      if (energy > 0.08 || bassSmoothed > 0.1) {
        var col = getPaletteColor(n / _bolts, energy, _thm, c1, c2, rainbowPhase, _cTint, cycleShift);

        var curX = x0, curY = y0;
        ctx.beginPath();
        ctx.moveTo(curX, curY);

        for (var s = 1; s <= _segs; s++) {
          var t = s / _segs;
          var targetX = x0 + (x1 - x0) * t;
          var targetY = y0 + (y1 - y0) * t;
          var jit = (Math.random() - 0.5) * (_jitter * (0.5 + energy * 1.5));
          if (s === _segs) jit = 0;
          curX = targetX + jit;
          curY = targetY;
          ctx.lineTo(curX, curY);
        }

        ctx.strokeStyle = col;
        ctx.lineWidth = 2.5 + energy * 3.0;
        ctx.stroke();

        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 1.0;
        ctx.stroke();

        if (_sparks) {
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          ctx.arc(curX, curY, 2 + energy * 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    if (_sizzle) {
      ctx.strokeStyle = "rgba(" + c1.r + "," + c1.g + "," + c1.b + ",0.5)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, height - 6);
      ctx.lineTo(width, height - 6);
      ctx.stroke();
    }

    ctx.restore();
    ctx.shadowBlur = 0;
"""

    def thumb(draw):
        for b in range(5):
            x = 40 + b * 60
            pts = [(x, 160)]
            cx, cy = x, 160
            for s in range(5):
                cx += (s % 2 * 2 - 1) * 14
                cy -= 28
                pts.append((cx, cy))
            draw.line(pts, fill=(0, 240, 255), width=3)
            draw.line(pts, fill=(255, 255, 255), width=1)
            draw.ellipse([cx-4, cy-4, cx+4, cy+4], fill=(255, 255, 255))

    html = make_html(title, desc, meta, "", frame)
    im = make_thumbnail("Electric Lightning", thumb)
    deploy(title + ".html", html, im)

build_lightning()

# ========================================================
# 4. SKI - Laser Rave Show
# ========================================================
def build_laser_rave():
    title = "SKI - Laser Rave Show"
    desc = "Concert stage moving head laser beams by SKI with dynamic sweeping, high-intensity laser cores, floor impact splash flares, and bass drop strobes."
    meta = [
        '<meta property="laserCount" label="Moving Laser Beams" type="number" min="2" max="10" default="6" tooltip="Number of moving stage laser projector heads" />',
        '<meta property="sweepWidth" label="Laser Sweep Range" type="number" min="10" max="100" default="65" tooltip="Angular coverage of laser sweeps across the room" />',
        '<meta property="sweepSpeed" label="Sweep Motion Speed" type="number" min="5" max="100" default="40" tooltip="Oscillation speed of the moving laser heads" />',
        '<meta property="beamWidth" label="Laser Beam Width" type="number" min="1" max="10" default="4" tooltip="Thickness of the glowing atmospheric laser cone" />',
        '<meta property="floorSplash" label="Floor Impact Reflections" type="boolean" default="1" tooltip="Draw glowing laser contact reflections on the floor" />',
        '<meta property="raveStrobe" label="Bass Drop Laser Strobe" type="boolean" default="1" tooltip="Strobe laser intensity on massive sub-bass hits" />',
        '<meta property="colorMode" label="Color Theme" type="combobox" values="' + SHARED_COLOR_THEMES + '" default="SKI Signature" tooltip="Color palette theme for the visualizer" />',
        '<meta property="color1" label="Primary Color" type="color" min="0" max="360" default="#00F0FF" tooltip="Primary color for custom palette and theme color blending" />',
        '<meta property="color2" label="Secondary Color" type="color" min="0" max="360" default="#FF007F" tooltip="Secondary color for custom palette and theme color blending" />',
        '<meta property="colorTint" label="Custom Color Influence" type="number" min="0" max="100" default="45" tooltip="Blend your custom Color 1 & 2 into ANY active theme (0% = pure theme, 100% = full custom colors)" />',
        '<meta property="bgColor" label="Background Color" type="color" min="0" max="360" default="#000000" tooltip="Background canvas color" />',
        '<meta property="barSens" label="Sound Sensitivity" type="number" min="5" max="100" default="45" tooltip="Sensitivity multiplier for incoming audio frequencies" />',
        '<meta property="volumeBoost" label="Volume Boost" type="number" min="1" max="25" default="6" tooltip="Amplification multiplier for quiet audio sources" />',
        '<meta property="colorCycle" label="Dynamic Color Cycle" type="boolean" default="0" tooltip="Smoothly animates and shifts colors through the spectrum over time" />',
        '<meta property="glowBloom" label="Neon Glow Bloom" type="boolean" default="1" tooltip="Renders a soft ambient glow halo around active visuals" />'
    ]

    frame = """
    var _lasers = (typeof laserCount !== 'undefined') ? Math.min(10, Math.max(2, Number(laserCount))) : 6;
    var _sweep = (typeof sweepWidth !== 'undefined') ? Number(sweepWidth) : 65;
    var _spd = (typeof sweepSpeed !== 'undefined') ? Number(sweepSpeed) : 40;
    var _bW = (typeof beamWidth !== 'undefined') ? Number(beamWidth) : 4;
    var _splash = (typeof floorSplash !== 'undefined') ? Boolean(Number(floorSplash)) : true;
    var _strobe = (typeof raveStrobe !== 'undefined') ? Boolean(Number(raveStrobe)) : true;

    var _thm = (typeof colorMode !== 'undefined') ? colorMode : 'SKI Signature';
    var _c1Hex = (typeof color1 !== 'undefined') ? color1 : '#00F0FF';
    var _c2Hex = (typeof color2 !== 'undefined') ? color2 : '#FF007F';
    var _cTint = (typeof colorTint !== 'undefined') ? Number(colorTint) : 45;
    var _bgHex = (typeof bgColor !== 'undefined') ? bgColor : '#000000';
    var _sens = (typeof barSens !== 'undefined') ? Number(barSens) : 45;
    var _boost = (typeof volumeBoost !== 'undefined') ? Number(volumeBoost) : 6;
    var _cycle = (typeof colorCycle !== 'undefined') ? Boolean(Number(colorCycle)) : false;
    var _glow = (typeof glowBloom !== 'undefined') ? Boolean(Number(glowBloom)) : true;
    var _shake = false;
    var _bPulse = false;

    var c1 = hexToRgb(_c1Hex);
    var c2 = hexToRgb(_c2Hex);
    var bg = hexToRgb(_bgHex);

""" + COMMON_AUDIO + """

    var sweepMul = (_spd / 30);
    var sweepAmp = (_sweep / 100) * 1.3;

    for (var l = 0; l < _lasers; l++) {
      var fIdx = Math.floor((l / _lasers) * curCount);
      var energy = barsData[fIdx];
      var emitX = (l + 0.5) * (width / _lasers);
      var emitY = 0;

      var angle = Math.sin(animTime * sweepMul * (1 + l * 0.25) + l * 1.3) * sweepAmp;
      var targetX = emitX + Math.tan(angle) * height;
      var targetY = height;

      var col = getPaletteColor(l / _lasers, energy, _thm, c1, c2, rainbowPhase, _cTint, cycleShift);

      ctx.strokeStyle = col;
      ctx.lineWidth = _bW + energy * 5.0 + bassSmoothed * 4.0;
      ctx.globalAlpha = 0.5 + energy * 0.5;
      ctx.beginPath();
      ctx.moveTo(emitX, emitY);
      ctx.lineTo(targetX, targetY);
      ctx.stroke();

      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = 1.0;
      ctx.beginPath();
      ctx.moveTo(emitX, emitY);
      ctx.lineTo(targetX, targetY);
      ctx.stroke();

      if (_splash && targetX >= 0 && targetX <= width) {
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.ellipse(targetX, height - 2, 8 + energy * 14, 2.5 + energy * 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1.0;

    ctx.restore();
    ctx.shadowBlur = 0;
"""

    def thumb(draw):
        for l in range(5):
            ex = 30 + l * 65
            tx = 160 + (l - 2) * 50
            draw.line([(ex, 0), (tx, 160)], fill=(255, 0, 127), width=4)
            draw.line([(ex, 0), (tx, 160)], fill=(255, 255, 255), width=1)
            draw.ellipse([tx-8, 158, tx+8, 162], fill=(0, 240, 255))

    html = make_html(title, desc, meta, "", frame)
    im = make_thumbnail("Laser Rave", thumb)
    deploy(title + ".html", html, im)

build_laser_rave()

# ========================================================
# 5. SKI - Cyber Rain
# ========================================================
def build_cyber_rain():
    title = "SKI - Cyber Rain"
    desc = "Matrix cyber rain visualizer by SKI with audio-reactive raindrop fall velocity, drop density, floor splash ripples, and custom color override."
    meta = [
        '<meta property="rainCount" label="Raindrop Density" type="number" min="16" max="96" default="48" tooltip="Number of active falling cyber raindrops" />',
        '<meta property="fallSpeed" label="Rain Fall Speed" type="number" min="5" max="60" default="25" tooltip="Base falling velocity of raindrops" />',
        '<meta property="dropLength" label="Raindrop Trail Length" type="number" min="6" max="30" default="16" tooltip="Length of the vertical falling streaks" />',
        '<meta property="splashRipples" label="Floor Splash Ripples" type="boolean" default="1" tooltip="Draw glowing splash rings when raindrops hit the floor" />',
        '<meta property="colorMode" label="Color Theme" type="combobox" values="' + SHARED_COLOR_THEMES + '" default="SKI Signature" tooltip="Color palette theme for the visualizer" />',
        '<meta property="color1" label="Primary Color" type="color" min="0" max="360" default="#00F0FF" tooltip="Primary color for custom palette and theme color blending" />',
        '<meta property="color2" label="Secondary Color" type="color" min="0" max="360" default="#FF007F" tooltip="Secondary color for custom palette and theme color blending" />',
        '<meta property="colorTint" label="Custom Color Influence" type="number" min="0" max="100" default="45" tooltip="Blend your custom Color 1 & 2 into ANY active theme (0% = pure theme, 100% = full custom colors)" />',
        '<meta property="bgColor" label="Background Color" type="color" min="0" max="360" default="#000000" tooltip="Background canvas color" />',
        '<meta property="barSens" label="Sound Sensitivity" type="number" min="5" max="100" default="45" tooltip="Sensitivity multiplier for incoming audio frequencies" />',
        '<meta property="volumeBoost" label="Volume Boost" type="number" min="1" max="25" default="6" tooltip="Amplification multiplier for quiet audio sources" />',
        '<meta property="bassPulse" label="Bass Beat Flash" type="boolean" default="1" tooltip="Subtle background flash on heavy sub-bass hits" />',
        '<meta property="bassShake" label="Bass Screen Shake" type="boolean" default="1" tooltip="Violent screen vibration and impact shake on heavy bass drops" />',
        '<meta property="colorCycle" label="Dynamic Color Cycle" type="boolean" default="0" tooltip="Smoothly animates and shifts colors through the spectrum over time" />',
        '<meta property="glowBloom" label="Neon Glow Bloom" type="boolean" default="1" tooltip="Renders a soft ambient glow halo around active visuals" />'
    ]

    init = """
  var rainDrops = [];
  var MAX_RAIN = 96;
  for (var r = 0; r < MAX_RAIN; r++) {
    rainDrops.push({
      x: Math.random() * width,
      y: Math.random() * height,
      speed: 1.2 + Math.random() * 2.8,
      len: 8 + Math.random() * 16,
      fIdx: Math.floor(Math.random() * MAX_BARS)
    });
  }
"""

    frame = """
    var _count = (typeof rainCount !== 'undefined') ? Math.min(96, Math.max(16, Number(rainCount))) : 48;
    var _spd = (typeof fallSpeed !== 'undefined') ? Number(fallSpeed) : 25;
    var _len = (typeof dropLength !== 'undefined') ? Number(dropLength) : 16;
    var _splash = (typeof splashRipples !== 'undefined') ? Boolean(Number(splashRipples)) : true;

    var _thm = (typeof colorMode !== 'undefined') ? colorMode : 'SKI Signature';
    var _c1Hex = (typeof color1 !== 'undefined') ? color1 : '#00F0FF';
    var _c2Hex = (typeof color2 !== 'undefined') ? color2 : '#FF007F';
    var _cTint = (typeof colorTint !== 'undefined') ? Number(colorTint) : 45;
    var _bgHex = (typeof bgColor !== 'undefined') ? bgColor : '#000000';
    var _sens = (typeof barSens !== 'undefined') ? Number(barSens) : 45;
    var _boost = (typeof volumeBoost !== 'undefined') ? Number(volumeBoost) : 6;
    var _bPulse = (typeof bassPulse !== 'undefined') ? Boolean(Number(bassPulse)) : true;
    var _shake = (typeof bassShake !== 'undefined') ? Boolean(Number(bassShake)) : true;
    var _cycle = (typeof colorCycle !== 'undefined') ? Boolean(Number(colorCycle)) : false;
    var _glow = (typeof glowBloom !== 'undefined') ? Boolean(Number(glowBloom)) : true;
    var _strobe = false;

    var c1 = hexToRgb(_c1Hex);
    var c2 = hexToRgb(_c2Hex);
    var bg = hexToRgb(_bgHex);

""" + COMMON_AUDIO + """

    var speedMod = (_spd / 20);
    for (var r = 0; r < _count; r++) {
      var p = rainDrops[r];
      var fIndex = p.fIdx % curCount;
      var energy = barsData[fIndex];

      p.y += p.speed * (1 + energy * 3.8 + bassSmoothed * 2.0) * speedMod;
      if (p.y > height + _len) {
        p.y = -_len;
        p.x = Math.random() * width;
        p.fIdx = Math.floor(Math.random() * curCount);
      }

      var col = getPaletteColor(p.x / width, energy, _thm, c1, c2, rainbowPhase, _cTint, cycleShift);
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.6 + energy * 2.0;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x, p.y + _len * (1 + energy * 1.4));
      ctx.stroke();

      if (_splash && p.y >= height - 8 && energy > 0.35) {
        ctx.strokeStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.ellipse(p.x, height - 2, 6 * energy, 2 * energy, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.restore();
    ctx.shadowBlur = 0;
"""

    def thumb(draw):
        for r in range(25):
            x = 10 + r * 12
            y = 20 + (r * 17) % 120
            draw.line([(x, y), (x, y + 16)], fill=(0, 240, 255), width=2)
            if y > 100:
                draw.ellipse([x-4, 158, x+4, 162], outline=(255, 255, 255))

    html = make_html(title, desc, meta, init, frame)
    im = make_thumbnail("Cyber Rain", thumb)
    deploy(title + ".html", html, im)

build_cyber_rain()

# ========================================================
# 6. SKI - Plasma Firestorm
# ========================================================
def build_firestorm():
    title = "SKI - Plasma Firestorm"
    desc = "Fluid chaotic plasma flame visualizer by SKI with harmonic wave layers, rising audio-reactive embers, and intense sub-bass flame surges."
    meta = [
        '<meta property="plasmaLayers" label="Plasma Flame Layers" type="number" min="1" max="4" default="3" tooltip="Number of overlapping harmonic plasma flame layers" />',
        '<meta property="flameHeight" label="Flame Surge Height" type="number" min="20" max="100" default="70" tooltip="Height scaling multiplier of rising flames" />',
        '<meta property="turbulence" label="Harmonic Turbulence" type="number" min="5" max="60" default="30" tooltip="Frequency and chaos of fluid plasma waves" />',
        '<meta property="emberCount" label="Rising Ember Sparks" type="number" min="10" max="60" default="36" tooltip="Number of floating embers rising from the fire" />',
        '<meta property="emberSpeed" label="Ember Float Speed" type="number" min="5" max="50" default="20" tooltip="Upward velocity of floating sparks" />',
        '<meta property="colorMode" label="Color Theme" type="combobox" values="' + SHARED_COLOR_THEMES + '" default="SKI Signature" tooltip="Color palette theme for the visualizer" />',
        '<meta property="color1" label="Primary Color" type="color" min="0" max="360" default="#00F0FF" tooltip="Primary color for custom palette and theme color blending" />',
        '<meta property="color2" label="Secondary Color" type="color" min="0" max="360" default="#FF007F" tooltip="Secondary color for custom palette and theme color blending" />',
        '<meta property="colorTint" label="Custom Color Influence" type="number" min="0" max="100" default="45" tooltip="Blend your custom Color 1 & 2 into ANY active theme (0% = pure theme, 100% = full custom colors)" />',
        '<meta property="bgColor" label="Background Color" type="color" min="0" max="360" default="#000000" tooltip="Background canvas color" />',
        '<meta property="barSens" label="Sound Sensitivity" type="number" min="5" max="100" default="45" tooltip="Sensitivity multiplier for incoming audio frequencies" />',
        '<meta property="volumeBoost" label="Volume Boost" type="number" min="1" max="25" default="6" tooltip="Amplification multiplier for quiet audio sources" />',
        '<meta property="bassPulse" label="Bass Beat Flash" type="boolean" default="1" tooltip="Subtle background flash on heavy sub-bass hits" />',
        '<meta property="bassShake" label="Bass Screen Shake" type="boolean" default="1" tooltip="Violent screen vibration and impact shake on heavy bass drops" />',
        '<meta property="colorCycle" label="Dynamic Color Cycle" type="boolean" default="0" tooltip="Smoothly animates and shifts colors through the spectrum over time" />',
        '<meta property="glowBloom" label="Neon Glow Bloom" type="boolean" default="1" tooltip="Renders a soft ambient glow halo around active visuals" />'
    ]

    init = """
  var embers = [];
  var MAX_EMBERS = 60;
  for (var eb = 0; eb < MAX_EMBERS; eb++) {
    embers.push({
      x: Math.random() * width,
      y: height + Math.random() * 40,
      vx: (Math.random() - 0.5) * 1.5,
      vy: 1.5 + Math.random() * 3.5,
      size: 1.5 + Math.random() * 3.0,
      fIdx: Math.floor(Math.random() * MAX_BARS)
    });
  }
"""

    frame = """
    var _layers = (typeof plasmaLayers !== 'undefined') ? Math.min(4, Math.max(1, Number(plasmaLayers))) : 3;
    var _hScale = (typeof flameHeight !== 'undefined') ? (Number(flameHeight) / 100) : 0.7;
    var _turb = (typeof turbulence !== 'undefined') ? Number(turbulence) : 30;
    var _embers = (typeof emberCount !== 'undefined') ? Math.min(60, Math.max(10, Number(emberCount))) : 36;
    var _eSpd = (typeof emberSpeed !== 'undefined') ? Number(emberSpeed) : 20;

    var _thm = (typeof colorMode !== 'undefined') ? colorMode : 'SKI Signature';
    var _c1Hex = (typeof color1 !== 'undefined') ? color1 : '#00F0FF';
    var _c2Hex = (typeof color2 !== 'undefined') ? color2 : '#FF007F';
    var _cTint = (typeof colorTint !== 'undefined') ? Number(colorTint) : 45;
    var _bgHex = (typeof bgColor !== 'undefined') ? bgColor : '#000000';
    var _sens = (typeof barSens !== 'undefined') ? Number(barSens) : 45;
    var _boost = (typeof volumeBoost !== 'undefined') ? Number(volumeBoost) : 6;
    var _bPulse = (typeof bassPulse !== 'undefined') ? Boolean(Number(bassPulse)) : true;
    var _shake = (typeof bassShake !== 'undefined') ? Boolean(Number(bassShake)) : true;
    var _cycle = (typeof colorCycle !== 'undefined') ? Boolean(Number(colorCycle)) : false;
    var _glow = (typeof glowBloom !== 'undefined') ? Boolean(Number(glowBloom)) : true;
    var _strobe = false;

    var c1 = hexToRgb(_c1Hex);
    var c2 = hexToRgb(_c2Hex);
    var bg = hexToRgb(_bgHex);

""" + COMMON_AUDIO + """

    var waveSteps = 32;
    var wStep = width / waveSteps;
    var turbMul = (_turb / 30);

    for (var layer = 0; layer < _layers; layer++) {
      ctx.beginPath();
      ctx.moveTo(0, height);

      for (var step = 0; step <= waveSteps; step++) {
        var fIdx = Math.floor((step / waveSteps) * curCount);
        var energy = barsData[fIdx];
        var px = step * wStep;
        var py = (height - 12) - energy * (height * _hScale)
          + Math.sin(px * 0.04 * turbMul + animTime * 4 + layer) * (12 + bassSmoothed * 16)
          + Math.cos(px * 0.08 * turbMul - animTime * 3) * 8;
        ctx.lineTo(px, py);
      }
      ctx.lineTo(width, height);
      ctx.closePath();

      var layerAlpha = (layer === 0) ? 0.35 : (layer === 1) ? 0.5 : 0.75;
      var grad = ctx.createLinearGradient(0, height, 0, 0);
      grad.addColorStop(0, getPaletteColor(layer * 0.3, 0.4, _thm, c1, c2, rainbowPhase, _cTint, cycleShift));
      grad.addColorStop(1, getPaletteColor(0.8, 0.95, _thm, c1, c2, rainbowPhase, _cTint, cycleShift));
      ctx.fillStyle = grad;
      ctx.globalAlpha = layerAlpha;
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    var spdMod = (_eSpd / 20);
    for (var eb = 0; eb < _embers; eb++) {
      var e = embers[eb];
      var fIndex = e.fIdx % curCount;
      var energy = barsData[fIndex];

      e.y -= e.vy * (1 + energy * 2.5 + bassSmoothed * 2.5) * spdMod;
      e.x += e.vx + Math.sin(animTime * 4 + e.y * 0.05) * 1.5;

      if (e.y < 0) {
        e.y = height + Math.random() * 20;
        e.x = Math.random() * width;
        e.fIdx = Math.floor(Math.random() * curCount);
      }

      var col = getPaletteColor(e.x / width, energy, _thm, c1, c2, rainbowPhase, _cTint, cycleShift);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size * (0.8 + energy * 1.2), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    ctx.shadowBlur = 0;
"""

    def thumb(draw):
        pts = [(0, 160)]
        for x in range(0, 321, 20):
            y = 80 + math.sin(x * 0.05) * 25
            pts.append((x, y))
        pts.append((320, 160))
        draw.polygon(pts, fill=(255, 60, 0))
        pts2 = [(0, 160)]
        for x in range(0, 321, 20):
            y = 110 + math.cos(x * 0.06) * 20
            pts2.append((x, y))
        pts2.append((320, 160))
        draw.polygon(pts2, fill=(255, 200, 0))

    html = make_html(title, desc, meta, init, frame)
    im = make_thumbnail("Plasma Firestorm", thumb)
    deploy(title + ".html", html, im)

build_firestorm()

# ========================================================
# 7. SKI - Audio Starfield
# ========================================================
def build_starfield():
    title = "SKI - Audio Starfield"
    desc = "3D warp speed space starfield by SKI with audio-reactive hyperspace warp velocity, star density, tunnel perspective depth, and bass flares."
    meta = [
        '<meta property="starCount" label="Starfield Density" type="number" min="30" max="150" default="70" tooltip="Number of 3D stars flying past camera" />',
        '<meta property="warpSpeed" label="Hyperspace Warp Velocity" type="number" min="10" max="100" default="45" tooltip="Base forward warp speed multiplier" />',
        '<meta property="fieldFov" label="Field Perspective Depth" type="number" min="50" max="250" default="160" tooltip="Field of view depth perspective multiplier" />',
        '<meta property="starFlare" label="Bass Drop Star Flares" type="boolean" default="1" tooltip="Draw bright flares on stars when heavy bass drops" />',
        '<meta property="colorMode" label="Color Theme" type="combobox" values="' + SHARED_COLOR_THEMES + '" default="SKI Signature" tooltip="Color palette theme for the visualizer" />',
        '<meta property="color1" label="Primary Color" type="color" min="0" max="360" default="#00F0FF" tooltip="Primary color for custom palette and theme color blending" />',
        '<meta property="color2" label="Secondary Color" type="color" min="0" max="360" default="#FF007F" tooltip="Secondary color for custom palette and theme color blending" />',
        '<meta property="colorTint" label="Custom Color Influence" type="number" min="0" max="100" default="45" tooltip="Blend your custom Color 1 & 2 into ANY active theme (0% = pure theme, 100% = full custom colors)" />',
        '<meta property="bgColor" label="Background Color" type="color" min="0" max="360" default="#000000" tooltip="Background canvas color" />',
        '<meta property="barSens" label="Sound Sensitivity" type="number" min="5" max="100" default="45" tooltip="Sensitivity multiplier for incoming audio frequencies" />',
        '<meta property="volumeBoost" label="Volume Boost" type="number" min="1" max="25" default="6" tooltip="Amplification multiplier for quiet audio sources" />',
        '<meta property="bassShake" label="Bass Screen Shake" type="boolean" default="1" tooltip="Violent screen vibration and impact shake on heavy bass drops" />',
        '<meta property="strobeMode" label="Drop Strobe Flash" type="boolean" default="0" tooltip="High-energy rave strobe flashes when audio peaks drop" />',
        '<meta property="colorCycle" label="Dynamic Color Cycle" type="boolean" default="0" tooltip="Smoothly animates and shifts colors through the spectrum over time" />',
        '<meta property="glowBloom" label="Neon Glow Bloom" type="boolean" default="1" tooltip="Renders a soft ambient glow halo around active visuals" />'
    ]

    init = """
  var stars = [];
  var MAX_STARS = 150;
  for (var s = 0; s < MAX_STARS; s++) {
    stars.push({
      x: (Math.random() - 0.5) * 400,
      y: (Math.random() - 0.5) * 300,
      z: 1 + Math.random() * 300,
      pz: 300,
      fIdx: Math.floor(Math.random() * MAX_BARS)
    });
  }
"""

    frame = """
    var _stars = (typeof starCount !== 'undefined') ? Math.min(150, Math.max(30, Number(starCount))) : 70;
    var _spd = (typeof warpSpeed !== 'undefined') ? Number(warpSpeed) : 45;
    var _fov = (typeof fieldFov !== 'undefined') ? Number(fieldFov) : 160;
    var _flare = (typeof starFlare !== 'undefined') ? Boolean(Number(starFlare)) : true;

    var _thm = (typeof colorMode !== 'undefined') ? colorMode : 'SKI Signature';
    var _c1Hex = (typeof color1 !== 'undefined') ? color1 : '#00F0FF';
    var _c2Hex = (typeof color2 !== 'undefined') ? color2 : '#FF007F';
    var _cTint = (typeof colorTint !== 'undefined') ? Number(colorTint) : 45;
    var _bgHex = (typeof bgColor !== 'undefined') ? bgColor : '#000000';
    var _sens = (typeof barSens !== 'undefined') ? Number(barSens) : 45;
    var _boost = (typeof volumeBoost !== 'undefined') ? Number(volumeBoost) : 6;
    var _shake = (typeof bassShake !== 'undefined') ? Boolean(Number(bassShake)) : true;
    var _strobe = (typeof strobeMode !== 'undefined') ? Boolean(Number(strobeMode)) : false;
    var _cycle = (typeof colorCycle !== 'undefined') ? Boolean(Number(colorCycle)) : false;
    var _glow = (typeof glowBloom !== 'undefined') ? Boolean(Number(glowBloom)) : true;
    var _bPulse = false;

    var c1 = hexToRgb(_c1Hex);
    var c2 = hexToRgb(_c2Hex);
    var bg = hexToRgb(_bgHex);

""" + COMMON_AUDIO + """

    var cx = width / 2;
    var cy = height / 2;
    var warpVelocity = (30 + _spd * 2 + bassSmoothed * 300);

    for (var s = 0; s < _stars; s++) {
      var st = stars[s];
      var fIndex = st.fIdx % curCount;
      var energy = barsData[fIndex];

      st.pz = st.z;
      st.z -= (warpVelocity * dt) * (1 + energy * 2);

      if (st.z <= 2) {
        st.z = 300;
        st.pz = 300;
        st.x = (Math.random() - 0.5) * 400;
        st.y = (Math.random() - 0.5) * 300;
        st.fIdx = Math.floor(Math.random() * curCount);
      }

      var px = cx + (st.x / st.z) * _fov;
      var py = cy + (st.y / st.z) * (_fov * 0.625);
      var prevX = cx + (st.x / st.pz) * _fov;
      var prevY = cy + (st.y / st.pz) * (_fov * 0.625);

      if (px >= 0 && px < width && py >= 0 && py < height) {
        var normDist = Math.min(1.0, Math.sqrt(st.x * st.x + st.y * st.y) / 250);
        var col = getPaletteColor(normDist, energy, _thm, c1, c2, rainbowPhase, _cTint, cycleShift);

        ctx.strokeStyle = col;
        ctx.lineWidth = 1 + (1 - st.z / 300) * (2 + energy * 3);
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(px, py);
        ctx.stroke();

        if (_flare && energy > 0.4 && st.z < 100) {
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          ctx.arc(px, py, 2 + energy * 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    ctx.restore();
    ctx.shadowBlur = 0;
"""

    def thumb(draw):
        cx, cy = 160, 95
        for s in range(35):
            ang = s * 0.2
            r = 15 + (s * 5)
            x = cx + math.cos(ang) * r
            y = cy + math.sin(ang) * (r * 0.6)
            px = cx + math.cos(ang) * (r * 0.7)
            py = cy + math.sin(ang) * (r * 0.4)
            draw.line([(px, py), (x, y)], fill=(0, 240, 255), width=2)
            draw.ellipse([x-2, y-2, x+2, y+2], fill=(255, 255, 255))

    html = make_html(title, desc, meta, init, frame)
    im = make_thumbnail("Audio Starfield", thumb)
    deploy(title + ".html", html, im)

build_starfield()

# ========================================================
# 8. SKI - Bass Shockwave
# ========================================================
def build_shockwave():
    title = "SKI - Bass Shockwave"
    desc = "High-energy bass reactor visualizer by SKI with expanding shockwave blast rings, radiating equalizer spikes, and central pulsating bass orb."
    meta = [
        '<meta property="maxRings" label="Max Concurrent Rings" type="number" min="1" max="8" default="4" tooltip="Maximum number of simultaneous active shockwaves" />',
        '<meta property="ringSpeed" label="Shockwave Expansion Speed" type="number" min="50" max="250" default="140" tooltip="Velocity of expanding sound rings" />',
        '<meta property="ringWidth" label="Ring Line Thickness" type="number" min="1" max="8" default="3" tooltip="Stroke thickness of expanding shockwave rings" />',
        '<meta property="spikeCount" label="Radiating Equalizer Spikes" type="number" min="12" max="48" default="28" tooltip="Number of equalizer spikes around central core" />',
        '<meta property="orbRadius" label="Central Reactor Orb Size" type="number" min="10" max="40" default="22" tooltip="Base radius of central pulsating orb" />',
        '<meta property="colorMode" label="Color Theme" type="combobox" values="' + SHARED_COLOR_THEMES + '" default="SKI Signature" tooltip="Color palette theme for the visualizer" />',
        '<meta property="color1" label="Primary Color" type="color" min="0" max="360" default="#00F0FF" tooltip="Primary color for custom palette and theme color blending" />',
        '<meta property="color2" label="Secondary Color" type="color" min="0" max="360" default="#FF007F" tooltip="Secondary color for custom palette and theme color blending" />',
        '<meta property="colorTint" label="Custom Color Influence" type="number" min="0" max="100" default="45" tooltip="Blend your custom Color 1 & 2 into ANY active theme (0% = pure theme, 100% = full custom colors)" />',
        '<meta property="bgColor" label="Background Color" type="color" min="0" max="360" default="#000000" tooltip="Background canvas color" />',
        '<meta property="barSens" label="Sound Sensitivity" type="number" min="5" max="100" default="45" tooltip="Sensitivity multiplier for incoming audio frequencies" />',
        '<meta property="volumeBoost" label="Volume Boost" type="number" min="1" max="25" default="6" tooltip="Amplification multiplier for quiet audio sources" />',
        '<meta property="bassShake" label="Bass Screen Shake" type="boolean" default="1" tooltip="Violent screen vibration and impact shake on heavy bass drops" />',
        '<meta property="strobeMode" label="Drop Strobe Flash" type="boolean" default="0" tooltip="High-energy rave strobe flashes when audio peaks drop" />',
        '<meta property="colorCycle" label="Dynamic Color Cycle" type="boolean" default="0" tooltip="Smoothly animates and shifts colors through the spectrum over time" />',
        '<meta property="glowBloom" label="Neon Glow Bloom" type="boolean" default="1" tooltip="Renders a soft ambient glow halo around active visuals" />'
    ]

    init = """
  var shockwaves = [];
"""

    frame = """
    var _mRings = (typeof maxRings !== 'undefined') ? Math.min(8, Math.max(1, Number(maxRings))) : 4;
    var _rSpd = (typeof ringSpeed !== 'undefined') ? Number(ringSpeed) : 140;
    var _rW = (typeof ringWidth !== 'undefined') ? Number(ringWidth) : 3;
    var _spikes = (typeof spikeCount !== 'undefined') ? Math.min(48, Math.max(12, Number(spikeCount))) : 28;
    var _baseOrb = (typeof orbRadius !== 'undefined') ? Number(orbRadius) : 22;

    var _thm = (typeof colorMode !== 'undefined') ? colorMode : 'SKI Signature';
    var _c1Hex = (typeof color1 !== 'undefined') ? color1 : '#00F0FF';
    var _c2Hex = (typeof color2 !== 'undefined') ? color2 : '#FF007F';
    var _cTint = (typeof colorTint !== 'undefined') ? Number(colorTint) : 45;
    var _bgHex = (typeof bgColor !== 'undefined') ? bgColor : '#000000';
    var _sens = (typeof barSens !== 'undefined') ? Number(barSens) : 45;
    var _boost = (typeof volumeBoost !== 'undefined') ? Number(volumeBoost) : 6;
    var _shake = (typeof bassShake !== 'undefined') ? Boolean(Number(bassShake)) : true;
    var _strobe = (typeof strobeMode !== 'undefined') ? Boolean(Number(strobeMode)) : false;
    var _cycle = (typeof colorCycle !== 'undefined') ? Boolean(Number(colorCycle)) : false;
    var _glow = (typeof glowBloom !== 'undefined') ? Boolean(Number(glowBloom)) : true;
    var _bPulse = false;

    var c1 = hexToRgb(_c1Hex);
    var c2 = hexToRgb(_c2Hex);
    var bg = hexToRgb(_bgHex);

""" + COMMON_AUDIO + """

    var cx = width / 2;
    var cy = height / 2;

    if (bassHit > 0.4 && shockwaves.length < _mRings && (shockwaves.length === 0 || shockwaves[shockwaves.length - 1].r > 25)) {
      shockwaves.push({ r: 5, maxR: 180, alpha: 1.0, speed: _rSpd + bassHit * 80 });
    }

    for (var w = shockwaves.length - 1; w >= 0; w--) {
      var sw = shockwaves[w];
      sw.r += sw.speed * dt;
      sw.alpha -= dt * 1.5;

      if (sw.alpha <= 0 || sw.r >= sw.maxR) {
        shockwaves.splice(w, 1);
        continue;
      }

      var col = getPaletteColor(sw.r / sw.maxR, 0.8, _thm, c1, c2, rainbowPhase, _cTint, cycleShift);
      ctx.strokeStyle = col;
      ctx.lineWidth = _rW * sw.alpha;
      ctx.beginPath();
      ctx.arc(cx, cy, sw.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    var finalOrb = _baseOrb + bassSmoothed * 24;
    ctx.beginPath();
    ctx.arc(cx, cy, finalOrb, 0, Math.PI * 2);
    ctx.fillStyle = getPaletteColor(0.5, 0.8, _thm, c1, c2, rainbowPhase, _cTint, cycleShift);
    ctx.fill();

    var angStep = (Math.PI * 2) / _spikes;
    for (var k = 0; k < _spikes; k++) {
      var ang = k * angStep;
      var srcIdx = Math.floor((k / _spikes) * curCount);
      var spikeLen = barsData[srcIdx] * 42;
      var x1 = cx + Math.cos(ang) * (finalOrb + 4);
      var y1 = cy + Math.sin(ang) * (finalOrb + 4);
      var x2 = cx + Math.cos(ang) * (finalOrb + 4 + spikeLen);
      var y2 = cy + Math.sin(ang) * (finalOrb + 4 + spikeLen);

      ctx.strokeStyle = getPaletteColor(k / _spikes, barsData[srcIdx], _thm, c1, c2, rainbowPhase, _cTint, cycleShift);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    ctx.restore();
    ctx.shadowBlur = 0;
"""

    def thumb(draw):
        cx, cy = 160, 95
        draw.ellipse([cx-40, cy-40, cx+40, cy+40], outline=(0, 240, 255), width=2)
        draw.ellipse([cx-65, cy-65, cx+65, cy+65], outline=(255, 0, 127), width=3)
        draw.ellipse([cx-22, cy-22, cx+22, cy+22], fill=(255, 255, 255))
        for a in range(16):
            ang = a * (math.pi / 8)
            x1 = cx + math.cos(ang) * 26
            y1 = cy + math.sin(ang) * 26
            x2 = cx + math.cos(ang) * 48
            y2 = cy + math.sin(ang) * 48
            draw.line([(x1, y1), (x2, y2)], fill=(0, 240, 255), width=2)

    html = make_html(title, desc, meta, init, frame)
    im = make_thumbnail("Bass Shockwave", thumb)
    deploy(title + ".html", html, im)

build_shockwave()

# ========================================================
# 9. SKI - Radial Pulse
# ========================================================
def build_radial_pulse():
    title = "SKI - Radial Pulse"
    desc = "360-degree circular audio reactor by SKI with radial spokes, center reactor core, spoke thickness control, and orbiting peak dots."
    meta = [
        '<meta property="spokeCount" label="Radial Reactor Spokes" type="number" min="16" max="48" default="32" tooltip="Number of radial equalizer spokes" />',
        '<meta property="coreRadius" label="Center Reactor Core" type="number" min="10" max="35" default="18" tooltip="Radius of the central pulsing orb" />',
        '<meta property="spokeWidth" label="Spoke Line Thickness" type="number" min="1" max="8" default="3" tooltip="Thickness of radial equalizer bars" />',
        '<meta property="showPeakDots" label="Show Orbiting Peak Dots" type="boolean" default="1" tooltip="Draw floating peak dots beyond the spoke tips" />',
        '<meta property="topperColor" label="Peak Dot Color" type="color" min="0" max="360" default="#FFFFFF" tooltip="Color of floating peak dots" />',
        '<meta property="colorMode" label="Color Theme" type="combobox" values="' + SHARED_COLOR_THEMES + '" default="SKI Signature" tooltip="Color palette theme for the visualizer" />',
        '<meta property="color1" label="Primary Color" type="color" min="0" max="360" default="#00F0FF" tooltip="Primary color for custom palette and theme color blending" />',
        '<meta property="color2" label="Secondary Color" type="color" min="0" max="360" default="#FF007F" tooltip="Secondary color for custom palette and theme color blending" />',
        '<meta property="colorTint" label="Custom Color Influence" type="number" min="0" max="100" default="45" tooltip="Blend your custom Color 1 & 2 into ANY active theme (0% = pure theme, 100% = full custom colors)" />',
        '<meta property="bgColor" label="Background Color" type="color" min="0" max="360" default="#000000" tooltip="Background canvas color" />',
        '<meta property="barSens" label="Sound Sensitivity" type="number" min="5" max="100" default="45" tooltip="Sensitivity multiplier for incoming audio frequencies" />',
        '<meta property="volumeBoost" label="Volume Boost" type="number" min="1" max="25" default="6" tooltip="Amplification multiplier for quiet audio sources" />',
        '<meta property="decay" label="Drop Speed" type="number" min="1" max="10" default="4" tooltip="How quickly spokes return to baseline" />',
        '<meta property="bassPulse" label="Bass Beat Flash" type="boolean" default="1" tooltip="Subtle background flash on heavy sub-bass hits" />',
        '<meta property="colorCycle" label="Dynamic Color Cycle" type="boolean" default="0" tooltip="Smoothly animates and shifts colors through the spectrum over time" />',
        '<meta property="glowBloom" label="Neon Glow Bloom" type="boolean" default="1" tooltip="Renders a soft ambient glow halo around active visuals" />'
    ]

    frame = """
    var _spokes = (typeof spokeCount !== 'undefined') ? Math.min(48, Math.max(16, Number(spokeCount))) : 32;
    var _core = (typeof coreRadius !== 'undefined') ? Number(coreRadius) : 18;
    var _sW = (typeof spokeWidth !== 'undefined') ? Number(spokeWidth) : 3;
    var _showTop = (typeof showPeakDots !== 'undefined') ? Boolean(Number(showPeakDots)) : true;
    var _topColor = (typeof topperColor !== 'undefined') ? topperColor : '#FFFFFF';

    var _thm = (typeof colorMode !== 'undefined') ? colorMode : 'SKI Signature';
    var _c1Hex = (typeof color1 !== 'undefined') ? color1 : '#00F0FF';
    var _c2Hex = (typeof color2 !== 'undefined') ? color2 : '#FF007F';
    var _cTint = (typeof colorTint !== 'undefined') ? Number(colorTint) : 45;
    var _bgHex = (typeof bgColor !== 'undefined') ? bgColor : '#000000';
    var _sens = (typeof barSens !== 'undefined') ? Number(barSens) : 45;
    var _boost = (typeof volumeBoost !== 'undefined') ? Number(volumeBoost) : 6;
    var _decay = (typeof decay !== 'undefined') ? Number(decay) : 4;
    var _bPulse = (typeof bassPulse !== 'undefined') ? Boolean(Number(bassPulse)) : true;
    var _cycle = (typeof colorCycle !== 'undefined') ? Boolean(Number(colorCycle)) : false;
    var _glow = (typeof glowBloom !== 'undefined') ? Boolean(Number(glowBloom)) : true;
    var _shake = false;
    var _strobe = false;

    var c1 = hexToRgb(_c1Hex);
    var c2 = hexToRgb(_c2Hex);
    var bg = hexToRgb(_bgHex);

""" + COMMON_AUDIO + """

    var cx = width / 2;
    var cy = height / 2;
    var maxR = Math.min(cx, cy) - 10;
    var angleStep = (Math.PI * 2) / _spokes;
    var coreR = _core + bassSmoothed * 16;

    ctx.beginPath();
    ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
    ctx.fillStyle = getPaletteColor(0.2, 0.7, _thm, c1, c2, rainbowPhase, _cTint, cycleShift);
    ctx.fill();

    for (var s = 0; s < _spokes; s++) {
      var ang = s * angleStep - Math.PI / 2;
      var srcIdx = Math.floor((s / _spokes) * curCount);
      var spokeH = barsData[srcIdx] * (maxR - coreR);
      var peakH = peaksData[srcIdx] * (maxR - coreR);

      var x1 = cx + Math.cos(ang) * coreR;
      var y1 = cy + Math.sin(ang) * coreR;
      var x2 = cx + Math.cos(ang) * (coreR + spokeH);
      var y2 = cy + Math.sin(ang) * (coreR + spokeH);

      var color = getPaletteColor(s / _spokes, barsData[srcIdx], _thm, c1, c2, rainbowPhase, _cTint, cycleShift);
      ctx.strokeStyle = color;
      ctx.lineWidth = _sW;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      if (_showTop && peakH > 3) {
        var px = cx + Math.cos(ang) * (coreR + peakH + 3);
        var py = cy + Math.sin(ang) * (coreR + peakH + 3);
        ctx.fillStyle = _topColor;
        ctx.beginPath();
        ctx.arc(px, py, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
    ctx.shadowBlur = 0;
"""

    def thumb(draw):
        cx, cy = 160, 95
        draw.ellipse([cx-20, cy-20, cx+20, cy+20], fill=(0, 240, 255))
        for s in range(24):
            ang = s * (math.pi / 12)
            h = 15 + (s % 5) * 8
            x1 = cx + math.cos(ang) * 22
            y1 = cy + math.sin(ang) * 22
            x2 = cx + math.cos(ang) * (22 + h)
            y2 = cy + math.sin(ang) * (22 + h)
            draw.line([(x1, y1), (x2, y2)], fill=(255, 0, 127), width=3)
            draw.ellipse([x2-2, y2-2, x2+2, y2+2], fill=(255, 255, 255))

    html = make_html(title, desc, meta, "", frame)
    im = make_thumbnail("Radial Pulse", thumb)
    deploy(title + ".html", html, im)

build_radial_pulse()

# ========================================================
# 10. SKI - Lava Metaballs
# ========================================================
def build_metaballs():
    title = "SKI - Lava Metaballs"
    desc = "Organic liquid metaball visualizer by SKI that bounces, pulses in size to audio bands, and merges into glowing fluid metaballs."
    meta = [
        '<meta property="ballCount" label="Fluid Metaball Count" type="number" min="4" max="18" default="10" tooltip="Number of floating liquid metaballs" />',
        '<meta property="mergeRadius" label="Liquid Merging Radius" type="number" min="8" max="30" default="16" tooltip="Base size and attraction radius of metaballs" />',
        '<meta property="bounceSpeed" label="Bounce Physics Speed" type="number" min="10" max="80" default="40" tooltip="Movement speed of floating orbs" />',
        '<meta property="sunOrb" label="Central Pulsing Bass Core" type="boolean" default="1" tooltip="Draw a pulsating sun orb at center reacting to sub-bass" />',
        '<meta property="colorMode" label="Color Theme" type="combobox" values="' + SHARED_COLOR_THEMES + '" default="SKI Signature" tooltip="Color palette theme for the visualizer" />',
        '<meta property="color1" label="Primary Color" type="color" min="0" max="360" default="#00F0FF" tooltip="Primary color for custom palette and theme color blending" />',
        '<meta property="color2" label="Secondary Color" type="color" min="0" max="360" default="#FF007F" tooltip="Secondary color for custom palette and theme color blending" />',
        '<meta property="colorTint" label="Custom Color Influence" type="number" min="0" max="100" default="45" tooltip="Blend your custom Color 1 & 2 into ANY active theme (0% = pure theme, 100% = full custom colors)" />',
        '<meta property="bgColor" label="Background Color" type="color" min="0" max="360" default="#000000" tooltip="Background canvas color" />',
        '<meta property="barSens" label="Sound Sensitivity" type="number" min="5" max="100" default="45" tooltip="Sensitivity multiplier for incoming audio frequencies" />',
        '<meta property="volumeBoost" label="Volume Boost" type="number" min="1" max="25" default="6" tooltip="Amplification multiplier for quiet audio sources" />',
        '<meta property="bassShake" label="Bass Screen Shake" type="boolean" default="1" tooltip="Violent screen vibration and impact shake on heavy bass drops" />',
        '<meta property="colorCycle" label="Dynamic Color Cycle" type="boolean" default="0" tooltip="Smoothly animates and shifts colors through the spectrum over time" />',
        '<meta property="glowBloom" label="Neon Glow Bloom" type="boolean" default="1" tooltip="Renders a soft ambient glow halo around active visuals" />'
    ]

    init = """
  var metaballs = [];
  var MAX_BALLS = 18;
  for (var mb = 0; mb < MAX_BALLS; mb++) {
    metaballs.push({
      x: 40 + Math.random() * (width - 80),
      y: 40 + Math.random() * (height - 80),
      vx: (Math.random() - 0.5) * 45,
      vy: (Math.random() - 0.5) * 45,
      fIdx: mb * 3
    });
  }
"""

    frame = """
    var _balls = (typeof ballCount !== 'undefined') ? Math.min(18, Math.max(4, Number(ballCount))) : 10;
    var _mR = (typeof mergeRadius !== 'undefined') ? Number(mergeRadius) : 16;
    var _bSpd = (typeof bounceSpeed !== 'undefined') ? Number(bounceSpeed) : 40;
    var _sun = (typeof sunOrb !== 'undefined') ? Boolean(Number(sunOrb)) : true;

    var _thm = (typeof colorMode !== 'undefined') ? colorMode : 'SKI Signature';
    var _c1Hex = (typeof color1 !== 'undefined') ? color1 : '#00F0FF';
    var _c2Hex = (typeof color2 !== 'undefined') ? color2 : '#FF007F';
    var _cTint = (typeof colorTint !== 'undefined') ? Number(colorTint) : 45;
    var _bgHex = (typeof bgColor !== 'undefined') ? bgColor : '#000000';
    var _sens = (typeof barSens !== 'undefined') ? Number(barSens) : 45;
    var _boost = (typeof volumeBoost !== 'undefined') ? Number(volumeBoost) : 6;
    var _shake = (typeof bassShake !== 'undefined') ? Boolean(Number(bassShake)) : true;
    var _cycle = (typeof colorCycle !== 'undefined') ? Boolean(Number(colorCycle)) : false;
    var _glow = (typeof glowBloom !== 'undefined') ? Boolean(Number(glowBloom)) : true;
    var _bPulse = false;
    var _strobe = false;

    var c1 = hexToRgb(_c1Hex);
    var c2 = hexToRgb(_c2Hex);
    var bg = hexToRgb(_bgHex);

""" + COMMON_AUDIO + """

    var spdMod = (_bSpd / 40);
    for (var mb = 0; mb < _balls; mb++) {
      var b = metaballs[mb];
      var fIndex = b.fIdx % curCount;
      var energy = barsData[fIndex];

      b.x += b.vx * dt * spdMod;
      b.y += b.vy * dt * spdMod;

      if (b.x < 30) { b.x = 30; b.vx = Math.abs(b.vx); }
      if (b.x > width - 30) { b.x = width - 30; b.vx = -Math.abs(b.vx); }
      if (b.y < 30) { b.y = 30; b.vy = Math.abs(b.vy); }
      if (b.y > height - 30) { b.y = height - 30; b.vy = -Math.abs(b.vy); }

      var curRadius = _mR * (0.8 + energy * 1.8 + bassSmoothed * 0.8);
      var col = getPaletteColor(b.x / width, energy, _thm, c1, c2, rainbowPhase, _cTint, cycleShift);

      var radGrad = ctx.createRadialGradient(b.x, b.y, 2, b.x, b.y, curRadius);
      radGrad.addColorStop(0, "#FFFFFF");
      radGrad.addColorStop(0.35, col);
      radGrad.addColorStop(1, "rgba(" + c1.r + "," + c1.g + "," + c1.b + ",0)");

      ctx.fillStyle = radGrad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, curRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (_sun) {
      var sunR = 24 + bassSmoothed * 30;
      var sunCol = getPaletteColor(0.5, 0.9, _thm, c1, c2, rainbowPhase, _cTint, cycleShift);
      var sGrad = ctx.createRadialGradient(width/2, height/2, 2, width/2, height/2, sunR);
      sGrad.addColorStop(0, "#FFFFFF");
      sGrad.addColorStop(0.4, sunCol);
      sGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.arc(width/2, height/2, sunR, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    ctx.shadowBlur = 0;
"""

    def thumb(draw):
        coords = [(100, 80, 35), (170, 70, 45), (220, 110, 30), (140, 120, 40)]
        for x, y, r in coords:
            draw.ellipse([x-r, y-r, x+r, y+r], fill=(0, 240, 255))
            draw.ellipse([x-r*0.6, y-r*0.6, x+r*0.6, y+r*0.6], fill=(255, 0, 127))

    html = make_html(title, desc, meta, init, frame)
    im = make_thumbnail("Lava Metaballs", thumb)
    deploy(title + ".html", html, im)

build_metaballs()

# ========================================================
# 11. SKI - Hexagon Hive
# ========================================================
def build_hex_hive():
    title = "SKI - Hexagon Hive"
    desc = "Futuristic 3D honeycomb isometric matrix by SKI with hexagonal cells lighting up, extruding, and pulsing to frequency bands."
    meta = [
        '<meta property="gridCols" label="Hexagon Columns" type="number" min="4" max="12" default="8" tooltip="Number of horizontal hexagon columns" />',
        '<meta property="gridRows" label="Hexagon Rows" type="number" min="3" max="8" default="5" tooltip="Number of vertical hexagon rows" />',
        '<meta property="hexRadius" label="Hexagon Cell Size" type="number" min="10" max="30" default="18" tooltip="Outer radius of each hexagon cell" />',
        '<meta property="edgeWidth" label="Neon Edge Width" type="number" min="1" max="5" default="2" tooltip="Stroke thickness of hexagonal boundaries" />',
        '<meta property="glowFill" label="Energy Pulse Fill" type="boolean" default="1" tooltip="Fill hexagon cell centers with reactive frequency glow" />',
        '<meta property="colorMode" label="Color Theme" type="combobox" values="' + SHARED_COLOR_THEMES + '" default="SKI Signature" tooltip="Color palette theme for the visualizer" />',
        '<meta property="color1" label="Primary Color" type="color" min="0" max="360" default="#00F0FF" tooltip="Primary color for custom palette and theme color blending" />',
        '<meta property="color2" label="Secondary Color" type="color" min="0" max="360" default="#FF007F" tooltip="Secondary color for custom palette and theme color blending" />',
        '<meta property="colorTint" label="Custom Color Influence" type="number" min="0" max="100" default="45" tooltip="Blend your custom Color 1 & 2 into ANY active theme (0% = pure theme, 100% = full custom colors)" />',
        '<meta property="bgColor" label="Background Color" type="color" min="0" max="360" default="#000000" tooltip="Background canvas color" />',
        '<meta property="barSens" label="Sound Sensitivity" type="number" min="5" max="100" default="45" tooltip="Sensitivity multiplier for incoming audio frequencies" />',
        '<meta property="volumeBoost" label="Volume Boost" type="number" min="1" max="25" default="6" tooltip="Amplification multiplier for quiet audio sources" />',
        '<meta property="bassPulse" label="Bass Beat Flash" type="boolean" default="1" tooltip="Subtle background flash on heavy sub-bass hits" />',
        '<meta property="colorCycle" label="Dynamic Color Cycle" type="boolean" default="0" tooltip="Smoothly animates and shifts colors through the spectrum over time" />',
        '<meta property="glowBloom" label="Neon Glow Bloom" type="boolean" default="1" tooltip="Renders a soft ambient glow halo around active visuals" />'
    ]

    frame = """
    var _cols = (typeof gridCols !== 'undefined') ? Math.min(12, Math.max(4, Number(gridCols))) : 8;
    var _rows = (typeof gridRows !== 'undefined') ? Math.min(8, Math.max(3, Number(gridRows))) : 5;
    var _hR = (typeof hexRadius !== 'undefined') ? Number(hexRadius) : 18;
    var _eW = (typeof edgeWidth !== 'undefined') ? Number(edgeWidth) : 2;
    var _fill = (typeof glowFill !== 'undefined') ? Boolean(Number(glowFill)) : true;

    var _thm = (typeof colorMode !== 'undefined') ? colorMode : 'SKI Signature';
    var _c1Hex = (typeof color1 !== 'undefined') ? color1 : '#00F0FF';
    var _c2Hex = (typeof color2 !== 'undefined') ? color2 : '#FF007F';
    var _cTint = (typeof colorTint !== 'undefined') ? Number(colorTint) : 45;
    var _bgHex = (typeof bgColor !== 'undefined') ? bgColor : '#000000';
    var _sens = (typeof barSens !== 'undefined') ? Number(barSens) : 45;
    var _boost = (typeof volumeBoost !== 'undefined') ? Number(volumeBoost) : 6;
    var _bPulse = (typeof bassPulse !== 'undefined') ? Boolean(Number(bassPulse)) : true;
    var _cycle = (typeof colorCycle !== 'undefined') ? Boolean(Number(colorCycle)) : false;
    var _glow = (typeof glowBloom !== 'undefined') ? Boolean(Number(glowBloom)) : true;
    var _shake = false;
    var _strobe = false;

    var c1 = hexToRgb(_c1Hex);
    var c2 = hexToRgb(_c2Hex);
    var bg = hexToRgb(_bgHex);

""" + COMMON_AUDIO + """

    var spX = _hR * 1.732;
    var spY = _hR * 1.5;
    var startX = 20;
    var startY = 24;

    for (var r = 0; r < _rows; r++) {
      for (var c = 0; c < _cols; c++) {
        var hexIdx = (r * _cols + c) % curCount;
        var energy = barsData[hexIdx];
        var hx = startX + c * spX + (r % 2) * (spX / 2);
        var hy = startY + r * spY;

        var size = (_hR * 0.7) * (0.6 + energy * 0.9 + bassSmoothed * 0.4);
        var col = getPaletteColor((c / _cols), energy, _thm, c1, c2, rainbowPhase, _cTint, cycleShift);

        ctx.beginPath();
        for (var a = 0; a < 6; a++) {
          var ang = (a * Math.PI) / 3 - Math.PI / 6;
          var vx = hx + Math.cos(ang) * size;
          var vy = hy + Math.sin(ang) * size;
          if (a === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();

        ctx.strokeStyle = col;
        ctx.lineWidth = _eW + energy * 2.0;
        ctx.stroke();

        if (_fill && energy > 0.22) {
          ctx.fillStyle = col;
          ctx.globalAlpha = energy * 0.45;
          ctx.fill();
          ctx.globalAlpha = 1.0;
        }
      }
    }

    ctx.restore();
    ctx.shadowBlur = 0;
"""

    def thumb(draw):
        for r in range(4):
            for c in range(7):
                hx = 30 + c * 42 + (r % 2) * 21
                hy = 30 + r * 35
                pts = []
                for a in range(6):
                    ang = a * (math.pi / 3) - math.pi / 6
                    pts.append((hx + math.cos(ang) * 16, hy + math.sin(ang) * 16))
                draw.polygon(pts, outline=(0, 240, 255))
                if (r + c) % 3 == 0:
                    draw.polygon(pts, fill=(255, 0, 127))

    html = make_html(title, desc, meta, "", frame)
    im = make_thumbnail("Hexagon Hive", thumb)
    deploy(title + ".html", html, im)

build_hex_hive()

# ========================================================
# 12. SKI - Center Wave
# ========================================================
def build_center_wave():
    title = "SKI - Center Wave"
    desc = "Mirrored horizontal audio ribbon visualizer by SKI with wave peak amplitude, laser center horizon beam, and symmetry balance."
    meta = [
        '<meta property="waveAmp" label="Wave Peak Amplitude" type="number" min="10" max="80" default="44" tooltip="Vertical height multiplier of sinusoidal ribbon" />',
        '<meta property="pointCount" label="Wave Frequency Points" type="number" min="16" max="64" default="32" tooltip="Number of interpolation points across screen" />',
        '<meta property="centerBeam" label="Laser Center Horizon Beam" type="boolean" default="1" tooltip="Draw bright horizontal laser line through canvas center" />',
        '<meta property="mirrorCenter" label="Mirror Symmetrically" type="boolean" default="1" tooltip="Mirror waveform left-to-right from center outwards" />',
        '<meta property="colorMode" label="Color Theme" type="combobox" values="' + SHARED_COLOR_THEMES + '" default="SKI Signature" tooltip="Color palette theme for the visualizer" />',
        '<meta property="color1" label="Primary Color" type="color" min="0" max="360" default="#00F0FF" tooltip="Primary color for custom palette and theme color blending" />',
        '<meta property="color2" label="Secondary Color" type="color" min="0" max="360" default="#FF007F" tooltip="Secondary color for custom palette and theme color blending" />',
        '<meta property="colorTint" label="Custom Color Influence" type="number" min="0" max="100" default="45" tooltip="Blend your custom Color 1 & 2 into ANY active theme (0% = pure theme, 100% = full custom colors)" />',
        '<meta property="bgColor" label="Background Color" type="color" min="0" max="360" default="#000000" tooltip="Background canvas color" />',
        '<meta property="barSens" label="Sound Sensitivity" type="number" min="5" max="100" default="45" tooltip="Sensitivity multiplier for incoming audio frequencies" />',
        '<meta property="volumeBoost" label="Volume Boost" type="number" min="1" max="25" default="6" tooltip="Amplification multiplier for quiet audio sources" />',
        '<meta property="decay" label="Drop Speed" type="number" min="1" max="10" default="4" tooltip="How quickly wave returns to baseline" />',
        '<meta property="colorCycle" label="Dynamic Color Cycle" type="boolean" default="0" tooltip="Smoothly animates and shifts colors through the spectrum over time" />',
        '<meta property="glowBloom" label="Neon Glow Bloom" type="boolean" default="1" tooltip="Renders a soft ambient glow halo around active visuals" />'
    ]

    frame = """
    var _ampScale = (typeof waveAmp !== 'undefined') ? (Number(waveAmp) / 100) : 0.44;
    var _count = (typeof pointCount !== 'undefined') ? Math.min(64, Math.max(16, Number(pointCount))) : 32;
    var _cBeam = (typeof centerBeam !== 'undefined') ? Boolean(Number(centerBeam)) : true;
    var _mirror = (typeof mirrorCenter !== 'undefined') ? Boolean(Number(mirrorCenter)) : true;

    var _thm = (typeof colorMode !== 'undefined') ? colorMode : 'SKI Signature';
    var _c1Hex = (typeof color1 !== 'undefined') ? color1 : '#00F0FF';
    var _c2Hex = (typeof color2 !== 'undefined') ? color2 : '#FF007F';
    var _cTint = (typeof colorTint !== 'undefined') ? Number(colorTint) : 45;
    var _bgHex = (typeof bgColor !== 'undefined') ? bgColor : '#000000';
    var _sens = (typeof barSens !== 'undefined') ? Number(barSens) : 45;
    var _boost = (typeof volumeBoost !== 'undefined') ? Number(volumeBoost) : 6;
    var _decay = (typeof decay !== 'undefined') ? Number(decay) : 4;
    var _cycle = (typeof colorCycle !== 'undefined') ? Boolean(Number(colorCycle)) : false;
    var _glow = (typeof glowBloom !== 'undefined') ? Boolean(Number(glowBloom)) : true;
    var _shake = false;
    var _strobe = false;
    var _bPulse = false;

    var c1 = hexToRgb(_c1Hex);
    var c2 = hexToRgb(_c2Hex);
    var bg = hexToRgb(_bgHex);

""" + COMMON_AUDIO + """

    var centerY = height / 2;
    var step = width / (_count - 1);

    ctx.beginPath();
    ctx.moveTo(0, centerY);

    for (var i = 0; i < _count; i++) {
      var srcIdx = _mirror ? Math.floor(Math.abs(i - _count / 2) * 2) : i;
      srcIdx = Math.min(_count - 1, srcIdx);
      var amp = barsData[srcIdx] * (height * _ampScale);
      ctx.lineTo(i * step, centerY - amp);
    }

    for (var i = _count - 1; i >= 0; i--) {
      var srcIdx = _mirror ? Math.floor(Math.abs(i - _count / 2) * 2) : i;
      srcIdx = Math.min(_count - 1, srcIdx);
      var amp = barsData[srcIdx] * (height * _ampScale);
      ctx.lineTo(i * step, centerY + amp);
    }

    ctx.closePath();
    var grad = ctx.createLinearGradient(0, 0, width, 0);
    grad.addColorStop(0, getPaletteColor(0, 0.8, _thm, c1, c2, rainbowPhase, _cTint, cycleShift));
    grad.addColorStop(0.5, getPaletteColor(0.5, 0.8, _thm, c1, c2, rainbowPhase, _cTint, cycleShift));
    grad.addColorStop(1, getPaletteColor(1, 0.8, _thm, c1, c2, rainbowPhase, _cTint, cycleShift));
    ctx.fillStyle = grad;
    ctx.fill();

    if (_cBeam) {
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, centerY);
      ctx.lineTo(width, centerY);
      ctx.stroke();
    }

    ctx.restore();
    ctx.shadowBlur = 0;
"""

    def thumb(draw):
        pts = [(0, 95)]
        for x in range(0, 321, 10):
            amp = math.sin(x * 0.04) * (60 * (1 - abs(x - 160)/160))
            pts.append((x, 95 - amp))
        for x in range(320, -1, -10):
            amp = math.sin(x * 0.04) * (60 * (1 - abs(x - 160)/160))
            pts.append((x, 95 + amp))
        draw.polygon(pts, fill=(0, 240, 255))
        draw.line([(0, 95), (320, 95)], fill=(255, 255, 255), width=2)

    html = make_html(title, desc, meta, "", frame)
    im = make_thumbnail("Center Wave", thumb)
    deploy(title + ".html", html, im)

build_center_wave()

print("All 12 visualizers built and deployed successfully!")
