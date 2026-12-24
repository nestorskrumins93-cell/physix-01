import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { asis, likne, line, text } from '../simulacijas/zimet';

// Skaņa gaisā: membrāna svārstās, gaisa daļiņas sablīvējas un atretinās; apakšā spiediena grafiks.
// Frekvence nosaka skaņas augstumu, amplitūda – skaļumu.

const V_SKANA = 340;
const ATTELO = 0.004; // cik sekundes no īstās skaņas parāda vienā ekrāna sekundē (palēnināts)

const sim: SimDef<{ t: number }> = {
  id: 'skana',
  icon: '',
  title: 'Skaņas vilnis',
  desc: '',
  theory: '',
  params: [
    { id: 'f', label: 'Frekvence f (augstums)', unit: 'Hz', min: 100, max: 1000, step: 10, value: 300 },
    { id: 'A', label: 'Amplitūda (skaļums)', unit: '%', min: 0, max: 100, step: 5, value: 60 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt * ATTELO;
  },
  draw(ctx, W, _H, p, st, c: Palette) {
    const x0 = 60,
      gar = W - 80;
    const lambda = V_SKANA / p.f;
    const m = gar / 3; // ekrānā redzami 3 m
    const nob = (x: number) => (p.A / 100) * 7 * Math.sin(2 * Math.PI * (p.f * st.t - x / lambda));
    // skaļrunis ar membrānu
    ctx.fillStyle = c.muted;
    ctx.fillRect(14, 45, 22, 70);
    ctx.fillRect(36 + nob(0) * 0.6, 55, 6, 50);
    // gaisa slāņi: kur tie sabiezē – sablīvējums, kur retāk – atretinājums
    for (let i = 0; i < 56; i++) {
      const x = (i / 56) * 3;
      const px = x0 + x * m + nob(x) * 3.2;
      line(ctx, px, 50, px, 115, c.accent, 1.5);
    }
    text(ctx, `λ = v / f = ${fmt(+lambda.toFixed(2))} m`, x0, 26, c.text, 13);
    text(ctx, '0', x0, 132, c.muted, 10);
    text(ctx, '3 m', x0 + 3 * m, 132, c.muted, 10, 'right');
    // spiediena izmaiņa gar vilni
    const uz = asis(ctx, x0, 150, gar, 80, 3, -1, 1, 'attālums', 'Δp', c);
    likne(
      ctx,
      Array.from({ length: 200 }, (_, i) => {
        const x = (i / 199) * 3;
        return uz(x, (-(p.A / 100) * Math.cos(2 * Math.PI * (p.f * st.t - x / lambda))) as number);
      }),
      c.bad,
      2,
    );
  },
  read: (p) => [
    ['Periods T = 1/f', `${fmt(+(1000 / p.f).toFixed(2))} ms`],
    ['Viļņa garums λ', `${fmt(+(V_SKANA / p.f).toFixed(2))} m`],
    [
      'Dzird',
      p.f < 20 ? 'infraskaņa' : p.f > 20000 ? 'ultraskaņa' : p.f < 300 ? 'zemu skaņu' : p.f > 700 ? 'augstu skaņu' : 'vidēju skaņu',
    ],
  ],
};
export default sim;
