// Product 01: idle channel meters. Product 02: the same wordless demos the extension shows.
for (const meter of document.querySelectorAll('.meter')) meter.append(...Array.from({ length: 12 }, () => document.createElement('i')));

const tiles = [...document.querySelectorAll('.tile')];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let tick = 0;

function frame() {
  const speaker = Math.floor(tick / 7) % tiles.length;
  tiles.forEach((tile, i) => {
    const level = i === speaker ? 4 + Math.floor(Math.random() * 8) : 0;
    tile.classList.toggle('talk', i === speaker);
    tile.querySelector('.led').classList.toggle('on', i === speaker);
    tile.querySelectorAll('.meter i').forEach((bar, j) => {
      bar.classList.toggle('on', j < level);
      bar.style.height = (j < level ? 10 + j * 3 : 8) + 'px';
    });
  });
  tick++;
}
frame();
if (!still) setInterval(() => document.hidden || frame(), 320);

for (const slot of document.querySelectorAll('[data-demo]')) {
  const canvas = mvDemo(slot.dataset.demo, 240, 135);
  canvas.style.width = '100%';
  canvas.style.height = 'auto';
  slot.append(canvas);
}
