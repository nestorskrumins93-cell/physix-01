import { icon } from '../core/icons';
import { velak } from '../core/store';
import type { SimDef } from '../types';

// Laboratorijai ir sava saskarne; tā ielādējas tikai tad, kad simulāciju atver
const sim: SimDef = {
  id: 'gaze',
  icon: icon('thermodynamics', 24),
  title: 'Ideālā gāze',
  desc: 'Maini temperatūru, tilpumu un gāzes daudzumu — redzi, kā mainās spiediens un iekšējā enerģija.',
  theory: 'pV = νRT · U = (i/2)·νRT',
  params: [],
  reset: () => ({}),
  step() {},
  draw() {},
  read: () => [],
  customMount: (box) => velak(() => import('../modules/gasSim').then((m) => () => m.mountIdealGasLab(box))),
};
export default sim;
