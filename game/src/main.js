// main.js — boot GOBBLE RUN: canvas, game, input, screenshot staging.
// Headless hooks for playtests: window.__gobble exposes state, score,
// distance, lives, frames and fps; window.__gobbleError holds the first
// uncaught error, if any.

import { Game } from './game.js';
import { Input } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const game = new Game(canvas);
new Input(canvas, game);

window.__gobble = {
  get state() { return game.state; },
  get score() { return Math.floor(game.score); },
  get distance() { return game.world.distance; },
  get lives() { return game.lives; },
  get frames() { return game.frames; },
  get fps() { return game.fps; },
  get farmerGap() { return game.farmer.gap; },
  game,
};
window.addEventListener('error', (e) => {
  window.__gobbleError = String(e.message || e.error || 'unknown error');
});

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  const seed = Number(params.get('seed') || 7);
  try {
    applyShot(game, shot, seed);
  } catch (err) {
    window.__gobbleError = String(err && err.message ? err.message : err);
  }
}

game.start();
