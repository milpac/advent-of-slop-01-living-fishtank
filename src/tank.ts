import { fishArt, type Species } from './fish';
import { scenery } from './scenery';

type Swimmer = {
  node: HTMLDivElement; x: number; y: number; vx: number; vy: number; face: number;
  width: number; speed: number; goalX: number; goalY: number; until: number; phase: number;
};
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function makeTank(water: HTMLElement, landscape: HTMLElement, shoal: HTMLElement, census: HTMLElement, onMotion: (paused: boolean) => void) {
  const fish: Swimmer[] = [];
  let w = 1, h = 1, unit = 1, time = 0, last = 0, frame = 0;
  let target: Swimmer | undefined, chaseAt = 4;
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const range = (low: number, high: number) => low + Math.random() * (high - low);
  const margin = (f: Swimmer) => Math.min(w * .25, f.width * unit * .55 + 4);

  function pose(f: Swimmer) {
    const tilt = clamp(f.vy / f.speed * 16, -16, 16) * f.face;
    const flutter = Math.sin(time * 4.6 + f.phase);
    f.node.style.transform = `translate(${f.x.toFixed(2)}px, ${(f.y + flutter * 1.6 * unit).toFixed(2)}px) translate(-50%, -50%) scaleX(${f.face.toFixed(3)}) rotate(${tilt.toFixed(2)}deg) scaleY(${(1 + .018 * flutter).toFixed(3)})`;
  }
  function resize() {
    const oldW = w, oldH = h;
    w = Math.max(1, water.clientWidth); h = Math.max(1, water.clientHeight);
    unit = Math.min(h / 420, w / 660);
    landscape.innerHTML = scenery(w / h * 420);
    for (const f of fish) {
      f.x *= w / oldW; f.y *= h / oldH;
      f.node.style.width = `${f.width * unit}px`; pose(f);
    }
  }
  function add(art: string, width: number, x: number, y: number, speed: number, facing: number) {
    const node = document.createElement('div');
    node.className = 'swimmer'; node.innerHTML = art; shoal.append(node);
    const f: Swimmer = { node, width, x: x * w, y: y * h, vx: speed * facing, vy: 0, face: facing, speed,
      goalX: clamp(x + .22 * facing, .05, .95), goalY: y, until: time + range(3, 10), phase: range(0, 6.28) };
    fish.push(f); node.style.width = `${width * unit}px`; pose(f);
    census.textContent = `${String(fish.length).padStart(2, '0')} fish`;
  }
  function chooseGoal(f: Swimmer) {
    f.goalX = range(.06, .94); f.goalY = range(.18, .77); f.until = time + range(5, 14);
  }
  function swim(dt: number) {
    time += dt;
    const betta = fish[0]!;
    if (time >= chaseAt) {
      if (target) { target = undefined; chooseGoal(betta); chaseAt = time + range(7, 11); }
      else {
        target = fish.slice(1).reduce((a, b) => Math.hypot(a.x - betta.x, a.y - betta.y) < Math.hypot(b.x - betta.x, b.y - betta.y) ? a : b);
        chaseAt = time + 4;
      }
    }
    for (const f of fish) {
      const m = margin(f);
      let gx = clamp(f.goalX * w, m, w - m), gy = f.goalY * h, speed = f.speed;
      if (time >= f.until || Math.hypot(gx - f.x, gy - f.y) < 14 * unit) chooseGoal(f);
      if (target && f === betta) {
        gx = target.x; gy = target.y; speed *= 1.8;
      } else if (target === f && Math.hypot(f.x - betta.x, f.y - betta.y) < 150 * unit) {
        gx = f.x + (f.x >= betta.x ? 170 : -170) * unit;
        gy = f.y + (f.y < h / 2 ? 48 : -48) * unit;
        if (gx < m || gx > w - m) { gx = w - f.x; gy = h * (f.y < h / 2 ? .72 : .23); }
        speed = Math.max(speed, betta.speed * 2.1);
      }
      const dx = gx - f.x, dy = gy - f.y + Math.sin(time * .65 + f.phase) * 9 * unit;
      const d = Math.max(1, Math.hypot(dx, dy)), ease = Math.min(1, 1.5 * dt);
      f.vx += (dx / d * speed - f.vx) * ease; f.vy += (dy / d * speed - f.vy) * ease;
      f.x = clamp(f.x + f.vx * unit * dt, m, w - m);
      f.y = clamp(f.y + f.vy * unit * dt, h * .14, h * .8);
      const sign = Math.abs(f.vx) > 2 ? Math.sign(f.vx) : Math.sign(f.face);
      f.face += (sign - f.face) * Math.min(1, dt * 5);
      pose(f);
    }
  }
  function tick(now: number) {
    if (last) swim(Math.min((now - last) / 1000, .08));
    last = now; frame = requestAnimationFrame(tick);
  }
  function syncMotion() {
    cancelAnimationFrame(frame); last = 0;
    if (!paused && !document.hidden) frame = requestAnimationFrame(tick);
    onMotion(paused);
  }
  resize();
  const stock: [Species, number, number, number, number, number][] = [
    ['betta', 179, .39, .40, 23, 1], ['angel', 95, .18, .56, 16, 1],
    ['angel', 69, .79, .64, 18, -1], ['danio', 85, .72, .24, 21, -1],
    ['danio', 63, .82, .31, 24, -1], ['tetra', 61, .48, .65, 26, 1],
    ['tetra', 52, .55, .72, 26, 1], ['tetra', 47, .60, .63, 24, 1],
  ];
  stock.forEach(([kind, width, x, y, speed, face], i) => add(fishArt(kind, i), width, x, y, speed, face));
  new ResizeObserver(() => { if (w !== water.clientWidth || h !== water.clientHeight) resize(); }).observe(water);
  document.addEventListener('visibilitychange', syncMotion);
  syncMotion();
  return {
    toggle() { paused = !paused; syncMotion(); },
    release(art: string, width: number) { add(art, width, .5, .47, 21, 1); },
  };
}
