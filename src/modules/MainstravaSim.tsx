import { useEffect, useRef, useState } from 'react';

// Pieejamie ķēdes moduļu veidi
export type ModulaTips =
  | 'rezistors'
  | 'spuldze'
  | 'sledzis'
  | 'drosinatajs'
  | 'kondensators'
  | 'spole'
  | 'diode'
  | 'tilts'
  | 'ampermetrs';

export interface KedesModulis {
  id: string;
  tips: ModulaTips;
  vertiba: number; // R (Ω), I_max (A), C (mF), L (H)
  atverts?: boolean; // slēdzim
  pargajis?: boolean; // drošinātājam
}

interface ModulaApraksts {
  nosaukums: string;
  apraksts: string;
  simbolsSvg: string;
  noklVertiba: number;
  min: number;
  max: number;
  solis: number;
  vieniba: string;
}

const MODULU_KATALOGS: Record<ModulaTips, ModulaApraksts> = {
  spuldze: {
    nosaukums: 'Spuldze',
    apraksts: 'Spīd atkarībā no jaudas P = U·I',
    simbolsSvg: '<circle cx="12" cy="12" r="7"/><path d="m8.5 14 2-4 3 3 2-4"/>',
    noklVertiba: 6,
    min: 2,
    max: 30,
    solis: 1,
    vieniba: 'Ω',
  },
  rezistors: {
    nosaukums: 'Rezistors',
    apraksts: 'Ierobežo strāvu (Ω)',
    simbolsSvg: '<path d="M2 12h4l2-5 3 10 3-10 3 10 2-5h3"/>',
    noklVertiba: 10,
    min: 1,
    max: 40,
    solis: 1,
    vieniba: 'Ω',
  },
  sledzis: {
    nosaukums: 'Slēdzis',
    apraksts: 'Atver vai aizver ķēdi',
    simbolsSvg: '<circle cx="6" cy="14" r="2"/><circle cx="18" cy="14" r="2"/><path d="M7.5 13 17 7"/>',
    noklVertiba: 0,
    min: 0,
    max: 1,
    solis: 1,
    vieniba: '',
  },
  drosinatajs: {
    nosaukums: 'Drošinātājs',
    apraksts: 'Pārdeg pie pārslodzes',
    simbolsSvg: '<rect x="5" y="7" width="14" height="10" rx="2"/><path d="M7 12c2-3 4-3 5 0s3 3 5 0"/>',
    noklVertiba: 2.5,
    min: 0.5,
    max: 8,
    solis: 0.5,
    vieniba: 'A',
  },
  kondensators: {
    nosaukums: 'Kondensators',
    apraksts: 'Bloķē DC, vada AC ar fāzi',
    simbolsSvg: '<path d="M3 12h7M14 12h7M10 6v12M14 6v12"/>',
    noklVertiba: 80,
    min: 10,
    max: 300,
    solis: 10,
    vieniba: 'mF',
  },
  spole: {
    nosaukums: 'Spole',
    apraksts: 'Induktivitāte L (H)',
    simbolsSvg: '<path d="M2 14h3a2.5 2.5 0 0 1 5 0 2.5 2.5 0 0 1 5 0 2.5 2.5 0 0 1 5 0h2"/>',
    noklVertiba: 1.0,
    min: 0.2,
    max: 4.0,
    solis: 0.2,
    vieniba: 'H',
  },
  diode: {
    nosaukums: 'Diode',
    apraksts: 'Pusperioda taisngriezis: vada vienā virzienā',
    simbolsSvg: '<path d="M3 12h5m8 0h5M8 7l8 5-8 5zM16 7v10"/>',
    noklVertiba: 0,
    min: 0,
    max: 1,
    solis: 1,
    vieniba: '',
  },
  tilts: {
    nosaukums: 'Diožu tilts',
    apraksts: '4 diožu tilts: pārvērš AC par vienvirziena DC',
    simbolsSvg: '<path d="M12 3l8 9-8 9-8-9z"/><path d="M10.5 6.5l3 1.5-3 1.5zm0 8l3 1.5-3 1.5z"/>',
    noklVertiba: 0,
    min: 0,
    max: 1,
    solis: 1,
    vieniba: '',
  },
  ampermetrs: {
    nosaukums: 'Ampērmetrs',
    apraksts: 'Mēra strāvu I (A)',
    simbolsSvg: '<circle cx="12" cy="12" r="8"/><path d="m9.5 15 2.5-6 2.5 6M10.3 13h3.4"/>',
    noklVertiba: 0,
    min: 0,
    max: 1,
    solis: 1,
    vieniba: '',
  },
};

const SAKUMA_MODULI: KedesModulis[] = [
  { id: 'm1', tips: 'rezistors', vertiba: 6 },
  { id: 'm2', tips: 'spuldze', vertiba: 6 },
];

interface ModulaZona {
  id: string;
  indekss: number;
  tips: ModulaTips;
  x: number;
  y: number;
}

interface IevietosanasVieta {
  indekss: number;
  x: number;
  y: number;
}

interface VilksanasStavoklis {
  avots: 'palete' | 'kede';
  tips: ModulaTips;
  modulaId?: string;
  sakumaX: number;
  sakumaY: number;
  x: number;
  y: number;
  aktiva: boolean;
  merkaIndekss: number | null;
  virsAudekla: boolean;
}

