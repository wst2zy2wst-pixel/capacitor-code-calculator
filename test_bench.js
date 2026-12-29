'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const bench = require('./bench.js');

assert.deepEqual(bench(' 472k '), ['472K', 4700, 4.7, 0.0047, 4230, 5170, 33860, 3386]);
assert.deepEqual(bench('334J'), ['334J', 330000, 330, 0.33, 313500, 346500, 482.3, 48.23]);
assert.deepEqual(bench('1002M'), ['1002M', 10000, 10, 0.01, 8000, 12000, 15920, 1592]);
assert.deepEqual(bench('108M').slice(1, 6), [0.1, 0.0001, 0.0000001, 0.08, 0.12]);
assert.deepEqual(bench('109').slice(4, 6), ['', '']);
for (const input of ['000', '00', '99999', 'XY', '4n7', '102F', '102ZZ', '', null, 472]) {
  assert.equal(bench(input), null);
}
const chart = fs.readFileSync(path.join(__dirname, 'capacitor-chart.csv'), 'utf8');
const rows = chart.trim().split(/\r?\n/).slice(1);
assert.equal(rows.length, 71);
for (const row of rows) {
  const [code, p, n, u] = row.split(',');
  for (const [letter, pct] of [['J', 5], ['K', 10], ['M', 20]]) {
    const [, pf, nf, uf, low, high, xc, fc] = bench(code + letter);
    assert.deepEqual([pf, nf, uf], [+p, +n, +u]);
    assert.equal(low, +p * (100 - pct) / 100);
    assert.equal(high, +p * (100 + pct) / 100);
    // Verify by inversion, allowing for four significant figures.
    assert.ok(Math.abs(xc * pf * 2 * Math.PI / 1e9 - 1) < 0.0005);
    assert.ok(Math.abs(fc * pf * 2 * Math.PI / 1e8 - 1) < 0.0005);
  }
}
const cli = (...args) => spawnSync(process.execPath, [path.join(__dirname, 'bench.js'), ...args],
  { encoding: 'utf8' });
const result = cli('472K', 'bad', '104');
assert.equal(result.status, 1);
assert.match(result.stderr, /Unsupported marking: "bad"/);
assert.equal(result.stdout.trim().split(/\r?\n/).length, 3);
assert.ok(result.stdout.includes('472K\t4700\t4.7\t0.0047\t4230\t5170\t33860\t3386'));
assert.ok(result.stdout.includes('104\t100000\t100\t0.1\t\t\t1592\t159.2'));
assert.equal(cli('472K', '104J').status, 0);
assert.equal(cli().status, 1);
assert.equal(cli('--help').status, 0);
console.log('Passed 213 tolerance cases, unit checks, independent examples and CLI tests.');
