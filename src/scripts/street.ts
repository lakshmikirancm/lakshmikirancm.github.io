// A street drawn as depth-camera points on a plain 2D canvas. No libraries.
// Each point is x, y, z in metres. The camera drifts along z and the street repeats.

const LENGTH = 48;
const EYE = 1.6;
const FRAME_MS = 30;

const root = document.querySelector<HTMLElement>('[data-street]')!;
const canvas = root.querySelector('canvas')!;
const ctx = canvas.getContext('2d', { alpha: false })!;
const tag = root.querySelector<HTMLElement>('[data-tag]')!;
const label = tag.firstElementChild as HTMLElement;
const pauseBtn = root.querySelector<HTMLButtonElement>('[data-pause]')!;
const voiceBtn = root.querySelector<HTMLButtonElement>('[data-voice]')!;

const things = [
  { name: 'Bicycle', x: 1.15, z: 13, w: 1.8, h: 1.2 },
  { name: 'Bench', x: -1.1, z: 26, w: 1.6, h: 0.95 },
  { name: 'Person', x: 0.75, z: 38, w: 0.8, h: 1.85 },
];

// Fixed seed, so the street is the same on every visit.
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function buildStreet(density: number) {
  const p: number[][] = [];
  const add = (x: number, y: number, z: number) => p.push([x, y, ((z % LENGTH) + LENGTH) % LENGTH]);
  const times = (n: number, fn: () => void) => { for (let i = 0; i < n * density; i++) fn(); };

  times(5200, () => { const x = (rnd() - 0.5) * 13; add(x, Math.abs(x) > 2.6 ? 0.12 : 0, rnd() * LENGTH); });
  times(1500, () => add(rnd() < 0.5 ? -2.6 : 2.6, rnd() * 0.12, rnd() * LENGTH));

  for (const side of [-1, 1]) {
    for (let house = 0; house < 8; house++) {
      const z0 = house * 6;
      const top = 7.5 + ((house * 37 + side * 5) % 5) * 0.55;
      times(150, () => add(side * 6.5, rnd() * top, z0 + rnd() * 6));
      times(120, () => add(side * 6.5, top, z0 + rnd() * 6));
      times(70, () => add(side * 6.5, rnd() * top, z0));
      for (let floor = 0; floor < 3; floor++) {
        for (let w = 0; w < 3; w++) {
          if (floor === 0 && w === 1) continue; // the door goes here
          const a = z0 + 0.8 + w * 1.8;
          const b = 1 + floor * 2.3;
          times(46, () => {
            const edge = (rnd() * 4) | 0, t = rnd();
            add(side * 6.4, b + (edge < 2 ? t * 1.5 : edge === 2 ? 0 : 1.5), a + (edge === 0 ? 0 : edge === 1 ? 0.95 : t * 0.95));
          });
        }
      }
      times(70, () => {
        const edge = (rnd() * 3) | 0, t = rnd();
        add(side * 6.4, edge < 2 ? t * 2.2 : 2.2 + Math.sin(t * Math.PI) * 0.45, z0 + 2.6 + (edge === 0 ? 0 : edge === 1 ? 1 : t));
      });
    }
    for (let tree = 0; tree < 3; tree++) {
      const z = tree * 16 + (side > 0 ? 5 : 12);
      times(60, () => add(side * 3.7, rnd() * 2.6, z + (rnd() - 0.5) * 0.2));
      times(620, () => {
        const u = rnd() * 6.283, v = Math.acos(2 * rnd() - 1), r = 1.45 * (0.75 + rnd() * 0.3);
        add(side * 3.7 + r * Math.sin(v) * Math.cos(u), 3.9 + r * Math.cos(v), z + r * Math.sin(v) * Math.sin(u));
      });
    }
  }
  // Shuffled, so drawing only the first half still gives a whole street.
  for (let i = p.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [p[i], p[j]] = [p[j], p[i]]; }
  return new Float32Array(p.flat());
}

