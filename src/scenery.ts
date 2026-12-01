// The landscape is laid out in tank-height units so the plants keep their shape on narrow screens.
export function scenery(width: number, height: number): string {
  const w = Math.round(width), h = Math.round(height);
  let seed = 61;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const between = (lo: number, hi: number) => lo + random() * (hi - lo);
  const repeat = (count: number, make: (i: number) => string) => Array.from({ length: count }, (_, i) => make(i)).join('');
  const bed = (x: number) => h - 23 - 13 * Math.cos(x / w * 6.7) - 4 * Math.sin(x / 39);

  function grass(x: number, y: number, height: number, tone: string, count: number) {
    return `<g transform="translate(${x} ${y})">${repeat(count, () => {
      const tip = between(-.33, .33) * height, len = between(.4, 1) * height, curl = between(-.24, .24) * len;
      return `<path fill="${tone}" d="M-2 2C${tip * .1 - 15} ${-len * .45} ${tip + curl} ${-len * .74} ${tip} ${-len}C${tip + curl + 9} ${-len * .69} ${tip * .1 - 1} ${-len * .3} 3 2Z"/>`;
    })}</g>`;
  }
  function frond(x: number, y: number, size: number, angle: number, tone: string, vein: string) {
    return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})" fill="${tone}">
      <path d="M0 0Q-8 -74 9 -160" fill="none" stroke="${tone}" stroke-width="2.3"/>
      ${repeat(14, i => {
        const t = i / 14, cy = -10 - 145 * t, cx = -12 * t + 20 * t * t, l = 13 + 19 * Math.sin(Math.PI * (t + .08));
        return [-1, 1].map(side => {
          const dx = side * l, dy = -between(12, 27);
          return `<g transform="translate(${cx} ${cy + side * 2})"><path d="M0 0Q${dx * .72} 1 ${dx} ${dy}Q${dx * .25} ${dy * .87} 0 0Z"/><path d="M1 0Q${dx * .5} -4 ${dx * .86} ${dy * .83}" stroke="${vein}" fill="none" stroke-width=".75"/></g>`;
        }).join('');
      })}</g>`;
  }
  function rock(x: number, y: number, size: number, flip: number) {
    const tilt = between(-11, 9);
    return `<g transform="translate(${x} ${y}) scale(${flip * size} ${size}) rotate(${tilt})">
      <path d="M-57 2Q-53 -13 -38 -24L-20 -44Q-15 -49 5 -51L23 -45 39 -24Q56 -16 61 -2Q29 9 -21 8Z" fill="url(#stone)" stroke="#262626" stroke-width="1.2"/>
      <path d="m-51 -5 19 -13 14 -21 23 -10 -15 20 -15 5 -12 13z" fill="#aaa" opacity=".42"/>
      <path d="m-25 1 17 -16 8 -14 14 -14 9 2 -12 21 -20 11zM10 0l19 -25 6 2 -10 15z" fill="#333" opacity=".73"/>
      ${repeat(26, () => {
        const xx = between(-34, 32), yy = between(-23, -2);
        return `<path d="M${xx} ${yy}q4 -1 9 -7" fill="none" stroke="${random() > .55 ? '#bbb' : '#222'}" stroke-width=".8" opacity=".5"/>`;
      })}</g>`;
  }
  const plants = (x: number, y: number, size: number) =>
    [-39, -15, 9, 33].map((a, i) => frond(x + i * 4, y, size * between(.64, 1), a, i % 2 ? '#484848' : '#383838', '#797979')).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
    <defs>
      <linearGradient id="depth" x2=".28" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#5a5a5a"/><stop offset=".37" stop-color="#414141"/><stop offset="1" stop-color="#202020"/></linearGradient>
      <radialGradient id="halo" cx=".62" cy="0" r=".79"><stop stop-color="#ebebeb" stop-opacity=".33"/><stop offset="1" stop-color="#aaa" stop-opacity="0"/></radialGradient>
      <linearGradient id="stone" x1="0" y1="0" x2="1" y2=".75"><stop stop-color="#a1a1a1"/><stop offset=".47" stop-color="#666"/><stop offset="1" stop-color="#323232"/></linearGradient>
      <linearGradient id="sand" x2="0" y2="1"><stop stop-color="#999"/><stop offset=".48" stop-color="#646464"/><stop offset="1" stop-color="#363636"/></linearGradient>
      <linearGradient id="ray" x2="0" y2="1"><stop stop-color="white" stop-opacity=".16"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
      <filter id="diffusion"><feGaussianBlur stdDeviation="7"/></filter>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".67" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
    </defs>
    <rect width="100%" height="100%" fill="url(#depth)"/><rect width="100%" height="100%" fill="url(#halo)"/>
    <g filter="url(#diffusion)">${repeat(13, () => { const x = between(-30, w + 160), a = between(4, 50); return `<path d="M${x} -20h${a}l-175 428h-${a * 3}Z" fill="url(#ray)" opacity="${between(.15, .75)}"/>`; })}</g>
    ${repeat(Math.round(w / 3), () => `<circle cx="${random() * w}" cy="${random() * h}" r="${between(.3, 1.4)}" fill="#fff" opacity="${between(.06, .33)}"/>`)}
    ${repeat(Math.ceil(w / 26), i => { const x = i * 26; return grass(x, bed(x), between(40, 130) * (.8 + .33 * Math.cos(x / 60)), '#383838', 5); })}
    ${[.04, .13, .88, .97].map((r, i) => grass(r * w, bed(r * w) + 4, [240, 156, 192, 265][i]!, '#292929', 12)).join('')}
    <path d="M0 ${bed(0)} ${repeat(Math.ceil(w / 8) + 1, i => `L${8 * i} ${bed(i * 8) + between(-2, 2)} `)}V${h}H0Z" fill="url(#sand)"/>
    ${repeat(Math.round(w * 1.25), () => {
      const x = random() * w, y = between(bed(x), h), r = between(.6, 3.2);
      return `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .52}" fill="${random() < .38 ? '#d1d1d1' : '#262626'}" opacity="${between(.38, .82)}"/>`;
    })}
    ${plants(w * .065, bed(w * .065) + 5, 1.3)}${plants(w * .95, bed(w * .95), 1.13)}
    ${grass(w * .24, bed(w * .24), 95, '#414141', 11)}${grass(w * .77, bed(w * .77), 93, '#424242', 12)}
    ${rock(w * .19, bed(w * .19) - 1, .7, -1)}${rock(w * .12, bed(w * .12), 1.35, 1)}${rock(w * .23, bed(w * .23) + 3, .48, 1)}
    ${rock(w * .82, bed(w * .82) - 1, .97, -1)}${rock(w * .9, bed(w * .9) - 1, 1.42, -1)}
    ${plants(3, h + 8, 1.36)}${plants(w - 12, h + 9, 1.52)}
    ${repeat(Math.ceil(w / 30), () => { const x = between(0, w); return grass(x, bed(x) + between(2, 11), between(6, 26), '#303030', 5); })}
    ${[.045, .18, .86, .965].map(r => repeat(6, i => {
      const x = w * r + between(-8, 8), y = h - 104 - i * between(16, 29), rad = between(1.6, 4.2);
      return `<circle cx="${x}" cy="${y}" r="${rad}" fill="none" stroke="#ddd" stroke-opacity=".46" stroke-width=".8"/><circle cx="${x - rad * .3}" cy="${y - rad * .45}" r=".65" fill="#eee"/>`;
    })).join('')}
    <rect width="100%" height="100%" filter="url(#grain)" opacity=".075"/>
  </svg>`;
}
