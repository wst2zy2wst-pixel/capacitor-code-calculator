'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { decode, marking, equivalent, toPF } = require('./math.js');

const csv = fs.readFileSync(path.join(__dirname, 'capacitor-chart.csv'), 'utf8');
const rows = csv.trim().split(/\r?\n/).slice(1);
assert.equal(rows.length, 71);
for (const row of rows) {
  const [code, pF, nF, uF] = row.split(',');
  assert.deepEqual(decode(code), {
    pF: Number(pF), nF: Number(nF), uF: Number(uF), toleranceCode: null
  }, code);
  assert.equal(marking(Number(pF)).code, code);
}
assert.deepEqual(decode(' 104k '), { pF: 100000, nF: 100, uF: 0.1, toleranceCode: 'K' });
assert.deepEqual(decode('1002F'), { pF: 10000, nF: 10, uF: 0.01, toleranceCode: 'F' });
for (const suffix of 'BCDFGJKMZ') assert.equal(decode('472' + suffix).toleranceCode, suffix);
assert.equal(decode('108').pF, 0.1);
assert.equal(decode('479').pF, 4.7);
assert.equal(decode('4708').pF, 4.7);
assert.equal(decode('9997').pF, 9990000000);
for (const bad of [undefined, null, 104, {}, '', '00', '000', '0002', '104KK', '1 04', '104V', '10023', '-12', '4.7']) {
  assert.equal(decode(bad), null);
}
const values = [decode('104').pF, toPF('0.22', 2)];
assert.equal(equivalent(values, 'parallel'), 320000);
assert.ok(Math.abs(equivalent(values, 'series') - 68750) < 1e-8);
console.log('Passed 71 chart rows, reverse lookup, multipliers, suffixes, invalid inputs and combinations.');
