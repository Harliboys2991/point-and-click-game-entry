// The Clockwork Conservatory — painted scenes and characters.
// Every background is drawn in code: layered gradients, glass arches,
// plants, books, gears and starlight, with a clear focal point in
// each room and silhouettes the judge can read at thumbnail size.

import { STAGE, seeded } from './config.js';

export function roundedPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function verticalGradient(ctx, stops, height = STAGE.sceneBottom) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  for (const [at, color] of stops) gradient.addColorStop(at, color);
  return gradient;
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r, color) {
  ellipse(ctx, x, y, r, r, color);
}

function starField(ctx, count, height, time, tint = '#ffe9b8') {
  for (let i = 0; i < count; i += 1) {
    const x = seeded(i, 3) * STAGE.width;
    const y = seeded(i, 7) * height;
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(time * 0.0016 + i));
    ctx.globalAlpha = 0.25 + twinkle * 0.65;
    circle(ctx, x, y, 1 + seeded(i, 11) * 2.1, tint);
  }
  ctx.globalAlpha = 1;
}

function fireflies(ctx, count, time, baseY = 430) {
  for (let i = 0; i < count; i += 1) {
    const x = 70 + seeded(i, 21) * 1140 + Math.sin(time * 0.0007 + i * 2.1) * 26;
    const y = baseY - seeded(i, 23) * 250 + Math.cos(time * 0.0009 + i) * 18;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 16);
    glow.addColorStop(0, 'rgba(255,232,150,0.85)');
    glow.addColorStop(1, 'rgba(255,232,150,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();
  }
}

function floorBoards(ctx, top, colors) {
  ctx.fillStyle = verticalGradient(ctx, [[0, colors[0]], [1, colors[1]]]);
  ctx.fillRect(0, top, STAGE.width, STAGE.sceneBottom - top);
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 15; i += 1) {
    const x = i * 96 - 40;
    ctx.beginPath();
    ctx.moveTo(x, STAGE.sceneBottom);
    ctx.lineTo(640 + (x - 640) * 0.62, top);
    ctx.stroke();
  }
  for (let i = 0; i < 4; i += 1) {
    const y = top + 22 + i * 30;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(STAGE.width, y);
    ctx.stroke();
  }
  const sheen = ctx.createLinearGradient(0, top, 0, STAGE.sceneBottom);
  sheen.addColorStop(0, 'rgba(255,255,255,0.13)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, top, STAGE.width, STAGE.sceneBottom - top);
}

function glassArch(ctx, cx, top, w, h, frame, glass) {
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, top + h);
  ctx.lineTo(cx - w / 2, top + w / 2);
  ctx.arc(cx, top + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(cx + w / 2, top + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = frame;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.lineWidth = 3;
  for (const offset of [-w / 4, 0, w / 4]) {
    ctx.beginPath();
    ctx.moveTo(cx + offset, top + h);
    ctx.lineTo(cx + offset, top + 18 + Math.abs(offset) * 0.35);
    ctx.stroke();
  }
  for (let i = 1; i < 4; i += 1) {
    const y = top + (h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, y);
    ctx.lineTo(cx + w / 2, y);
    ctx.stroke();
  }
}

function leaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(size * 0.55, -size * 0.34, size, 0);
  ctx.quadraticCurveTo(size * 0.55, size * 0.34, 0, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(size - 3, 0);
  ctx.stroke();
  ctx.restore();
}

function plantCluster(ctx, x, y, scale, time, palette = ['#1d6b52', '#2b8a63', '#57b47e']) {
  for (let i = 0; i < 17; i += 1) {
    const angle = -2.7 + (i / 16) * 2.3 + Math.sin(time * 0.001 + i) * 0.045;
    const size = (44 + seeded(i, x) * 58) * scale;
    leaf(ctx, x + (seeded(i, y) - 0.5) * 44 * scale, y, size, angle, palette[i % palette.length]);
  }
  ellipse(ctx, x, y + 8 * scale, 42 * scale, 13 * scale, 'rgba(0,0,0,0.28)');
}

function hangingVines(ctx, time, color = '#2d7a58') {
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  for (let i = 0; i < 9; i += 1) {
    const x = 90 + i * 138 + seeded(i, 31) * 50;
    const length = 90 + seeded(i, 37) * 150;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + Math.sin(time * 0.0008 + i) * 16, length * 0.55, x + 12, length);
    ctx.stroke();
    for (let j = 0; j < 5; j += 1) {
      leaf(ctx, x + Math.sin(j + i) * 10, 26 + j * (length / 5), 30, j % 2 ? 0.5 : 2.6, j % 2 ? '#3f9a6c' : '#256f50');
    }
  }
}

function brassGear(ctx, x, y, radius, teeth, angle, color = '#b9822e') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  for (let i = 0; i < teeth; i += 1) {
    ctx.save();
    ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(radius * 0.82, -radius * 0.11, radius * 0.3, radius * 0.22);
    ctx.restore();
  }
  circle(ctx, 0, 0, radius, color);
  circle(ctx, 0, 0, radius * 0.68, '#7c551f');
  circle(ctx, 0, 0, radius * 0.24, '#e8bd67');
  ctx.strokeStyle = 'rgba(255,235,180,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.82, -2.4, -0.7);
  ctx.stroke();
  ctx.restore();
}

function bookRow(ctx, x, y, width, count, salt) {
  const colors = ['#7a3b4f', '#27566b', '#80612a', '#3f6b4f', '#5d4378', '#94502f', '#2e4a7a'];
  let cursor = x;
  for (let i = 0; i < count && cursor < x + width - 14; i += 1) {
    const w = 15 + seeded(i, salt) * 17;
    const h = 52 + seeded(i, salt + 1) * 34;
    ctx.fillStyle = colors[(i + salt) % colors.length];
    ctx.fillRect(cursor, y - h, w, h);
    ctx.fillStyle = 'rgba(255,226,160,0.75)';
    ctx.fillRect(cursor + 3, y - h + 9, w - 6, 3);
    ctx.fillRect(cursor + 3, y - 16, w - 6, 3);
    cursor += w + 3;
  }
}

