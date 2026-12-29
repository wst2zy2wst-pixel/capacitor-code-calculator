'use strict';
// Clone this repository and run: node bench.js 472K 104J 334M
const { decode } = require('./math.js');
const tolerance = { J: 5, K: 10, M: 20 };
const columns = ['marking', 'pF', 'nF', 'uF', 'min_pF', 'max_pF', 'Xc_1kHz_ohm', 'fc_10kOhm_Hz'];

function bench(marking) {
  const value = decode(marking);
  if (!value || (value.toleranceCode && !tolerance[value.toleranceCode])) return null;
  const { pF, nF, uF, toleranceCode } = value;
  const pct = tolerance[toleranceCode];
  const limit = sign => pct ? Number((pF * (100 + sign * pct) / 100).toPrecision(12)) : '';
  const farads = pF * 1e-12;
  const inverse = scale => Number((1 / (2 * Math.PI * scale * farads)).toPrecision(4));
  return [marking.trim().toUpperCase(), pF, nF, uF, limit(-1), limit(1),
    inverse(1000), inverse(10000)];
}

if (require.main === module) {
  const codes = process.argv.slice(2);
  if (!codes.length || codes.includes('--help')) {
    console.log('Usage: node bench.js 472K 104J 334M\nThree or four digits with optional J, K or M. Output is tab-separated.');
    process.exitCode = codes.length ? 0 : 1;
  } else {
    console.log(columns.join('\t'));
    for (const code of codes) {
      const row = bench(code);
      if (row) console.log(row.join('\t'));
      else {
        console.error('Unsupported marking: ' + JSON.stringify(code));
        process.exitCode = 1;
      }
    }
  }
}
module.exports = bench;