// Apvienotā maiņstrāvas un līdzstrāvas ķēdes simulācija ar velkamiem moduļiem
export default function MainstravaSim({ sakumaRezims = 'ac' }: { sakumaRezims?: 'ac' | 'dc' }) {
  const audeklsRef = useRef<HTMLCanvasElement | null>(null);

  const [rezims, setRezims] = useState<'ac' | 'dc'>(sakumaRezims);
  const [slegums, setSlegums] = useState<'virkne' | 'paraleli'>('virkne');
  const [amplitudaU0, setAmplitudaU0] = useState(12);
  const [frekvenceF, setFrekvenceF] = useState(1);
  const [darbojas, setDarbojas] = useState(true);
  const [moduli, setModuli] = useState<KedesModulis[]>(() => SAKUMA_MODULI.map((m) => ({ ...m })));
  const [izveletaisId, setIzveletaisId] = useState<string | null>('m2');
  const [vilksanaUi, setVilksanaUi] = useState<VilksanasStavoklis | null>(null);

  const parametriRef = useRef({
    rezims,
    slegums,
    U0: amplitudaU0,
    f: frekvenceF,
    darbojas,
    moduli,
    izveletaisId,
  });
  parametriRef.current = { rezims, slegums, U0: amplitudaU0, f: frekvenceF, darbojas, moduli, izveletaisId };

  const vilksanaRef = useRef<VilksanasStavoklis | null>(null);

  const stavoklisRef = useRef({
    laiks: 0,
    nobide: 0,
    zaruNobide: {} as Record<string, number>,
    kondensatoraSpriegums: 0,
    spolesStrava: 0,
    vesture: [] as { t: number; u: number; uDc?: number; i: number }[],
    moduluZonas: [] as ModulaZona[],
    vietas: [] as IevietosanasVieta[],
    nakId: 20,
  });

  const laiksTxtRef = useRef<HTMLSpanElement | null>(null);
  const spriegumsTxtRef = useRef<HTMLSpanElement | null>(null);
  const stravaTxtRef = useRef<HTMLSpanElement | null>(null);
  const jaudaTxtRef = useRef<HTMLSpanElement | null>(null);
  const impedanceTxtRef = useRef<HTMLSpanElement | null>(null);

  const izveidotModuli = (tips: ModulaTips): KedesModulis => {
    const apraksts = MODULU_KATALOGS[tips];
    const jaunsId = `m${stavoklisRef.current.nakId++}`;
    return {
      id: jaunsId,
      tips,
      vertiba: apraksts.noklVertiba,
      atverts: tips === 'sledzis' ? false : undefined,
      pargajis: tips === 'drosinatajs' ? false : undefined,
    };
  };

  const ievietotModuliVieta = (tips: ModulaTips, indekss?: number) => {
    const jauns = izveidotModuli(tips);
    setModuli((iepr) => {
      const kopija = iepr.slice();
      const poz = indekss !== undefined ? Math.max(0, Math.min(kopija.length, indekss)) : kopija.length;
      kopija.splice(poz, 0, jauns);
      return kopija;
    });
    setIzveletaisId(jauns.id);
  };

  const parvietotModuliUzVietu = (id: string, merkaIndekss: number) => {
    setModuli((iepr) => {
      const vecaisIndekss = iepr.findIndex((m) => m.id === id);
      if (vecaisIndekss === -1) return iepr;
      const kopija = iepr.slice();
      const [iznemtais] = kopija.splice(vecaisIndekss, 1);
      const koriģets = vecaisIndekss < merkaIndekss ? merkaIndekss - 1 : merkaIndekss;
      const poz = Math.max(0, Math.min(kopija.length, koriģets));
      kopija.splice(poz, 0, iznemtais);
      return kopija;
    });
    setIzveletaisId(id);
  };

  const nonemtModuli = (id: string) => {
    setModuli((iepr) => iepr.filter((m) => m.id !== id));
    setIzveletaisId((pasr) => (pasr === id ? null : pasr));
  };

  const parvietotModuli = (indekss: number, virziens: -1 | 1) => {
    setModuli((iepr) => {
      const merkis = indekss + virziens;
      if (merkis < 0 || merkis >= iepr.length) return iepr;
      const kopija = iepr.slice();
      const pagaidu = kopija[indekss];
      kopija[indekss] = kopija[merkis];
      kopija[merkis] = pagaidu;
      return kopija;
    });
  };

  const mainitModulaVertibu = (id: string, vertiba: number) => {
    setModuli((iepr) => iepr.map((m) => (m.id === id ? { ...m, vertiba } : m)));
  };

  const parslegtSledzi = (id: string) => {
    setModuli((iepr) => iepr.map((m) => (m.id === id ? { ...m, atverts: !m.atverts } : m)));
  };

  const atjaunotDrosinataju = (id: string) => {
    setModuli((iepr) => iepr.map((m) => (m.id === id ? { ...m, pargajis: false } : m)));
  };

  const izladetKondensatoru = () => {
    stavoklisRef.current.kondensatoraSpriegums = 0;
  };

  const iestatitParaugu = (veids: 'ac-pamata' | 'drosinatajs' | 'diode' | 'ac-dc' | 'rlc' | 'paraleli') => {
    stavoklisRef.current.laiks = 0;
    stavoklisRef.current.nobide = 0;
    stavoklisRef.current.zaruNobide = {};
    stavoklisRef.current.kondensatoraSpriegums = 0;
    stavoklisRef.current.spolesStrava = 0;
    stavoklisRef.current.vesture = [];
    setDarbojas(true);

    if (veids === 'ac-pamata') {
      setRezims('ac');
      setSlegums('virkne');
      setAmplitudaU0(12);
      setFrekvenceF(1);
      setModuli([
        { id: 'p1', tips: 'rezistors', vertiba: 6 },
        { id: 'p2', tips: 'spuldze', vertiba: 6 },
      ]);
      setIzveletaisId('p2');
    } else if (veids === 'drosinatajs') {
      setRezims('dc');
      setSlegums('virkne');
      setAmplitudaU0(12);
      setModuli([
        { id: 'p1', tips: 'sledzis', vertiba: 0, atverts: false },
        { id: 'p2', tips: 'drosinatajs', vertiba: 2.0, pargajis: false },
        { id: 'p3', tips: 'spuldze', vertiba: 5 },
      ]);
      setIzveletaisId('p2');
    } else if (veids === 'diode') {
      setRezims('ac');
      setSlegums('virkne');
      setAmplitudaU0(14);
      setFrekvenceF(1);
      setModuli([
        { id: 'p1', tips: 'diode', vertiba: 0 },
        { id: 'p2', tips: 'spuldze', vertiba: 6 },
        { id: 'p3', tips: 'ampermetrs', vertiba: 0 },
      ]);
      setIzveletaisId('p2');
    } else if (veids === 'ac-dc') {
      setRezims('ac');
      setSlegums('virkne');
      setAmplitudaU0(14);
      setFrekvenceF(1);
      setModuli([
        { id: 'p1', tips: 'tilts', vertiba: 0 },
        { id: 'p2', tips: 'kondensators', vertiba: 50 },
        { id: 'p3', tips: 'spuldze', vertiba: 6 },
        { id: 'p4', tips: 'ampermetrs', vertiba: 0 },
      ]);
      setIzveletaisId('p1');
    } else if (veids === 'rlc') {
      setRezims('ac');
      setSlegums('virkne');
      setAmplitudaU0(16);
      setFrekvenceF(1.2);
      setModuli([
        { id: 'p1', tips: 'rezistors', vertiba: 4 },
        { id: 'p2', tips: 'kondensators', vertiba: 50 },
        { id: 'p3', tips: 'spole', vertiba: 1.2 },
        { id: 'p4', tips: 'spuldze', vertiba: 6 },
      ]);
      setIzveletaisId('p2');
    } else if (veids === 'paraleli') {
      setRezims('ac');
      setSlegums('paraleli');
      setAmplitudaU0(12);
      setFrekvenceF(0.8);
      setModuli([
        { id: 'p1', tips: 'sledzis', vertiba: 0, atverts: false },
        { id: 'p2', tips: 'spuldze', vertiba: 6 },
        { id: 'p3', tips: 'rezistors', vertiba: 12 },
        { id: 'p4', tips: 'diode', vertiba: 0 },
      ]);
      setIzveletaisId('p2');
    }
  };

  // Vispārīga vilkšanas un nomešanas apstrāde (pele + skārienekrāns)
  useEffect(() => {
    const atjaunotMerki = (v: VilksanasStavoklis, x: number, y: number): VilksanasStavoklis => {
      const audekls = audeklsRef.current;
      if (!audekls) return { ...v, x, y, virsAudekla: false, merkaIndekss: null };

      const taisnst = audekls.getBoundingClientRect();
      const cx = x - taisnst.left;
      const cy = y - taisnst.top;
      const maxKedesY = taisnst.width < 480 ? 190 : 232;
      const virs = cx >= -12 && cx <= taisnst.width + 12 && cy >= -12 && cy <= maxKedesY;

      if (!virs) {
        return { ...v, x, y, virsAudekla: false, merkaIndekss: null };
      }

      const vietas = stavoklisRef.current.vietas;
      let labaka: number | null = null;
      let mazakaisAtt = Infinity;
      for (const vieta of vietas) {
        const att = Math.hypot(cx - vieta.x, cy - vieta.y);
        if (att < mazakaisAtt) {
          mazakaisAtt = att;
          labaka = vieta.indekss;
        }
      }
      return { ...v, x, y, virsAudekla: true, merkaIndekss: labaka };
    };

    const uzKustibu = (notikums: PointerEvent) => {
      const pasr = vilksanaRef.current;
      if (!pasr) return;
      const attalums = Math.hypot(notikums.clientX - pasr.sakumaX, notikums.clientY - pasr.sakumaY);
      const aktiva = pasr.aktiva || attalums > 7;
      if (!aktiva) return;
      const atjaunots = atjaunotMerki({ ...pasr, aktiva }, notikums.clientX, notikums.clientY);
      vilksanaRef.current = atjaunots;
      setVilksanaUi(atjaunots);
    };

    const uzAtlaidesanu = () => {
      const pasr = vilksanaRef.current;
      if (!pasr) return;
      vilksanaRef.current = null;
      setVilksanaUi(null);

      if (!pasr.aktiva) {
        // Īss klikšķis bez vilkšanas
        if (pasr.avots === 'palete') {
          ievietotModuliVieta(pasr.tips);
        } else if (pasr.modulaId) {
          const m = parametriRef.current.moduli.find((item) => item.id === pasr.modulaId);
          setIzveletaisId(pasr.modulaId);
          if (m?.tips === 'sledzis') parslegtSledzi(m.id);
          else if (m?.tips === 'drosinatajs' && m.pargajis) atjaunotDrosinataju(m.id);
        }
        return;
      }

      if (pasr.avots === 'palete') {
        if (pasr.virsAudekla) {
          ievietotModuliVieta(pasr.tips, pasr.merkaIndekss ?? undefined);
        }
      } else if (pasr.avots === 'kede' && pasr.modulaId) {
        if (!pasr.virsAudekla) {
          nonemtModuli(pasr.modulaId);
        } else if (pasr.merkaIndekss !== null) {
          parvietotModuliUzVietu(pasr.modulaId, pasr.merkaIndekss);
        }
      }
    };

    window.addEventListener('pointermove', uzKustibu);
    window.addEventListener('pointerup', uzAtlaidesanu);
    window.addEventListener('pointercancel', uzAtlaidesanu);
    return () => {
      window.removeEventListener('pointermove', uzKustibu);
      window.removeEventListener('pointerup', uzAtlaidesanu);
      window.removeEventListener('pointercancel', uzAtlaidesanu);
    };
  }, []);

  const saktVilksanuNoPaletes = (tips: ModulaTips, notikums: React.PointerEvent) => {
    notikums.preventDefault();
    const sakums: VilksanasStavoklis = {
      avots: 'palete',
      tips,
      sakumaX: notikums.clientX,
      sakumaY: notikums.clientY,
      x: notikums.clientX,
      y: notikums.clientY,
      aktiva: false,
      merkaIndekss: null,
      virsAudekla: false,
    };
    vilksanaRef.current = sakums;
  };

  const saktVilksanuAudekla = (notikums: React.PointerEvent<HTMLCanvasElement>) => {
    const audekls = audeklsRef.current;
    if (!audekls) return;
    const taisnst = audekls.getBoundingClientRect();
    const cx = notikums.clientX - taisnst.left;
    const cy = notikums.clientY - taisnst.top;

    for (const zona of stavoklisRef.current.moduluZonas) {
      if (Math.hypot(cx - zona.x, cy - zona.y) <= 28) {
        notikums.preventDefault();
        vilksanaRef.current = {
          avots: 'kede',
          tips: zona.tips,
          modulaId: zona.id,
          sakumaX: notikums.clientX,
          sakumaY: notikums.clientY,
          x: notikums.clientX,
          y: notikums.clientY,
          aktiva: false,
          merkaIndekss: null,
          virsAudekla: true,
        };
        return;
      }
    }
  };

  useEffect(() => {
    const audekls = audeklsRef.current;
    if (!audekls) return;
    const konteksts = audekls.getContext('2d');
    if (!konteksts) return;

    let animacijaId = 0;
    let ieprieksejaisLaiks = performance.now();
    let platums = 640;
    let augstums = 415;

    const pielagotIzmeru = () => {
      const vecakaPlatums = audekls.parentElement?.clientWidth || 640;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      platums = Math.max(260, vecakaPlatums);
      augstums = platums < 480 ? 340 : 415;
      audekls.width = Math.round(platums * dpr);
      audekls.height = Math.round(augstums * dpr);
      audekls.style.height = `${augstums}px`;
      konteksts.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    pielagotIzmeru();
    window.addEventListener('resize', pielagotIzmeru);

    const punktsUzKedes = (s: number, x0: number, y0: number, kw: number, kh: number): [number, number] => {
      const perimetrs = 2 * (kw + kh);
      const d = ((s % perimetrs) + perimetrs) % perimetrs;
      if (d < kw) return [x0 + d, y0];
      if (d < kw + kh) return [x0 + kw, y0 + (d - kw)];
      if (d < 2 * kw + kh) return [x0 + kw - (d - kw - kh), y0 + kh];
      return [x0, y0 + kh - (d - 2 * kw - kh)];
    };

    const koordinataUzCilpas = (d: number, xK: number, y0: number, kw: number, kh: number): { x: number; y: number; virz: 'h' | 'v' } => {
      const xL = xK + kw;
      if (d <= kw) return { x: xK + d, y: y0, virz: 'h' };
      if (d <= kw + kh) return { x: xL, y: y0 + (d - kw), virz: 'v' };
      return { x: xL - (d - kw - kh), y: y0 + kh, virz: 'h' };
    };

    const zimetModuli = (
      m: KedesModulis,
      indekss: number,
      mx: number,
      my: number,
      virziens: 'h' | 'v',
      stravaModuli: number,
      spriegumsAvots: number,
      kondUzladetsDala: number,
      irIzvelets: boolean,
      tiekVilkts: boolean,
      moduluZonas: ModulaZona[]
    ) => {
      moduluZonas.push({ id: m.id, indekss, tips: m.tips, x: mx, y: my });

      konteksts.save();
      if (tiekVilkts) konteksts.globalAlpha = 0.28;
      konteksts.translate(mx, my);

      if (irIzvelets && !tiekVilkts) {
        konteksts.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        konteksts.lineWidth = 1.5;
        konteksts.setLineDash([4, 3]);
        konteksts.beginPath();
        konteksts.arc(0, 0, 24, 0, Math.PI * 2);
        konteksts.stroke();
        konteksts.setLineDash([]);
      }

      if (virziens === 'v') konteksts.rotate(Math.PI / 2);

      konteksts.fillStyle = '#070b18';
      konteksts.fillRect(-26, -15, 52, 30);

      if (m.tips === 'rezistors') {
        konteksts.strokeStyle = '#c084fc';
        konteksts.lineWidth = 2.4;
        konteksts.beginPath();
        konteksts.moveTo(-26, 0);
        for (let z = 0; z < 6; z++) konteksts.lineTo(-21 + z * 8.4, z % 2 === 0 ? -8 : 8);
        konteksts.lineTo(26, 0);
        konteksts.stroke();
      } else if (m.tips === 'spuldze') {
        const jaudaM = stravaModuli * stravaModuli * m.vertiba;
        const spozums = Math.min(1, jaudaM / 28);
        if (spozums > 0.02) {
          const spidums = konteksts.createRadialGradient(0, 0, 3, 0, 0, 18 + spozums * 28);
          spidums.addColorStop(0, `rgba(250, 204, 21, ${0.85 * spozums})`);
          spidums.addColorStop(1, 'rgba(250, 204, 21, 0)');
          konteksts.fillStyle = spidums;
          konteksts.beginPath();
          konteksts.arc(0, 0, 18 + spozums * 28, 0, Math.PI * 2);
          konteksts.fill();
        }
        konteksts.fillStyle = `rgba(250, 204, 21, ${0.12 + 0.78 * spozums})`;
        konteksts.beginPath();
        konteksts.arc(0, 0, 15, 0, Math.PI * 2);
        konteksts.fill();
        konteksts.strokeStyle = spozums > 0.15 ? '#fde047' : '#94a3b8';
        konteksts.lineWidth = 2.2;
        konteksts.stroke();
        konteksts.beginPath();
        konteksts.moveTo(-7, 5);
        konteksts.lineTo(-2, -5);
        konteksts.lineTo(2, 3);
        konteksts.lineTo(7, -5);
        konteksts.stroke();
      } else if (m.tips === 'sledzis') {
        konteksts.fillStyle = '#38bdf8';
        konteksts.beginPath();
        konteksts.arc(-18, 0, 3.5, 0, Math.PI * 2);
        konteksts.arc(18, 0, 3.5, 0, Math.PI * 2);
        konteksts.fill();
        konteksts.strokeStyle = m.atverts ? '#ef4444' : '#22c55e';
        konteksts.lineWidth = 3;
        konteksts.beginPath();
        konteksts.moveTo(-18, 0);
        konteksts.lineTo(18, m.atverts ? -15 : 0);
        konteksts.stroke();
      } else if (m.tips === 'drosinatajs') {
        konteksts.strokeStyle = m.pargajis ? '#ef4444' : '#94a3b8';
        konteksts.lineWidth = 2;
        konteksts.strokeRect(-20, -9, 40, 18);
        konteksts.beginPath();
        if (m.pargajis) {
          konteksts.moveTo(-18, 0);
          konteksts.lineTo(-5, -4);
          konteksts.moveTo(5, 4);
          konteksts.lineTo(18, 0);
        } else {
          konteksts.moveTo(-18, 0);
          konteksts.bezierCurveTo(-6, -6, 6, 6, 18, 0);
        }
        konteksts.stroke();
      } else if (m.tips === 'kondensators') {
        konteksts.strokeStyle = '#38bdf8';
        konteksts.lineWidth = 3;
        konteksts.beginPath();
        konteksts.moveTo(-6, -13);
        konteksts.lineTo(-6, 13);
        konteksts.moveTo(6, -13);
        konteksts.lineTo(6, 13);
        konteksts.stroke();
        if (Math.abs(kondUzladetsDala) > 0.05) {
          konteksts.fillStyle = kondUzladetsDala > 0 ? '#38bdf8' : '#fb923c';
          konteksts.font = '700 10px "Chakra Petch", sans-serif';
          konteksts.textAlign = 'center';
          konteksts.fillText(kondUzladetsDala > 0 ? '+' : '−', -13, -7);
          konteksts.fillText(kondUzladetsDala > 0 ? '−' : '+', 13, -7);
        }
      } else if (m.tips === 'spole') {
        konteksts.strokeStyle = '#a78bfa';
        konteksts.lineWidth = 2.4;
        konteksts.beginPath();
        for (let b = 0; b < 4; b++) {
          konteksts.arc(-15 + b * 10, 0, 5, Math.PI, 0, false);
        }
        konteksts.stroke();
      } else if (m.tips === 'diode') {
        const vada = spriegumsAvots >= 0 && Math.abs(stravaModuli) > 0.01;
        konteksts.fillStyle = vada ? '#22c55e' : '#64748b';
        konteksts.beginPath();
        konteksts.moveTo(-10, -10);
        konteksts.lineTo(-10, 10);
        konteksts.lineTo(8, 0);
        konteksts.closePath();
        konteksts.fill();
        konteksts.strokeStyle = '#e2e8f0';
        konteksts.lineWidth = 2.6;
        konteksts.beginPath();
        konteksts.moveTo(10, -10);
        konteksts.lineTo(10, 10);
        konteksts.stroke();
      } else if (m.tips === 'tilts') {
        const pozPusvilnis = spriegumsAvots >= 0;
        const aktivs = Math.abs(stravaModuli) > 0.01;
        konteksts.strokeStyle = '#64748b';
        konteksts.lineWidth = 1.6;
        konteksts.beginPath();
        konteksts.moveTo(0, -13);
        konteksts.lineTo(16, 0);
        konteksts.lineTo(0, 13);
        konteksts.lineTo(-16, 0);
        konteksts.closePath();
        konteksts.stroke();
        const zimetTiltaDiodi = (x: number, y: number, deg: boolean) => {
          konteksts.fillStyle = deg ? '#22c55e' : '#475569';
          konteksts.beginPath();
          konteksts.arc(x, y, 3.2, 0, Math.PI * 2);
          konteksts.fill();
        };
        zimetTiltaDiodi(8, -6.5, aktivs && pozPusvilnis);
        zimetTiltaDiodi(-8, 6.5, aktivs && pozPusvilnis);
        zimetTiltaDiodi(-8, -6.5, aktivs && !pozPusvilnis);
        zimetTiltaDiodi(8, 6.5, aktivs && !pozPusvilnis);
      } else if (m.tips === 'ampermetrs') {
        konteksts.fillStyle = '#0f172a';
        konteksts.beginPath();
        konteksts.arc(0, 0, 15, 0, Math.PI * 2);
        konteksts.fill();
        konteksts.strokeStyle = '#22c55e';
        konteksts.lineWidth = 2.2;
        konteksts.stroke();
        konteksts.fillStyle = '#22c55e';
        konteksts.font = '700 12px "Chakra Petch", sans-serif';
        konteksts.textAlign = 'center';
        konteksts.fillText('A', 0, 4);
      }

      konteksts.restore();

      konteksts.fillStyle = m.pargajis ? '#ef4444' : '#94a3b8';
      konteksts.font = '600 10px "Chakra Petch", sans-serif';
      konteksts.textAlign = 'center';
      let uzraksts = MODULU_KATALOGS[m.tips].nosaukums;
      if (m.tips === 'rezistors' || m.tips === 'spuldze') uzraksts = `${m.vertiba} Ω`;
      else if (m.tips === 'drosinatajs') uzraksts = m.pargajis ? 'Pārdeg!' : `≤${m.vertiba} A`;
      else if (m.tips === 'kondensators') uzraksts = `${m.vertiba} mF`;
      else if (m.tips === 'spole') uzraksts = `${m.vertiba} H`;
      else if (m.tips === 'sledzis') uzraksts = m.atverts ? 'Atvērts' : 'Aizvērts';
      else if (m.tips === 'tilts') uzraksts = 'AC → DC';
      else if (m.tips === 'ampermetrs') uzraksts = `${Math.abs(stravaModuli).toFixed(2)} A`;

      const ly = virziens === 'h' ? my + 24 : my + 4;
      const lx = virziens === 'h' ? mx : mx + 32;
      konteksts.fillText(uzraksts, lx, ly);
    };

    const kadrs = (tagad: number) => {
      const dt = Math.min(0.05, (tagad - ieprieksejaisLaiks) / 1000);
      ieprieksejaisLaiks = tagad;

      const { rezims: aktRez, slegums: aktSleg, U0, f, darbojas: aktiva, moduli: aktModuli, izveletaisId: aktIzv } =
        parametriRef.current;
      const st = stavoklisRef.current;

      if (aktiva) st.laiks += dt;

      const omega = 2 * Math.PI * f;
      const uAvots = aktRez === 'ac' ? U0 * Math.sin(omega * st.laiks) : U0;

      const irAtvertsSledzis = aktModuli.some((m) => m.tips === 'sledzis' && m.atverts);
      const irPargajisDrosinatajs = aktModuli.some((m) => m.tips === 'drosinatajs' && m.pargajis);
      const partraukums = irAtvertsSledzis || irPargajisDrosinatajs;

      let kopStrava = 0;
      let kopImpedance = 0;
      let aktivaJauda = 0;
      let uSlodze = uAvots;
      const zaruStravas: Record<string, number> = {};
      const slodzes = aktModuli.filter(
        (m) => m.tips !== 'sledzis' && m.tips !== 'drosinatajs' && m.tips !== 'ampermetrs' && m.tips !== 'tilts'
      );
      const irTilts = aktModuli.some((m) => m.tips === 'tilts');
      const irDiode = aktModuli.some((m) => m.tips === 'diode');
      const irTaisngriezis = aktRez === 'ac' && (irTilts || (irDiode && (aktSleg === 'virkne' || slodzes.length <= 1)));

      if (aktSleg === 'virkne' || slodzes.length <= 1) {
        const Rsum = Math.max(0.5, aktModuli.reduce((s, m) => s + (m.tips === 'rezistors' || m.tips === 'spuldze' ? m.vertiba : 0), 0));
        const Lsum = aktModuli.reduce((s, m) => s + (m.tips === 'spole' ? m.vertiba : 0), 0);
        const invC = aktModuli.reduce((s, m) => s + (m.tips === 'kondensators' ? 1 / (m.vertiba * 1e-3) : 0), 0);
        const Csum = invC > 0 ? 1 / invC : 0;

        if (aktRez === 'ac') {
          if (irTaisngriezis) {
            const uTaisng = irTilts ? Math.abs(uAvots) : Math.max(0, uAvots);
            kopImpedance = Rsum;
            if (!partraukums) {
              if (Csum > 0) {
                // Kondensators darbojas kā DC izlīdzināšanas filtrs pēc diodēm
                if (aktiva) {
                  if (uTaisng > st.kondensatoraSpriegums) {
                    st.kondensatoraSpriegums += (uTaisng - st.kondensatoraSpriegums) * Math.min(1, dt * 35);
                  } else {
                    st.kondensatoraSpriegums *= Math.exp(-dt / Math.max(0.15, Rsum * Csum));
                  }
                }
                uSlodze = st.kondensatoraSpriegums;
              } else {
                uSlodze = uTaisng;
              }
              kopStrava = uSlodze / Rsum;
            } else {
              uSlodze = 0;
            }
          } else {
            const XL = omega * Lsum;
            const XC = Csum > 0 ? 1 / (omega * Csum) : 0;
            kopImpedance = Math.sqrt(Rsum * Rsum + (XL - XC) * (XL - XC));
            if (!partraukums) {
              const faze = Math.atan2(XL - XC, Rsum);
              kopStrava = (U0 / kopImpedance) * Math.sin(omega * st.laiks - faze);
              st.kondensatoraSpriegums = Csum > 0 ? -((U0 * XC) / kopImpedance) * Math.cos(omega * st.laiks - faze) : 0;
            }
          }
        } else {
          kopImpedance = Rsum;
          if (!partraukums) {
            if (Csum > 0) {
              if (aktiva) {
                const tau = Math.max(0.2, Rsum * Csum);
                st.kondensatoraSpriegums += ((U0 - st.kondensatoraSpriegums) / tau) * dt;
              }
              kopStrava = (U0 - st.kondensatoraSpriegums) / Rsum;
            } else if (Lsum > 0) {
              const merkis = U0 / Rsum;
              if (aktiva) {
                const tauL = Math.max(0.15, Lsum / Rsum);
                st.spolesStrava += ((merkis - st.spolesStrava) / tauL) * dt;
              }
              kopStrava = st.spolesStrava;
            } else {
              kopStrava = U0 / Rsum;
            }
          }
        }
        aktivaJauda = kopStrava * kopStrava * Rsum;
        for (const m of aktModuli) zaruStravas[m.id] = kopStrava;
      } else {
        let uBarosana = uAvots;
        if (irTilts && aktRez === 'ac') {
          const uTaisng = Math.abs(uAvots);
          const parC = slodzes.reduce((s, m) => s + (m.tips === 'kondensators' ? m.vertiba * 1e-3 : 0), 0);
          const parInvR = slodzes.reduce((s, m) => s + (m.tips === 'rezistors' || m.tips === 'spuldze' ? 1 / m.vertiba : 0), 0);
          const parR = parInvR > 0 ? 1 / parInvR : 10;
          if (parC > 0) {
            if (aktiva && !partraukums) {
              if (uTaisng > st.kondensatoraSpriegums) {
                st.kondensatoraSpriegums += (uTaisng - st.kondensatoraSpriegums) * Math.min(1, dt * 35);
              } else {
                st.kondensatoraSpriegums *= Math.exp(-dt / Math.max(0.15, parR * parC));
              }
            }
            uBarosana = st.kondensatoraSpriegums;
          } else {
            uBarosana = uTaisng;
          }
          uSlodze = partraukums ? 0 : uBarosana;
        }
        let kopVad = 0;
        if (!partraukums && slodzes.length > 0) {
          for (const m of slodzes) {
            let iz = 0;
            if (m.tips === 'rezistors' || m.tips === 'spuldze') {
              iz = uBarosana / m.vertiba;
              kopVad += 1 / m.vertiba;
              aktivaJauda += iz * iz * m.vertiba;
            } else if (m.tips === 'kondensators') {
              const C = m.vertiba * 1e-3;
              if (aktRez === 'ac' && !irTilts) {
                const XC = 1 / (omega * C);
                iz = (U0 / XC) * Math.cos(omega * st.laiks);
                kopVad += 1 / XC;
              }
            } else if (m.tips === 'spole') {
              if (aktRez === 'ac' && !irTilts) {
                const XL = omega * m.vertiba;
                iz = -(U0 / XL) * Math.cos(omega * st.laiks);
                kopVad += 1 / XL;
              } else {
                iz = uBarosana / 2;
                kopVad += 0.5;
              }
            } else if (m.tips === 'diode') {
              iz = uBarosana > 0 ? uBarosana / 8 : 0;
              kopVad += 1 / 8;
            }
            zaruStravas[m.id] = iz;
            kopStrava += iz;
          }
        }
        kopImpedance = kopVad > 0 ? 1 / kopVad : 0;
      }

      if (aktiva && !partraukums) {
        const japarbauda = aktModuli.filter((m) => m.tips === 'drosinatajs' && !m.pargajis && Math.abs(kopStrava) > m.vertiba);
        if (japarbauda.length > 0) {
          const pargajusiId = new Set(japarbauda.map((x) => x.id));
          setModuli((iepr) => iepr.map((m) => (pargajusiId.has(m.id) ? { ...m, pargajis: true } : m)));
        }
      }

      if (aktiva) {
        st.nobide += kopStrava * dt * 36;
        for (const m of slodzes) {
          st.zaruNobide[m.id] = (st.zaruNobide[m.id] || 0) + (zaruStravas[m.id] || 0) * dt * 36;
        }
        st.vesture.push({ t: st.laiks, u: uAvots, uDc: irTaisngriezis ? uSlodze : undefined, i: kopStrava });
        while (st.vesture.length > 0 && st.laiks - st.vesture[0].t > 2.5) st.vesture.shift();
      }

      if (laiksTxtRef.current) laiksTxtRef.current.textContent = `${st.laiks.toFixed(2)} s`;
      if (spriegumsTxtRef.current) spriegumsTxtRef.current.textContent = irTaisngriezis ? `${uSlodze.toFixed(1)} V (DC)` : `${uAvots.toFixed(1)} V`;
      if (stravaTxtRef.current) stravaTxtRef.current.textContent = `${kopStrava.toFixed(2)} A`;
      if (jaudaTxtRef.current) jaudaTxtRef.current.textContent = `${aktivaJauda.toFixed(1)} W`;
      if (impedanceTxtRef.current) impedanceTxtRef.current.textContent = kopImpedance > 0 ? `${kopImpedance.toFixed(2)} Ω` : '∞ Ω';

      konteksts.clearRect(0, 0, platums, augstums);
      const moduluZonas: ModulaZona[] = [];
      const vietas: IevietosanasVieta[] = [];
      const kondDala = U0 > 0 ? st.kondensatoraSpriegums / U0 : 0;
      const aktivaVilksana = vilksanaRef.current?.aktiva ? vilksanaRef.current : null;

      const siaurs = platums < 480;
      const x0 = Math.max(siaurs ? 48 : 44, platums * 0.11);
      const kw = Math.min(platums - 2 * x0, 500);
      const xK = (platums - kw) / 2;
      const y0 = siaurs ? 26 : 32;
      const kh = siaurs ? 132 : 166;
      const xL = xK + kw;

      if (aktSleg === 'virkne' || slodzes.length <= 1) {
        konteksts.strokeStyle = partraukums ? '#64748b' : '#475569';
        konteksts.lineWidth = 3;
        konteksts.strokeRect(xK, y0, kw, kh);

        const skaits = 22;
        const perimetrs = 2 * (kw + kh);
        konteksts.fillStyle = Math.abs(kopStrava) < 0.01 ? '#64748b' : kopStrava >= 0 ? '#38bdf8' : '#fb923c';
        for (let k = 0; k < skaits; k++) {
          const [px, py] = punktsUzKedes(st.nobide + (k * perimetrs) / skaits, xK, y0, kw, kh);
          konteksts.beginPath();
          konteksts.arc(px, py, 3.8, 0, Math.PI * 2);
          konteksts.fill();
        }

        const perimMod = kw + kh + kw;
        for (let slot = 0; slot <= aktModuli.length; slot++) {
          const dSlot = ((slot + 0.5) / (aktModuli.length + 1)) * perimMod;
          const pSlot = koordinataUzCilpas(dSlot, xK, y0, kw, kh);
          vietas.push({ indekss: slot, x: pSlot.x, y: pSlot.y });
        }

        aktModuli.forEach((m, idx) => {
          const d = ((idx + 1) / (aktModuli.length + 1)) * perimMod;
          const poz = koordinataUzCilpas(d, xK, y0, kw, kh);
          const tiekVilkts = aktivaVilksana?.avots === 'kede' && aktivaVilksana.modulaId === m.id;
          zimetModuli(m, idx, poz.x, poz.y, poz.virz, kopStrava, uAvots, kondDala, m.id === aktIzv, tiekVilkts, moduluZonas);
        });
      } else {
        const magistralesMod = aktModuli.filter(
          (m) => m.tips === 'sledzis' || m.tips === 'drosinatajs' || m.tips === 'ampermetrs' || m.tips === 'tilts'
        );
        const pirmaisZarsX = xK + kw * 0.34;
        const pedejaisZarsX = xL;
        const zaruSkaits = slodzes.length;

        konteksts.strokeStyle = '#475569';
        konteksts.lineWidth = 3;
        konteksts.beginPath();
        konteksts.moveTo(xK, y0);
        konteksts.lineTo(pedejaisZarsX, y0);
        konteksts.moveTo(xK, y0 + kh);
        konteksts.lineTo(pedejaisZarsX, y0 + kh);
        konteksts.moveTo(xK, y0);
        konteksts.lineTo(xK, y0 + kh);
        konteksts.stroke();

        konteksts.fillStyle = Math.abs(kopStrava) < 0.01 ? '#64748b' : kopStrava >= 0 ? '#38bdf8' : '#fb923c';
        for (let k = 0; k < 5; k++) {
          const tPos = (((st.nobide * 0.01 + k / 5) % 1) + 1) % 1;
          konteksts.beginPath();
          konteksts.arc(xK + tPos * (pirmaisZarsX - xK), y0, 3.6, 0, Math.PI * 2);
          konteksts.arc(xK + (1 - tPos) * (pirmaisZarsX - xK), y0 + kh, 3.6, 0, Math.PI * 2);
          konteksts.fill();
        }

        magistralesMod.forEach((m) => {
          const idx = aktModuli.indexOf(m);
          const mPos = magistralesMod.indexOf(m);
          const mx = xK + 36 + ((mPos + 1) / (magistralesMod.length + 1)) * (pirmaisZarsX - xK - 54);
          const tiekVilkts = aktivaVilksana?.avots === 'kede' && aktivaVilksana.modulaId === m.id;
          zimetModuli(m, idx, mx, y0, 'h', kopStrava, uAvots, kondDala, m.id === aktIzv, tiekVilkts, moduluZonas);
        });

        slodzes.forEach((m, zIdx) => {
          const idx = aktModuli.indexOf(m);
          const zx = zaruSkaits === 1 ? xL : pirmaisZarsX + (zIdx / (zaruSkaits - 1)) * (pedejaisZarsX - pirmaisZarsX);
          const iz = zaruStravas[m.id] || 0;
          konteksts.strokeStyle = '#475569';
          konteksts.lineWidth = 3;
          konteksts.beginPath();
          konteksts.moveTo(zx, y0);
          konteksts.lineTo(zx, y0 + kh);
          konteksts.stroke();

          konteksts.fillStyle = Math.abs(iz) < 0.01 ? '#64748b' : iz >= 0 ? '#38bdf8' : '#fb923c';
          const zn = st.zaruNobide[m.id] || 0;
          for (let k = 0; k < 4; k++) {
            const py = y0 + ((((zn + (k * kh) / 4) % kh) + kh) % kh);
            konteksts.beginPath();
            konteksts.arc(zx, py, 3.4, 0, Math.PI * 2);
            konteksts.fill();
          }

          const tiekVilkts = aktivaVilksana?.avots === 'kede' && aktivaVilksana.modulaId === m.id;
          zimetModuli(m, idx, zx, y0 + kh / 2, 'v', iz, uAvots, kondDala, m.id === aktIzv, tiekVilkts, moduluZonas);
          vietas.push({ indekss: idx, x: zx, y: y0 + kh / 2 });
        });
        vietas.push({ indekss: aktModuli.length, x: Math.min(platums - 28, xL + 22), y: y0 + kh / 2 });
      }

      // Ievietošanas vietu izcelšana vilkšanas laikā
      if (aktivaVilksana) {
        for (const v of vietas) {
          const irMerkis = aktivaVilksana.virsAudekla && aktivaVilksana.merkaIndekss === v.indekss;
          konteksts.save();
          konteksts.strokeStyle = irMerkis ? '#38bdf8' : 'rgba(148, 163, 184, 0.55)';
          konteksts.fillStyle = irMerkis ? 'rgba(56, 189, 248, 0.28)' : 'rgba(15, 23, 42, 0.65)';
          konteksts.lineWidth = irMerkis ? 2.5 : 1.5;
          konteksts.setLineDash(irMerkis ? [] : [3, 3]);
          konteksts.beginPath();
          konteksts.arc(v.x, v.y, irMerkis ? 17 : 11, 0, Math.PI * 2);
          konteksts.fill();
          konteksts.stroke();
          konteksts.setLineDash([]);
          konteksts.fillStyle = irMerkis ? '#ffffff' : '#94a3b8';
          konteksts.font = '700 13px "Chakra Petch", sans-serif';
          konteksts.textAlign = 'center';
          konteksts.fillText('+', v.x, v.y + 4.5);
          konteksts.restore();
        }
      }

      // Avota zīmēšana kreisajā vadā
      const avotsY = y0 + kh / 2;
      konteksts.fillStyle = '#0f172a';
      konteksts.beginPath();
      konteksts.arc(xK, avotsY, 19, 0, Math.PI * 2);
      konteksts.fill();
      konteksts.strokeStyle = '#38bdf8';
      konteksts.lineWidth = 2.4;
      konteksts.stroke();
      konteksts.fillStyle = '#38bdf8';
      konteksts.font = '700 13px "Chakra Petch", sans-serif';
      konteksts.textAlign = 'center';
      if (aktRez === 'ac') {
        konteksts.beginPath();
        for (let dx = -9; dx <= 9; dx++) {
          const yy = avotsY - Math.sin((dx / 9) * Math.PI) * 5.5;
          if (dx === -9) konteksts.moveTo(xK + dx, yy);
          else konteksts.lineTo(xK + dx, yy);
        }
        konteksts.stroke();
      } else {
        konteksts.fillText('+', xK, avotsY - 3);
        konteksts.fillText('−', xK, avotsY + 11);
      }
      konteksts.fillStyle = '#94a3b8';
      konteksts.font = '600 10px "Chakra Petch", sans-serif';
      konteksts.fillText(aktRez === 'ac' ? `~ ${U0}V` : `= ${U0}V`, Math.max(24, xK - 28), avotsY + 4);

      st.moduluZonas = moduluZonas;
      st.vietas = vietas;

      // 2. Reāllaika grafiks u(t) un i(t)
      const gx0 = siaurs ? 28 : 42;
      const gy0 = siaurs ? 196 : 248;
      const gw = platums - (siaurs ? 40 : 60);
      const gh = siaurs ? 124 : 142;
      const gVidus = gy0 + gh / 2;

      konteksts.strokeStyle = '#334155';
      konteksts.lineWidth = 1;
      konteksts.strokeRect(gx0, gy0, gw, gh);
      konteksts.beginPath();
      konteksts.moveTo(gx0, gVidus);
      konteksts.lineTo(gx0 + gw, gVidus);
      konteksts.stroke();

      konteksts.fillStyle = '#94a3b8';
      konteksts.font = siaurs ? '10px "Chakra Petch", sans-serif' : '11px "Chakra Petch", sans-serif';
      konteksts.textAlign = 'left';
      konteksts.fillText('0', gx0 - 12, gVidus + 4);
      konteksts.fillStyle = '#38bdf8';
      konteksts.fillText(irTaisngriezis ? '--- u_ac' : '— u(t) (V)', gx0 + 8, gy0 + 14);
      if (irTaisngriezis) {
        konteksts.fillStyle = '#22c55e';
        konteksts.fillText('— u_dc', gx0 + (siaurs ? 64 : 84), gy0 + 14);
      }
      konteksts.fillStyle = '#fb923c';
      konteksts.fillText(siaurs ? '— i(t)' : '— i(t) (A)', gx0 + (irTaisngriezis ? (siaurs ? 116 : 156) : 84), gy0 + 14);
      if (partraukums) {
        konteksts.fillStyle = '#ef4444';
        konteksts.textAlign = 'right';
        konteksts.fillText(irPargajisDrosinatajs ? 'Drošinātājs pārgājis' : 'Slēdzis atvērts', gx0 + gw - 6, gy0 + 14);
        konteksts.textAlign = 'left';
      }

      const punkti = st.vesture;
      if (punkti.length > 1) {
        const maksU = Math.max(24, U0);
        const maksI = Math.max(4, ...punkti.map((p) => Math.abs(p.i)));

        konteksts.save();
        konteksts.strokeStyle = '#38bdf8';
        konteksts.lineWidth = irTaisngriezis ? 1.5 : 2.2;
        if (irTaisngriezis) {
          konteksts.globalAlpha = 0.5;
          konteksts.setLineDash([4, 4]);
        }
        konteksts.beginPath();
        punkti.forEach((p, idx) => {
          const px = gx0 + ((2.5 - (st.laiks - p.t)) / 2.5) * gw;
          const py = gVidus - (p.u / maksU) * (gh * 0.42);
          if (idx === 0) konteksts.moveTo(px, py);
          else konteksts.lineTo(px, py);
        });
        konteksts.stroke();
        konteksts.restore();

        if (irTaisngriezis) {
          konteksts.strokeStyle = '#22c55e';
          konteksts.lineWidth = 2.3;
          konteksts.beginPath();
          punkti.forEach((p, idx) => {
            const px = gx0 + ((2.5 - (st.laiks - p.t)) / 2.5) * gw;
            const py = gVidus - ((p.uDc ?? 0) / maksU) * (gh * 0.42);
            if (idx === 0) konteksts.moveTo(px, py);
            else konteksts.lineTo(px, py);
          });
          konteksts.stroke();
        }

        konteksts.strokeStyle = '#fb923c';
        konteksts.lineWidth = 2;
        konteksts.beginPath();
        punkti.forEach((p, idx) => {
          const px = gx0 + ((2.5 - (st.laiks - p.t)) / 2.5) * gw;
          const py = gVidus - (p.i / maksI) * (gh * 0.42);
          if (idx === 0) konteksts.moveTo(px, py);
          else konteksts.lineTo(px, py);
        });
        konteksts.stroke();
      }

      animacijaId = requestAnimationFrame(kadrs);
    };

    animacijaId = requestAnimationFrame(kadrs);

    return () => {
      cancelAnimationFrame(animacijaId);
      window.removeEventListener('resize', pielagotIzmeru);
    };
  }, []);

  const atiestatit = () => {
    stavoklisRef.current = {
      laiks: 0,
      nobide: 0,
      zaruNobide: {},
      kondensatoraSpriegums: 0,
      spolesStrava: 0,
      vesture: [],
      moduluZonas: [],
      vietas: [],
      nakId: 20,
    };
    setRezims(sakumaRezims);
    setSlegums('virkne');
    setAmplitudaU0(12);
    setFrekvenceF(1);
    setModuli(SAKUMA_MODULI.map((m) => ({ ...m })));
    setIzveletaisId('m2');
    setDarbojas(true);
  };

  const periodsT = 1 / frekvenceF;
  const efektivaU = rezims === 'ac' ? amplitudaU0 / Math.SQRT2 : amplitudaU0;

  return (
    <section className="ms-sim">
      <style>{`
        .ms-sim { display: flex; flex-direction: column; gap: 14px; color: var(--text, #f8fafc); }
        .ms-palete-bloks { padding: 12px 14px; border-radius: 14px; background: var(--panel, #0f172a); border: 1px solid var(--border, #1e293b); }
        .ms-palete-virs { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 6px; margin-bottom: 10px; }
        .ms-palete { display: grid; grid-template-columns: repeat(auto-fill, minmax(112px, 1fr)); gap: 8px; }
        .ms-mod-poga {
          display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
          padding: 9px 8px; border-radius: 11px; border: 1px dashed var(--border-strong, #334155);
          background: rgba(255,255,255,.025); color: var(--text, #f8fafc);
          cursor: grab; touch-action: none; user-select: none; font-family: inherit; font-size: .82rem; font-weight: 600;
          transition: border-color .15s, transform .15s, background-color .15s;
        }
        .ms-mod-poga:hover { border-color: var(--accent, #38bdf8); border-style: solid; transform: translateY(-1px); }
        .ms-mod-poga:active { cursor: grabbing; }
        .ms-mod-poga svg { width: 26px; height: 26px; stroke: var(--accent, #38bdf8); fill: none; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
        .ms-augseja { display: grid; grid-template-columns: minmax(0, 1.38fr) minmax(290px, 1fr); gap: 14px; align-items: start; }
        .ms-bloks { padding: 14px; border-radius: 14px; background: var(--panel, #0f172a); border: 1px solid var(--border, #1e293b); box-shadow: var(--shadow, none); }
        .ms-audekls { width: 100%; display: block; border-radius: 10px; background: #070b18; border: 1px solid var(--border, #1e293b); cursor: grab; touch-action: none; }
        .ms-audekls.vilksana-merkis { border-color: var(--accent, #38bdf8); box-shadow: 0 0 0 2px rgba(56, 189, 248, .25); }
        .ms-riks { display: flex; flex-wrap: wrap; gap: 8px; justify-content: space-between; align-items: center; margin-bottom: 10px; }
        .ms-seg { display: inline-flex; gap: 3px; padding: 3px; border-radius: 10px; background: var(--bg2, #020617); border: 1px solid var(--border, #334155); }
        .ms-seg button { border: none; background: transparent; color: var(--muted, #94a3b8); padding: 6px 11px; border-radius: 7px; font-weight: 600; font-size: .82rem; cursor: pointer; font-family: inherit; }
        .ms-seg button.on { background: var(--grad, #2563eb); color: #fff; }
        .ms-pogas { display: flex; flex-wrap: wrap; gap: 6px; }
        .ms-poga { min-height: 36px; padding: 6px 12px; border-radius: 9px; border: 1px solid var(--border-strong, #334155); background: var(--panel, #1e293b); color: var(--text, #f8fafc); font-weight: 600; font-size: .84rem; cursor: pointer; font-family: inherit; }
        .ms-poga.aktiva { background: var(--grad, #2563eb); border-color: transparent; color: #fff; }
        .ms-lauks { display: flex; flex-direction: column; gap: 4px; padding: 8px 10px; border-radius: 10px; background: rgba(255,255,255,.02); border: 1px solid var(--border, #334155); font-size: .86rem; margin-bottom: 8px; }
        .ms-lauks input[type="range"] { width: 100%; height: 24px; accent-color: var(--accent, #38bdf8); cursor: pointer; }
        .ms-moduli-list { display: flex; flex-direction: column; gap: 8px; max-height: 290px; overflow-y: auto; }
        .ms-mod-karte { padding: 8px 10px; border-radius: 10px; border: 1px solid var(--border, #334155); background: rgba(255,255,255,.025); display: flex; flex-direction: column; gap: 6px; }
        .ms-mod-karte.izvelets { border-color: var(--accent, #38bdf8); }
        .ms-mod-virs { display: flex; justify-content: space-between; align-items: center; gap: 6px; font-size: .86rem; }
        .ms-mod-pogas { display: inline-flex; gap: 4px; }
        .ms-mod-pogas button { padding: 3px 7px; border-radius: 6px; border: 1px solid var(--border, #334155); background: transparent; color: var(--text, #f8fafc); cursor: pointer; font-size: .78rem; }
        .ms-formulas { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 8px; }
        .ms-kaste { padding: 9px 11px; border-radius: 10px; background: rgba(255,255,255,.025); border: 1px solid var(--border, #334155); font-size: .82rem; }
        .ms-kaste code { display: block; color: var(--muted, #94a3b8); margin-bottom: 3px; font-size: .78rem; }
        .ms-kaste b, .ms-kaste span { font-size: .98rem; font-variant-numeric: tabular-nums; }
        .ms-paraugi { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
        .ms-spoks {
          position: fixed; pointer-events: none; z-index: 999; transform: translate(-50%, -50%);
          padding: 8px 12px; border-radius: 12px; background: var(--panel-solid, #0f172a);
          border: 2px solid var(--accent, #38bdf8); color: var(--text, #f8fafc);
          box-shadow: 0 12px 30px rgba(0,0,0,.45); display: flex; align-items: center; gap: 8px; font-size: .86rem; font-weight: 700;
        }
        .ms-spoks.dzest { border-color: var(--bad, #ef4444); color: var(--bad, #ef4444); }
        .ms-spoks svg { width: 22px; height: 22px; stroke: currentColor; fill: none; stroke-width: 2; }
        @media (max-width: 960px) { .ms-augseja { grid-template-columns: 1fr; } }
        @media (max-width: 640px) {
          .ms-sim { gap: 10px; }
          .ms-palete-bloks, .ms-bloks { padding: 10px; border-radius: 12px; }
          .ms-palete { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
          .ms-mod-poga { padding: 7px 4px; font-size: .74rem; gap: 3px; }
          .ms-mod-poga svg { width: 21px; height: 21px; }
          .ms-seg { width: 100%; justify-content: space-between; }
          .ms-seg button { flex: 1; padding: 8px 6px; font-size: .78rem; min-height: 38px; }
          .ms-pogas { width: 100%; }
          .ms-poga { flex: 1; min-height: 40px; font-size: .8rem; padding: 6px 8px; }
          .ms-formulas { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .ms-spoks { transform: translate(-50%, -140%); }
        }
      `}</style>

      {/* Velkamo moduļu palete */}
      <div className="ms-palete-bloks">
        <div className="ms-palete-virs">
          <b>Saliec savu elektrisko ķēdi</b>
          <span className="muted" style={{ fontSize: '.82rem' }}>
            Velc jebkuru moduli uz ķēdes shēmas (vai uzklikšķini, lai pievienotu). Esošos moduļus vari pārvilkt citā vietā vai izvilkt ārā.
          </span>
        </div>
        <div className="ms-palete">
          {(Object.keys(MODULU_KATALOGS) as ModulaTips[]).map((tips) => {
            const ap = MODULU_KATALOGS[tips];
            return (
              <button
                key={tips}
                type="button"
                className="ms-mod-poga"
                title={ap.apraksts}
                onPointerDown={(notikums) => saktVilksanuNoPaletes(tips, notikums)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ap.simbolsSvg }} />
                <span>{ap.nosaukums}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="ms-augseja">
        {/* Kreisā puse: interaktīvā ķēde + grafiks */}
        <div className="ms-bloks">
          <div className="ms-riks">
            <div className="ms-seg" role="tablist" aria-label="Strāvas veids">
              <button type="button" className={rezims === 'ac' ? 'on' : ''} onClick={() => setRezims('ac')}>
                Maiņstrāva (AC ~)
              </button>
              <button type="button" className={rezims === 'dc' ? 'on' : ''} onClick={() => setRezims('dc')}>
                Līdzstrāva (DC =)
              </button>
            </div>
            <div className="ms-seg" role="tablist" aria-label="Slēguma veids">
              <button type="button" className={slegums === 'virkne' ? 'on' : ''} onClick={() => setSlegums('virkne')}>
                Virknē
              </button>
              <button type="button" className={slegums === 'paraleli' ? 'on' : ''} onClick={() => setSlegums('paraleli')}>
                Paralēli
              </button>
            </div>
            <div className="ms-pogas">
              <button type="button" className={`ms-poga ${darbojas ? 'aktiva' : ''}`} onClick={() => setDarbojas(true)}>
                Sākt
              </button>
              <button type="button" className={`ms-poga ${!darbojas ? 'aktiva' : ''}`} onClick={() => setDarbojas(false)}>
                Pauze
              </button>
              <button type="button" className="ms-poga" onClick={atiestatit}>
                Atiestatīt
              </button>
            </div>
          </div>

          <canvas
            ref={audeklsRef}
            className={`ms-audekls${vilksanaUi?.aktiva && vilksanaUi.virsAudekla ? ' vilksana-merkis' : ''}`}
            onPointerDown={saktVilksanuAudekla}
          />
          <p className="muted" style={{ margin: '8px 0 0', fontSize: '.8rem' }}>
            Velc moduļus pa ķēdes vadiem, lai mainītu to kārtību, izvelc ārpus shēmas, lai noņemtu, vai uzklikšķini uz slēdža / drošinātāja.
          </p>
        </div>

        {/* Labā puse: avota parametri + aktīvo moduļu saraksts */}
        <div className="ms-bloks">
          <h3 style={{ margin: '0 0 8px' }}>Avots un aktīvie moduļi ({moduli.length})</h3>

          <div className="ms-paraugi">
            <button type="button" className="ms-poga" onClick={() => iestatitParaugu('ac-pamata')}>AC pamats</button>
            <button type="button" className="ms-poga" onClick={() => iestatitParaugu('diode')}>Diode (½)</button>
            <button type="button" className="ms-poga" onClick={() => iestatitParaugu('ac-dc')}>AC → DC (tilts)</button>
            <button type="button" className="ms-poga" onClick={() => iestatitParaugu('drosinatajs')}>Drošinātājs</button>
            <button type="button" className="ms-poga" onClick={() => iestatitParaugu('rlc')}>RLC ķēde</button>
            <button type="button" className="ms-poga" onClick={() => iestatitParaugu('paraleli')}>Paralēli</button>
          </div>

          <label className="ms-lauks">
            <span>{rezims === 'ac' ? 'Amplitūda U₀' : 'Spriegums U'}: <b>{amplitudaU0} V</b></span>
            <input type="range" min={2} max={24} step={1} value={amplitudaU0} onChange={(notikums) => setAmplitudaU0(Number(notikums.target.value))} />
          </label>

          {rezims === 'ac' && (
            <label className="ms-lauks">
              <span>Frekvence f: <b>{frekvenceF.toFixed(1)} Hz</b></span>
              <input type="range" min={0.2} max={3} step={0.1} value={frekvenceF} onChange={(notikums) => setFrekvenceF(Number(notikums.target.value))} />
            </label>
          )}

          <div className="ms-moduli-list">
            {moduli.length === 0 && (
              <p className="muted" style={{ fontSize: '.84rem', margin: 0 }}>
                Ķēdē nav neviena moduļa — ievelc spuldzi, rezistoru vai slēdzi no augšējās joslas!
              </p>
            )}
            {moduli.map((m, idx) => {
              const ap = MODULU_KATALOGS[m.tips];
              return (
                <div
                  className={`ms-mod-karte${izveletaisId === m.id ? ' izvelets' : ''}`}
                  key={m.id}
                  onClick={() => setIzveletaisId(m.id)}
                >
                  <div className="ms-mod-virs">
                    <b>{idx + 1}. {ap.nosaukums}{ap.vieniba ? ` (${m.vertiba} ${ap.vieniba})` : ''}</b>
                    <div className="ms-mod-pogas">
                      <button type="button" title="Pārvietot augšup" onClick={(e) => { e.stopPropagation(); parvietotModuli(idx, -1); }}>↑</button>
                      <button type="button" title="Pārvietot lejup" onClick={(e) => { e.stopPropagation(); parvietotModuli(idx, 1); }}>↓</button>
                      <button type="button" title="Noņemt moduli" onClick={(e) => { e.stopPropagation(); nonemtModuli(m.id); }}>×</button>
                    </div>
                  </div>
                  {ap.vieniba && (
                    <input
                      type="range"
                      min={ap.min}
                      max={ap.max}
                      step={ap.solis}
                      value={m.vertiba}
                      onChange={(notikums) => mainitModulaVertibu(m.id, Number(notikums.target.value))}
                      style={{ width: '100%', accentColor: 'var(--accent, #38bdf8)' }}
                    />
                  )}
                  {m.tips === 'sledzis' && (
                    <button type="button" className="ms-poga" onClick={() => parslegtSledzi(m.id)}>
                      {m.atverts ? 'Slēdzis atvērts — aizvērt' : 'Slēdzis aizvērts — atvērt'}
                    </button>
                  )}
                  {m.tips === 'drosinatajs' && (
                    <div className="row between" style={{ fontSize: '.8rem' }}>
                      <span className={m.pargajis ? 'no' : 'ok'}>{m.pargajis ? '× Pārgājis!' : '✓ Darbojas'}</span>
                      {m.pargajis && (
                        <button type="button" className="ms-poga" onClick={() => atjaunotDrosinataju(m.id)}>
                          Nomainīt drošinātāju
                        </button>
                      )}
                    </div>
                  )}
                  {m.tips === 'kondensators' && rezims === 'dc' && (
                    <button type="button" className="ms-poga" onClick={izladetKondensatoru}>
                      Izlādēt kondensatoru
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Apakšējais formulu un rādījumu panelis */}
      <div className="ms-bloks">
        <div className="ms-formulas">
          <div className="ms-kaste">
            <code>{rezims === 'ac' ? 'u = U₀·sin(2πft)' : 'U = const'} (t = <span ref={laiksTxtRef}>0.00 s</span>)</code>
            <span ref={spriegumsTxtRef}>0.0 V</span>
          </div>
          <div className="ms-kaste">
            <code>I = U / Z (kopējā strāva)</code>
            <span ref={stravaTxtRef}>0.00 A</span>
          </div>
          <div className="ms-kaste">
            <code>{rezims === 'ac' ? 'Z (pilnā pretestība)' : 'R_kop'}</code>
            <span ref={impedanceTxtRef}>0.00 Ω</span>
          </div>
          <div className="ms-kaste">
            <code>{rezims === 'ac' ? 'T = 1 / f · U_eff = U₀/√2' : 'U_eff = U'}</code>
            <b>{rezims === 'ac' ? `${periodsT.toFixed(2)} s · ${efektivaU.toFixed(2)} V` : `${efektivaU.toFixed(2)} V`}</b>
          </div>
          <div className="ms-kaste">
            <code>P = U·I (aktīvā jauda)</code>
            <span ref={jaudaTxtRef}>0.0 W</span>
          </div>
        </div>
        <p className="muted" style={{ margin: '10px 0 0', fontSize: '.85rem' }}>
          Novērojums: viena diode no AC atlaiž tikai vienu pusvilni, bet 4 diožu tilts pārvērš abus pusviļņus vienvirziena strāvā; pievienojot kondensatoru, pulsējošais spriegums izlīdzinās par vienmērīgu DC.
        </p>
      </div>

      {/* Peldošais velkamā moduļa priekšskatījums */}
      {vilksanaUi?.aktiva && (
        <div
          className={`ms-spoks${vilksanaUi.avots === 'kede' && !vilksanaUi.virsAudekla ? ' dzest' : ''}`}
          style={{ left: vilksanaUi.x, top: vilksanaUi.y }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: MODULU_KATALOGS[vilksanaUi.tips].simbolsSvg }} />
          <span>
            {vilksanaUi.avots === 'kede' && !vilksanaUi.virsAudekla
              ? `Noņemt: ${MODULU_KATALOGS[vilksanaUi.tips].nosaukums}`
              : MODULU_KATALOGS[vilksanaUi.tips].nosaukums}
          </span>
        </div>
      )}
    </section>
  );
}
