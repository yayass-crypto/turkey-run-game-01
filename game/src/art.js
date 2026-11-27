// art.js — every picture in GOBBLE RUN is drawn with canvas paths, here.
// Original art: Giblet the turkey, Farmer Bram, the rolling oven, the
// carving knife, the barn, the pines. No images, no files, no network.

import { PALETTE as P } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// ---------------------------------------------------------------- turkey
// Drawn facing right, feet at (x, y). phase drives the running legs and
// the bob; sliding ducks the body low; airborne tucks the legs.
export function drawTurkey(ctx, x, y, scale, { phase = 0, sliding = false, airborne = false } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bob = airborne ? -6 : Math.sin(phase * 2) * 2;
  ctx.translate(0, bob);

  if (sliding) {
    // Low and flat, beak forward, tail up behind.
    ctx.fillStyle = P.turkeyBody;
    ellipse(ctx, 0, -14, 34, 13);
    drawTailFan(ctx, -30, -18, 0.8);
    drawTurkeyHead(ctx, 30, -24);
    ctx.strokeStyle = P.turkeyDark;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-18, -4);
    ctx.lineTo(-30, 0);
    ctx.moveTo(-6, -4);
    ctx.lineTo(-14, 0);
    ctx.stroke();
  } else {
    const legSwing = airborne ? 0.5 : Math.sin(phase) * 0.9;
    // Legs.
    ctx.strokeStyle = '#e8a34c';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const ly = airborne ? -4 : 0;
    ctx.beginPath();
    ctx.moveTo(-6, -26);
    ctx.lineTo(-6 + Math.sin(legSwing) * 12, ly);
    ctx.moveTo(8, -26);
    ctx.lineTo(8 + Math.sin(legSwing + Math.PI) * 12, ly);
    ctx.stroke();
    // Tail fan behind the body.
    drawTailFan(ctx, -26, -34, 1);
    // Body.
    ctx.fillStyle = P.turkeyBody;
    ellipse(ctx, 0, -34, 26, 30);
    ctx.fillStyle = P.turkeyDark;
    ellipse(ctx, -4, -28, 18, 20);
    // Wing.
    ctx.fillStyle = '#8e5a28';
    ctx.beginPath();
    ctx.ellipse(-2, -32, 16, 11, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = P.turkeyDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, -36);
    ctx.quadraticCurveTo(-2, -28, 10, -38);
    ctx.stroke();
    // Neck + head.
    drawTurkeyHead(ctx, 20, -62);
  }
  ctx.restore();
}

function drawTailFan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const cols = P.turkeyTail;
  for (let i = 0; i < 5; i++) {
    const a = -0.9 + i * 0.45;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d3415';
    circle(ctx, 0, -44, 4);
    ctx.restore();
  }
  ctx.restore();
}