function drawOrrery(ctx, x, y, time, flags) {
  ellipse(ctx, x, y + 150, 190, 30, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = '#4a2f1d';
  ctx.beginPath();
  ctx.moveTo(x - 92, y + 148);
  ctx.lineTo(x - 54, y + 48);
  ctx.lineTo(x + 54, y + 48);
  ctx.lineTo(x + 92, y + 148);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4426';
  ctx.fillRect(x - 108, y + 138, 216, 18);
  ctx.strokeStyle = '#d9a84e';
  ctx.lineWidth = 5;
  for (const [rx, ry, tilt] of [[150, 52, -0.32], [118, 92, 0.42], [82, 128, -0.12]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt + Math.sin(time * 0.00022) * 0.03);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  const sunGlow = ctx.createRadialGradient(x, y, 0, x, y, 92);
  sunGlow.addColorStop(0, flags.ringsAligned ? 'rgba(255,214,120,0.95)' : 'rgba(255,190,90,0.5)');
  sunGlow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(x, y, 92, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, x, y, 34, '#f2b64f');
  circle(ctx, x - 10, y - 11, 12, '#ffe2a0');
  const lensColors = ['#f59b35', '#35c4b5', '#9a6bff'];
  lensColors.forEach((color, index) => {
    const angle = time * 0.00045 + index * 2.09;
    const lx = x + Math.cos(angle) * (104 + index * 18);
    const ly = y + Math.sin(angle) * (48 + index * 13);
    const installed = flags.lensesInstalled > index;
    circle(ctx, lx, ly, installed ? 17 : 13, installed ? color : '#2c3358');
    ctx.strokeStyle = '#e8bd67';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(lx, ly, installed ? 17 : 13, 0, Math.PI * 2);
    ctx.stroke();
    if (installed) circle(ctx, lx - 5, ly - 6, 5, 'rgba(255,255,255,0.85)');
  });
}

function paintConservatory(ctx, state, time) {
  ctx.fillStyle = verticalGradient(ctx, [[0, '#17224f'], [0.55, '#1d3a5c'], [1, '#12362f']]);
  ctx.fillRect(0, 0, STAGE.width, STAGE.sceneBottom);
  starField(ctx, 90, 300, time);
  circle(ctx, 1058, 82, 38, '#f4e3b2');
  circle(ctx, 1042, 72, 34, '#1b2a57');
  for (const cx of [210, 640, 1070]) {
    glassArch(ctx, cx, 34, 330, 390, 'rgba(201,151,63,0.9)', 'rgba(105,190,205,0.13)');
  }
  ctx.strokeStyle = 'rgba(232,189,103,0.65)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(640, 430, 610, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  floorBoards(ctx, 424, ['#31594a', '#17352d']);
  plantCluster(ctx, 150, 448, 1.25, time);
  plantCluster(ctx, 390, 462, 0.95, time + 400);
  plantCluster(ctx, 1120, 452, 1.15, time + 800);
  hangingVines(ctx, time);
  // Archive door, west.
  ctx.fillStyle = '#3a2418';
  roundedPath(ctx, 26, 248, 88, 282, 42);
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 5;
  ctx.stroke();
  circle(ctx, 96, 398, 7, '#e8bd67');
  // Greenhouse arch, east.
  glassArch(ctx, 1214, 224, 104, 306, '#c9973f', 'rgba(84,220,190,0.22)');
  // Potting bench with the shears glinting on it.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(154, 428, 226, 18);
  ctx.fillRect(172, 446, 16, 62);
  ctx.fillRect(342, 446, 16, 62);
  for (let i = 0; i < 4; i += 1) {
    const px = 184 + i * 48;
    ctx.fillStyle = ['#a85f3a', '#2e7d74', '#80612a', '#7a3b4f'][i];
    ctx.beginPath();
    ctx.moveTo(px, 428);
    ctx.lineTo(px + 8, 398);
    ctx.lineTo(px + 36, 398);
    ctx.lineTo(px + 42, 428);
    ctx.closePath();
    ctx.fill();
    plantCluster(ctx, px + 21, 402, 0.42, time + i * 300);
  }
  if (!state.inventory.includes('shears') && !state.flags.vineCut) {
    drawItemIcon(ctx, 'shears', 338, 414, 1.15);
    circle(ctx, 352, 398, 4 + Math.sin(time * 0.006) * 1.5, '#fff3c4');
  }
  drawOrrery(ctx, 653, 300, time, state.flags);
  // Seedlings in a brass tray.
  ctx.fillStyle = '#6b4426';
  ctx.fillRect(1032, 462, 160, 16);
  ctx.fillRect(1048, 478, 14, 42);
  ctx.fillRect(1160, 478, 14, 42);
  for (let i = 0; i < 5; i += 1) {
    const px = 1052 + i * 30;
    ctx.fillStyle = '#8a5132';
    ctx.fillRect(px, 438, 22, 26);
    const grown = state.flags.seedlingsWatered ? 1.25 : 0.62;
    leaf(ctx, px + 11, 440, 24 * grown, -2.25, '#57b47e');
    leaf(ctx, px + 11, 440, 24 * grown, -0.9, '#2b8a63');
    if (state.flags.seedlingsWatered) circle(ctx, px + 11, 420, 5, '#ffd98a');
  }
  if (!state.flags.mothConservatory) drawBrassMoth(ctx, 383, 313, time);
  fireflies(ctx, 18, time, 470);
}

function paintArchive(ctx, state, time) {
  ctx.fillStyle = verticalGradient(ctx, [[0, '#1b1f45'], [0.6, '#27355e'], [1, '#17384a']]);
  ctx.fillRect(0, 0, STAGE.width, STAGE.sceneBottom);
  glassArch(ctx, 640, 22, 420, 300, 'rgba(201,151,63,0.75)', 'rgba(120,190,220,0.12)');
  starField(ctx, 55, 240, time);
  // Tall shelves.
  for (const shelfX of [398, 640]) {
    ctx.fillStyle = '#3d281a';
    ctx.fillRect(shelfX, 112, 242, 210);
    for (let row = 0; row < 3; row += 1) {
      const y = 176 + row * 64;
      bookRow(ctx, shelfX + 14, y, 214, 12, row * 7 + shelfX);
      ctx.fillStyle = '#5a3a22';
      ctx.fillRect(shelfX + 6, y, 230, 9);
    }
  }
  floorBoards(ctx, 430, ['#274b5c', '#122c3a']);
  // Flood water over the floorboards.
  ctx.fillStyle = 'rgba(62,170,190,0.34)';
  ctx.beginPath();
  ctx.moveTo(0, 486);
  for (let x = 0; x <= STAGE.width; x += 80) {
    ctx.quadraticCurveTo(x + 40, 478 + Math.sin(time * 0.002 + x) * 5, x + 80, 486);
  }
  ctx.lineTo(STAGE.width, STAGE.sceneBottom);
  ctx.lineTo(0, STAGE.sceneBottom);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,240,245,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i += 1) {
    const y = 496 + i * 7;
    ctx.beginPath();
    ctx.moveTo(seeded(i, 41) * 900, y);
    ctx.lineTo(seeded(i, 41) * 900 + 130 + seeded(i, 43) * 180, y);
    ctx.stroke();
  }
  // Doors.
  for (const dx of [24, 1166]) {
    ctx.fillStyle = '#2c2118';
    roundedPath(ctx, dx, 236, 92, 294, 40);
    ctx.fill();
    ctx.strokeStyle = dx < 100 ? '#8fb7c9' : '#c9973f';
    ctx.lineWidth = 5;
    ctx.stroke();
    circle(ctx, dx + (dx < 100 ? 72 : 20), 398, 7, '#e8bd67');
  }
  // Celestial globe.
  ellipse(ctx, 271, 492, 92, 18, 'rgba(0,0,0,0.35)');
  ctx.strokeStyle = '#8a5a24';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(271, 492);
  ctx.lineTo(271, 414);
  ctx.stroke();
  const globe = ctx.createRadialGradient(238, 306, 10, 271, 344, 92);
  globe.addColorStop(0, '#7fd4d8');
  globe.addColorStop(0.55, '#2e6f9e');
  globe.addColorStop(1, '#1c335f');
  circle(ctx, 271, 344, 84, globe);
  ctx.strokeStyle = 'rgba(255,232,170,0.75)';
  ctx.lineWidth = 3;
  for (const ry of [30, 58, 80]) {
    ctx.beginPath();
    ctx.ellipse(271, 344, 84, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  starField(ctx, 0, 0, time);
  for (let i = 0; i < 22; i += 1) {
    circle(ctx, 205 + seeded(i, 51) * 132, 282 + seeded(i, 53) * 124, 2.2, '#ffe9b8');
  }
  if (!state.flags.globeOpened) {
    circle(ctx, 318, 300, 13, '#9a6bff');
    ctx.strokeStyle = '#e8bd67';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(318, 300, 13, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Tide table with the chart spiral.
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(492, 430, 296, 20);
  ctx.fillRect(516, 450, 18, 62);
  ctx.fillRect(746, 450, 18, 62);
  ctx.fillStyle = '#e8d9ae';
  roundedPath(ctx, 522, 366, 236, 68, 8);
  ctx.fill();
  ctx.strokeStyle = '#80612a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = '#27566b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let a = 0; a < Math.PI * 5; a += 0.22) {
    const r = 4 + a * 3.4;
    const x = 640 + Math.cos(a) * r;
    const y = 400 + Math.sin(a) * r * 0.42;
    if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  drawSymbol(ctx, 'shell', 566, 400, 17, '#7a3b4f');
  drawSymbol(ctx, 'star', 640, 386, 17, '#b9822e');
  drawSymbol(ctx, 'moon', 714, 400, 17, '#27566b');
  // Symbol drawer cabinet.
  ctx.fillStyle = '#50331f';
  roundedPath(ctx, 884, 238, 228, 232, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 5;
  ctx.stroke();
  for (let row = 0; row < 3; row += 1) {
    const y = 262 + row * 62;
    ctx.fillStyle = state.flags.drawerOpen && row === 1 ? '#2c1c10' : '#654226';
    roundedPath(ctx, 902, y, 192, 48, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232,189,103,0.65)';
    ctx.lineWidth = 2;
    ctx.stroke();
    circle(ctx, 998, y + 24, 6, '#e8bd67');
  }
  drawSymbol(ctx, 'shell', 946, 334, 19, '#ffd98a');
  drawSymbol(ctx, 'star', 998, 334, 19, '#ffd98a');
  drawSymbol(ctx, 'moon', 1050, 334, 19, '#ffd98a');
  if (!state.flags.mothArchive) drawBrassMoth(ctx, 850, 184, time + 500);
  fireflies(ctx, 10, time, 440);
}

export function drawSymbol(ctx, symbol, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  if (symbol === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? size : size * 0.45;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (symbol === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, size, Math.PI * 0.35, Math.PI * 1.65);
    ctx.quadraticCurveTo(size * 0.55, 0, Math.cos(Math.PI * 0.35) * size, Math.sin(Math.PI * 0.35) * size);
    ctx.fill();
  } else if (symbol === 'sun') {
    circle(ctx, 0, 0, size * 0.52, color);
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * size * 0.68, Math.sin(angle) * size * 0.68);
      ctx.lineTo(Math.cos(angle) * size, Math.sin(angle) * size);
      ctx.stroke();
    }
  } else {
    ctx.beginPath();
    ctx.arc(0, size * 0.25, size * 0.82, Math.PI, 0);
    ctx.quadraticCurveTo(size * 0.4, size * 0.85, 0, size * 0.72);
    ctx.quadraticCurveTo(-size * 0.4, size * 0.85, -size * 0.82, size * 0.25);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 2;
    for (const offset of [-0.45, 0, 0.45]) {
      ctx.beginPath();
      ctx.moveTo(offset * size, -size * 0.5);
      ctx.lineTo(offset * size * 1.35, size * 0.62);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawBrassMoth(ctx, x, y, time) {
  const flap = Math.sin(time * 0.012) * 0.45;
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 0.003) * 5);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.rotate(-0.5 - flap);
    ellipse(ctx, 17, 0, 20, 10, '#d9a84e');
    ellipse(ctx, 14, 8, 14, 7, '#9a6bff');
    ctx.restore();
  }
  ellipse(ctx, 0, 2, 5, 13, '#5a3a22');
  circle(ctx, 0, -12, 6, '#e8bd67');
  ctx.restore();
}

function paintGreenhouse(ctx, state, time) {
  ctx.fillStyle = verticalGradient(ctx, [[0, '#12294a'], [0.55, '#17453f'], [1, '#0f352c']]);
  ctx.fillRect(0, 0, STAGE.width, STAGE.sceneBottom);
  starField(ctx, 70, 260, time);
  circle(ctx, 190, 86, 34, '#f4e3b2');
  circle(ctx, 176, 76, 30, '#15304f');
  for (const cx of [300, 680, 1040]) {
    glassArch(ctx, cx, 28, 350, 410, 'rgba(120,220,190,0.55)', 'rgba(90,220,190,0.1)');
  }
  floorBoards(ctx, 432, ['#2c5c46', '#14362a']);
  hangingVines(ctx, time + 900, '#357a55');
  glassArch(ctx, 66, 224, 104, 306, '#c9973f', 'rgba(105,190,205,0.18)');
  plantCluster(ctx, 180, 470, 1.3, time);
  plantCluster(ctx, 470, 478, 1.0, time + 300, ['#14532d', '#1d7a5c', '#7ac74f']);
  plantCluster(ctx, 930, 474, 1.1, time + 700);
  // Silver vine, cut or whole, with the amber lens caught in it.
  ctx.strokeStyle = state.flags.vineCut ? '#6b7f72' : '#b9c9bd';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(250, 452);
  ctx.bezierCurveTo(210, 340, 390, 330, 350, 238);
  ctx.bezierCurveTo(325, 180, 420, 190, 438, 250);
  ctx.stroke();
  for (let i = 0; i < 13; i += 1) {
    const x = 250 + Math.sin(i * 1.7) * 78 + i * 13;
    const y = 430 - i * 17;
    leaf(ctx, x, y, 42, i % 2 ? 0.35 : 2.75, i % 2 ? '#8fb996' : '#4d8a68');
  }
  if (!state.flags.vineCut) {
    circle(ctx, 392, 300, 19, '#f59b35');
    ctx.strokeStyle = '#e8bd67';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(392, 300, 19, 0, Math.PI * 2);
    ctx.stroke();
    circle(ctx, 385, 292, 6, '#fff0c0');
  }
  // Moonflower: bud or bloom, the focal point of the room.
  ellipse(ctx, 658, 490, 130, 24, 'rgba(0,0,0,0.34)');
  ctx.strokeStyle = '#2b8a63';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(658, 488);
  ctx.quadraticCurveTo(638, 390, 658, 318);
  ctx.stroke();
  leaf(ctx, 650, 438, 86, 2.85, '#1d6b52');
  leaf(ctx, 664, 420, 92, 0.25, '#2b8a63');
  if (state.flags.flowerBloomed) {
    const glow = ctx.createRadialGradient(658, 272, 0, 658, 272, 150);
    glow.addColorStop(0, 'rgba(140,255,225,0.75)');
    glow.addColorStop(1, 'rgba(140,255,225,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(658, 272, 150, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 9; i += 1) {
      const angle = (i / 9) * Math.PI * 2 + Math.sin(time * 0.001) * 0.03;
      ctx.save();
      ctx.translate(658, 272);
      ctx.rotate(angle);
      ellipse(ctx, 62, 0, 66, 25, i % 2 ? '#c9f2e4' : '#8fe3cf');
      ctx.restore();
    }
    circle(ctx, 658, 272, 34, '#fff3c4');
    if (!state.inventory.includes('tealLens') && !state.flags.tealTaken) {
      circle(ctx, 658, 272, 19, '#35c4b5');
      ctx.strokeStyle = '#e8bd67';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(658, 272, 19, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    ellipse(ctx, 658, 282, 42, 64, '#7ac7a8');
    ellipse(ctx, 642, 272, 24, 54, '#a8e0c2');
    ctx.strokeStyle = '#2b8a63';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(658, 220);
    ctx.quadraticCurveTo(640, 282, 658, 342);
    ctx.stroke();
  }
  // Rain mirror.
  ctx.fillStyle = '#3d281a';
  roundedPath(ctx, 838, 202, 126, 238, 58);
  ctx.fill();
  const mirror = ctx.createLinearGradient(850, 210, 950, 430);
  mirror.addColorStop(0, '#bfeaf2');
  mirror.addColorStop(0.5, '#4d8aa8');
  mirror.addColorStop(1, '#1d3a5c');
  ctx.fillStyle = mirror;
  roundedPath(ctx, 850, 214, 102, 214, 48);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(878, 402);
  ctx.lineTo(934, 244);
  ctx.stroke();
  // Moonpool.
  ellipse(ctx, 1105, 470, 132, 42, '#0d2f42');
  ellipse(ctx, 1105, 462, 122, 36, '#1d6f8e');
  ellipse(ctx, 1078, 456, 58, 15, 'rgba(190,240,245,0.55)');
  ctx.strokeStyle = 'rgba(220,250,255,0.7)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    const r = 22 + ((time * 0.025 + i * 24) % 64);
    ctx.globalAlpha = 1 - r / 95;
    ctx.beginPath();
    ctx.ellipse(1105, 464, r * 1.5, r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  circle(ctx, 1128, 448, 17, '#f4e3b2');
  fireflies(ctx, 24, time, 480);
}

function paintGearRoom(ctx, state, time) {
  ctx.fillStyle = verticalGradient(ctx, [[0, '#241b33'], [0.55, '#3a2733'], [1, '#241a1c']]);
  ctx.fillRect(0, 0, STAGE.width, STAGE.sceneBottom);
  ctx.fillStyle = 'rgba(255,170,90,0.08)';
  for (let i = 0; i < 7; i += 1) ctx.fillRect(90 + i * 172, 0, 72, 430);
  brassGear(ctx, 300, 168, 92, 12, time * 0.00018, '#8a5a24');
  brassGear(ctx, 462, 132, 62, 10, -time * 0.00026, '#b9822e');
  brassGear(ctx, 872, 140, 78, 12, time * 0.00014, '#7c551f');
  floorBoards(ctx, 438, ['#4a3428', '#241a16']);
  ctx.fillStyle = '#2c2118';
  roundedPath(ctx, 24, 236, 92, 294, 40);
  ctx.fill();
  ctx.strokeStyle = '#8fb7c9';
  ctx.lineWidth = 5;
  ctx.stroke();
  // Mainspring winch.
  ellipse(ctx, 335, 506, 180, 26, 'rgba(0,0,0,0.4)');
  ctx.fillStyle = '#50331f';
  roundedPath(ctx, 196, 360, 278, 132, 16);
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 5;
  ctx.stroke();
  brassGear(ctx, 335, 356, 76, 12, state.flags.wound ? time * 0.0007 : 0.4, '#c9973f');
  ctx.strokeStyle = '#e8bd67';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(335, 356, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#1d1420';
  roundedPath(ctx, 292, 446, 86, 30, 8);
  ctx.fill();
  ctx.fillStyle = state.flags.wound ? '#8fe3cf' : '#f2b64f';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.flags.wound ? 'WOUND' : 'SLEEPING', 335, 467);
  // Tool locker.
  ctx.fillStyle = '#274b5c';
  roundedPath(ctx, 552, 238, 126, 252, 10);
  ctx.fill();
  ctx.strokeStyle = '#8fb7c9';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(190,240,245,0.55)';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(576, 272 + i * 18);
    ctx.lineTo(654, 272 + i * 18);
    ctx.stroke();
  }
  circle(ctx, 652, 392, 8, '#e8bd67');
  if (!state.flags.lockerOpen) drawItemIcon(ctx, 'lensCloth', 615, 452, 0.9);
  // Three valves with gauges.
  const valves = [
    ['red', 804, '#c94f4f'],
    ['gold', 920, '#e0a83c'],
    ['blue', 1036, '#4f83c9'],
  ];
  ctx.fillStyle = '#3a2a20';
  ctx.fillRect(736, 402, 368, 26);
  for (const [name, x, color] of valves) {
    ctx.strokeStyle = '#8a5a24';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(x, 428);
    ctx.lineTo(x, 330);
    ctx.stroke();
    circle(ctx, x, 292, 43, '#f4e8cf');
    ctx.strokeStyle = '#5a3a22';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, 292, 43, 0, Math.PI * 2);
    ctx.stroke();
    const done = state.flags.valveProgress > valves.findIndex((v) => v[0] === name) || state.flags.valvesDone;
    const needle = done ? -0.7 : 0.85;
    ctx.strokeStyle = '#7a2e2e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, 292);
    ctx.lineTo(x + Math.sin(needle) * 32, 292 - Math.cos(needle) * 32);
    ctx.stroke();
    ctx.save();
    ctx.translate(x, 356);
    ctx.rotate(done ? 1.2 : 0);
    ctx.strokeStyle = color;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 4; i += 1) {
      const angle = (i / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(angle) * 34, Math.sin(angle) * 34);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#f4e8cf';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(name.toUpperCase(), x, 452);
  }
  // Roof lift cage.
  ctx.fillStyle = state.flags.valvesDone ? 'rgba(140,255,225,0.16)' : 'rgba(0,0,0,0.28)';
  roundedPath(ctx, 1128, 206, 126, 324, 12);
  ctx.fill();
  ctx.strokeStyle = state.flags.valvesDone ? '#8fe3cf' : '#8a5a24';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let i = 1; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(1128 + i * 25, 206);
    ctx.lineTo(1128 + i * 25, 530);
    ctx.stroke();
  }
  ctx.fillStyle = '#f4e8cf';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ROOF', 1191, 192);
  fireflies(ctx, 7, time, 430);
}

function paintRooftop(ctx, state, time) {
  const dawn = state.flags.ending === 'dawn' || state.shot === 'ending';
  ctx.fillStyle = verticalGradient(ctx, dawn
    ? [[0, '#2c3a6e'], [0.48, '#8a5a7a'], [0.78, '#e8956d'], [1, '#f7c873']]
    : [[0, '#101736'], [0.6, '#24305e'], [1, '#3a4a7a']]);
  ctx.fillRect(0, 0, STAGE.width, STAGE.sceneBottom);
  starField(ctx, dawn ? 34 : 130, 330, time);
  if (dawn) {
    const glow = ctx.createRadialGradient(1020, 430, 0, 1020, 430, 360);
    glow.addColorStop(0, 'rgba(255,220,150,0.95)');
    glow.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(620, 60, 660, 488);
    circle(ctx, 1020, 430, 54, '#ffe2a0');
  } else {
    circle(ctx, 1090, 96, 40, '#f4e3b2');
    circle(ctx, 1072, 84, 36, '#1b2a57');
  }
  // Distant drowned city and conservatory dome silhouette.
  ctx.fillStyle = 'rgba(16,22,48,0.82)';
  for (let i = 0; i < 13; i += 1) {
    const x = i * 104 - 20;
    const h = 90 + seeded(i, 61) * 150;
    ctx.fillRect(x, 438 - h, 72, h);
    ctx.beginPath();
    ctx.moveTo(x, 438 - h);
    ctx.lineTo(x + 36, 402 - h);
    ctx.lineTo(x + 72, 438 - h);
    ctx.closePath();
    ctx.fill();
    for (let j = 0; j < 5; j += 1) {
      if (seeded(i * 9 + j, 67) > 0.45) {
        ctx.fillStyle = 'rgba(255,217,138,0.85)';
        ctx.fillRect(x + 12 + seeded(j, i) * 42, 438 - h + 24 + j * 26, 7, 10);
        ctx.fillStyle = 'rgba(16,22,48,0.82)';
      }
    }
  }
  ctx.beginPath();
  ctx.arc(238, 438, 150, Math.PI, 0);
  ctx.fill();
  floorBoards(ctx, 438, ['#3d3a5c', '#1d1c38']);
  // Lift cage.
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 6;
  roundedPath(ctx, 62, 262, 126, 268, 12);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let i = 1; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(62 + i * 25, 262);
    ctx.lineTo(62 + i * 25, 530);
    ctx.stroke();
  }
  // Telescope, the focal point.
  ellipse(ctx, 500, 510, 170, 24, 'rgba(0,0,0,0.36)');
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 13;
  for (const foot of [392, 500, 608]) {
    ctx.beginPath();
    ctx.moveTo(500, 408);
    ctx.lineTo(foot, 512);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(500, 372);
  ctx.rotate(-0.52);
  const tube = ctx.createLinearGradient(-190, 0, 210, 0);
  tube.addColorStop(0, '#7c551f');
  tube.addColorStop(0.45, '#e8bd67');
  tube.addColorStop(1, '#8a5a24');
  ctx.fillStyle = tube;
  roundedPath(ctx, -198, -34, 396, 68, 30);
  ctx.fill();
  ctx.fillStyle = '#2c3358';
  roundedPath(ctx, 168, -42, 52, 84, 16);
  ctx.fill();
  circle(ctx, 204, 0, 27, '#9fd8e8');
  circle(ctx, 196, -8, 9, '#ffffff');
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(-228, -16, 38, 32);
  ctx.restore();
  brassGear(ctx, 500, 418, 38, 10, time * 0.0003, '#c9973f');
  // Lens array on a brass stand.
  ellipse(ctx, 874, 504, 140, 22, 'rgba(0,0,0,0.36)');
  ctx.strokeStyle = '#8a5a24';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(874, 500);
  ctx.lineTo(874, 392);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(790, 392);
  ctx.lineTo(958, 392);
  ctx.stroke();
  ['#f59b35', '#35c4b5', '#9a6bff'].forEach((color, index) => {
    const x = 806 + index * 68;
    const y = 330 - (index === 1 ? 34 : 0);
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 58);
    glow.addColorStop(0, color + 'cc');
    glow.addColorStop(1, color + '00');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 58, 0, Math.PI * 2);
    ctx.fill();
    circle(ctx, x, y, 30, color);
    ctx.strokeStyle = '#e8bd67';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(x, y, 30, 0, Math.PI * 2);
    ctx.stroke();
    circle(ctx, x - 9, y - 11, 8, 'rgba(255,255,255,0.85)');
  });
  // Held constellation.
  ctx.strokeStyle = 'rgba(255,233,184,0.8)';
  ctx.lineWidth = 2.5;
  const points = [[1050, 210], [1108, 148], [1172, 190], [1218, 118], [1150, 246]];
  ctx.beginPath();
  points.forEach(([x, y], index) => (index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  for (const [x, y] of points) {
    circle(ctx, x, y, 6, '#ffe9b8');
    circle(ctx, x, y, 13, 'rgba(255,233,184,0.22)');
  }
  drawSymbol(ctx, 'star', 1108, 148, 18, '#ffd98a');
  drawSymbol(ctx, 'moon', 1172, 190, 16, '#c9f2e4');
  drawSymbol(ctx, 'shell', 1150, 246, 16, '#f2b6c9');
  if (!state.flags.mothRooftop) drawBrassMoth(ctx, 690, 250, time + 900);
  fireflies(ctx, 12, time, 480);
}

export function paintScene(ctx, scene, state, time) {
  if (scene === 'archive') paintArchive(ctx, state, time);
  else if (scene === 'greenhouse') paintGreenhouse(ctx, state, time);
  else if (scene === 'gearroom') paintGearRoom(ctx, state, time);
  else if (scene === 'rooftop') paintRooftop(ctx, state, time);
  else paintConservatory(ctx, state, time);
}

export function drawMira(ctx, x, y, scale, facing, walkPhase, moving) {
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(walkPhase * 0.35) * 1.6;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing * scale, scale);
  ellipse(ctx, 0, 4 + bob, 42, 10, 'rgba(0,0,0,0.36)');
  const swing = moving ? Math.sin(walkPhase) * 17 : 4;
  // Boots and legs under the coat.
  ctx.strokeStyle = '#2c2438';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -62);
  ctx.lineTo(-10 + swing, -8);
  ctx.moveTo(10, -62);
  ctx.lineTo(12 - swing, -8);
  ctx.stroke();
  ctx.fillStyle = '#171222';
  ellipse(ctx, -8 + swing, -4, 15, 7, '#171222');
  ellipse(ctx, 15 - swing, -4, 15, 7, '#171222');
  // Teal astronomer coat with a brass belt and satchel.
  const coat = ctx.createLinearGradient(0, -168, 0, -48);
  coat.addColorStop(0, '#1f7a78');
  coat.addColorStop(1, '#123f52');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-30, -52);
  ctx.quadraticCurveTo(-38, -126, -20, -158);
  ctx.lineTo(24, -158);
  ctx.quadraticCurveTo(40, -118, 34, -52);
  ctx.quadraticCurveTo(0, -38, -30, -52);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(2, -156);
  ctx.lineTo(4, -58);
  ctx.stroke();
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(-27, -104, 58, 10);
  circle(ctx, 3, -99, 7, '#ffe2a0');
  ctx.fillStyle = '#7a4a2a';
  roundedPath(ctx, -48, -108, 34, 42, 7);
  ctx.fill();
  ctx.strokeStyle = '#4a2f1d';
  ctx.lineWidth = 4;
  ctx.stroke();
  drawSymbol(ctx, 'star', -31, -87, 10, '#ffd98a');
  // Arms: one swinging, one ready to point at hotspots.
  ctx.strokeStyle = '#17635f';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(-22, -148);
  ctx.quadraticCurveTo(-44, -112, -34 + swing * 0.5, -82);
  ctx.moveTo(24, -148);
  ctx.quadraticCurveTo(48, -124, 54, -96 - (moving ? swing * 0.3 : 8));
  ctx.stroke();
  circle(ctx, -34 + swing * 0.5, -80, 8, '#e8b08a');
  circle(ctx, 55, -98 - (moving ? swing * 0.3 : 8), 8, '#e8b08a');
  // Scarf, face and auburn hair in a bun: readable by silhouette.
  ctx.fillStyle = '#8a3b2a';
  circle(ctx, -24, -214, 15, '#8a3b2a');
  circle(ctx, -24, -214, 7, '#a85a3a');
  ctx.beginPath();
  ctx.arc(-4, -188, 29, Math.PI * 0.72, Math.PI * 1.92);
  ctx.quadraticCurveTo(-30, -158, -18, -150);
  ctx.quadraticCurveTo(-26, -184, -4, -188);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b08a';
  circle(ctx, 7, -182, 25, '#e8b08a');
  ctx.fillStyle = '#8a3b2a';
  ctx.beginPath();
  ctx.arc(2, -196, 25, Math.PI * 1.02, Math.PI * 1.78);
  ctx.quadraticCurveTo(16, -188, 4, -184);
  ctx.quadraticCurveTo(-12, -188, -20, -182);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2b64f';
  ctx.beginPath();
  ctx.moveTo(-24, -162);
  ctx.lineTo(30, -162);
  ctx.lineTo(42, -138);
  ctx.lineTo(8, -146);
  ctx.lineTo(-8, -132);
  ctx.lineTo(-30, -142);
  ctx.closePath();
  ctx.fill();
  circle(ctx, 14, -184, 3.4, '#241a2e');
  ctx.strokeStyle = '#8a4a3a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(16, -170, 7, 0.25, 1.45);
  ctx.stroke();
  circle(ctx, 24, -174, 5, 'rgba(232,120,110,0.45)');
  ctx.restore();
}

export function drawPell(ctx, x, y, scale, time, happy = false) {
  const bob = Math.sin(time * 0.0022) * 3;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(scale, scale);
  ellipse(ctx, 0, 5 + bob, 44, 10, 'rgba(0,0,0,0.36)');
  ctx.strokeStyle = '#6b4a22';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-13, -58);
  ctx.lineTo(-16, -6);
  ctx.moveTo(15, -58);
  ctx.lineTo(19, -6);
  ctx.stroke();
  ellipse(ctx, -17, -3, 16, 7, '#3a2a18');
  ellipse(ctx, 21, -3, 16, 7, '#3a2a18');
  const body = ctx.createLinearGradient(0, -166, 0, -48);
  body.addColorStop(0, '#d9a84e');
  body.addColorStop(0.55, '#a8762e');
  body.addColorStop(1, '#6b4a22');
  ctx.fillStyle = body;
  roundedPath(ctx, -36, -164, 74, 116, 26);
  ctx.fill();
  ctx.strokeStyle = '#5a3a16';
  ctx.lineWidth = 4;
  ctx.stroke();
  brassGear(ctx, 0, -104, 25, 9, time * 0.0012, '#8a5a24');
  circle(ctx, 0, -104, 8, happy ? '#8fe3cf' : '#ffe2a0');
  ctx.strokeStyle = '#8a5a24';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-34, -148);
  ctx.quadraticCurveTo(-58, -112, -48, -78);
  ctx.moveTo(36, -148);
  ctx.quadraticCurveTo(62, -126, 66, -96 + Math.sin(time * 0.003) * 5);
  ctx.stroke();
  circle(ctx, -48, -76, 9, '#c9973f');
  circle(ctx, 67, -94 + Math.sin(time * 0.003) * 5, 9, '#c9973f');
  // Round brass head, glowing eyes, leaf hat.
  circle(ctx, 0, -196, 34, '#c9973f');
  circle(ctx, -11, -208, 12, 'rgba(255,240,200,0.55)');
  ctx.strokeStyle = '#5a3a16';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -196, 34, 0, Math.PI * 2);
  ctx.stroke();
  circle(ctx, -12, -198, 6, happy ? '#8fe3cf' : '#ffe9b8');
  circle(ctx, 14, -198, 6, happy ? '#8fe3cf' : '#ffe9b8');
  ctx.strokeStyle = '#5a3a16';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(1, -182, 13, happy ? 0.15 : 0.45, happy ? Math.PI - 0.15 : Math.PI - 0.45);
  ctx.stroke();
  leaf(ctx, -8, -228, 58, -0.45, '#2b8a63');
  leaf(ctx, 4, -232, 48, -2.65, '#57b47e');
  circle(ctx, 28, -224, 7, '#f2b6c9');
  ctx.restore();
}

