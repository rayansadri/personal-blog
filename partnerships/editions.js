const $ = selector => document.querySelector(selector);
const menu = $('dialog');
$('.menu').onclick = () => menu.showModal();
menu.onclick = () => menu.close();

function pixelHorizon(intro) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.className = 'horizon';
  canvas.setAttribute('aria-hidden', 'true');
  intro.prepend(canvas);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const color = document.body.classList.contains('journal');
  let width, height, step, size, seeds;
  let visible = false, frame = 0, last = 0, time = 0;
  let pointer = 0.5, lift = 0, target = 0;

  function draw() {
    ctx.clearRect(0, 0, width, height);
    let i = 0;
    const highlight = 0.68 + 0.14 * Math.sin(time * 0.65);
    for (let x = 0; x < width; x += step) {
      const u = x / width;
      const wave = 0.035 * Math.sin(10 * u - time) + 0.02 * Math.cos(19 * u + time * 1.3);
      const ripple = lift * Math.exp(-65 * (u - pointer) ** 2);
      const crest = height * (0.46 + 1.95 * (u - 0.5) ** 2 + wave - ripple);
      ctx.fillStyle = !color ? '#20130e' : Math.abs(u - highlight) < 0.06 ? '#f58a52' : '#2733db';

      // Keep the lattice fixed. Move the band of light through it, not the squares.
      for (let y = 0; y < height; y += step) {
        const seed = seeds[i++];
        const d = (y - crest) / step;
        const core = Math.max(0, 1 - Math.abs(d) / 2.8);
        const spread = Math.exp(-Math.abs(d) / (d < 0 ? 4 : 6));
        const pulse = Math.sin(seed * 174 + time * 1.8 + u * 11);
        const fleck = Math.max(0, Math.min(1, (spread * 0.64 - seed) * 12 + pulse * 0.4));
        const fade = Math.min(1, y / (height * 0.25), (height - y) / (height * 0.28));
        ctx.globalAlpha = fade * Math.max(core * (0.94 - seed * 0.35), fleck * (0.45 + pulse * 0.22));
        if (ctx.globalAlpha > 0.015) ctx.fillRect(x, y, size, size);
      }
    }
  }

  new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.scale(scale, scale);
    step = width < 680 ? 4 : 6;
    size = step - 1.5;
    seeds = Float32Array.from({length: Math.ceil(width / step) * Math.ceil(height / step)}, Math.random);
    draw();
  }).observe(canvas);

  intro.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const rect = canvas.getBoundingClientRect();
    pointer = (event.clientX - rect.left) / rect.width;
    target = event.clientY > rect.top ? 0.1 : 0;
  });
  intro.addEventListener('pointerleave', () => { target = 0; });

  function tick(now) {
    if (now - last >= 32) {
      time += Math.min(now - last, 60) / 1000;
      last = now;
      lift += (target - lift) * 0.12;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function playback() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden && !reduce.matches) frame = requestAnimationFrame(tick);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    playback();
  }).observe(canvas);
  document.addEventListener('visibilitychange', playback);
  reduce.addEventListener('change', playback);
}

pixelHorizon($('.intro'));

function scrollWash() {
  const writing = $('#writing');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let pending = false;
  function paint() {
    pending = false;
    const rect = writing.getBoundingClientRect();
    const end = document.documentElement.scrollHeight - innerHeight;
    // Keep the peak reachable even if the screen is taller than the writing.
    const center = scrollY + rect.top + (rect.height - innerHeight) / 2;
    const hold = Math.max(0, (rect.height - innerHeight) / 2);
    const peak = Math.min(end * 0.87, center - hold);
    const exit = Math.min(end * 0.9, center + hold);
    const progress = Math.max(0, Math.min(1, scrollY / Math.max(1, peak),
      (end - scrollY) / Math.max(1, end - exit)));
    const tint = reduce.matches ? 0 : progress * progress * (3 - 2 * progress);
    document.body.style.setProperty('--wash', tint * 22 + '%');
  }
  function update() {
    if (!pending) requestAnimationFrame(paint);
    pending = true;
  }
  addEventListener('scroll', update, {passive:true});
  addEventListener('resize', update);
  reduce.addEventListener('change', update);
  new ResizeObserver(update).observe($('main'));
  paint();
}
if (document.body.classList.contains('studio')) scrollWash();

// Each row is a line of pixels: highlight, midtone, shadow, or transparent.
const stamps = {
  profile: [
    '1111111111111111',
    '1222222222222223',
    '12...22222222223',
    '12...22222222223',
    '1222222222222223',
    '1..............3',
    '1...11.........3',
    '1..1112..11111.3',
    '1..1122........3',
    '1...22...2222..3',
    '1..............3',
    '1..1112..33333.3',
    '1.111122.......3',
    '1..............3',
    '1333333333333333'
  ],
  chip: [
    '...1.1.1.1.1.1..',
    '...2.2.2.2.2.2..',
    '..111111111111..',
    '12.3333333333.32',
    '..13........32..',
    '1213.111111.3223',
    '..13.122222.32..',
    '1213.122222.3223',
    '..13.122222.32..',
    '1213.122222.3223',
    '..13.133333.32..',
    '1213........3223',
    '..133333333332..',
    '1212222222222223',
    '...2.2.2.2.2.2..',
    '...3.3.3.3.3.3..'
  ],
  flag: [
    '.......11111....',
    '.......1222222..',
    '.......122222...',
    '.......1333.....',
    '.......1........',
    '.......1........',
    '......112.......',
    '.....11122......',
    '....1111222.....',
    '...111.11222....',
    '...12.2.22.2....',
    '..12222.23332...',
    '.122222.333332..',
    '1222222.3333332.',
    '2222222.33333333'
  ],
  dna: [
    '...11......22...',
    '...1133333322...',
    '....11....22....',
    '....11333222....',
    '.....11.222.....',
    '......1222......',
    '.......22.......',
    '......2211......',
    '.....223311.....',
    '....22....11....',
    '...2233333311...',
    '...22......11...',
    '...2233333311...',
    '....22....11....',
    '.....223311.....',
    '......2211......'
  ],
  bot: [
    '.......11.......',
    '.......22.......',
    '.......22.......',
    '...1111111111...',
    '..111111111112..',
    '..122222222222..',
    '2212........2222',
    '2212..1..1..2222',
    '2212..1..1..2222',
    '3312........2233',
    '..122222222222..',
    '..1222....2222..',
    '...3333333333...',
    '.....333333.....',
    '...1122222222...'
  ],
  spark: [
    '.....1.......2..',
    '.....1......222.',
    '....111......2..',
    '....111.........',
    '...11112........',
    '..1111122.......',
    '11111112222.....',
    '..1111222.......',
    '...11222....1...',
    '....122.....1...',
    '....122....111..',
    '.....2...1111222',
    '.....2.....122..',
    '............2...',
    '............2...'
  ]
};

const inks = document.body.classList.contains('studio')
  ? ['#141414', '#141414a8', '#14141466']
  : ['#2535bc', '#5568ef', '#aab3ff'];
document.querySelectorAll('[data-art]').forEach(canvas => {
  const context = canvas.getContext('2d');
  if (!context) return;
  stamps[canvas.dataset.art].forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === '.') continue;
      context.fillStyle = inks[Number(row[x]) - 1];
      context.fillRect(x + 1, y + 1, 1, 1);
    }
  });
});
