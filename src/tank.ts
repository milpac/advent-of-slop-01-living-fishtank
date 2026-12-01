import { fishArt, type Species } from './fish';
import { scenery } from './scenery';

type Swimmer = {
  node: HTMLDivElement; x: number; y: number; vx: number; vy: number; face: number;
  width: number; speed: number; goalX: number; goalY: number; until: number; phase: number;
  fleeUntil: number; escapeX: number; escapeY: number;
};
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function makeTank(water: HTMLElement, landscape: HTMLElement, shoal: HTMLElement, onMotion: (paused: boolean) => void) {
  const fish: Swimmer[] = [];
  let w = 1, h = 1, unit = 1, time = 0, last = 0, frame = 0;
  let target: Swimmer | undefined, chaseAt = 1.65, chaseStart = 0;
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
    landscape.innerHTML = scenery(w / unit, h / unit);
    for (const f of fish) {
      f.x *= w / oldW; f.y *= h / oldH;
      f.node.style.width = `${f.width * unit}px`; pose(f);
    }
  }
  function add(art: string, width: number, x: number, y: number, speed: number, facing: number) {
    const node = document.createElement('div');
    node.className = 'swimmer'; node.innerHTML = art; shoal.append(node);
    const f: Swimmer = { node, width, x: x * w, y: y * h, vx: speed * facing, vy: 0, face: facing, speed,
      goalX: clamp(x + .22 * facing, .05, .95), goalY: y, until: time + range(3, 10), phase: range(0, 6.28),
      fleeUntil: 0, escapeX: x, escapeY: y };
    fish.push(f); node.style.width = `${width * unit}px`; pose(f);
  }
  function chooseGoal(f: Swimmer) {
    f.goalX = range(.06, .94); f.goalY = range(.18, .77); f.until = time + range(5, 14);
  }
  function escape(f: Swimmer, betta: Swimmer) {
    const away = Math.atan2(f.y - betta.y, f.x - betta.x), m = margin(f);
    const reach = 185 * unit;
    let best = -Infinity;
    // At the glass, veer along the wall rather than turning back into the chase.
    for (const turn of [0, .55, -.55, 1.1, -1.1, 1.65, -1.65, 2.2, -2.2]) {
      const x = clamp(f.x + reach * Math.cos(away + turn), m, w - m);
      const y = clamp(f.y + reach * Math.sin(away + turn), h * .14, h * .8);
      const score = Math.hypot(x - f.x, y - f.y) + .75 * Math.hypot(x - betta.x, y - betta.y);
      if (score > best) { best = score; f.escapeX = x / w; f.escapeY = y / h; }
    }
    f.fleeUntil = time + .8;
    f.goalX = f.escapeX; f.goalY = f.escapeY; f.until = time + 2;
  }
  function swim(dt: number) {
    time += dt;
    const betta = fish[0]!;
    if (time >= chaseAt) {
      if (target) { target = undefined; chooseGoal(betta); chaseAt = time + range(3, 4.5); }
      else {
        target = fish.slice(1).reduce((a, b) => Math.hypot(a.x - betta.x, a.y - betta.y) < Math.hypot(b.x - betta.x, b.y - betta.y) ? a : b);
        chaseStart = time; chaseAt = time + 1.65;
      }
    }
    for (const f of fish) {
      const m = margin(f);
      if (time >= f.until || Math.hypot(clamp(f.goalX * w, m, w - m) - f.x, f.goalY * h - f.y) < 14 * unit) chooseGoal(f);
      let gx = clamp(f.goalX * w, m, w - m), gy = f.goalY * h, speed = f.speed, agility = 1.5;
      if (target && f === betta) {
        gx = target.x; gy = target.y;
        speed = 154; agility = 5.5;
      } else if (f !== betta) {
        const alarm = target && time - chaseStart > .16 &&
          (target === f || Math.hypot(f.x - betta.x, f.y - betta.y) < 205 * unit);
        if (alarm && (time >= f.fleeUntil || Math.hypot(f.escapeX * w - f.x, f.escapeY * h - f.y) < 28 * unit)) escape(f, betta);
        if (time < f.fleeUntil) {
          gx = f.escapeX * w; gy = f.escapeY * h; speed = 210; agility = 9;
        }
      }
      const dx = gx - f.x, dy = gy - f.y + Math.sin(time * .65 + f.phase) * 9 * unit;
      const d = Math.max(1, Math.hypot(dx, dy)), ease = 1 - Math.exp(-agility * dt);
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
    ['betta', 179, .34, .40, 23, 1], ['angel', 95, .18, .56, 16, 1],
    ['angel', 69, .79, .64, 18, -1], ['danio', 85, .72, .24, 21, -1],
    ['danio', 63, .82, .31, 24, -1], ['tetra', 61, .48, .46, 26, 1],
    ['tetra', 52, .54, .56, 26, 1], ['tetra', 47, .58, .48, 24, 1],
  ];
  stock.forEach(([kind, width, x, y, speed, face], i) => add(fishArt(kind, i), width, x, y, speed, face));
  new ResizeObserver(() => { if (w !== water.clientWidth || h !== water.clientHeight) resize(); }).observe(water);
  document.addEventListener('visibilitychange', syncMotion);
  syncMotion();
  return {
    toggle() { paused = !paused; syncMotion(); },
    release(art: (id: number) => string, width: number) { add(art(fish.length), width, .5, .47, 21, 1); return fish.length; },
  };
}
