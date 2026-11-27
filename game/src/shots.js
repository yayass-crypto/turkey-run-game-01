// shots.js — deterministic staging for screenshots: ?shot=title|play|oven|escaped
// with an optional &seed=. Each shot puts the turkey, Farmer Bram, the oven
// and the knife in frame with the HUD lit, using the game's own code —
// nothing here is a mock render, it only chooses a moment in the real game.

import { STATES } from './game.js';
import { KIND } from './world.js';
import { WORLD } from './config.js';

function place(game, kind, x, y) {
  game.world.items.push({ kind, x, y, passed: false, angle: 0.6, bob: 0 });
}

export function applyShot(game, shot, seed) {
  // Freeze the run: the frame stays exactly as staged while the screenshot
  // is taken (the oven still glows, the turkey still bobs — time runs, the
  // world does not scroll).
  game._shotFreeze = true;
  game.state = STATES.RUNNING;
  game.turkey.phase = 1.2;
  game.farmer.phase = 0.6;

  if (shot === 'title') {
    game._shotFreeze = false;
    game.state = STATES.TITLE;
    return;
  }

  if (shot === 'play') {
    // Mid-run, 412 m in: the turkey mid-jump over the hay, corn ahead,
    // a pumpkin, the oven glowing, a knife spinning in — Bram behind.
    game.score = 1240;
    game.world.distance = 412;
    game.lives = 3;
    game.farmer.gap = 120;
    game.speed = 400;
    game.turkey.airborne = true;
    game.turkey.y = WORLD.groundY - 70;
    place(game, KIND.CORN, 520, WORLD.groundY);
    place(game, KIND.CORN, 566, WORLD.groundY);
    place(game, KIND.CORN, 612, WORLD.groundY);
    place(game, KIND.HAY, 760, WORLD.groundY);
    place(game, KIND.PUMPKIN, 880, WORLD.groundY);
    place(game, KIND.OVEN, 1000, WORLD.groundY);
    place(game, KIND.KNIFE, 1120, WORLD.groundY - 40);
    game.addMessage('412 m — the pines are waiting!', 640, 180, '#ffe9a8');
    game.messages[game.messages.length - 1].life = 10;
    return;
  }

  if (shot === 'oven') {
    // The scare: 687 m in, one heart left, Bram breathing down Giblet's
    // neck, the oven right ahead and a knife overhead.
    game.score = 2310;
    game.world.distance = 687;
    game.lives = 1;
    game.farmer.gap = 65;
    game.speed = 480;
    place(game, KIND.CORN, 430, WORLD.groundY);
    place(game, KIND.OVEN, 620, WORLD.groundY);
    place(game, KIND.KNIFE, 850, WORLD.groundY - 40);
    place(game, KIND.HAY, 1050, WORLD.groundY);
    place(game, KIND.FENCE, 1220, WORLD.groundY);
    game.addMessage('THE OVEN! JUMP!', 640, 215, '#ff6a4d');
    game.messages[game.messages.length - 1].life = 10;
    return;
  }

  if (shot === 'escaped') {
    game._shotFreeze = false;
    game.score = 8940;
    game.best = 8940;
    game.world.distance = WORLD.finishDistance;
    game.lives = 2;
    game.state = STATES.ESCAPED;
    return;
  }

  // Unknown shot name: fall back to the title screen.
  game._shotFreeze = false;
  game.state = STATES.TITLE;
}
