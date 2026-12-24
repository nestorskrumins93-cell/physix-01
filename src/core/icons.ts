// Physix ikonu sistēma v1.1; pēc tukšās rindas – savas ikonas, kuru komplektā nav
const PATHS = {
  achievement: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5v2a4 4 0 0 0 4 4M16 6h3v2a4 4 0 0 1-4 4"/><path d="M12 13v4M8.5 20h7M10 17h4"/>',
  atomic_physics: '<circle cx="12" cy="12" r="1.8"/><ellipse cx="12" cy="12" rx="8.5" ry="3.5"/><ellipse cx="12" cy="12" rx="8.5" ry="3.5" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="8.5" ry="3.5" transform="rotate(-60 12 12)"/>',
  calculator: '<rect x="4.5" y="3" width="15" height="18" rx="2"/><rect x="7.5" y="6" width="9" height="3" rx=".5"/><path d="M8 12.5h.01M12 12.5h.01M16 12.5h.01M8 16.5h.01M12 16.5h.01M16 16.5h.01"/>',
  certificate: '<path d="M6 3.5h12v13H6z"/><path d="M9 7h6M9 10h6"/><circle cx="12" cy="15.5" r="2.2"/><path d="m10.5 17.2-.8 4 2.3-1.2 2.3 1.2-.8-4"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  completed: '<circle cx="12" cy="12" r="8.5"/><path d="m8 12 2.6 2.6 5.6-5.5"/>',
  dynamics: '<circle cx="12" cy="12" r="2.2"/><path d="M12 9.8V3.5m0 0-2 2m2-2 2 2M14.2 12h6.3m0 0-2-2m2 2-2 2M12 14.2v6.3m0 0-2-2m2 2 2-2M9.8 12H3.5m0 0 2-2m-2 2 2 2"/>',
  electricity: '<path d="M4 7h5l2 5h2l2-5h5"/><path d="M4 17h5l2-5h2l2 5h5"/><circle cx="4" cy="7" r="1.2"/><circle cx="20" cy="7" r="1.2"/><circle cx="4" cy="17" r="1.2"/><circle cx="20" cy="17" r="1.2"/>',
  energy: '<path d="m13.5 2.8-8 10h6l-1 8.4 8-11h-6z"/>',
  exams: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 3.5v-1h6v1M8.5 9h7M8.5 13h7M8.5 17h4"/><path d="m15 16 1.2 1.2 2-2"/>',
  expand: '<path d="M9 4H4v5M4 4l6 6M15 4h5v5m0-5-6 6M9 20H4v-5m0 5 6-6M15 20h5v-5m0 5-6-6"/>',
  gravitation: '<circle cx="12" cy="12" r="2.4"/><ellipse cx="12" cy="12" rx="8.5" ry="4.2" transform="rotate(-35 12 12)"/><circle cx="18.5" cy="6.5" r="1.4"/>',
  kinematics: '<circle cx="6" cy="17" r="2"/><path d="M8 16c3-8 6-10 11-10"/><path d="m15.5 4.5 3.5 1.5-2 3.2"/><path d="M4 21h16"/>',
  lessons: '<path d="M4 5.2c3.1-.9 5.8-.5 8 1.2v13c-2.2-1.7-4.9-2.1-8-1.2z"/><path d="M20 5.2c-3.1-.9-5.8-.5-8 1.2v13c2.2-1.7 4.9-2.1 8-1.2z"/><path d="M7 9h2.5M7 12h2.5M14.5 9H17M14.5 12H17"/>',
  locked: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2.5"/>',
  magnetism: '<path d="M5 13V6a3 3 0 0 1 6 0v7"/><path d="M13 13V6a3 3 0 0 1 6 0v7"/><path d="M5 13a7 7 0 0 0 14 0"/><path d="M5 6h2M9 6h2M13 6h2M17 6h2"/>',
  mechanics: '<path d="M12 3v3"/><path d="M12 6 7.5 17"/><circle cx="7.5" cy="18" r="2.5"/><path d="M5 6h14"/><path d="M17 6v2"/>',
  modern_physics: '<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(35 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-35 12 12)"/>',
  optics: '<path d="m9 4 6 0 3 8-3 8H9l-3-8z"/><path d="M2.5 12H6M18 12h3.5"/><path d="m2.5 8 3.5 4-3.5 4M18 8l3.5 4-3.5 4"/>',
  profile: '<circle cx="12" cy="8" r="3.2"/><path d="M5 20c.7-3.4 3.1-5.2 7-5.2s6.3 1.8 7 5.2"/>',
  progress: '<path d="M4 19V5M4 19h16"/><path d="m6.5 15 4-4 3 2 5-6"/><path d="M15.5 7H18v2.5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 13.5 1.1.9-1.7 3-1.4-.5a7.8 7.8 0 0 1-1.7 1l-.3 1.5h-3.5l-.3-1.5a7.8 7.8 0 0 1-1.7-1l-1.4.5-1.7-3 1.1-.9a7.5 7.5 0 0 1 0-2l-1.1-.9 1.7-3 1.4.5a7.8 7.8 0 0 1 1.7-1l.3-1.5h3.5l.3 1.5a7.8 7.8 0 0 1 1.7 1l1.4-.5 1.7 3-1.1.9a7.5 7.5 0 0 1 0 2z"/>',
  simulations: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M6.5 15.5c2-6 4-6 5.5-2s3.5 4 5.5-2"/><path d="M7 8h.01"/>',
  statistics: '<path d="M4 20V4M4 20h16"/><rect x="7" y="12" width="2.8" height="5" rx=".5"/><rect x="11.5" y="8" width="2.8" height="9" rx=".5"/><rect x="16" y="5" width="2.8" height="12" rx=".5"/>',
  streak: '<path d="M13.5 3.5c1 3-1.5 4.2-.5 6.3.6 1.2 1.8 1.4 2.6.4 1.1 2.2 2.4 3.8 1.5 6.2A5.4 5.4 0 0 1 6 14.8c0-2.6 1.5-4.5 4.1-6.8-.1 2.2.7 3.1 1.5 3.3 1.4-2.2 1.1-4.5 1.9-7.8z"/>',
  thermodynamics: '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 8v8"/><path d="M17 6h3M17 10h2"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 13V8.5M12 13l3 2M9 2.8h6M12 2.8v2"/>',
  waves: '<path d="M2.5 12c2.4 0 2.4-6 4.8-6s2.4 12 4.8 12 2.4-12 4.8-12 2.4 6 4.8 6"/><path d="M2.5 21h19"/>',

  crown: '<path d="m3 18 2-10 5 4 2-6 2 6 5-4 2 10z"/><path d="M3 20h18"/>',
  star: '<path fill="currentColor" d="m12 3 2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1L7.6 14 3 9.6l6.3-.8z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.6"/><path d="M20 5v6h-6"/>',
  sound: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
};

export type IconName = keyof typeof PATHS;

export function icon(name: IconName, size = 18): string {
  return (
    `<svg class="mono-icon" width="${size}" height="${size}" viewBox="0 0 24 24" ` +
    `fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" ` +
    `aria-hidden="true">${PATHS[name]}</svg>`
  );
}
