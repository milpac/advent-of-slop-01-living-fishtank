import './style.css';
import { makeTank } from './tank';
import { fishArt } from './fish';

function el(id: string) {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing #${id}`);
  return node;
}

const tank = makeTank(el('water'), el('scenery'), el('shoal'), paused => {
  el('motion').textContent = paused ? 'Resume' : 'Pause';
});
el('motion').addEventListener('click', tank.toggle);
const picker = document.querySelector<HTMLDialogElement>('#picker')!;
const color = picker.querySelector<HTMLSelectElement>('#color')!;
const size = picker.querySelector<HTMLSelectElement>('#size')!;
const pattern = picker.querySelector<HTMLSelectElement>('#pattern')!;
const preview = el('preview');
const art = (id: number) => fishArt('danio', id, { hue: Number(color.value), pattern: pattern.value });
function refreshPreview() {
  preview.innerHTML = art(-1);
  preview.querySelector('svg')!.style.width = `${size.value}px`;
}
picker.addEventListener('change', refreshPreview);
el('open-picker').addEventListener('click', () => { refreshPreview(); picker.showModal(); });
el('cancel').addEventListener('click', () => picker.close());
picker.querySelector('form')!.addEventListener('submit', () => {
  const count = tank.release(art, Number(size.value));
  el('announcement').textContent = `Fish added. ${count} fish in the tank.`;
});
