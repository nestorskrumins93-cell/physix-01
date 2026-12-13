import type { Palette, SimDef } from '../types';
import { dot, rnd, text } from '../simulacijas/zimet';

// Rezerforda eksperiments: α daļiņas apstaro zelta foliju; lielākā daļa iziet cauri, retas atlec atpakaļ –
// tātad atomā ir mazs, smags, pozitīvs kodols. Novirzes leņķis θ: tg(θ/2) = d/(2b), b – trāpīšanas attālums.

const sim: SimDef<{ t: number }> = {
  id: 'rezerfords',
  icon: '',
  title: 'Rezerforda eksperiments',
  desc: '',
  theory: '',
  params: [{ id: 'E', label: 'α daļiņu enerģija', unit: '%', min: 20, max: 100, step: 5, value: 60 }],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const cx = W / 2,
      cy = H / 2;
    const d = 14 * (60 / p.E); // tuvākās pieejas attālums: jo lielāka enerģija, jo mazāks
    // elektronu "mākonis" un mazais kodols
    ctx.fillStyle = 'rgba(96,165,250,0.08)';
    ctx.beginPath();
    ctx.arc(cx, cy, 90, 0, Math.PI * 2);
    ctx.fill();
    dot(ctx, cx, cy, 5, '#f59e0b');
    text(ctx, 'kodols', cx + 8, cy - 8, c.muted, 10);
    for (let i = 0; i < 26; i++) {
      const b = (rnd(i) - 0.5) * 2 * 100; // trāpīšanas attālums, px
      const theta = 2 * Math.atan(d / (2 * Math.max(0.5, Math.abs(b)))) * Math.sign(b || 1);
      const s = ((st.t * 160 + rnd(i + 40) * 600) % 600) - 300; // ceļš gar trajektoriju
      // pirms kodola: taisni; pēc – novirzīts par θ (vienkāršota hiperbola)
      let x: number, y: number;
      if (s < 0) [x, y] = [cx + s, cy + b];
      else [x, y] = [cx + s * Math.cos(theta), cy + b + s * Math.sin(theta)];
      if (x < 0 || x > W || y < 0 || y > H) continue;
      dot(ctx, x, y, 2.5, Math.abs(theta) > 1 ? c.bad : c.warn);
    }
    text(ctx, 'lielākā daļa iziet cauri; retas atlec – atomā ir mazs, smags kodols', 16, 22, c.text, 12);
    text(ctx, 'sarkanas – stipri novirzītas', W - 16, H - 12, c.bad, 11, 'right');
  },
  read: () => [['Kodola izmērs', '~100 000 reižu mazāks par atomu']],
};
export default sim;
