// Wordless animations that explain each feature (used by the popup and the in-page toolbar).
//   zap:   a cursor clicks a layer and the layer turns to dust
//   mute:  a cursor clicks a speaker and the sound stops
//   focus: the cursor leaves to another window, the first one keeps playing
function mvDemo(kind, width, height) {
  const W = 160, H = 90; // drawing space (16:9)
  const CYCLE = 3.4;
  const ACC = '#ff4b1f', GOLD = '#e0ae52', DIM = '#3a3a3a', TX = '#ececec';

  const dpr = window.devicePixelRatio || 1;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.cssText = `all:initial;display:block;flex:none;width:${width}px;height:${height}px`;
  const k = canvas.width / W;
  const g = canvas.getContext('2d');

  const clamp = (v) => Math.max(0, Math.min(1, v));
  const ease = (u) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
  const rect = (color, x, y, w, h) => ((g.fillStyle = color), g.fillRect(x, y, w, h));

  function line(color, width, ...points) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.beginPath();
    points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  }

  function cursor(x, y, pressed) {
    g.save();
    g.translate(x, y);
    if (pressed) g.scale(0.85, 0.85);
    g.beginPath();
    [[0, 0], [0, 19], [4.5, 15], [8, 22.5], [12, 21], [8.5, 13.5], [14.5, 13.5]].forEach(([px, py], i) =>
      i ? g.lineTo(px, py) : g.moveTo(px, py)
    );
    g.closePath();
    g.fillStyle = '#fff';
    g.strokeStyle = '#000';
    g.lineWidth = 1.5;
    g.fill();
    g.stroke();
    g.restore();
  }

  function ring(x, y, u) {
    if (u < 0 || u >= 1) return;
    g.globalAlpha = 1 - u;
    g.strokeStyle = GOLD;
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(x, y, 3 + u * 14, 0, Math.PI * 2);
    g.stroke();
    g.globalAlpha = 1;
  }

  // Cursor travels from FROM to TO, clicks at time `click`, and returns at the end of the cycle.
  function pointer(t, from, to, click) {
    ring(to.x, to.y, (t - click) / 0.35);
    const go = t < CYCLE - 0.4 ? ease(clamp(t / (click - 0.15))) : 1 - ease((t - (CYCLE - 0.4)) / 0.4);
    cursor(from.x + (to.x - from.x) * go, from.y + (to.y - from.y) * go, t >= click && t < click + 0.18);
  }

  function zapScene() {
    const CARD = { x: 40, y: 17, w: 80, h: 56 };
    const CELL = 4, CLICK = 1.0;

    // The layer is drawn once, then broken into pieces.
    const card = document.createElement('canvas');
    card.width = Math.round(CARD.w * k);
    card.height = Math.round(CARD.h * k);
    const c = card.getContext('2d');
    c.scale(k, k);
    c.fillStyle = '#2a2a2a';
    c.fillRect(0, 0, CARD.w, CARD.h);
    c.fillStyle = ACC;
    c.fillRect(0, 0, CARD.w, 11);
    c.strokeStyle = ACC;
    c.lineWidth = 3;
    c.strokeRect(0, 0, CARD.w, CARD.h);
    c.strokeStyle = '#0b0b0b';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(CARD.w - 9, 3); c.lineTo(CARD.w - 4, 8);
    c.moveTo(CARD.w - 4, 3); c.lineTo(CARD.w - 9, 8);
    c.stroke();
    c.fillStyle = TX;
    c.font = 'bold 20px Consolas, monospace';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('</>', CARD.w / 2, CARD.h / 2 + 5);

    const parts = [];
    for (let y = 0; y < CARD.h; y += CELL) {
      for (let x = 0; x < CARD.w; x += CELL) {
        parts.push({
          x, y,
          delay: (x / CARD.w) * 0.55 + Math.random() * 0.2,
          vx: 10 + Math.random() * 55,
          vy: -45 + Math.random() * 55
        });
      }
    }

    return (t) => {
      // page content under the layer
      rect(DIM, 14, 10, 56, 6);
      rect(DIM, 14, 22, 132, 4);
      rect(DIM, 14, 31, 118, 4);
      rect(DIM, 14, 42, 40, 30);
      for (let y = 44; y <= 68; y += 8) rect(DIM, 62, y, 84, 4);
      rect(DIM, 14, 80, 100, 4);

      const gone = t - CLICK - 0.15;
      if (gone <= 0) g.drawImage(card, CARD.x, CARD.y, CARD.w, CARD.h);
      else {
        for (const p of parts) {
          const u = Math.max(0, (gone - p.delay) / 0.7);
          if (u >= 1) continue;
          const s = (CELL + 0.4) * (1 - u * 0.7);
          g.globalAlpha = 1 - u;
          g.drawImage(card, p.x * k, p.y * k, CELL * k, CELL * k, CARD.x + p.x + p.vx * u * u, CARD.y + p.y + p.vy * u * u, s, s);
        }
        g.globalAlpha = clamp((t - (CYCLE - 0.4)) / 0.4); // the layer reappears for the next loop
        g.drawImage(card, CARD.x, CARD.y, CARD.w, CARD.h);
        g.globalAlpha = 1;
      }
      pointer(t, { x: 136, y: 72 }, { x: 84, y: 48 }, CLICK);
    };
  }

  function muteScene() {
    const CLICK = 1.3;
    return (t) => {
      const muted = t >= CLICK && t < CYCLE - 0.3;
      // browser window
      rect('#1d1d1d', 10, 8, 140, 74);
      rect(DIM, 10, 8, 140, 11);
      for (let i = 0; i < 3; i++) rect(muted ? '#5b5b5b' : ACC, 14 + i * 7, 12, 4, 4);
      // speaker
      g.fillStyle = muted ? '#8d8d8d' : TX;
      g.beginPath();
      [[42, 42], [52, 42], [66, 30], [66, 70], [52, 58], [42, 58]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.fill();
      if (muted) {
        line(ACC, 5, [78, 40], [98, 60]);
        line(ACC, 5, [98, 40], [78, 60]);
      } else {
        for (let i = 0; i < 3; i++) {
          g.globalAlpha = 0.25 + 0.75 * clamp(Math.sin((t * 2.2 - i * 0.28) * Math.PI));
          g.strokeStyle = ACC;
          g.lineWidth = 3.5;
          g.beginPath();
          g.arc(68, 50, 11 + i * 10, -0.75, 0.75);
          g.stroke();
          g.globalAlpha = 1;
        }
      }
      pointer(t, { x: 134, y: 68 }, { x: 57, y: 50 }, CLICK);
    };
  }

  function focusScene() {
    const CLICK = 1.5;
    return (t) => {
      const away = t >= CLICK && t < CYCLE - 0.3;
      const window_ = (x, active) => {
        rect('#1d1d1d', x, 16, 66, 58);
        rect(active ? ACC : DIM, x, 16, 66, 9);
      };
      window_(8, !away);
      window_(86, away);
      // other window: plain content
      for (let y = 34; y <= 62; y += 9) rect(away ? '#8d8d8d' : DIM, 94, y, y % 2 ? 36 : 50, 4);
      // first window: keeps playing, whether you are there or not
      g.fillStyle = TX;
      g.beginPath();
      g.moveTo(34, 34); g.lineTo(52, 44); g.lineTo(34, 54);
      g.fill();
      rect(DIM, 14, 63, 54, 4);
      rect(GOLD, 14, 63, 54 * (0.1 + 0.9 * (t / CYCLE)), 4);
      if (away) {
        // still being "watched": a glowing frame and an open eye
        g.globalAlpha = 0.6 + 0.4 * Math.sin(t * 7);
        g.strokeStyle = GOLD;
        g.lineWidth = 2.5;
        g.strokeRect(6, 14, 70, 62);
        g.globalAlpha = 1;
      }
      g.strokeStyle = away ? GOLD : '#8d8d8d';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(31, 7);
      g.quadraticCurveTo(41, -2, 51, 7);
      g.quadraticCurveTo(41, 16, 31, 7);
      g.stroke();
      g.fillStyle = g.strokeStyle;
      g.beginPath();
      g.arc(41, 7, 2.6, 0, Math.PI * 2);
      g.fill();
      pointer(t, { x: 46, y: 46 }, { x: 116, y: 44 }, CLICK);
    };
  }

  const scene = { zap: zapScene, mute: muteScene, focus: focusScene }[kind]();
  const draw = (t) => {
    g.setTransform(k, 0, 0, k, 0, 0);
    rect('#121212', 0, 0, W, H);
    scene(t);
  };

  // Reduced motion: one still frame taken just after the click.
  const still = { zap: 1.65, mute: 1.8, focus: 2.2 }[kind];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    draw(still);
    return canvas;
  }

  draw(0);
  let start = null;
  let shown = false;
  requestAnimationFrame(function frame(now) {
    // Stops once removed from the page.
    if (canvas.isConnected) shown = true;
    else if (shown) return;
    start ??= now;
    draw(((now - start) / 1000) % CYCLE);
    requestAnimationFrame(frame);
  });
  return canvas;
}
