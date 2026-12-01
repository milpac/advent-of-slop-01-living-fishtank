type Point = { x: number; y: number };
type Stroke = Point[];

const inks = [
  ['Poppy', '#e57970'], ['Sunflower', '#ecb65c'], ['Lagoon', '#62bec2'], ['Violet', '#ab96cb'],
] as const;

const path = (points: Stroke) => points.map(({ x, y }, i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');

function bounds(stroke: Stroke) {
  const xs = stroke.map(p => p.x), ys = stroke.map(p => p.y);
  const left = Math.min(...xs), top = Math.min(...ys);
  return { left, top, w: Math.max(...xs) - left, h: Math.max(...ys) - top };
}

function usable(stroke: Stroke) {
  if (stroke.length < 3) return false;
  const { w, h } = bounds(stroke);
  const area = Math.abs(stroke.reduce((sum, p, i) => {
    const next = stroke[(i + 1) % stroke.length]!;
    return sum + p.x * next.y - next.x * p.y;
  }, 0)) / 2;
  return w >= 6 && h >= 4 && area >= 40;
}

// Place accessories on the drawn silhouette, rather than at a fixed point on the pad.
function centerAt(outline: Stroke, x: number, fallback: number) {
  const hits: number[] = [];
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length]!;
    if ((p.x <= x && q.x > x) || (p.x > x && q.x <= x))
      hits.push(p.y + (q.y - p.y) * (x - p.x) / (q.x - p.x));
  });
  hits.sort((a, b) => a - b);
  return hits.length >= 2 ? (hits[0]! + hits[1]!) / 2 : fallback;
}

