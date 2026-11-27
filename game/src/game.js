// game.js — GOBBLE RUN itself: the state machine, the farm, the chase.
// States: title → running ⇄ paused → caught | escaped. The turkey runs in
// place while the farm scrolls past; Bram runs behind it the whole way.

import { LIVES, PALETTE as P, SCORE, VIEW, WORLD } from './config.js';
import { Sfx } from './audio.js';
import {
  drawBarn, drawCloud, drawCorn, drawFarmer, drawFeather, drawFence,
  drawHay, drawKnife, drawOven, drawPine, drawPumpkin, drawSilo, drawSun,
  drawTurkey,
} from './art.js';
import { Farmer, Turkey } from './physics.js';
import { KIND, World, hitsTurkey } from './world.js';
import { drawCaught, drawEscaped, drawHud, drawPaused, drawTitle } from './hud.js';

export const STATES = {
  TITLE: 'title',
  RUNNING: 'running',
  PAUSED: 'paused',
  CAUGHT: 'caught',
  ESCAPED: 'escaped',
};

const BEST_KEY = 'gobble-run-best';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sfx = new Sfx();
    this.state = STATES.TITLE;
    this.time = 0;
    this.frames = 0;
    this.fps = 0;
    this.score = 0;
    this.lives = LIVES;
    this.best = Number(localStorage.getItem(BEST_KEY) || 0);
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.world = new World(7);
    this.speed = 0;
    this.messages = [];
    this.particles = [];
    this.buttons = [];
    this.last = performance.now();
    this._fpsAcc = 0;
    this._fpsN = 0;
    this._shot = null;
  }

  // ---------------------------------------------------------- control
  startRun() {
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.world = new World(7 + Math.floor(Math.random() * 1000));
    this.score = 0;
    this.lives = LIVES;
    this.messages = [];
    this.particles = [];
    this.speed = WORLD.baseSpeed;
    this.state = STATES.RUNNING;
    this.sfx.ensure();
    this.sfx.gobble();
    this.addMessage('RUN, GIBLET, RUN!', 640, 200, '#ffe9a8');
    this.announce('The run begins. Farmer Bram is chasing you.');
  }

  onKey(code) {
    this.sfx.ensure();
    if (code === 'Enter' || code === 'NumpadEnter') {
      if (this.state === STATES.TITLE || this.state === STATES.CAUGHT || this.state === STATES.ESCAPED) {
        this.startRun();
      } else if (this.state === STATES.PAUSED) {
        this.state = STATES.RUNNING;
      }
      return;
    }
    if (code === 'KeyR') {
      if (this.state !== STATES.TITLE) this.startRun();
      return;
    }
    if (code === 'KeyM') {
      const muted = this.sfx.toggleMute();
      this.addMessage(muted ? 'SOUND OFF' : 'SOUND ON', 640, 160, '#ffe9c4');
      return;
    }
    if (code === 'KeyP' || code === 'Escape') {
      if (this.state === STATES.RUNNING) this.state = STATES.PAUSED;
      else if (this.state === STATES.PAUSED) this.state = STATES.RUNNING;
      return;
    }
    if (this.state !== STATES.RUNNING) return;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      if (this.turkey.jump()) this.sfx.jump();
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      if (this.turkey.slide()) this.sfx.slide();
    }
  }

  onClick(x, y) {
    this.sfx.ensure();
    this.sfx.click();
    for (const b of this.buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        if (b.action === 'start') this.startRun();
        return;
      }
    }
    if (this.state === STATES.RUNNING) {
      if (y > 480) {
        if (this.turkey.slide()) this.sfx.slide();
      } else if (this.turkey.jump()) {
        this.sfx.jump();
      }
    } else if (this.state === STATES.PAUSED) {
      this.state = STATES.RUNNING;
    }
  }

  // ---------------------------------------------------------- scoring
  addMessage(text, x, y, color) {
    this.messages.push({ text, x, y, color, life: 1.6 });
  }

  addScore(n, x, y, label) {
    this.score += n;
    if (label) this.addMessage(label, x, y, '#ffe9a8');
  }

  burst(x, y, color, n = 10) {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 260,
        vy: -Math.random() * 220 - 40,
        life: 0.7 + Math.random() * 0.4,
        color,
        r: 2 + Math.random() * 3,
      });
    }
  }

  hurtPlayer(item) {
    this.lives -= 1;
    this.farmer.stumble();
    this.turkey.invulnerableTimer = 1.2;
    this.sfx.hurt();
    this.sfx.gobble();
    this.burst(this.turkey.x, this.turkey.y - 50, '#ff5340', 14);
    this.addMessage('OUCH!', this.turkey.x + 40, this.turkey.y - 120, '#ff6a4d');
    if (this.lives <= 0 || this.farmer.caught()) {
      this.endCaught();
    }
  }

  endCaught() {
    this.state = STATES.CAUGHT;
    this.sfx.caught();
    this.saveBest();
    this.announce('Caught! Farmer Bram got the turkey.');
  }

  endEscaped() {
    this.score += SCORE.escapeBonus;
    this.state = STATES.ESCAPED;
    this.sfx.escaped();
    this.sfx.gobble();
    this.saveBest();
    this.announce('Escaped! The turkey reached the pine forest.');
  }

  saveBest() {
    if (this.score > this.best) {
      this.best = this.score;
      try {
        localStorage.setItem(BEST_KEY, String(this.best));
      } catch { /* private mode: best score just does not persist */ }
    }
  }

  announce(msg) {
    const el = document.getElementById('status');
    if (el) el.textContent = msg;
  }

  // ------------------------------------------------------------ update
  update(dt) {
    this.time += dt;
    for (const m of this.messages) {
      m.life -= dt;
      m.y -= 24 * dt;
    }
    this.messages = this.messages.filter((m) => m.life > 0);
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 500 * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    // Screenshot staging: time runs (glow, bob) but the world holds still.
    if (this._shotFreeze) return;

    if (this.state !== STATES.RUNNING) return;

    this.speed = this.world.speed();
    this.world.update(dt, this.speed);
    this.turkey.update(dt);
    this.farmer.update(dt, true);
    this.score += this.speed * dt * WORLD.metresPerPixel * SCORE.perMetre;

    // Collisions: obstacles hurt, pickups pay.
    const tbox = this.turkey.box();
    const vulnerable = this.turkey.invulnerableTimer <= 0;
    for (const it of this.world.items) {
      if (it.passed) continue;
      if (it.x < this.turkey.x - 60 && !it.passed) {
        // Just passed the turkey: clean dodge bonus for obstacles.
        if ([KIND.HAY, KIND.FENCE, KIND.PUMPKIN, KIND.OVEN, KIND.KNIFE].includes(it.kind)) {
          it.passed = true;
          this.addScore(SCORE.dodgeBonus, this.turkey.x + 60, this.turkey.y - 130, `+${SCORE.dodgeBonus}`);
        }
        continue;
      }
      if (hitsTurkey(tbox, it)) {
        if (it.kind === KIND.CORN) {
          it.passed = true;
          this.addScore(SCORE.corn, it.x, it.y - 60, `+${SCORE.corn}`);
          this.sfx.pickup();
          this.burst(it.x, it.y - 30, '#f2c230', 8);
        } else if (it.kind === KIND.GOLDEN_CORN) {
          it.passed = true;
          this.addScore(SCORE.goldenCorn, it.x, it.y - 60, `+${SCORE.goldenCorn} GOLDEN!`);
          this.sfx.goldenPickup();
          this.burst(it.x, it.y - 30, '#ffd94d', 14);
        } else if (it.kind === KIND.FEATHER) {
          it.passed = true;
          if (this.lives < LIVES) this.lives += 1;
          this.addScore(SCORE.feather, it.x, it.y - 60, '+1 ♥');
          this.sfx.goldenPickup();
        } else if (vulnerable) {
          it.passed = true;
          this.hurtPlayer(it);
          if (this.state !== STATES.RUNNING) return;
        }
      }
    }

    if (this.world.distance >= WORLD.finishDistance) {
      this.endEscaped();
    }
  }

  // ------------------------------------------------------------ render
  render() {
    const ctx = this.ctx;
    const W = VIEW.W;
    const H = VIEW.H;
    const scroll = this.state === STATES.RUNNING ? this.world.distance * 18 : this.time * 12;

    // Dawn sky.
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, P.skyTop);
    sky.addColorStop(0.45, P.skyMid);
    sky.addColorStop(0.75, P.skyLow);
    sky.addColorStop(1, '#f7c873');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    drawSun(ctx, 980, 150, 46);
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 340 - scroll * 0.12) % (W + 240) + W + 240) % (W + 240) - 120;
      drawCloud(ctx, cx, 70 + (i % 2) * 46, 0.8 + (i % 2) * 0.3, 0.8);
    }

    // Far hills + the barn and silo at the start of the farm.
    ctx.fillStyle = P.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, 470);
    ctx.quadraticCurveTo(300, 400, 640, 460);
    ctx.quadraticCurveTo(980, 510, W, 440);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    const barnX = 180 - this.world.distance * 18;
    if (barnX > -260 && barnX < W + 260) {
      drawBarn(ctx, barnX, 500, 1.05);
      drawSilo(ctx, barnX + 150, 500, 1.0);
    }

    // Near field with fence posts and trees scrolling past.
    ctx.fillStyle = P.field;
    ctx.fillRect(0, 470, W, 130);
    for (const s of this.world.scenery) {
      const sx = this.world.sceneryScreenX(s.at);
      if (sx < -120 || sx > W + 120) continue;
      if (s.type === 'tree') drawPine(ctx, sx, 520, s.s, s.at > 800);
      else {
        ctx.fillStyle = P.fence;
        ctx.fillRect(sx, 470, 6, 34);
        ctx.fillRect(sx + 26, 470, 6, 34);
      }
    }

    // The pine forest at the end: a wall of green waiting at 1000 m.
    const forestX = this.world.sceneryScreenX(WORLD.finishDistance);
    if (forestX < W + 300) {
      for (let i = 0; i < 14; i++) {
        drawPine(ctx, forestX + i * 62, 560, 1.5 + (i % 3) * 0.35, i % 2 === 0);
      }
    }

    // The dirt track.
    ctx.fillStyle = P.track;
    ctx.fillRect(0, WORLD.groundY, W, H - WORLD.groundY);
    ctx.fillStyle = P.trackDark;
    for (let i = 0; i < 26; i++) {
      const px = ((i * 97 - scroll) % (W + 97) + W + 97) % (W + 97) - 48;
      ctx.beginPath();
      ctx.ellipse(px, WORLD.groundY + 24 + (i % 3) * 28, 16, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = P.grass;
    ctx.fillRect(0, WORLD.groundY - 6, W, 6);
    for (let i = 0; i < 30; i++) {
      const px = ((i * 53 - scroll * 1.0) % (W + 53) + W + 53) % (W + 53) - 26;
      ctx.strokeStyle = i % 2 ? P.grass : P.grassDark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, WORLD.groundY - 4);
      ctx.lineTo(px + 3, WORLD.groundY - 14 - (i % 3) * 3);
      ctx.stroke();
    }

    // Items: obstacles and pickups.
    for (const it of this.world.items) {
      const bobY = it.kind === KIND.CORN || it.kind === KIND.GOLDEN_CORN || it.kind === KIND.FEATHER
        ? Math.sin(this.time * 4 + it.x * 0.01) * 5 : 0;
      if (it.kind === KIND.HAY) drawHay(ctx, it.x, it.y, 1);
      else if (it.kind === KIND.FENCE) drawFence(ctx, it.x, it.y, 1);
      else if (it.kind === KIND.PUMPKIN) drawPumpkin(ctx, it.x, it.y, 1);
      else if (it.kind === KIND.OVEN) drawOven(ctx, it.x, it.y, 1, { glow: 0.7 + Math.sin(this.time * 6) * 0.3 });
      else if (it.kind === KIND.KNIFE) drawKnife(ctx, it.x, it.y - 78, 1.25, it.angle + this.time * 7);
      else if (it.kind === KIND.CORN) drawCorn(ctx, it.x, it.y - 20 + bobY, 1);
      else if (it.kind === KIND.GOLDEN_CORN) drawCorn(ctx, it.x, it.y - 20 + bobY, 1.25, true);
      else if (it.kind === KIND.FEATHER) drawFeather(ctx, it.x, it.y - 30 + bobY, 1);
    }

    // Farmer Bram and the turkey, chasing and fleeing — only while a run
    // is live. The caught/escaped screens draw their own figures.
    if (this.state === STATES.RUNNING || this.state === STATES.PAUSED) {
      const blink = this.turkey.invulnerableTimer > 0 && Math.floor(this.time * 12) % 2 === 0;
      drawFarmer(ctx, this.farmer.x(), WORLD.groundY, 1.3, { phase: this.farmer.phase });
      if (!blink) {
        drawTurkey(ctx, this.turkey.x, this.turkey.y, 1.3, {
          phase: this.turkey.phase,
          sliding: this.turkey.sliding,
          airborne: this.turkey.airborne,
        });
      }
    }

    // Particles.
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Screens on top.
    this.buttons = [];
    if (this.state === STATES.TITLE) this.buttons = drawTitle(ctx, this);
    else if (this.state === STATES.RUNNING || this.state === STATES.PAUSED) {
      drawHud(ctx, this);
      if (this.state === STATES.PAUSED) drawPaused(ctx);
    } else if (this.state === STATES.CAUGHT) this.buttons = drawCaught(ctx, this);
    else if (this.state === STATES.ESCAPED) this.buttons = drawEscaped(ctx, this);
  }

  // -------------------------------------------------------------- loop
  frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.last) / 1000));
    this.last = now;
    this._fpsAcc += dt;
    this._fpsN += 1;
    if (this._fpsAcc >= 0.5) {
      this.fps = Math.round(this._fpsN / this._fpsAcc);
      this._fpsAcc = 0;
      this._fpsN = 0;
    }
    this.frames += 1;
    this.update(dt);
    this.render();
    requestAnimationFrame((t) => this.frame(t));
  }

  start() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
    requestAnimationFrame((t) => {
      this.last = t;
      this.frame(t);
    });
  }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = VIEW.W * dpr;
    this.canvas.height = VIEW.H * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
}
