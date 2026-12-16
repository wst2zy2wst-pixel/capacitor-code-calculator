# Capacitor Code Calculator & Chart

Free online 3-digit & 4-digit capacitor code decoder (pF, nF, µF).

👉 **Live Tool: [https://capacitorcode.com](https://capacitorcode.com)**

Decode capacitor markings, check tolerance letters, convert between pF, nF and µF, and browse a standard capacitor code chart.

## Reuse the calculations

[math.js](math.js) works in Node.js without dependencies. [capacitor-chart.csv](capacitor-chart.csv) lists 71 example markings and nominal values. Use the [unit converter and printable chart](https://capacitorcode.com/guides/pf-nf-uf-conversion/) to check a marking or the [series and parallel calculator](https://capacitorcode.com/series-parallel-capacitor-calculator/) to compare the two connections.

```js
const { units, toPF, marking, equivalent } = require('./math.js');
const values = [toPF('100', units.indexOf('nF')), toPF('0.22', units.indexOf('µF'))];
console.log(marking(values[0]).code);              // 104
console.log(equivalent(values, 'parallel') / 1000); // 320 nF
console.log(equivalent(values, 'series') / 1000);   // about 68.75 nF
```

All inputs to `equivalent` must be positive and in the same unit. Parallel capacitances add directly. For a series connection, add the reciprocals and invert the sum. These formulas assume ideal capacitors.

The numeric marking uses two digits and a power of ten in pF. Check `exact` before using a rounded suggestion. Both `toPF` and `marking` can return `null` for out-of-range input.

## License

The JavaScript formulas and CSV reference table are available under the [MIT license](LICENSE). The website implementation and branding are outside this release.