export function drawItemIcon(ctx, id, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (id === 'tideChart') {
    ctx.fillStyle = '#e8d9ae';
    roundedPath(ctx, -22, -16, 44, 32, 4);
    ctx.fill();
    ctx.strokeStyle = '#80612a';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    drawSymbol(ctx, 'shell', -12, 1, 8, '#7a3b4f');
    drawSymbol(ctx, 'star', 2, -5, 8, '#b9822e');
    drawSymbol(ctx, 'moon', 14, 3, 8, '#27566b');
  } else if (id === 'emptyVial' || id === 'moonwater') {
    ctx.fillStyle = id === 'moonwater' ? '#7fd4d8' : 'rgba(190,230,240,0.45)';
    roundedPath(ctx, -11, -8, 22, 30, 8);
    ctx.fill();
    ctx.strokeStyle = '#d9f2f5';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#8a5a24';
    ctx.fillRect(-7, -20, 14, 12);
    if (id === 'moonwater') drawSymbol(ctx, 'moon', 0, 7, 8, '#fff3c4');
  } else if (id === 'shears') {
    ctx.strokeStyle = '#d9dee8';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-16, -20);
    ctx.lineTo(14, 12);
    ctx.moveTo(16, -20);
    ctx.lineTo(-14, 12);
    ctx.stroke();
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-16, 17, 8, 0, Math.PI * 2);
    ctx.arc(16, 17, 8, 0, Math.PI * 2);
    ctx.stroke();
    circle(ctx, 0, -3, 4, '#5a3a22');
  } else if (id.endsWith('Lens')) {
    const colors = {
      amberLens: '#f59b35',
      tealLens: '#35c4b5',
      smudgedLens: '#6f5a8a',
      violetLens: '#9a6bff',
    };
    circle(ctx, 0, 0, 19, colors[id] || '#9a6bff');
    ctx.strokeStyle = '#e8bd67';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.stroke();
    circle(ctx, -6, -7, 6, 'rgba(255,255,255,0.85)');
    if (id === 'smudgedLens') {
      ellipse(ctx, 6, 5, 11, 7, 'rgba(60,50,70,0.55)');
      ellipse(ctx, -8, 9, 8, 5, 'rgba(60,50,70,0.45)');
    }
  } else if (id === 'lensCloth') {
    ctx.fillStyle = '#b9c4cc';
    ctx.beginPath();
    ctx.moveTo(-22, -12);
    ctx.quadraticCurveTo(0, -22, 22, -10);
    ctx.lineTo(17, 18);
    ctx.quadraticCurveTo(0, 10, -18, 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6b7f8a';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    drawSymbol(ctx, 'star', 0, 1, 9, '#27566b');
  } else if (id === 'brassCrank') {
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-18, 16);
    ctx.lineTo(-18, -8);
    ctx.lineTo(10, -8);
    ctx.lineTo(10, -20);
    ctx.stroke();
    circle(ctx, -18, 18, 9, '#8a5a24');
    ctx.fillStyle = '#7a4a2a';
    roundedPath(ctx, 2, -27, 17, 13, 6);
    ctx.fill();
  } else {
    drawSymbol(ctx, 'star', 0, 0, 18, '#ffd98a');
  }
  ctx.restore();
}

