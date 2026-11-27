// config.js — tuning, palette and level plan for GOBBLE RUN.
// One place for every number a playtester would want to argue about.

export const VIEW = { W: 1280, H: 720 };

export const WORLD = {
  groundY: 600,          // top of the dirt track, in canvas pixels
  finishDistance: 1000,  // metres of farmyard between the barn and the pines
  turkeyX: 300,          // the turkey's fixed screen position while running
  farmerStartGap: 150,   // pixels between turkey and Farmer Bram at the start
  farmerCatchGap: 0,     // gap at or below this and Bram grabs the turkey
  gravity: 2600,         // px / s^2 — a jump feels weighty but quick
  jumpSpeed: 980,        // px / s at take-off
  slideTime: 0.55,       // seconds a slide lasts
  baseSpeed: 330,        // px / s at the start of the run
  maxSpeed: 560,         // px / s near the forest
  metresPerPixel: 0.055, // distance accrues ~18 px per metre at full speed
};

export const DIFFICULTY = {
  // Spawn gaps (seconds of running) shrink as the run goes on.
  spawnGapStart: 1.35,
  spawnGapEnd: 0.72,
  // Chance an obstacle is a thrown knife rises after the halfway mark.
  knifeChanceStart: 0.18,
  knifeChanceEnd: 0.38,
  // Corn appears in short lines; a golden cob is rare.
  cornLineChance: 0.45,
  goldenCornChance: 0.08,
  featherChance: 0.05,   // a feather restores one heart, at most 3
};

// Points.
export const SCORE = {
  corn: 50,
  goldenCorn: 200,
  feather: 100,
  perMetre: 2,           // distance trickles in as score
  dodgeBonus: 25,        // passing an obstacle cleanly
  escapeBonus: 5000,     // reaching the pine forest
};

export const LIVES = 3;

// Dawn Thanksgiving palette — warm, readable at a glance when shrunk.
export const PALETTE = {
  skyTop: '#3a2b5c',
  skyMid: '#c65d3a',
  skyLow: '#f2a65a',
  sunCore: '#ffe9a8',
  sunGlow: 'rgba(255, 190, 90, 0.55)',
  hillFar: '#7a4a2e',
  hillNear: '#5d3a22',
  field: '#8a5a2b',
  track: '#a9713a',
  trackDark: '#96622f',
  grass: '#7d9b3a',
  grassDark: '#5f7d2c',
  barnRed: '#a63a24',
  barnRoof: '#6e2a1a',
  pine: '#1e4d2b',
  pineDark: '#143620',
  fence: '#6b4423',
  hay: '#d9a441',
  hayDark: '#b9832f',
  ovenBrick: '#8e3b22',
  ovenGlow: '#ff7a1a',
  ovenFire: '#ffc23d',
  knifeBlade: '#dfe6ea',
  knifeHandle: '#5a3a1e',
  turkeyBody: '#7a4a21',
  turkeyDark: '#5d3415',
  turkeyTail: ['#b3541e', '#d98e2b', '#8e3b22', '#e8b64c', '#a6531f'],
  turkeyWattle: '#c1272d',
  farmerShirt: '#4a6fa5',
  farmerOveralls: '#3a5a8c',
  farmerSkin: '#e8b88a',
  farmerHat: '#d9b64a',
  hudPanel: 'rgba(30, 16, 6, 0.72)',
  hudText: '#ffe9c4',
  hudAccent: '#ffc23d',
  danger: '#ff5340',
  safe: '#9ed65a',
};

// The story beats the title screen tells, in order.
export const STORY = [
  'Thanksgiving morning. The oven is lit. The knife is sharpened.',
  'Giblet the turkey has other plans.',
  'Run 1000 m of farmyard — jump the hay and fences, slide under',
  'the carving knives, dodge the rolling oven — and reach the pines.',
  'Farmer Bram is right behind you. Do not slow down.',
];
