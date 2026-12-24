import type { AchievementDef, StoreState } from '../types';
import { KURSI } from './kursi-saraksts';

const simSkaits = (s: StoreState) => Object.keys(s.flags).filter((k) => k.startsWith('sim:')).length;

export function createAchievements(simKopa: number): AchievementDef[] {
  return [
    { id: 'first', title: 'Pirmais solis', desc: 'Pabeidz pirmo nodarbību.', test: (s) => s.kursi.length > 0 || Object.keys(s.lessonSeen).length > 0 },
    { id: 'topic1', title: 'Fizikas pamati', desc: 'Pabeidz tematu „8.1 Ko mācās fizikā?”.', test: (s) => s.kursi.filter((k) => k.startsWith('8.1/')).length >= KURSI[0][3] || s.completed.includes('ko-maca-fizika') },
    { id: 'sim3', title: 'Eksperimentētājs', desc: 'Izmēģini 3 simulācijas.', test: (s) => simSkaits(s) >= 3 },
    { id: 'simall', title: 'Laboratorija', desc: 'Izmēģini visas simulācijas.', test: (s) => simSkaits(s) >= simKopa },
    { id: 'calc', title: 'Skaitļotājs', desc: 'Izmanto aprēķinus simulācijās.', test: (s) => simSkaits(s) > 0 },
    { id: 'solved5', title: 'Uzdevumu cienītājs', desc: 'Atrisini 5 uzdevumus.', test: (s) => s.solved >= 5 },
    { id: 'solved25', title: 'Uzdevumu meistars', desc: 'Atrisini 25 uzdevumus.', test: (s) => s.solved >= 25 },
    { id: 'perfect', title: 'Bez kļūdām', desc: 'Iegūsti 100% testā.', test: (s) => s.bestTest >= 100 },
    { id: 'boss', title: 'Bosa uzvarētājs', desc: 'Uzvari temata bosu un iegūsti kroni.', test: (s) => KURSI.some(([id]) => (s.eksameni[id] ?? 0) >= 60 || !!s.zvaigznes[`${id}/boss`]) },
    { id: 'streak3', title: '3 dienu sērija', desc: 'Mācies 3 dienas pēc kārtas.', test: (s) => s.bestStreak >= 3 },
    { id: 'streak7', title: 'Nedēļas sērija', desc: 'Mācies 7 dienas pēc kārtas.', test: (s) => s.bestStreak >= 7 },
    { id: 'daily', title: 'Dienas izaicinājums', desc: 'Atrisini dienas uzdevumu.', test: (s) => Object.keys(s.daily).length > 0 },
    { id: 'xp500', title: 'Zinātnieks', desc: 'Savāc 500 XP.', test: (s) => s.xp >= 500 },
  ];
}
