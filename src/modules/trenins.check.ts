// Pārbaude: npx tsx src/modules/trenins.check.ts
import assert from 'node:assert';
import { sakumaTemati, treninaTemati } from './uzdevumi';

// 3 vājākie augošā secībā; klases eksāmens ('8') un temats bez uzdevumiem (10.3) neskaitās
const rez = { '8': 0, '10.3': 5, '8.4': 60, '9.2': 0, '11.2': 90, '8.5': 40 };
assert.deepEqual(sakumaTemati(rez, '8. klase'), ['9.2', '8.5', '8.4']);
assert.deepEqual(treninaTemati(rez).slice(0, 5).map((k) => k[0]), ['9.2', '8.5', '8.4', '11.2', '8.1']);
assert.deepEqual(sakumaTemati({ '8.4': 100 }, '9. klase'), ['8.4']);
// bez rezultātiem – līmeņa temati
assert.ok(sakumaTemati({ '9': 50 }, '9. klase').every((id) => id.startsWith('9.')));
assert.deepEqual([...new Set(sakumaTemati({}, '10.–12. klase').map((id) => id.split('.')[0]))], ['10', '11', '12']);
console.log('trenins ok');
