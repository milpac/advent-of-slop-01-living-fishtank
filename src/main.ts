import './style.css';
import { makeTank } from './tank';
import { openDrawingDesk } from './studio';

function el(id: string) {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing #${id}`);
  return node;
}

const tank = makeTank(el('water'), el('scenery'), el('shoal'), el('census'), paused => {
  el('feed-state').textContent = paused ? 'Still view' : 'Live view';
  el('motion-label').textContent = paused ? 'Resume motion' : 'Pause motion';
  document.body.classList.toggle('paused', paused);
});
el('motion').addEventListener('click', tank.toggle);
const open = openDrawingDesk((art, width) => {
  tank.release(art, width);
  el('announcement').textContent = `Your drawing has joined the tank. ${el('census').textContent} in the aquarium.`;
});
el('open-studio').addEventListener('click', open);
