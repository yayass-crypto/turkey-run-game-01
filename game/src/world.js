// world.js — the farmyard itself: what spawns, where it sits, what it hits.
// Obstacles and pickups scroll left past the turkey; the world is seeded so
// a playtest with the same seed sees the same farm.

import { DIFFICULTY, WORLD } from './config.js';
import { mulberry32 } from './random.js';

// Obstacle kinds. Jumpable: hay, fence, pumpkin, oven. Duckable: knife.
export const KIND = {
  HAY: 'hay',
  FENCE: 'fence',
  PUMPKIN: 'pumpkin',
  OVEN: 'oven',
  KNIFE: 'knife',
  CORN: 'corn',
  GOLDEN_CORN: 'golden',
  FEATHER: 'feather',
};

// Collision boxes, in pixels, relative to the object's ground anchor.
export const BOX = {
  hay: { w: 52, h: 48, y: -48 },
  fence: { w: 68, h: 54, y: -54 },
  pumpkin: { w: 44, h: 34, y: -34 },
  oven: { w: 84, h: 76, y: -76 },
  knife: { w: 44, h: 16, y: -78 },
  corn: { w: 34, h: 34, y: -40 },
  golden: { w: 34, h: 34, y: -40 },
  feather: { w: 30, h: 34, y: -60 },
};

export class World {
  constructor(seed = 7) {
    this.rnd = mulberry32(seed);
    this.items = [];      // { kind, x, y, passed, angle, bob }
    this.spawnTimer = 1.1;
    this.distance = 0;    // metres run so far
    this.scenery = this.buildScenery();
  }

  buildScenery() {
    // Fixed landmarks along the 1000 m: the barn at the start, fences and
    // trees scattered, the pine forest waiting at the end.
    const rnd = mulberry32(99);
    const items = [];
    for (let m = 30; m < 980; m += 45 + rnd() * 70) {
      items.push({ type: rnd() < 0.5 ? 'tree' : 'fencepost', at: m, s: 0.7 + rnd() * 0.6 });
    }
    return items;
  }

  // How far into the run we are, 0..1 — difficulty ramps with it.
  progress() {
    return Math.min(1, this.distance / WORLD.finishDistance);
  }

  speed() {
    const p = this.progress();
    return WORLD.baseSpeed + (WORLD.maxSpeed - WORLD.baseSpeed) * p;
  }

  spawnGap() {
    const p = this.progress();
    return DIFFICULTY.spawnGapStart + (DIFFICULTY.spawnGapEnd - DIFFICULTY.spawnGapStart) * p;
  }

  pickKind() {
    const p = this.progress();
    const knifeChance = DIFFICULTY.knifeChanceStart
      + (DIFFICULTY.knifeChanceEnd - DIFFICULTY.knifeChanceStart) * p;
    const r = this.rnd();
    if (r < knifeChance) return KIND.KNIFE;
    if (r < knifeChance + 0.24) return KIND.HAY;
    if (r < knifeChance + 0.44) return KIND.FENCE;
    if (r < knifeChance + 0.62) return KIND.PUMPKIN;
    return KIND.OVEN;
  }

  // One spawn event: an obstacle, sometimes trailed by a corn line.
  spawn(x) {
    const kind = this.pickKind();
    const y = kind === KIND.KNIFE ? WORLD.groundY - 40 : WORLD.groundY;
    this.items.push({ kind, x, y, passed: false, angle: this.rnd() * Math.PI * 2, bob: this.rnd() * 6 });
    if (this.rnd() < DIFFICULTY.cornLineChance) {
      const n = 3 + Math.floor(this.rnd() * 3);
      const golden = this.rnd() < DIFFICULTY.goldenCornChance;
      const baseX = x + 90;
      for (let i = 0; i < n; i++) {
        this.items.push({
          kind: golden && i === 1 ? KIND.GOLDEN_CORN : KIND.CORN,
          x: baseX + i * 46,
          y: WORLD.groundY,
          passed: false,
          angle: 0,
          bob: 0,
        });
      }
    } else if (this.rnd() < DIFFICULTY.featherChance) {
      this.items.push({ kind: KIND.FEATHER, x: x + 130, y: WORLD.groundY, passed: false, angle: 0, bob: 0 });
    }
  }

  update(dt, speed) {
    // Scroll everything left at the running speed.
    const dx = speed * dt;
    for (const it of this.items) it.x -= dx;
    this.items = this.items.filter((it) => it.x > -160);
    this.distance += dx * WORLD.metresPerPixel;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawn(1280 + 80);
      this.spawnTimer = this.spawnGap();
    }
  }

  // Scenery x for a landmark at distance `at` metres, given the run's
  // current distance — landmarks sit in world space, not screen space.
  sceneryScreenX(at) {
    const metresAhead = at - this.distance;
    return WORLD.turkeyX + metresAhead / WORLD.metresPerPixel;
  }
}

// Axis-aligned overlap between the turkey and an item's box.
// The turkey's box shrinks while sliding (ducking under knives) and while
// jumping (feet tucked). Returns true on a hit.
export function hitsTurkey(turkeyBox, item) {
  const b = BOX[item.kind];
  if (!b) return false;
  const ix0 = item.x - b.w / 2;
  const ix1 = item.x + b.w / 2;
  const iy0 = item.y + b.y;
  const iy1 = item.y;
  return turkeyBox.x0 < ix1 && turkeyBox.x1 > ix0 && turkeyBox.y0 < iy1 && turkeyBox.y1 > iy0;
}
