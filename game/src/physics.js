// physics.js — how Giblet and Farmer Bram move.
// The turkey runs in place on screen while the world scrolls; Bram closes
// in whenever the turkey stumbles and falls back when it runs clean.

import { WORLD } from './config.js';

export class Turkey {
  constructor() {
    this.x = WORLD.turkeyX;
    this.y = WORLD.groundY;   // feet on the track
    this.vy = 0;
    this.airborne = false;
    this.sliding = false;
    this.slideTimer = 0;
    this.phase = 0;           // run-cycle phase for the legs
    this.invulnerableTimer = 0;
  }

  jump() {
    if (this.airborne) return false;
    if (this.sliding) return false;
    this.vy = -WORLD.jumpSpeed;
    this.airborne = true;
    return true;
  }

  slide() {
    if (this.airborne) return false;
    if (this.sliding) return false;
    this.sliding = true;
    this.slideTimer = WORLD.slideTime;
    return true;
  }

  update(dt) {
    this.phase += dt * 11;
    if (this.airborne) {
      this.vy += WORLD.gravity * dt;
      this.y += this.vy * dt;
      if (this.y >= WORLD.groundY) {
        this.y = WORLD.groundY;
        this.vy = 0;
        this.airborne = false;
      }
    }
    if (this.sliding) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) this.sliding = false;
    }
    if (this.invulnerableTimer > 0) this.invulnerableTimer -= dt;
  }

  // The collision box, in screen space. Sliding halves the height so the
  // turkey ducks under thrown knives; jumping lifts the whole box.
  box() {
    const halfW = 24;
    if (this.sliding) {
      return { x0: this.x - halfW, x1: this.x + halfW, y0: this.y - 26, y1: this.y };
    }
    const height = this.airborne ? 78 : 92;
    return { x0: this.x - halfW, x1: this.x + halfW, y0: this.y - height, y1: this.y - (this.airborne ? 14 : 0) };
  }
}

export class Farmer {
  constructor() {
    this.gap = WORLD.farmerStartGap;  // pixels behind the turkey
    this.phase = 0;
  }

  // A stumble lets Bram lunge closer; clean running lets the turkey pull away.
  stumble() {
    this.gap = Math.max(0, this.gap - 55);
  }

  update(dt, cleanRunning) {
    this.phase += dt * 12;
    if (cleanRunning && this.gap < WORLD.farmerStartGap) {
      this.gap = Math.min(WORLD.farmerStartGap, this.gap + 9 * dt);
    }
  }

  caught() {
    return this.gap <= WORLD.farmerCatchGap;
  }

  x() {
    return WORLD.turkeyX - this.gap - 30;
  }
}
