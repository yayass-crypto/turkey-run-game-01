// input.js — keyboard and mouse for GOBBLE RUN.
// Space / ArrowUp / W: jump. ArrowDown / S: slide. Enter: start / restart.
// P: pause. M: mute. R: restart. Click: on-screen buttons, else jump.

export class Input {
  constructor(canvas, game) {
    this.game = game;
    this.canvas = canvas;
    this.keys = new Set();
    canvas.tabIndex = 0;

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      this.keys.add(e.code);
      this.game.onKey(e.code);
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());

    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (canvas.width / rect.width);
      const y = (e.clientY - rect.top) * (canvas.height / rect.height);
      this.game.onClick(x, y);
    });
  }
}
