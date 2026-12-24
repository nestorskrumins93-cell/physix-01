export type IconName =
  | 'home'
  | 'book'
  | 'flask'
  | 'checkSquare'
  | 'message'
  | 'user'
  | 'lock'
  | 'crown'
  | 'diamond'
  | 'moon'
  | 'sun'
  | 'menu'
  | 'refresh'
  | 'atom'
  | 'gas'
  | 'rocket'
  | 'force'
  | 'cog'
  | 'flame'
  | 'bolt'
  | 'wave'
  | 'eye'
  | 'magnet'
  | 'calc'
  | 'scale'
  | 'clock'
  | 'circuit'
  | 'drop'
  | 'doc'
  | 'info'
  | 'shield'
  | 'gift'
  | 'seed'
  | 'target'
  | 'sliders'
  | 'star'
  | 'x'
  | 'sound'
  | 'mute';

const PATHS: Record<IconName, string> = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M9.5 20v-6h5v6"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5V21"/><path d="M8 7h8"/>',
  flask: '<path d="M9 3h6"/><path d="M10 3v5l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/>',
  checkSquare: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8.5 12 2.5 2.5 4.8-5"/>',
  message: '<path d="M21 14a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  crown: '<path d="m3 18 2-10 5 4 2-6 2 6 5-4 2 10z"/><path d="M3 20h18"/>',
  diamond: '<path d="M6 4h12l4 5-10 11L2 9z"/><path d="M2 9h20"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.6"/><path d="M20 5v6h-6"/>',
  atom: '<circle cx="12" cy="12" r="1.8"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(35 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-35 12 12)"/>',
  gas: '<circle cx="8" cy="9" r="2.2"/><circle cx="16" cy="8" r="2.2"/><circle cx="10" cy="16" r="2.2"/><circle cx="16.5" cy="15.5" r="2"/><path d="M10.5 8.5 13 8.2M8.8 11.2l.8 2.6"/>',
  rocket: '<path d="M5 12h13"/><path d="m13 6 6 6-6 6"/><path d="M3 9v6"/>',
  force: '<rect x="3" y="8" width="9" height="8" rx="1.5"/><path d="M12 12h9"/><path d="m17 8 4 4-4 4"/>',
  cog: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  flame: '<path d="M12 3c2 3 5 5.2 5 9a5 5 0 1 1-10 0c0-2.2 1-4.1 2.4-5.7.2 1.7 1.1 2.7 2.1 3.1C11 7 11.4 4.8 12 3z"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  wave: '<path d="M2 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0"/>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/>',
  magnet: '<path d="M6 4v8a6 6 0 0 0 12 0V4"/><path d="M6 4h3.5v8a2.5 2.5 0 0 0 5 0V4H18"/><path d="M6 8h3.5M14.5 8H18"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><rect x="8" y="6" width="8" height="3"/><path d="M8 13h2M12 13h2M16 13h0M8 17h2M12 17h2M16 17h0"/>',
  scale: '<path d="M4 20h16L4 6z"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  circuit: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 6V3M16 6V3M9 12h6"/>',
  drop: '<path d="M12 4v14"/><path d="m7 13 5 5 5-5"/><circle cx="12" cy="20.5" r="0.8"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r="0.6"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>',
  gift: '<rect x="4" y="10" width="16" height="10" rx="1.5"/><path d="M3 7h18v3H3zM12 7v13"/>',
  seed: '<path d="M12 20V9"/><path d="M12 13c0-3.5 3-6 7-6 0 3.5-3 6-7 6z"/><path d="M12 15c0-3-2.5-5-6-5 0 3 2.5 5 6 5z"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',
  sliders: '<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="10" cy="17" r="1.5"/>',
  star: '<path fill="currentColor" d="m12 3 2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1L7.6 14 3 9.6l6.3-.8z"/>',
  x: '<path d="M5 5l14 14M19 5 5 19"/>',
  sound: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
};

export function icon(name: IconName, size = 18): string {
  return (
    `<svg class="mono-icon" width="${size}" height="${size}" viewBox="0 0 24 24" ` +
    `fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ` +
    `aria-hidden="true">${PATHS[name]}</svg>`
  );
}
