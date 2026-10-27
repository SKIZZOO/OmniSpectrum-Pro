// Authored extension, embedded by tools/build_synthwave.js.
function renderRetroScene(ctx, time, getColor, density, scale, secondary, bass, mid, kick, combat, obsidian, scene) {
  var horizon = height * Number(window.gridHeight) / 100;
  var amount = Math.max(4, Math.round(12 * density));
  var pulse = window.bassSunPulse ? bass + (kick ? 0.3 : 0) : 0;
  var energy = (obsidian ? 0.55 : 0.85) + pulse * 0.12;
  var pace = combat ? 1.3 : 1;
  function paint(t, alpha) {
    var c = getColor(t); return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + Math.max(0, Math.min(1, alpha)) + ')';
  }
  function line(t, alpha, width) {
    ctx.strokeStyle = paint(t, alpha); ctx.lineWidth = Math.max(2.5, width); ctx.stroke();
  }
  ctx.save();
  if (window.starsOn) {
    for (var star = 0; star < amount; star++) {
      var sx = (star * 73.1) % 320, sy = (star * 37.9) % Math.max(1, horizon);
      ctx.fillStyle = paint(star / amount, 0.25 + 0.2 * Math.sin(time + star));
      ctx.beginPath(); ctx.arc(sx, sy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (scene === 'Neon Highway Pursuit') {
    if (window.mountainsOn) renderMountains(ctx, horizon, getColor, mid, density, secondary, kick, combat, obsidian);
    // Perspective road bends continuously; segment depth is integrated from time.
    var bend = Math.sin(time * 0.5) * 48;
    for (var lane = -2; lane <= 2; lane++) {
      ctx.beginPath();
      for (var s = 0; s <= 30; s++) {
        var z = s / 30, roadY = horizon + z * z * (height - horizon);
        var roadX = 160 + bend * (1 - z) * z + lane * z * 80 * scale;
        if (!s) ctx.moveTo(roadX, roadY); else ctx.lineTo(roadX, roadY);
      }
      line(lane % 2 ? 0.25 : 0.8, energy, lane === -2 || lane === 2 ? 4 : 2.5);
    }
    for (var marker = 0; marker < amount; marker++) {
      var depth = ((marker / amount + time * 0.25 * pace) % 1);
      var markerY = horizon + depth * depth * (height - horizon);
      for (var side = -1; side <= 1; side += 2) {
        ctx.beginPath(); ctx.moveTo(160 + bend * (1 - depth) * depth + side * depth * 160 * scale, markerY);
        ctx.lineTo(160 + bend * (1 - depth) * depth + side * depth * 185 * scale, markerY - 4 - depth * 7);
        line(side > 0 ? 0.25 : 0.8, depth * energy, 3 + depth * 2);
      }
    }
    if (secondary) {
      for (var car = 0; car < 3; car++) {
        var carZ = (0.2 + car * 0.25 + time * 0.045 * pace) % 1;
        var cy = horizon + carZ * carZ * (height - horizon);
        var cx = 160 + (car - 1) * carZ * 105 + bend * (1 - carZ) * carZ;
        var carW = Math.max(6, carZ * 22 * scale);
        ctx.fillStyle = paint(0.2, energy); ctx.fillRect(cx - carW, cy, carW * 2, 4 + carZ * 5);
        ctx.fillStyle = paint(0.8, 0.9); ctx.fillRect(cx - carW, cy + 3, 5, 3); ctx.fillRect(cx + carW - 5, cy + 3, 5, 3);
      }
    }
  } else if (scene === 'Retro Arcade Portal') {
    // Nested octagonal portals, with alternating orientation and chasing corners.
    var rotation = Math.sin(time * 0.6) * 0.25;
    for (var portal = amount - 1; portal >= 0; portal--) {
      var travel = (portal / amount + time * 0.14 * pace) % 1;
      var reach = (12 + travel * travel * 210) * scale;
      ctx.beginPath();
      for (var corner = 0; corner <= 8; corner++) {
        var angle = corner / 8 * Math.PI * 2 + rotation * (portal % 2 ? -1 : 1);
        var px = 160 + Math.cos(angle) * reach, py = horizon + Math.sin(angle) * reach * 0.65;
        if (!corner) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      line(travel, travel * energy, 3 + travel * 3 + mid * 2);
      if (secondary) {
        var chase = time * 2 + portal * 0.8;
        ctx.fillStyle = paint(travel + 0.2, Math.min(1, travel + 0.3));
        ctx.beginPath(); ctx.arc(160 + Math.cos(chase) * reach, horizon + Math.sin(chase) * reach * 0.65, 3 + travel * 2, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (window.mountainsOn) {
      ctx.beginPath(); ctx.moveTo(0, height); ctx.lineTo(160, horizon); ctx.lineTo(320, height); line(0.6, 0.3, 3);
    }
  } else {
    // Three skyline layers: silhouettes, lit facades, and moving window traffic.
    for (var layer = 0; layer < 3; layer++) {
      if (layer === 0 && !window.mountainsOn) continue;
      var buildings = Math.max(5, Math.round(amount * (0.6 + layer * 0.2)));
      var spacing = 360 / buildings;
      for (var building = -1; building < buildings + 1; building++) {
        var drift = (time * (3 + layer * 4) * pace) % spacing;
        var bx = building * spacing - drift;
        var bh = (18 + ((building + buildings) * 37 % 65)) * scale * (0.55 + layer * 0.2);
        var base = horizon + layer * 28;
        ctx.fillStyle = '#000000'; ctx.fillRect(bx, base - bh, spacing - 4, bh);
        ctx.beginPath(); ctx.moveTo(bx, base); ctx.lineTo(bx, base - bh); ctx.lineTo(bx + spacing - 4, base - bh); ctx.lineTo(bx + spacing - 4, base);
        line(layer / 3 + building * 0.04, energy * (0.3 + layer * 0.2), 2.5);
        if (secondary) {
          for (var floor = 0; floor < Math.floor(bh / 11); floor++) {
            ctx.fillStyle = paint((building + floor) % 4 / 4, 0.3 + 0.4 * (0.5 + 0.5 * Math.sin(time * 2 + building + floor)));
            ctx.fillRect(bx + 4, base - bh + 5 + floor * 11, Math.max(3, spacing - 12), 3.5);
          }
        }
      }
    }
    // Broken neon reflections ripple on the water beneath the city.
    for (var reflection = 0; reflection < amount; reflection++) {
      var ry = horizon + 60 + reflection * 4;
      ctx.beginPath(); ctx.moveTo(15 + Math.sin(time * 2 + reflection) * 15, ry); ctx.lineTo(300 + Math.cos(time + reflection) * 12, ry);
      line(reflection / amount, 0.12 + mid * 0.12, 3);
    }
  }
  ctx.restore();
}