export function drawHotspotGlow(ctx, hotspot, time, label) {
  const pulse = 0.55 + Math.sin(time * 0.006) * 0.25;
  ctx.save();
  ctx.strokeStyle = `rgba(255,217,138,${pulse})`;
  ctx.lineWidth = 3.5;
  ctx.setLineDash([10, 7]);
  roundedPath(ctx, hotspot.x + 3, hotspot.y + 3, hotspot.w - 6, hotspot.h - 6, 16);
  ctx.stroke();
  ctx.setLineDash([]);
  if (label) {
    ctx.font = 'bold 17px Georgia, serif';
    const width = ctx.measureText(label).width + 24;
    let x = Math.max(8, Math.min(STAGE.width - width - 8, hotspot.x + hotspot.w / 2 - width / 2));
    let y = Math.max(8, hotspot.y - 34);
    if (hotspot.id === 'orrery') y = hotspot.y + hotspot.h + 8;
    if (hotspot.id === 'drawer') x = Math.min(x, 842);
    if (hotspot.id === 'constellation') y = hotspot.y + hotspot.h + 8;
    ctx.fillStyle = 'rgba(16,20,44,0.88)';
    roundedPath(ctx, x, y, width, 29, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,138,0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffe9b8';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + width / 2, y + 20);
  }
  ctx.restore();
}
