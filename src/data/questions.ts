import type { AchievementDef, MCQuestion } from '../types';
import { KURSI } from './kursi-saraksts';

/* pareizā atbilde vienmēr ir PIRMĀ — jautājumi tiek sajaukti, kad tos rāda */
const mc = (q: string, options: string[], explain: string, tag: string): MCQuestion => ({
  type: 'mc',
  q,
  options,
  explain,
  tag,
});

export const finalQuiz: MCQuestion[] = [
  mc('Kā sauc priekšmetu, piemēram, bumbu vai galdu?', ['Fizikālais ķermenis', 'Viela', 'Fizikālā parādība', 'Fizikālais lielums'], 'Priekšmetu ar savu formu un izmēriem sauc par fizikālo ķermeni.', 'Pamati'),
  mc('Kura fizikas nozare pēta atbalsi?', ['Skaņa', 'Gaisma', 'Magnētisms', 'Siltums'], 'Atbalss ir skaņas parādība — skaņa atstarojas no šķēršļa.', 'Nozares'),
  mc('Kādā mērvienībā mēra masu?', ['Kilograms (kg)', 'Metrs (m)', 'Sekunde (s)', 'Grāds pēc Celsija (°C)'], 'Masas mērvienība ir kilograms.', 'Lielumi'),
  mc('Ar ko mēra temperatūru?', ['Termometrs', 'Svari', 'Lineāls', 'Hronometrs'], 'Temperatūru mēra ar termometru.', 'Lielumi'),
  mc('Ar ko sākas fizikālā pētīšana?', ['Novērojums', 'Secinājums', 'Eksperiments', 'Hipotēze'], 'Pētīšana sākas ar novērojumu: ko es redzu?', 'Metode'),
  mc('Starp 0 un 10 cm lineālam ir 100 iedaļas. Cik liela ir viena iedaļa?', ['0,1 cm jeb 1 mm', '1 cm', '0,01 cm', '10 mm'], '10 cm : 100 = 0,1 cm = 1 mm.', 'Mērījumi'),
];

export function createAchievements(getSimCount: () => number): AchievementDef[] {
  return [
    { id: 'first', icon: 'lessons', title: 'Pirmais solis', desc: 'Pabeidz pirmo nodarbību.', test: (s) => s.kursi.length > 0 || Object.keys(s.lessonSeen).length > 0 },
    { id: 'topic1', icon: 'certificate', title: 'Fizikas pamati', desc: 'Pabeidz tematu „8.1 Ko mācās fizikā?”.', test: (s) => s.kursi.filter((k) => k.startsWith('8.1/')).length >= KURSI[0][3] || s.completed.includes('ko-maca-fizika') },
    { id: 'sim3', icon: 'simulations', title: 'Eksperimentētājs', desc: 'Izmēģini 3 simulācijas.', test: (s) => Object.keys(s.flags).filter((k) => k.startsWith('sim:')).length >= 3 },
    { id: 'simall', icon: 'atomic_physics', title: 'Laboratorija', desc: 'Izmēģini visas simulācijas.', test: (s) => Object.keys(s.flags).filter((k) => k.startsWith('sim:')).length >= getSimCount() },
    { id: 'calc', icon: 'calculator', title: 'Skaitļotājs', desc: 'Izmanto aprēķinus simulācijās.', test: (s) => !!s.flags.calc || Object.keys(s.flags).some((k) => k.startsWith('sim:')) },
    { id: 'solved5', icon: 'exams', title: 'Uzdevumu cienītājs', desc: 'Atrisini 5 uzdevumus.', test: (s) => s.solved >= 5 },
    { id: 'solved25', icon: 'achievement', title: 'Uzdevumu meistars', desc: 'Atrisini 25 uzdevumus.', test: (s) => s.solved >= 25 },
    { id: 'perfect', icon: 'completed', title: 'Bez kļūdām', desc: 'Iegūsti 100% testā.', test: (s) => s.bestTest >= 100 },
    { id: 'boss', icon: 'crown', title: 'Bosa uzvarētājs', desc: 'Uzvari temata bosu un iegūsti kroni.', test: (s) => KURSI.some(([id]) => (s.eksameni[id] ?? 0) >= 60 || !!s.zvaigznes[`${id}/boss`]) },
    { id: 'streak3', icon: 'streak', title: '3 dienu sērija', desc: 'Mācies 3 dienas pēc kārtas.', test: (s) => s.bestStreak >= 3 },
    { id: 'streak7', icon: 'progress', title: 'Nedēļas sērija', desc: 'Mācies 7 dienas pēc kārtas.', test: (s) => s.bestStreak >= 7 },
    { id: 'daily', icon: 'timer', title: 'Dienas izaicinājums', desc: 'Atrisini dienas uzdevumu.', test: (s) => Object.keys(s.daily).length > 0 },
    { id: 'xp500', icon: 'modern_physics', title: 'Zinātnieks', desc: 'Savāc 500 XP.', test: (s) => s.xp >= 500 },
  ];
}
