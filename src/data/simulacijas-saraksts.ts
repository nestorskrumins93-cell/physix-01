// Atsevišķi no pašām simulācijām, lai sākumlapai tās nav jāielādē
/** Visu simulāciju skaits; ja tas neatbilst failiem, `npm run build` apstājas. */
export const SIM_SKAITS = 19;
/** Simulācijas, kurām vajag Pro: id un nosaukums. Pārējās ir bez maksas. */
export const PRO_SIM: Record<string, string> = {
  incline: 'Slīpā plakne',
  pendulum: 'Svārsts',
  refraction: 'Gaismas laušana',
  waves: 'Viļņi',
  gaze: 'Ideālā gāze',
};
export const BEZMAKSAS_SIM = SIM_SKAITS - Object.keys(PRO_SIM).length;