function buildThings() {
  const bike: number[] = [], bench: number[] = [], person: number[] = [];
  for (let i = 0; i < 620; i++) {
    const a = rnd() * 6.283;
    bike.push((rnd() < 0.5 ? -0.5 : 0.5) + Math.cos(a) * 0.34, 0.35 + Math.sin(a) * 0.34, 0);
  }
  const frame = [
    [-0.5, 0.35, -0.25, 0.85], [-0.25, 0.85, 0.32, 0.85], [0.32, 0.85, 0.5, 0.35], [-0.25, 0.85, 0, 0.35], [0, 0.35, 0.32, 0.85],
    [-0.5, 0.35, 0, 0.35], [0.32, 0.85, 0.27, 1.05], [0.27, 1.05, 0.45, 1.05], [-0.25, 0.85, -0.3, 0.98], [-0.42, 0.98, -0.2, 0.98],
  ];
  for (const [x, y, x2, y2] of frame) for (let i = 0; i < 75; i++) { const t = rnd(); bike.push(x + (x2 - x) * t, y + (y2 - y) * t, 0); }
  for (let i = 0; i < 700; i++) {
    const x = (rnd() - 0.5) * 1.4, part = i % 5;
    if (part < 2) bench.push(x, 0.45, (rnd() - 0.5) * 0.4);
    else if (part < 4) bench.push(x, (part === 2 ? 0.6 : 0.78) + rnd() * 0.08, 0.2);
    else bench.push(x < 0 ? -0.6 : 0.6, rnd() * 0.85, i % 2 ? 0.2 : -0.18);
  }
  for (let i = 0; i < 900; i++) {
    const a = rnd() * 6.283, t = rnd();
    if (t < 0.17) person.push(Math.cos(a) * 0.13, 1.6 + Math.sin(a) * 0.15, 0);
    else if (t < 0.6) person.push(Math.cos(a) * 0.24, 0.8 + rnd() * 0.62, Math.sin(a) * 0.13);
    else person.push((rnd() < 0.5 ? -0.11 : 0.11) + Math.cos(a) * 0.07, rnd() * 0.8, Math.sin(a) * 0.08);
  }
  return [bike, bench, person].map((pts, n) => {
    for (let i = 0; i < pts.length; i += 3) { pts[i] += things[n].x; pts[i + 2] += things[n].z; }
    return new Float32Array(pts);
  });
}

const street = buildStreet(innerWidth < 760 ? 1.1 : 2.3);
const thingPoints = buildThings();
let drawn = street.length; // lowered on slow devices
let W = 0, H = 0, dpr = 1, image: ImageData, pixels: Uint32Array;
let camera = 3.5, lean = 0, leanTo = 0;

function resize() {
  dpr = Math.min(devicePixelRatio || 1, 1.5);
  const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
  if (w === W && h === H) return;
  W = canvas.width = w;
  H = canvas.height = h;
  image = ctx.createImageData(W, H);
  pixels = new Uint32Array(image.data.buffer);
  draw();
}

const ahead = (z: number) => (((z - camera) % LENGTH) + LENGTH) % LENGTH;

function plot(points: Float32Array, end: number, F: number, cx: number, cy: number, hot: boolean) {
  for (let i = 0; i < end; i += 3) {
    const z = ahead(points[i + 2]);
    if (z < 1) continue;
    const q = F / z;
    const sx = (cx + (points[i] - lean) * q) | 0;
    const sy = (cy - (points[i + 1] - EYE) * q) | 0;
    if (sx < 1 || sy < 1 || sx >= W - 3 || sy >= H - 3) continue;
    const b = Math.min(1, (1 - z / LENGTH) * 1.15) * Math.min(1, (z - 1) / 2);
    const r = hot ? 255 : (8 + 210 * b) | 0;
    const g = hot ? 185 : (17 + 212 * b) | 0;
    const l = hot ? 138 : (19 + 195 * b) | 0;
    const colour = ((255 << 24) | (l << 16) | (g << 8) | r) >>> 0;
    const size = (hot || z < 9 ? 2 : 1) + (dpr > 1 && z < 20 ? 1 : 0);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) pixels[sx + x + (sy + y) * W] = colour;
  }
}

