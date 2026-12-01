// Flat duck avatars: one duck head, a colour, one accessory, in a square tile.
export const COLORS = {
  yellow: '#FFC800', white: '#FFFFFF', orange: '#FF9A3C', mint: '#9EE3B5',
  sky: '#A9D8FF', pink: '#FFB3C7', grey: '#C9CED8',
};
export const ACCS = ['none', 'glasses', 'cap', 'headphones', 'bow', 'beanie', 'gradcap', 'bandana'];
export const ACC_LABEL = { none: 'None', glasses: 'Glasses', cap: 'Cap', headphones: 'Headphones', bow: 'Bow', beanie: 'Beanie', gradcap: 'Grad cap', bandana: 'Bandana' };

const INK = '#141B33';
const ACC_SVG = {
  none: '',
  glasses: `<g fill="none" stroke="${INK}" stroke-width="2.6"><rect x="21" y="27" width="11" height="9"/><rect x="36" y="27" width="11" height="9"/><path d="M32 31h4M21 30l-4-2"/></g>`,
  cap: `<path d="M17 22c2-9 11-13 19-11 7 2 11 7 11 13H17z" fill="#E0402F"/><path d="M42 24h14v4H40z" fill="#B5291B"/><rect x="31" y="9" width="3" height="3" fill="#B5291B"/>`,
  headphones: `<path d="M15 34V27c0-11 8-18 18-18s18 7 18 18v7" fill="none" stroke="${INK}" stroke-width="3.2"/><rect x="11" y="30" width="8" height="12" fill="#2B6DE0"/><rect x="47" y="30" width="8" height="12" fill="#2B6DE0"/>`,
  bow: `<path d="M27 11l-9-5v12zM31 11l9-5v12z" fill="#E0402F"/><rect x="26" y="8" width="6" height="6" fill="#B5291B"/>`,
  beanie: `<path d="M16 24c0-10 8-16 17-16s17 6 17 16z" fill="#1E3AA8"/><rect x="15" y="21" width="36" height="6" fill="#2B6DE0"/><rect x="30" y="3" width="6" height="6" fill="#FFF"/>`,
  gradcap: `<path d="M12 15l21-8 21 8-21 8z" fill="${INK}"/><path d="M22 18v7c6 3 16 3 22 0v-7l-11 4z" fill="#2A3352"/><path d="M50 16v11" stroke="#FFC800" stroke-width="2"/><rect x="48" y="26" width="4" height="4" fill="#FFC800"/>`,
  bandana: `<path d="M15 23c4-6 11-9 18-9s14 3 18 9l-3 3H18z" fill="#1E8A5A"/><path d="M14 23l-6 4 7 1z" fill="#1E8A5A"/><circle cx="25" cy="20" r="1.3" fill="#fff"/><circle cx="33" cy="18" r="1.3" fill="#fff"/><circle cx="41" cy="20" r="1.3" fill="#fff"/>`,
};

export function avatarSVG({ color = 'yellow', acc = 'none' } = {}, size = 40) {
  const fill = COLORS[color] || COLORS.yellow;
  const eyes = acc === 'glasses'
    ? `<rect x="25" y="30" width="3" height="3" fill="${INK}"/><rect x="40" y="30" width="3" height="3" fill="${INK}"/>`
    : `<path d="M24 32a3 3 0 0 1 6 0" stroke="${INK}" stroke-width="2.4" fill="none"/><path d="M38 32a3 3 0 0 1 6 0" stroke="${INK}" stroke-width="2.4" fill="none"/>`;
  return `<svg class="ava" width="${size}" height="${size}" viewBox="0 0 66 66" aria-hidden="true">
    <rect width="66" height="66" fill="${fill === '#FFFFFF' ? '#E9EEF8' : '#141B33'}"/>
    <path d="M10 66c0-12 10-20 23-20s23 8 23 20z" fill="${fill}" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="33" cy="32" r="17" fill="${fill}" stroke="${INK}" stroke-width="1.5"/>
    <path d="M42 38c6-1 12 0 15 3-3 3-10 4-16 2z" fill="#FF6A12" stroke="${INK}" stroke-width="1.2"/>
    <ellipse cx="24" cy="38" rx="3.2" ry="2" fill="#FF8A7A" opacity=".55"/>
    ${eyes}
    ${ACC_SVG[acc] || ''}
  </svg>`;
}

const FIRST = ['Sir', 'Professor', 'Captain', 'Doctor', 'Lady', 'Lord', 'Agent', 'Madame', 'Coach', 'Baron'];
const LAST = ['Quacksalot', 'Puddles', 'Waddlesworth', 'Featherby', 'McQuack', 'Bills', 'Paddlefoot', 'Splashington', 'Ducksworth', 'Wobbles'];
export function randomName() {
  return `${FIRST[Math.floor(Math.random() * FIRST.length)]} ${LAST[Math.floor(Math.random() * LAST.length)]}`;
}
