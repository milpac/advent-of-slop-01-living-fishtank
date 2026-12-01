export type Species = 'betta' | 'angel' | 'tetra' | 'danio';

const series = (length: number, draw: (i: number) => string) => Array.from({ length }, (_, i) => draw(i)).join('');

function eye(x: number, y: number, r: number) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#f3e5b9"/><circle cx="${x + .4}" cy="${y}" r="${r * .73}" fill="#1a1519"/><circle cx="${x + r * .24}" cy="${y - r * .3}" r="${r * .19}" fill="white"/>`;
}

function scales(x: number, y: number, cols: number, rows: number, step: number) {
  return `<g fill="none" stroke="#fff" opacity=".37" stroke-width=".8">${series(rows, row => series(cols, col => `<path d="M${x + col * step + (row % 2) * step / 2} ${y + row * step * .7}q${step * .42} ${step * .41} ${step * .8} -.3"/>`))}</g>`;
}

export type FishStyle = { hue: number; pattern: string };

export function fishArt(species: Species, id: number, style?: FishStyle): string {
  const fill = (name: string) => `url(#${name}${id})`;
  const gradient = (name: string, colors: string[]) => `<linearGradient id="${name}${id}" x1=".2" y1="0" x2=".7" y2="1">${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  let defs: string, art: string, box: string;
  if (species === 'betta') {
    box = '0 0 202 118';
    defs = gradient('fin', ['#f69f86', '#de5749', '#b63248', '#79283e']) + gradient('body', ['#c2afcc', '#827eaa', '#615076', '#542b48']);
    const tail = `M106 52C83 45 67 5 41 8Q34 7 37 15Q22 10 24 24Q7 20 15 36Q1 35 9 49Q0 57 11 67Q4 77 19 82Q14 96 30 95Q30 106 43 101Q59 107 69 92Q92 82 106 62Z`;
    art = `<path d="${tail}" fill="${fill('fin')}" stroke="#592944" stroke-width="1.2"/>
      ${series(23, i => {
        const a = -1.04 + i * .092, x = 89 - 77 * Math.cos(a), y = 55 + 50 * Math.sin(a);
        return `<path d="M104 ${54 + i * .24}Q${61 + i * .55} ${55 + 18 * Math.sin(a)} ${x} ${y}" stroke="${i % 3 ? '#ffb58c' : '#772d51'}" fill="none" opacity=".65" stroke-width="${i % 3 ? .85 : 1.7}"/>`;
      })}
      <path d="M89 51Q81 29 62 18Q82 20 87 23Q82 17 74 13Q106 9 128 27Q143 31 152 39L148 45Z" fill="${fill('fin')}"/>
      ${series(10, i => `<path d="M${96 + i * 4} 45Q${92 + i * 4} 29 ${75 + i * 6} ${18 + i * 1.75}" fill="none" stroke="#f4a28d" stroke-width="1.2"/>`)}
      <path d="M92 59Q101 78 75 102Q99 101 114 91Q106 102 108 105Q131 93 141 75Q141 87 138 92Q161 80 165 57Z" fill="${fill('fin')}"/>
      ${series(13, i => `<path d="M${100 + i * 4.7} 60Q${112 + i * 3.2} 76 ${83 + i * 5} ${99 - i * 1.45}" fill="none" stroke="#ffb28e" stroke-width=".9"/>`)}
      <path d="M83 47Q102 51 119 40Q135 30 159 32Q180 31 193 43L198 47L194 51L197 53Q185 67 162 65Q135 68 117 61Q101 59 84 66Q90 57 83 47Z" fill="${fill('body')}" stroke="#53344e" stroke-width="1.4"/>
      <path d="M90 52Q110 54 129 42Q149 32 173 36" fill="none" stroke="#def0ed" opacity=".72" stroke-width="2.1"/>
      ${scales(119, 43, 7, 4, 5.3)}
      <path d="M169 40Q178 53 167 60M183 55l12 -4" fill="none" stroke="#4d3344" stroke-width="1.4"/>
      <path d="M159 56Q150 72 129 70Q142 57 159 54Z" fill="#cca2ba" opacity=".83"/>
      <path d="M161 64Q164 76 147 100Q159 92 164 83Q162 99 155 108Q178 86 170 63" fill="${fill('fin')}"/>
      ${eye(183, 43, 3.8)}`;
  } else if (species === 'angel') {
    box = '0 0 111 108';
    defs = gradient('body', ['#fff0ab', '#ffc069', '#dc7743', '#aa5239']);
    art = `<path d="M42 42Q51 26 44 3Q64 12 69 34L75 43M40 68Q55 83 45 103Q70 89 73 69" fill="${fill('body')}" stroke="#ad7148"/>
      ${series(8, i => `<path d="M${42 + i * 3.5} 43Q${52 + i * 2.2} 30 ${46 + i * 2.3} ${6 + i * 3.1}M${44 + i * 3.5} 69Q${55 + i * 2} 83 ${47 + i * 2.4} ${99 - i * 3}" fill="none" stroke="#8f573f" opacity=".55"/>`)}
      <path d="M34 52Q19 50 4 38Q9 55 3 73Q20 70 35 61Z" fill="${fill('body')}"/>
      ${series(6, i => `<path d="M33 57L7 ${41 + i * 5.5}" stroke="#9e684c" stroke-width=".9"/>`)}
      <path d="M25 51Q41 44 50 31Q59 22 71 29Q88 33 97 48L105 54L101 58Q90 77 71 80Q56 85 43 70Q32 61 24 62Z" fill="${fill('body')}" stroke="#ab6e44"/>
      <path d="M43 40q1 14 -5 26l4 4q10 -17 9 -37zM58 28q8 17 -8 48l6 4q20 -31 10 -53zM76 31q9 15 -4 49l6 -3q14 -30 5 -42z" fill="#513f36" opacity=".86"/>
      ${scales(48, 48, 7, 4, 4.7)}
      <path d="M78 59Q64 72 62 65Q61 59 78 56" fill="#ffd491"/><path d="M82 70Q74 91 61 99M86 68Q84 86 77 93" fill="none" stroke="#fce8ae" stroke-width="1.7"/>
      ${eye(92, 48, 3.3)}`;
  } else {
    box = '0 0 102 52';
    const blue = species === 'tetra';
    const palette = style ? [83, 61, 43, 74].map(light => `hsl(${style.hue} 66% ${light}%)`) :
      blue ? ['#d2ebe8', '#56cddd', '#42679b', '#a8bbce'] : ['#f0e2b2', '#e9bc67', '#a77658', '#d2b798'];
    const stripe = `<path d="M26 26Q57 17 80 19M33 29Q65 23 83 24M45 32Q66 29 77 29" fill="none" stroke="#302a35" opacity=".69" stroke-width="2"/>`;
    const marking = style ? (style.pattern === 'Spots' ? `<g fill="#302a35" opacity=".69">${series(7, i => `<circle cx="${35 + i * 6.5}" cy="${i % 2 ? 23 : 28}" r="2.4"/>`)}</g>` : style.pattern === 'Stripes' ? stripe : '') :
      blue ? `<path d="M21 27Q58 22 84 20" fill="none" stroke="#9cffff" stroke-width="3"/><path d="M22 29Q39 28 57 26L56 36Q39 37 22 29" fill="#f56568"/>` : stripe;
    defs = gradient('body', palette);
    art = `<path d="M24 24L3 10Q7 23 3 27L2 42L24 30Z M43 16L54 4L62 15M42 36L56 47L65 37" fill="${style ? palette[1] : blue ? '#92afb9' : '#dfb776'}" opacity=".85"/>
      <path d="M18 22Q32 24 45 17Q67 7 85 16Q92 18 98 25L94 28Q78 38 60 39Q46 40 33 32Q24 29 18 31Z" fill="${fill('body')}" stroke="${blue ? '#4b6982' : '#956d44'}" stroke-width="1"/>
      ${marking}
      <path d="M78 20Q84 26 78 32M67 28l-9 5 12 -2" fill="none" stroke="#465161" stroke-width="1"/>
      ${scales(46, 18, 6, 2, 4)}${eye(88, 21, 3.3)}`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"><defs>${defs}</defs>${art}</svg>`;
}