let spoken = '';
function draw() {
  pixels.fill(0xff131108); // page background, stored as ABGR
  const F = Math.max(W * 0.62, H * 0.72), cx = W / 2, cy = H * 0.42;

  let near = -1, distance = 15;
  things.forEach((t, i) => { const z = ahead(t.z); if (z > 3.2 && z < distance) { near = i; distance = z; } });

  plot(street, drawn, F, cx, cy, false);
  thingPoints.forEach((pts, i) => plot(pts, pts.length, F, cx, cy, i === near));
  ctx.putImageData(image, 0, 0);

  if (near < 0) { tag.style.visibility = 'hidden'; return; }
  const t = things[near], q = F / distance / dpr;
  const w = t.w * q, h = t.h * q, x = cx / dpr + (t.x - lean) * q - w / 2, y = cy / dpr + EYE * q - h;
  tag.style.visibility = 'visible';
  tag.style.width = `${w}px`;
  tag.style.height = `${h}px`;
  tag.style.transform = `translate(${x}px,${y}px)`;
  tag.classList.toggle('flip', x + 190 > W / dpr);

  const angle = (Math.atan2(t.x - lean, distance) * 180) / Math.PI, size = Math.abs(angle), side = angle < 0 ? 'left' : 'right';
  const words = `${t.name}, ${size < 3 ? 'straight ahead' : size < 14 ? `slightly ${side}` : `on your ${side}`}`;
  if (label.textContent !== words) label.textContent = words;
  if (t.name !== spoken) { spoken = t.name; if (playing) say(words); }
}

/* Movement: only while on screen, visible and not paused */
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let playing = !calm.matches, onScreen = true, raf = 0, last = 0, cost = 0, frames = 0, scrolled = scrollY;

function tick(now: number) {
  raf = requestAnimationFrame(tick);
  if (now - last < FRAME_MS) return;
  const dt = Math.min(60, now - last);
  last = now;
  const moved = Math.max(0, scrollY - scrolled);
  scrolled = scrollY;
  camera = (camera + dt * 0.0011 + Math.min(0.5, moved * 0.006)) % LENGTH;
  lean += (leanTo * 0.7 - lean) * 0.06;

  const t0 = performance.now();
  draw();
  cost += performance.now() - t0;
  if (++frames === 20) {
    // Too slow for this device: draw fewer points.
    if (cost / frames > 11 && drawn > 9000) drawn = Math.floor((drawn * 0.6) / 3) * 3;
    cost = frames = 0;
  }
}
function update() {
  cancelAnimationFrame(raf);
  if (playing && onScreen && !document.hidden) { scrolled = scrollY; raf = requestAnimationFrame(tick); }
  else if (canSpeak) speechSynthesis.cancel();
  pauseBtn.textContent = playing ? 'Pause' : 'Walk on';
}

/* Voice */
const canSpeak = 'speechSynthesis' in window;
let voice = false;
function say(text: string) {
  if (!voice) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-IE';
  speechSynthesis.speak(u);
}

pauseBtn.addEventListener('click', () => { playing = !playing; update(); });
if (canSpeak) {
  voiceBtn.hidden = false;
  voiceBtn.addEventListener('click', () => {
    voice = !voice;
    voiceBtn.setAttribute('aria-pressed', String(voice));
    if (voice) say(tag.style.visibility === 'hidden' ? 'Path clear' : label.textContent!);
    else speechSynthesis.cancel();
  });
}
calm.addEventListener('change', () => { playing = !calm.matches; update(); });
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') leanTo = (e.clientX / innerWidth) * 2 - 1; }, { passive: true });
document.addEventListener('visibilitychange', update);
new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; update(); }).observe(canvas);
new ResizeObserver(resize).observe(canvas);
resize();
root.classList.add('is-ready');