function drawTurkeyHead(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Neck.
  ctx.strokeStyle = P.turkeyBody;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 10);
  ctx.quadraticCurveTo(2, -2, 0, -8);
  ctx.stroke();
  // Head.
  ctx.fillStyle = '#c98a4b';
  circle(ctx, 0, -12, 11);
  // Beak.
  ctx.fillStyle = '#e8a34c';
  ctx.beginPath();
  ctx.moveTo(8, -14);
  ctx.lineTo(22, -10);
  ctx.lineTo(8, -7);
  ctx.closePath();
  ctx.fill();
  // Wattle — the red giveaway.
  ctx.fillStyle = P.turkeyWattle;
  ctx.beginPath();
  ctx.moveTo(8, -8);
  ctx.quadraticCurveTo(12, 2, 6, 4);
  ctx.quadraticCurveTo(4, -2, 8, -8);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1c1006';
  circle(ctx, 3, -15, 2.5);
  ctx.fillStyle = '#fff';
  circle(ctx, 4, -16, 1);
  // Snood.
  ctx.strokeStyle = P.turkeyWattle;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(10, -18);
  ctx.quadraticCurveTo(16, -14, 12, -8);
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- farmer
// Farmer Bram: straw hat, beard, overalls, carving knife in hand, running
// hard. Drawn facing right, feet at (x, y), mid-stride by phase.
export function drawFarmer(ctx, x, y, scale, { phase = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const swing = Math.sin(phase) * 0.8;
  // Legs (overalls).
  ctx.strokeStyle = P.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -46);
  ctx.lineTo(-4 + Math.sin(swing) * 16, 0);
  ctx.moveTo(6, -46);
  ctx.lineTo(6 + Math.sin(swing + Math.PI) * 16, 0);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = '#4a2e14';
  ellipse(ctx, -4 + Math.sin(swing) * 16, -2, 9, 5);
  ellipse(ctx, 6 + Math.sin(swing + Math.PI) * 16, -2, 9, 5);
  // Torso: shirt + overalls bib.
  ctx.fillStyle = P.farmerShirt;
  ctx.beginPath();
  ctx.roundRect(-16, -88, 34, 46, 8);
  ctx.fill();
  ctx.fillStyle = P.farmerOveralls;
  ctx.beginPath();
  ctx.roundRect(-13, -72, 28, 30, 6);
  ctx.fill();
  // Arms: one pumping, one holding the knife up.
  ctx.strokeStyle = P.farmerShirt;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-12, -82);
  ctx.lineTo(-26, -62 + Math.sin(swing) * 8);
  ctx.stroke();
  ctx.strokeStyle = P.farmerSkin;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(14, -82);
  ctx.lineTo(30, -96);
  ctx.stroke();
  // The carving knife, catching the dawn.
  ctx.save();
  ctx.translate(32, -100);
  ctx.rotate(-0.7);
  ctx.fillStyle = P.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(0, -3);
  ctx.lineTo(26, 0);
  ctx.lineTo(0, 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.knifeHandle;
  ctx.fillRect(-10, -3, 11, 6);
  ctx.restore();
  // Head + beard + straw hat.
  ctx.fillStyle = P.farmerSkin;
  circle(ctx, 2, -100, 13);
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.ellipse(4, -90, 11, 8, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = P.farmerHat;
  ctx.beginPath();
  ctx.ellipse(2, -110, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -112, 12, 9, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#1c1006';
  circle(ctx, 7, -102, 1.8);
  ctx.restore();
}

// ------------------------------------------------------------------ oven
// The wood-fired oven on wheels: brick dome, glowing mouth, chimney smoke.
export function drawOven(ctx, x, y, scale, { glow = 1 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Wheels.
  ctx.fillStyle = '#2e1c0e';
  circle(ctx, -26, -8, 9);
  circle(ctx, 26, -8, 9);
  ctx.fillStyle = '#6b4423';
  circle(ctx, -26, -8, 3.5);
  circle(ctx, 26, -8, 3.5);
  // Body.
  ctx.fillStyle = P.ovenBrick;
  ctx.beginPath();
  ctx.roundRect(-40, -72, 80, 58, 10);
  ctx.fill();
  // Brick lines.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 3; r++) {
    ctx.beginPath();
    ctx.moveTo(-40, -56 + r * 16);
    ctx.lineTo(40, -56 + r * 16);
    ctx.stroke();
  }
  // Dome top.
  ctx.beginPath();
  ctx.arc(0, -72, 40, Math.PI, 0);
  ctx.fill();
  // Chimney + smoke.
  ctx.fillStyle = '#5d3415';
  ctx.fillRect(18, -104, 12, 34);
  ctx.fillStyle = 'rgba(220, 220, 220, 0.75)';
  circle(ctx, 24, -112, 6);
  circle(ctx, 30, -122, 8);
  circle(ctx, 26, -134, 10);
  // Glowing mouth.
  const g = ctx.createRadialGradient(0, -40, 2, 0, -40, 26);
  g.addColorStop(0, `rgba(255, 194, 61, ${0.95 * glow})`);
  g.addColorStop(0.6, `rgba(255, 122, 26, ${0.85 * glow})`);
  g.addColorStop(1, 'rgba(120, 20, 0, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -40, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c0d04';
  ctx.beginPath();
  ctx.arc(0, -40, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.ovenFire;
  ctx.beginPath();
  ctx.moveTo(-9, -32);
  ctx.quadraticCurveTo(-4, -44, 0, -50);
  ctx.quadraticCurveTo(5, -42, 9, -32);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ------------------------------------------------------------------ knife
// A thrown carving knife, spinning end over end. angle spins with time.
export function drawKnife(ctx, x, y, scale, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.fillStyle = P.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(4, -4);
  ctx.lineTo(34, 0);
  ctx.lineTo(4, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillRect(4, -1, 22, 1);
  ctx.fillStyle = P.knifeHandle;
  ctx.beginPath();
  ctx.roundRect(-16, -4, 20, 8, 3);
  ctx.fill();
  ctx.restore();
}

// ------------------------------------------------------------ obstacles
export function drawHay(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = P.hay;
  ctx.beginPath();
  ctx.arc(0, -22, 26, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-26, -22, 52, 22);
  ctx.strokeStyle = P.hayDark;
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 10, -46);
    ctx.quadraticCurveTo(i * 10 + 4, -24, i * 10, -2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFence(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = P.fence;
  ctx.fillRect(-34, -52, 7, 52);
  ctx.fillRect(27, -52, 7, 52);
  ctx.fillRect(-38, -48, 76, 7);
  ctx.fillRect(-38, -28, 76, 7);
  ctx.fillStyle = '#7d5230';
  ctx.fillRect(-38, -48, 76, 2);
  ctx.restore();
}

export function drawPumpkin(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#d96a1e';
  ellipse(ctx, 0, -16, 22, 16);
  ctx.fillStyle = '#e87f2e';
  ellipse(ctx, -8, -16, 9, 15);
  ellipse(ctx, 8, -16, 9, 15);
  ctx.strokeStyle = '#a64a12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -32);
  ctx.lineTo(0, -2);
  ctx.moveTo(-12, -30);
  ctx.quadraticCurveTo(-14, -16, -12, -4);
  ctx.moveTo(12, -30);
  ctx.quadraticCurveTo(14, -16, 12, -4);
  ctx.stroke();
  ctx.strokeStyle = '#4a7a2c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -32);
  ctx.quadraticCurveTo(4, -40, 10, -38);
  ctx.stroke();
  ctx.restore();
}

export function drawCorn(ctx, x, y, scale, golden = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.35);
  ctx.fillStyle = golden ? '#ffd94d' : '#f2c230';
  ctx.beginPath();
  ctx.ellipse(0, -14, 9, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let r = 0; r < 3; r++) {
    ctx.fillRect(-7, -24 + r * 8, 14, 1.5);
  }
  ctx.fillStyle = '#5f8f2e';
  ctx.beginPath();
  ctx.moveTo(-8, -4);
  ctx.quadraticCurveTo(-16, 6, -10, 12);
  ctx.quadraticCurveTo(-4, 6, -2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(8, -4);
  ctx.quadraticCurveTo(16, 6, 10, 12);
  ctx.quadraticCurveTo(4, 6, 2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFeather(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(0.5);
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.ellipse(0, -14, 8, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(0, 4);
  ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------- scenery
export function drawBarn(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = P.barnRed;
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.lineTo(-70, -70);
  ctx.lineTo(0, -110);
  ctx.lineTo(70, -70);
  ctx.lineTo(70, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.barnRoof;
  ctx.beginPath();
  ctx.moveTo(-78, -66);
  ctx.lineTo(0, -118);
  ctx.lineTo(78, -66);
  ctx.lineTo(70, -62);
  ctx.lineTo(0, -106);
  ctx.lineTo(-70, -62);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-70, -70);
  ctx.lineTo(70, -70);
  ctx.moveTo(-35, -88);
  ctx.lineTo(-35, 0);
  ctx.moveTo(35, -88);
  ctx.lineTo(35, 0);
  ctx.stroke();
  // Hayloft door.
  ctx.fillStyle = '#5d2a1a';
  ctx.fillRect(-14, -96, 28, 26);
  ctx.strokeStyle = '#e8d9b0';
  ctx.lineWidth = 2;
  ctx.strokeRect(-14, -96, 28, 26);
  ctx.beginPath();
  ctx.moveTo(-14, -96);
  ctx.lineTo(14, -70);
  ctx.moveTo(14, -96);
  ctx.lineTo(-14, -70);
  ctx.stroke();
  ctx.restore();
}

export function drawSilo(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#b8bcc0';
  ctx.beginPath();
  ctx.roundRect(-22, -110, 44, 110, 6);
  ctx.fill();
  ctx.fillStyle = '#8f959a';
  ctx.beginPath();
  ctx.arc(0, -110, 22, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.2)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(-22, -110 + i * 22);
    ctx.lineTo(22, -110 + i * 22);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawPine(ctx, x, y, scale, dark = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#4a2e14';
  ctx.fillRect(-4, -26, 8, 26);
  ctx.fillStyle = dark ? P.pineDark : P.pine;
  for (let i = 0; i < 3; i++) {
    const w = 46 - i * 11;
    const yy = -24 - i * 30;
    ctx.beginPath();
    ctx.moveTo(-w / 2, yy);
    ctx.lineTo(0, yy - 38);
    ctx.lineTo(w / 2, yy);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawCloud(ctx, x, y, scale, alpha = 0.85) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = `rgba(255, 226, 200, ${alpha})`;
  ellipse(ctx, 0, 0, 42, 16);
  ellipse(ctx, -28, 4, 26, 12);
  ellipse(ctx, 30, 5, 28, 12);
  ellipse(ctx, 4, -12, 26, 14);
  ctx.restore();
}

export function drawSun(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.6);
  g.addColorStop(0, P.sunGlow);
  g.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = g;
  circle(ctx, x, y, r * 2.6);
  ctx.fillStyle = P.sunCore;
  circle(ctx, x, y, r);
}