export function openDrawingDesk(release: (art: string, width: number) => void) {
  const dialog = document.querySelector<HTMLDialogElement>('#studio')!;
  const pad = dialog.querySelector<SVGSVGElement>('#pad')!;
  const sketch = dialog.querySelector<SVGGElement>('#sketch')!;
  const pen = dialog.querySelector<SVGCircleElement>('#pen')!;
  const guide = dialog.querySelector<SVGGElement>('#guide')!;
  const undo = dialog.querySelector<HTMLButtonElement>('#undo')!;
  const submit = dialog.querySelector<HTMLButtonElement>('#release')!;
  const eye = dialog.querySelector<HTMLInputElement>('#eye')!, fan = dialog.querySelector<HTMLInputElement>('#fan')!;
  const status = dialog.querySelector<HTMLElement>('#sketch-status')!;
  const colorOptions = dialog.querySelector<HTMLElement>('#inks')!;
  colorOptions.innerHTML = inks.map(([name, color], i) =>
    `<label title="${name}"><input type="radio" name="ink" value="${color}" aria-label="${name}" ${i ? '' : 'checked'}><svg aria-hidden="true" viewBox="0 0 26 17"><path fill="${color}" stroke="#333" stroke-width="1" d="M7 8Q16 -1 24 8Q17 18 7 10L2 14V4Z"/><circle cx="20" cy="7" r="1"/></svg></label>`).join('');
  const selected = (name: string) => dialog.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)!.value;
  const strokes: Stroke[] = [];
  let active: Stroke | null = null, pointer: number | 'keyboard' | null = null;
  let cursor = { x: 70, y: 78 }, serial = 0;

  function drawFish(outline: Stroke, marks: Stroke[], id: string) {
    const { left, top, w, h } = bounds(outline), color = selected('ink');
    const outlinePath = `${path(outline)}Z`, line = Math.max(.8, Math.min(w, h) * .028);
    const tx = left + .1 * w, ty = centerAt(outline, tx, top + .5 * h), tailW = w * .33, tailH = h * .42;
    const ex = left + w * .79, ey = centerAt(outline, ex, top + h * .45), r = Math.max(1, Math.min(h * .09, w * .045));
    const tail = fan.checked ? `<g stroke="#303030" stroke-width="${line}" fill="${color}"><path d="M${tx + line} ${ty}q${-tailW * .6} ${-tailH * .25} ${-tailW} ${-tailH}q${tailW * .1} ${tailH} 0 ${tailH * 2}Q${tx - tailW * .5} ${ty + tailH * .24} ${tx + line} ${ty}Z"/><path d="M${tx} ${ty}l${-tailW * .86} ${-tailH * .48}m${tailW * .86} ${tailH * .48}l${-tailW * .86} ${tailH * .48}" opacity=".45"/></g>` : '';
    const art = `<defs><clipPath id="${id}"><path d="${outlinePath}"/></clipPath></defs>${tail}<path d="${outlinePath}" fill="${color}" stroke="#282828" stroke-width="${line}" stroke-linejoin="round"/>
      <g clip-path="url(#${id})" fill="none" stroke="#333" stroke-width="${line * 1.3}" stroke-linecap="round" stroke-linejoin="round">${marks.map(s => `<path d="${path(s)}"/>`).join('')}</g>
      ${eye.checked ? `<circle cx="${ex}" cy="${ey}" r="${r}" fill="white" stroke="#303030" stroke-width="${line * .6}"/><circle cx="${ex + .1 * r}" cy="${ey}" r="${r * .62}" fill="#242424"/>` : ''}`;
    const x0 = Math.min(left, fan.checked ? tx - tailW : left) - line;
    const y0 = Math.min(top, fan.checked ? ty - tailH : top) - line;
    const y1 = Math.max(top + h, fan.checked ? ty + tailH : top + h) + line;
    return { art, box: `${x0} ${y0} ${left + w + line - x0} ${y1 - y0}` };
  }
  function paint() {
    const body = strokes[0];
    guide.style.display = body || active ? 'none' : '';
    if (body) sketch.innerHTML = drawFish(body, active ? [...strokes.slice(1), active] : strokes.slice(1), 'desk-body').art;
    else sketch.innerHTML = active ? `<path d="${path(active)}" fill="${selected('ink')}" fill-opacity=".55" stroke="#303030" stroke-width="2" stroke-linejoin="round"/>` : '';
    undo.disabled = !strokes.length || active !== null;
    submit.disabled = !body || active !== null;
    pen.setAttribute('cx', String(cursor.x)); pen.setAttribute('cy', String(cursor.y));
  }
  function append(p: Point) {
    cursor = p;
    const prev = active?.at(-1);
    if (active && (!prev || Math.hypot(prev.x - p.x, prev.y - p.y) >= 1.5)) active.push(p);
    paint();
  }
  function finish() {
    if (!active) return;
    if (!strokes.length && !usable(active)) status.textContent = 'Try a wider outline with space inside.';
    else if (active.length >= 2) { strokes.push(active); status.textContent = 'Ready to release. Add markings if you like.'; }
    active = null; pointer = null; paint();
  }
  function coord(e: PointerEvent): Point {
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(pad.getScreenCTM()!.inverse());
    return { x: Math.round(Math.max(1, Math.min(359, point.x))), y: Math.round(Math.max(1, Math.min(149, point.y))) };
  }
  pad.addEventListener('pointerdown', e => {
    if (pointer !== null || e.button !== 0) return;
    e.preventDefault(); pad.focus({ preventScroll: true }); pad.setPointerCapture(e.pointerId);
    pointer = e.pointerId; active = []; append(coord(e));
  });
  document.addEventListener('pointermove', e => { if (pointer === e.pointerId) append(coord(e)); });
  document.addEventListener('pointerup', e => { if (pointer === e.pointerId) { append(coord(e)); finish(); } });
  function cancelStroke() { active = null; pointer = null; paint(); }
  document.addEventListener('pointercancel', e => { if (pointer === e.pointerId) cancelStroke(); });
  window.addEventListener('blur', () => { if (active) cancelStroke(); });
  pad.addEventListener('keydown', e => {
    if (pointer !== null && pointer !== 'keyboard') return;
    if (e.key === ' ') {
      e.preventDefault(); if (e.repeat) return;
      if (active) finish(); else { pointer = 'keyboard'; active = []; append(cursor); }
      return;
    }
    const steps: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const step = steps[e.key]; if (!step) return;
    e.preventDefault();
    append({ x: Math.max(1, Math.min(359, cursor.x + step[0] * 5)), y: Math.max(1, Math.min(149, cursor.y + step[1] * 5)) });
  });
  pad.addEventListener('blur', () => { if (pointer === 'keyboard') finish(); });
  undo.addEventListener('click', () => { strokes.pop(); status.textContent = strokes.length ? 'Last marking removed.' : 'Draw an outline to begin.'; paint(); });
  dialog.addEventListener('change', paint);
  dialog.querySelector('#close-studio')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', cancelStroke);
  submit.addEventListener('click', () => {
    const body = strokes[0]; if (!body || active) return;
    const fish = drawFish(body, strokes.slice(1), `released-body-${++serial}`);
    const size = selected('size');
    release(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="82" viewBox="${fish.box}">${fish.art}</svg>`, size === 'large' ? 147 : size === 'small' ? 65 : 102);
    strokes.length = 0; cursor = { x: 70, y: 78 }; status.textContent = 'Draw an outline to begin.'; dialog.close();
  });
  return () => { paint(); dialog.showModal(); };
}
