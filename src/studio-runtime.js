/* Shared authoring source, embedded by tools/build_studios.js. Coordinates are
   deliberately coarse enough to survive physical LED spatial averaging. */
(function () {
  'use strict';
  var canvas = document.getElementById('exCanvas');
  var ctx = canvas.getContext('2d');
  var matrix = document.createElement('canvas');
  matrix.width = 22; matrix.height = 6;
  var mctx = matrix.getContext('2d');
  var time = 0, last = null, bass = 0, mid = 0, treble = 0, started = false;
  var bands = [0, 0, 0];
  var rings = [], MAX_RINGS = 24;
  var TAU = Math.PI * 2;

  function number(name) {
    var value = Number(window[name] === undefined ? studioDefaults[name] : window[name]);
    return Number.isFinite(value) ? value : Number(studioDefaults[name]);
  }
  function enabled(name) { return number(name) !== 0; }
  function color(name) {
    var hex = window[name] || studioDefaults[name];
    return /^#[0-9a-f]{6}$/i.test(hex) ? hex : studioDefaults[name];
  }
  function rgba(hex, alpha) {
    var rgb = parseInt(hex.slice(1), 16);
    return 'rgba(' + (rgb >> 16) + ',' + ((rgb >> 8) & 255) + ',' + (rgb & 255) + ',' + Math.max(0, Math.min(1, alpha)) + ')';
  }
  function sampleBass() {
    bands[0] = bands[1] = bands[2] = 0;
    if (!enabled('audioOn')) return 0;
    var audio = typeof engine !== 'undefined' && engine.audio;
    var data = audio && audio.freq || window.audioData;
    if (Object.prototype.toString.call(data) === '[object ArrayBuffer]') data = new Uint8Array(data);
    if (!data || !data.length) return 0;
    var boundaries = [0, Math.min(12, data.length), Math.min(52, data.length), Math.min(128, data.length)];
    for (var band = 0; band < 3; band++) {
      var sum = 0, count = Math.max(1, boundaries[band + 1] - boundaries[band]);
      for (var i = boundaries[band]; i < boundaries[band + 1]; i++) {
        var sample = Number(data[i]);
        sum += Number.isFinite(sample) ? Math.max(0, Math.min(255, sample)) : 0;
      }
      bands[band] = Math.min(1, sum / count / 255 * number('audioSens') / 50);
    }
    return bands[0];
  }
  window.onCanvasTapped = function (x, y) {
    if (!enabled('tapEnable') || !Number.isFinite(x) || !Number.isFinite(y)) return;
    if (rings.length === MAX_RINGS) rings.shift();
    var style = window.tapStyle || studioDefaults.tapStyle;
    if (style === 'Scene Native') style = studioModes[0] === 'Nebula Veils' ? 'Gravity Well' : studioModes[0] === 'Chromatic Ink' ? 'Fluid Refraction' : 'Circuit Discharge';
    rings.push({ x: Math.max(0, Math.min(320, x)), y: Math.max(0, Math.min(200, y)), age: 0, style: style });
  };
  canvas.addEventListener('pointerdown', function (event) {
    var box = canvas.getBoundingClientRect();
    if (box.width && box.height) window.onCanvasTapped((event.clientX - box.left) * 320 / box.width, (event.clientY - box.top) * 200 / box.height);
  });
  function orb(x, y, radius, c, alpha) {
    var warped = warp(x, y); x = warped.x; y = warped.y;
    radius = Math.max(2.5, radius);
    if (enabled('glowBloom')) {
      var halo = radius + number('bloomRadius');
      var grad = ctx.createRadialGradient(x, y, 0, x, y, halo);
      grad.addColorStop(0, rgba(c, alpha * 0.65));
      grad.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = grad;
      ctx.fillRect(x - halo, y - halo, halo * 2, halo * 2);
    }
    ctx.fillStyle = rgba(c, alpha);
    ctx.beginPath(); ctx.arc(x, y, radius, 0, TAU); ctx.fill();
  }
  function stroke(c, alpha, thickness) {
    ctx.strokeStyle = rgba(c, alpha);
    ctx.lineWidth = Math.max(2.5, thickness);
    ctx.lineCap = 'round';
    ctx.shadowBlur = enabled('glowBloom') ? number('bloomRadius') : 0;
    ctx.shadowColor = c;
    ctx.stroke(); ctx.shadowBlur = 0;
  }
  function warp(x, y) {
    if (!enabled('tapEnable')) return { x: x, y: y };
    for (var i = Math.max(0, rings.length - 8); i < rings.length; i++) {
      var ring = rings[i], dx = x - ring.x, dy = y - ring.y;
      var distance = Math.sqrt(dx * dx + dy * dy) + 1;
      var fade = Math.max(0, 1 - ring.age / (0.35 + number('tapDuration') / 35));
      if (ring.style === 'Gravity Well') {
        var pull = Math.min(0.65, fade * 100 / (distance + 40));
        x -= dx * pull; y -= dy * pull;
      } else if (ring.style === 'Fluid Refraction') {
        var wave = Math.sin(distance / 12 - ring.age * 12) * fade * 14 * Math.exp(-distance / 110);
        x += dx / distance * wave; y += dy / distance * wave;
      }
    }
    return { x: x, y: y };
  }
  function vertex(x, y, first) {
    var p = warp(x, y);
    if (first) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
  }
  function environment(studio, count, depth, turbulence, a, b) {
    if (!enabled('secondaryFX')) return;
    for (var i = 0; i < count; i++) {
      var z = 0.25 + (i % 5) / 5 * depth;
      var x = (i * 71.3 + time * 14 * z) % 340 - 10;
      var y = (i * 43.7 + Math.sin(time + i) * turbulence * 13 + 210) % 210;
      if (studio === 'Chromatic Ink') y = 210 - ((i * 43.7 + time * 19 * z) % 230);
      orb(x, y, 2.5 + z, i % 3 ? a : b, (0.12 + treble * 0.3) * z);
    }
  }
  function advanced(studio, mode, count, scale, depth, turbulence, a, b) {
    if (studio === 'Nebula Veils') {
      if (mode === 4) {
        // Warped accretion disk: front and rear lobes bend around a dark core.
        for (var lane = 0; lane < count; lane++) {
          var radius = 30 + lane * 5 * scale;
          ctx.beginPath();
          for (var p = 0; p <= 80; p++) {
            var angle = p / 80 * TAU;
            var x = 160 + Math.cos(angle) * radius;
            var y = 100 + Math.sin(angle) * radius * (0.22 + depth * 0.15);
            y -= Math.exp(-Math.pow((x - 160) / 36, 2)) * (Math.sin(angle) < 0 ? 38 : -16);
            y += Math.sin(angle * 4 + time * 3 + lane) * turbulence * 2;
            vertex(x, y, p === 0);
          }
          stroke(lane % 2 ? a : b, 0.25 + bass * 0.15, 3 + scale);
          var phase = time * (1.3 + lane % 3 * 0.3) + lane * 2.4;
          orb(160 + Math.cos(phase) * radius, 100 + Math.sin(phase) * radius * 0.32, 2.5, a, 0.8);
        }
        ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000000';
        ctx.beginPath(); ctx.arc(160, 100, 19 * scale, 0, TAU); ctx.fill(); ctx.restore();
        ctx.beginPath(); ctx.arc(160, 100, 21 * scale, 0, TAU); stroke(b, 0.75, 3);
      } else {
        // Rotating dual lighthouse cones and a magnetosphere.
        var sweep = time * 1.5;
        for (var beam = 0; beam < 2; beam++) {
          var direction = sweep + beam * Math.PI;
          var reach = 175 * scale, spread = 0.14 + depth * 0.2 + mid * 0.08;
          ctx.beginPath(); vertex(160, 100, true);
          vertex(160 + Math.cos(direction - spread) * reach, 100 + Math.sin(direction - spread) * reach);
          vertex(160 + Math.cos(direction + spread) * reach, 100 + Math.sin(direction + spread) * reach); ctx.closePath();
          var light = ctx.createRadialGradient(160, 100, 0, 160, 100, Math.max(1, reach));
          light.addColorStop(0, rgba(a, 0.5)); light.addColorStop(1, rgba(b, 0)); ctx.fillStyle = light; ctx.fill();
        }
        for (var shell = 0; shell < Math.ceil(count / 3); shell++) {
          ctx.beginPath(); ctx.ellipse(160, 100, 22 + shell * 14 * scale, 15 + shell * 11 * scale, sweep + turbulence * Math.sin(time + shell), 0, TAU);
          stroke(shell % 2 ? a : b, 0.2, 2.5);
        }
        orb(160, 100, (7 + bass * 7) * scale, a, 0.95);
      }
    } else if (studio === 'Chromatic Ink') {
      if (mode === 4) {
        for (var ribbon = 0; ribbon < count; ribbon++) {
          ctx.beginPath();
          for (var v = 0; v <= 90; v++) {
            var theta = v / 90 * TAU;
            var radial = 12 + ribbon * 8 * scale + Math.sin(theta * 3 + time * 2 + ribbon * 0.4) * turbulence * 9;
            vertex(160 + Math.cos(theta + time * 0.6) * radial * (1 + depth * 0.3), 100 + Math.sin(theta + time * 0.6) * radial * 0.7, v === 0);
          }
          stroke(ribbon % 2 ? a : b, 0.28 + mid * 0.15, 3 + scale * 3);
        }
      } else {
        var jellyCount = Math.max(3, Math.round(count / 3));
        for (var j = 0; j < jellyCount; j++) {
          var jx = (j * 83 + 35 + Math.sin(time + j * 3) * turbulence * 20) % 320;
          var jy = 215 - ((j * 51 + time * (13 + j * 2)) % 250);
          var bell = (10 + j % 3 * 4) * scale * (0.85 + Math.sin(time * 3 + j) * 0.12);
          var jc = j % 2 ? a : b;
          ctx.beginPath(); ctx.ellipse(jx, jy, bell, bell * 0.7, 0, Math.PI, TAU); ctx.closePath();
          ctx.fillStyle = rgba(jc, 0.3 + mid * 0.15); ctx.fill(); stroke(jc, 0.7, 3);
          for (var tentacle = 0; tentacle < 5; tentacle++) {
            ctx.beginPath();
            for (var length = 0; length <= 48; length += 4) {
              vertex(jx + (tentacle - 2) * bell / 3 + Math.sin(length / 14 - time * 4 + tentacle) * length / 8 * (0.4 + turbulence), jy + length * (0.6 + depth), length === 0);
            }
            stroke(jc, 0.45 + treble * 0.2, 2.5);
          }
          orb(jx, jy - bell * 0.2, 3, jc, 0.9);
        }
      }
    } else if (mode === 4) {
      // Orthogonal motherboard routes with independently moving packets.
      for (var route = 0; route < count; route++) {
        var row = route % 6, y0 = (row + 0.5) * 200 / 6;
        var x0 = (route * 47) % 300, turn = Math.max(10, Math.min(310, x0 + Math.sin(time + route) * turbulence * 15));
        var y1 = ((row + 2 + route % 3) % 6 + 0.5) * 200 / 6;
        var x1 = route % 2 ? 5 : 315, rc = route % 2 ? a : b;
        ctx.beginPath(); vertex(0, y0, true); vertex(turn, y0); vertex(turn, y1); vertex(x1, y1);
        stroke(rc, 0.12 + depth * 0.1, 2.5 * scale);
        var l1 = turn, l2 = Math.abs(y1 - y0), l3 = Math.abs(x1 - turn), distance = (time * (48 + mid * 20) + route * 31) % (l1 + l2 + l3);
        var px = distance < l1 ? distance : distance < l1 + l2 ? turn : turn + Math.sign(x1 - turn) * (distance - l1 - l2);
        var py = distance < l1 ? y0 : distance < l1 + l2 ? y0 + Math.sign(y1 - y0) * (distance - l1) : y1;
        orb(px, py, 3 + scale, rc, 0.9);
      }
    } else {
      // Chladni interference sampled at physical key scale, without hairline nodes.
      var n = 2 + Math.round(scale * 2), m = 3 + Math.round(depth * 3);
      for (var col = 0; col < 22; col++) for (var rowIndex = 0; rowIndex < 6; rowIndex++) {
        var ux = (col + 0.5) / 22, uy = (rowIndex + 0.5) / 6;
        var phase = time * 2 + mid * 0.7;
        var field = Math.cos(n * Math.PI * ux + phase) * Math.cos(m * Math.PI * uy) - Math.cos(m * Math.PI * ux) * Math.cos(n * Math.PI * uy - phase);
        var node = Math.exp(-Math.abs(field) * (1.5 + turbulence * 4));
        orb((col + 0.5) * 320 / 22, (rowIndex + 0.5) * 200 / 6, 2.5 + node * (2 + count / 16), field > 0 ? a : b, node * (0.6 + treble * 0.3));
      }
    }
  }
  function render(dt) {
    var target = sampleBass();
    bass += (target - bass) * (1 - Math.exp(-dt / (target > bass ? 0.08 : number('audioDecay') / 100)));
    mid += (bands[1] - mid) * (1 - Math.exp(-dt / 0.16));
    treble += (bands[2] - treble) * (1 - Math.exp(-dt / 0.1));
    time += dt * (number('engineSpeed') / 50) * 0.18 * (1 + Math.min(1, bass) * 0.18);
    var density = number('engineDensity') / 50, scale = number('engineScale') / 50;
    var depth = number('sceneDepth') / 100, turbulence = number('turbulence') / 100 * (1 + mid * 0.35);
    var a = color('color1'), b = color('color2');
    var fit = window.keyboardFit || studioDefaults.keyboardFit;
    var intense = fit.indexOf('Intense') !== -1;
    var count = Math.round((6 + density * 8) * (intense ? 1.25 : 1));
    var gain = number('masterBrightness') / 100;
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 320, 200);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    var scene = window.scene || studioDefaults.scene;
    var mode = studioModes.indexOf(scene);
    if (mode < 0) mode = 0;
    var studio = studioModes[0];
    environment(studio, Math.round(count * (0.5 + depth)), depth, turbulence, a, b);
    if (mode >= 4) advanced(studio, mode, count, scale, depth, turbulence, a, b);
    for (var i = 0; i < (mode < 4 ? count : 0); i++) {
      var f = i / Math.max(1, count - 1), seed = i * 2.399963;
      var c = i % 2 ? b : a;
      var alpha = ((intense ? 0.85 : 0.58) + bass * 0.12 + mid * 0.06 + treble * 0.03) * (0.65 + depth * 0.35);
      if (studio === 'Nebula Veils') {
        if (mode === 0) {
          // Broad translucent dust sheets with parallax and turbulent thickness.
          ctx.beginPath();
          var cloudX = 160 + Math.sin(seed + time * (0.3 + f * depth)) * 115;
          var cloudY = f * 220 - 10 + Math.cos(time + seed) * 14;
          var cloudR = (22 + i % 3 * 8) * scale;
          for (var x = 0; x <= 48; x++) {
            var theta = x / 48 * TAU;
            var edge = cloudR * (1 + Math.sin(theta * 3 + seed + time) * turbulence * 0.35);
            vertex(cloudX + Math.cos(theta) * edge * (1.4 + depth), cloudY + Math.sin(theta) * edge * 0.5, x === 0);
          }
          ctx.closePath();
          var mist = ctx.createRadialGradient(cloudX, cloudY, 0, cloudX, cloudY, Math.max(1, cloudR * 2));
          mist.addColorStop(0, rgba(c, alpha * 0.4)); mist.addColorStop(1, rgba(c, 0)); ctx.fillStyle = mist; ctx.fill();
          stroke(c, alpha * 0.12, 3);
        } else if (mode === 1) {
          var ox = 160 + Math.cos(time * 2 + seed) * (35 + f * 110);
          var oy = 100 + Math.sin(time * 2 + seed) * (20 + f * 72);
          orb(ox, oy, 2.5 + scale * 2, c, alpha);
          ctx.beginPath(); ctx.ellipse(160, 100, 35 + f * 110, 20 + f * 72, 0, 0, TAU);
          stroke(c, 0.12, 2.5);
        } else if (mode === 2) {
          ctx.beginPath();
          ctx.ellipse(160, 100, (20 + f * 136) * scale, 12 + f * 86, Math.sin(time + seed) * 0.4, time + seed, time + seed + 1.8);
          stroke(c, alpha, 4 + scale * 3 + bass * 3);
        } else if (mode === 3) {
          var mx = ((f * 420 + time * (60 + i % 5 * 8)) % 420) - 50;
          var my = ((i * 43 + time * 24) % 240) - 20;
          ctx.beginPath(); ctx.moveTo(mx - 18 * scale, my - 12 * scale); ctx.lineTo(mx, my);
          stroke(c, alpha * 0.5, 3.5 * scale);
          orb(mx, my, 2.5 + scale, c, alpha);
        }
      } else if (studio === 'Chromatic Ink') {
        if (mode === 0) {
          // Deforming ink contours, with independent harmonic drift per lobe.
          var lx = 160 + Math.sin(time * 1.4 + seed) * 138;
          var ly = 100 + Math.cos(time + seed * 1.7) * 86;
          var radius = (10 + i % 4 * 5) * scale;
          var ink = ctx.createRadialGradient(lx, ly, 0, lx, ly, radius * 1.6);
          ink.addColorStop(0, rgba(c, alpha * 0.75)); ink.addColorStop(1, rgba(c, 0));
          ctx.fillStyle = ink;
          ctx.beginPath();
          for (var lobe = 0; lobe <= 40; lobe++) {
            var angle = lobe / 40 * TAU;
            var edge = radius * (1 + Math.sin(angle * 3 + time * 2 + seed) * (0.05 + turbulence * 0.4) + Math.cos(angle * 2 - time) * 0.15);
            var ix = lx + Math.cos(angle) * edge, iy = ly + Math.sin(angle) * edge;
            if (lobe === 0) ctx.moveTo(ix, iy); else ctx.lineTo(ix, iy);
          }
          ctx.closePath(); ctx.fill();
          stroke(c, alpha * 0.3, 2.5);
        } else if (mode === 2) {
          var lavaX = (f * 310 + 5) + Math.sin(time * 1.5 + seed) * 16 * scale;
          var lavaY = 230 - ((time * (16 + i % 5 * 3) + i * 39) % 270);
          var lavaR = (7 + i % 4 * 3) * scale;
          orb(lavaX, lavaY, lavaR, c, alpha * 0.6);
          ctx.beginPath(); ctx.ellipse(lavaX, lavaY, lavaR * 0.7, lavaR * 1.5, Math.sin(time + seed) * 0.2, 0, TAU);
          ctx.fillStyle = rgba(c, alpha * 0.4); ctx.fill();
        } else if (mode === 1) {
          // Layered translucent water surfaces rather than repeated line ribbons.
          ctx.beginPath();
          for (var xx = -8; xx <= 328; xx += 8) {
            var yy = f * 210 + Math.sin(xx / (60 * scale) + time * 2 + seed) * (8 + turbulence * 18) + Math.cos(xx / 27 - time) * mid * 8;
            vertex(xx, yy, xx === -8);
          }
          stroke(c, alpha * 0.55, 3.5);
          ctx.lineTo(328, 210); ctx.lineTo(-8, 210); ctx.closePath();
          var water = ctx.createLinearGradient(0, f * 200, 0, 220);
          water.addColorStop(0, rgba(c, 0.06 + depth * 0.025)); water.addColorStop(1, rgba(c, 0)); ctx.fillStyle = water; ctx.fill();
        } else {
          // Refracted moving cells, with crossing caustic edges in two dimensions.
          var cellX = (i % 5) * 72 - 15, cellY = Math.floor(i / 5) * 66 - 10;
          ctx.beginPath();
          for (var corner = 0; corner <= 4; corner++) {
            var angle = corner % 4 * Math.PI / 2 + Math.PI / 4;
            var caustic = (28 + Math.sin(time * 2 + i + corner) * (4 + turbulence * 12)) * scale;
            vertex(cellX + Math.cos(angle) * caustic + Math.sin(time + seed) * depth * 15, cellY + Math.sin(angle) * caustic, corner === 0);
          }
          stroke(c, alpha * (0.45 + treble * 0.3), 3);
        }
      } else {
        if (mode === 0) {
          var px = ((time * 85 + seed * 30) % 390) - 35;
          var py = (i % 6 + 0.5) * 200 / 6;
          ctx.beginPath(); ctx.moveTo(px - 24 * scale, py); ctx.lineTo(px, py);
          stroke(c, alpha, 5 * scale); orb(px, py, 3.5, c, alpha);
        } else if (mode === 1) {
          var rad = (time * 35 + f * 190) % 190;
          ctx.beginPath(); ctx.ellipse(160, 100, Math.max(0.1, rad * scale), Math.max(0.1, rad * 0.7), 0, 0, TAU);
          stroke(c, alpha * (1 - rad / 200), 4 + scale * 2);
        } else if (mode === 2) {
          var weave = Math.sin(time + seed) * 20 * scale;
          var loomX = f * 600 - 140;
          ctx.beginPath(); ctx.moveTo(loomX, -10); ctx.lineTo(loomX + (i % 2 ? -120 : 120) * scale + weave, 210);
          stroke(c, alpha * 0.7, 4 * scale);
        } else {
          // Trace a dipole vector field. Integration creates distinct polar arcs.
          ctx.beginPath();
          var fieldX = 95 + Math.cos(seed + time * 0.3) * 10;
          var fieldY = 100 + Math.sin(seed + time * 0.3) * (12 + scale * 12);
          for (var trace = 0; trace < 100; trace++) {
            vertex(fieldX, fieldY, trace === 0);
            var ax = fieldX - 95, ay = fieldY - 100;
            var bx = fieldX - 225, by = fieldY - 100;
            var ar = Math.pow(ax * ax + ay * ay + 120, 1.5), br = Math.pow(bx * bx + by * by + 120, 1.5);
            var vx = ax / ar - bx / br, vy = ay / ar - by / br;
            vx += Math.sin(time + trace * 0.1) * turbulence * 0.00002;
            var norm = Math.sqrt(vx * vx + vy * vy) + 0.000001;
            fieldX += vx / norm * 3; fieldY += vy / norm * 3;
            if (fieldX < -10 || fieldX > 330 || fieldY < -20 || fieldY > 220) break;
          }
          stroke(c, alpha * 0.65, 2.5 + mid * 2);
          orb(95, 100, 4 + depth * 3, a, 0.7); orb(225, 100, 4 + depth * 3, b, 0.7);
        }
      }
    }
    for (var r = rings.length - 1; r >= 0; r--) {
      var ring = rings[r]; ring.age += dt;
      var life = 0.35 + number('tapDuration') / 35;
      if (ring.age >= life) { rings.splice(r, 1); continue; }
      if (!enabled('tapEnable')) continue;
      var fade = 1 - ring.age / life;
      if (ring.style === 'Gravity Well') {
        for (var arm = 0; arm < 3; arm++) {
          ctx.beginPath();
          for (var step = 0; step < 28; step++) {
            var angle = arm * TAU / 3 + step * 0.16 - ring.age * 3;
            var radius = (5 + step * 2) * fade;
            var gx = ring.x + Math.cos(angle) * radius, gy = ring.y + Math.sin(angle) * radius;
            if (!step) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy);
          }
          stroke(arm % 2 ? a : b, fade, 3);
        }
      } else if (ring.style === 'Fluid Refraction') {
        for (var ripple = 0; ripple < 3; ripple++) {
          ctx.beginPath(); ctx.ellipse(ring.x, ring.y, 3 + ring.age * 55 + ripple * 9, 2 + ring.age * 35 + ripple * 6, Math.sin(ring.age) * 0.3, 0, TAU);
          stroke(ripple % 2 ? a : b, fade * (1 - ripple * 0.2), 3);
        }
      } else {
        for (var branch = 0; branch < 4; branch++) {
          ctx.beginPath(); ctx.moveTo(ring.x, ring.y);
          var dx = branch % 2 ? -1 : 1, dy = branch < 2 ? -1 : 1, reach = 10 + ring.age * 65;
          ctx.lineTo(ring.x + dx * reach * 0.5, ring.y);
          ctx.lineTo(ring.x + dx * reach * 0.5, ring.y + dy * reach * 0.5);
          ctx.lineTo(ring.x + dx * reach, ring.y + dy * reach * 0.5);
          stroke(branch % 2 ? a : b, fade, 3.5);
        }
      }
    }
    ctx.restore();
    if (fit.indexOf('Center') !== -1) {
      var shade = ctx.createLinearGradient(0, 0, 0, 200);
      shade.addColorStop(0, 'rgba(0,0,0,0.95)'); shade.addColorStop(0.35, 'rgba(0,0,0,0)');
      shade.addColorStop(0.65, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(0,0,0,0.95)');
      ctx.fillStyle = shade; ctx.fillRect(0, 0, 320, 200);
    }
    if (gain < 1) {
      ctx.fillStyle = 'rgba(0,0,0,' + Math.max(0, 1 - gain) + ')';
      ctx.fillRect(0, 0, 320, 200);
    }
    var resolution = Math.max(10, Math.min(100, number('pixelRes')));
    if (resolution < 100) {
      mctx.imageSmoothingEnabled = true; mctx.imageSmoothingQuality = 'high';
      mctx.drawImage(canvas, 0, 0, 22, 6);
      ctx.save(); ctx.globalAlpha = (100 - resolution) / 90;
      ctx.imageSmoothingEnabled = false; ctx.drawImage(matrix, 0, 0, 320, 200); ctx.restore();
    }
  }
  function frame(timestamp) {
    var dt = last === null ? 1 / 60 : Math.max(0, Math.min(0.05, (timestamp - last) / 1000));
    last = timestamp; render(dt); window.requestAnimationFrame(frame);
  }
  function start() {
    if (started) return;
    started = true; window.requestAnimationFrame(frame);
  }
  window.onEngineReady = start;
  start();
}());
