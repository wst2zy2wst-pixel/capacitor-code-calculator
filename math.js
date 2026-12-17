'use strict';
// All calculations use picofarads internally. Round only for display.
const CapMath = (() => {
  const units = ['pF', 'nF', 'µF', 'mF', 'F'];
  function toPF(text, index) {
    const s = String(text).trim();
    if (!/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(s) ||
        !Number.isInteger(index) || !units[index]) return null;
    const pf = Number(s) * 1000 ** index;
    return pf >= 1e-200 && pf <= 1e200 ? pf : null;
  }
  // The final digit scales the preceding two or three significant digits in pF.
  function decode(input) {
    if (typeof input !== 'string') return null;
    const match = /^([0-9]{2,3})([0-9])([BCDFGJKMZ]?)$/i.exec(input.trim());
    if (!match || Number(match[1]) === 0) return null;
    const last = Number(match[2]);
    const exponent = last >= 8 ? last - 10 : last;
    const value = shift => Number(match[1] + 'e' + (exponent + shift));
    return {
      pF: value(0), nF: value(-3), uF: value(-6),
      toleranceCode: match[3].toUpperCase() || null
    };
  }
  function marking(pf) {
    if (pf < .1 * (1 - 1e-13) || pf > 990000000 * (1 + 1e-13) || !Number.isFinite(pf)) return null;
    let best;
    for (let exp = -2; exp <= 7; exp++) {
      const scale = 10 ** exp;
      const digits = Math.min(99, Math.max(10, Math.round(pf / scale)));
      const value = digits * scale;
      const diff = Math.abs(pf - value);
      if (!best || diff < best.diff) {
        best = {digits, exp, code: String(digits) + ((exp + 10) % 10), value, diff, exact: diff <= pf * 1e-13};
      }
    }
    return best;
  }
  function equivalent(values, mode) {
    if (!['series','parallel'].includes(mode) || values.length < 2 ||
        values.some(x => !Number.isFinite(x) || x <= 0)) throw new RangeError('Invalid capacitance or connection');
    const series = mode === 'series';
    const sum = values.reduce((a, b) => a + (series ? 1 / b : b), 0);
    return series ? 1 / sum : sum;
  }
  return { units, toPF, decode, marking, equivalent };
})();
if (typeof module !== 'undefined') module.exports = CapMath;

