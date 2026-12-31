**[Live capacitor code calculator](https://capacitorcode.com/) · [Printable capacitor chart (PDF)](https://capacitorcode.com/capacitor-chart.pdf)**

# Capacitor Code Calculator & Chart

Decode a three- or four-digit capacitor marking, convert between pF, nF and µF, or combine ideal capacitors. For example, **104 = 100,000 pF = 100 nF = 0.1 µF**. The [71-row table](#capacitor-code-chart) works offline with the rest of this repository.

For three-digit markings, the last digit tells you how many zeros to append in pF. The [104 capacitor code](https://capacitorcode.com/code/104/) gives 10 × 10⁴ pF = 100 nF (0.1 µF), while the [472 capacitor code](https://capacitorcode.com/code/472/) gives 47 × 10² pF = 4700 pF (4.7 nF).

## Bench reference

A **472K** part reads **4.7 nF** nominal. A meter reading of 4.30 nF falls inside the K range and below the J minimum of 4.465 nF. See the [472 meter limits and reactance table](https://capacitorcode.com/code/472/) for all three bands.

| Marking | Nominal | Tolerance range | Reactance at 1 kHz | Cutoff with 10 kΩ |
| --- | ---: | ---: | ---: | ---: |
| 101K | 100 pF | 90–110 pF | 1.592 MΩ | 159.2 kHz |
| 102K | 1 nF | 0.9–1.1 nF | 159.2 kΩ | 15.92 kHz |
| 472K | 4.7 nF | 4.23–5.17 nF | 33.86 kΩ | 3.386 kHz |
| 103K | 10 nF | 9–11 nF | 15.92 kΩ | 1.592 kHz |
| 104J | 100 nF | 95–105 nF | 1.592 kΩ | 159.2 Hz |
| [334J](https://capacitorcode.com/code/334j/) | 330 nF | 313.5–346.5 nF | 482.3 Ω | 48.23 Hz |
| 474K | 470 nF | 423–517 nF | 338.6 Ω | 33.86 Hz |
| 105K | 1 µF | 0.9–1.1 µF | 159.2 Ω | 15.92 Hz |

From a clone of this repository, run [bench.js](bench.js) offline with Node.js. Copy the tab-separated output into a spreadsheet.

```sh
node bench.js 472K 104J 334M
```

```text
marking	pF	nF	uF	min_pF	max_pF	Xc_1kHz_ohm	fc_10kOhm_Hz
472K	4700	4.7	0.0047	4230	5170	33860	3386
104J	100000	100	0.1	95000	105000	1592	159.2
334M	330000	330	0.33	264000	396000	482.3	48.23
```

The script takes three or four digits with an optional J (±5%), K (±10%) or M (±20%) suffix. Bare codes leave the limits blank. Unsupported inputs go to standard error and set exit status 1. Valid rows are still printed. Run `node test_bench.js` to check 71 nominal values across all three bands.

Reactance magnitude uses `1/(2πfC)`. The unloaded RC low-pass cutoff uses `1/(2πRC)`, with the output across the capacitor. Both use nominal capacitance in farads and round to four significant figures. Real measurements depend on bias, frequency, temperature and meter uncertainty. Confirm the marking convention and test conditions in the part datasheet.

## Install from GitHub

With Node.js, npm and Git installed, run this in your project directory. On npm 12, `--allow-git=root` allows direct Git dependencies for this command.

```sh
npm install --allow-git=root github:wst2zy2wst-pixel/capacitor-code-calculator
```

If Git is unavailable, install the archive of the same branch over HTTPS.

```sh
npm install --allow-remote=root https://codeload.github.com/wst2zy2wst-pixel/capacitor-code-calculator/tar.gz/refs/heads/main
```

If your npm version does not recognize the `--allow-*` option, omit that option. On npm 12, use the same option when reinstalling dependencies with `npm install` or `npm ci`.

The package has no runtime dependencies. To run the examples directly in a clone of this repository, replace `require('capacitor-code-calculator')` with `require('./math.js')`.

## Decode a marking

```js
const { decode } = require('capacitor-code-calculator');
console.log(decode('104K'));
// { pF: 100000, nF: 100, uF: 0.1, toleranceCode: 'K' }
console.log(decode('1002F').nF); // 10
```

Pass a string so leading zeros are preserved. Read the last digit as a multiplier and the preceding digits as the significant figures. For `1002`, multiply 100 by 10² to get 10,000 pF. In this convention, final digits 8 and 9 multiply by 0.01 and 0.1 respectively.

An optional B, C, D, F, G, J, K, M or Z suffix is returned as `toleranceCode`. Without a suffix this field is `null`. The decoder returns `null` for invalid input or a zero significand. Check the part datasheet to confirm the marking convention and tolerance. The code alone does not establish the voltage rating.

From the repository root, run `npm test` or `node test_math.js` to check all 71 CSV rows, round trips and edge cases.

## Reuse the calculations

[math.js](math.js) works in Node.js without dependencies. [capacitor-chart.csv](capacitor-chart.csv) lists 71 example markings and nominal values. Use the [unit converter and printable chart](https://capacitorcode.com/guides/pf-nf-uf-conversion/) to check a marking or the [series and parallel calculator](https://capacitorcode.com/series-parallel-capacitor-calculator/) to compare the two connections.

```js
const { units, toPF, marking, equivalent } = require('capacitor-code-calculator');
const values = [toPF('100', units.indexOf('nF')), toPF('0.22', units.indexOf('µF'))];
console.log(marking(values[0]).code);              // 104
console.log(equivalent(values, 'parallel') / 1000); // 320 nF
console.log(equivalent(values, 'series') / 1000);   // about 68.75 nF
```

All inputs to `equivalent` must be positive and in the same unit. Parallel capacitances add directly. For a series connection, add the reciprocals and invert the sum. These formulas assume ideal capacitors.

The reverse function `marking(pF)` suggests a three-digit code using two significant digits. Check `exact` before using a rounded suggestion. Both `toPF` and `marking` can return `null` for out-of-range input.

## Capacitor code chart

The [CSV](capacitor-chart.csv) uses uF for µF. All values are nominal.

| Code | pF | nF | µF |
| --- | ---: | ---: | ---: |
| 100 | 10 | 0.01 | 0.00001 |
| 120 | 12 | 0.012 | 0.000012 |
| 150 | 15 | 0.015 | 0.000015 |
| 180 | 18 | 0.018 | 0.000018 |
| 220 | 22 | 0.022 | 0.000022 |
| 270 | 27 | 0.027 | 0.000027 |
| 330 | 33 | 0.033 | 0.000033 |
| 390 | 39 | 0.039 | 0.000039 |
| 470 | 47 | 0.047 | 0.000047 |
| 560 | 56 | 0.056 | 0.000056 |
| 680 | 68 | 0.068 | 0.000068 |
| 820 | 82 | 0.082 | 0.000082 |
| 101 | 100 | 0.1 | 0.0001 |
| 121 | 120 | 0.12 | 0.00012 |
| 151 | 150 | 0.15 | 0.00015 |
| 181 | 180 | 0.18 | 0.00018 |
| 221 | 220 | 0.22 | 0.00022 |
| 271 | 270 | 0.27 | 0.00027 |
| 331 | 330 | 0.33 | 0.00033 |
| 391 | 390 | 0.39 | 0.00039 |
| 471 | 470 | 0.47 | 0.00047 |
| 561 | 560 | 0.56 | 0.00056 |
| 681 | 680 | 0.68 | 0.00068 |
| 821 | 820 | 0.82 | 0.00082 |
| 102 | 1000 | 1 | 0.001 |
| 122 | 1200 | 1.2 | 0.0012 |
| 152 | 1500 | 1.5 | 0.0015 |
| 182 | 1800 | 1.8 | 0.0018 |
| 222 | 2200 | 2.2 | 0.0022 |
| 272 | 2700 | 2.7 | 0.0027 |
| 332 | 3300 | 3.3 | 0.0033 |
| 392 | 3900 | 3.9 | 0.0039 |
| 472 | 4700 | 4.7 | 0.0047 |
| 562 | 5600 | 5.6 | 0.0056 |
| 682 | 6800 | 6.8 | 0.0068 |
| 822 | 8200 | 8.2 | 0.0082 |
| 103 | 10000 | 10 | 0.01 |
| 123 | 12000 | 12 | 0.012 |
| 153 | 15000 | 15 | 0.015 |
| 183 | 18000 | 18 | 0.018 |
| 223 | 22000 | 22 | 0.022 |
| 273 | 27000 | 27 | 0.027 |
| 333 | 33000 | 33 | 0.033 |
| 393 | 39000 | 39 | 0.039 |
| 473 | 47000 | 47 | 0.047 |
| 563 | 56000 | 56 | 0.056 |
| 683 | 68000 | 68 | 0.068 |
| 823 | 82000 | 82 | 0.082 |
| 104 | 100000 | 100 | 0.1 |
| 124 | 120000 | 120 | 0.12 |
| 154 | 150000 | 150 | 0.15 |
| 184 | 180000 | 180 | 0.18 |
| 224 | 220000 | 220 | 0.22 |
| 274 | 270000 | 270 | 0.27 |
| 334 | 330000 | 330 | 0.33 |
| 394 | 390000 | 390 | 0.39 |
| 474 | 470000 | 470 | 0.47 |
| 564 | 560000 | 560 | 0.56 |
| 684 | 680000 | 680 | 0.68 |
| 824 | 820000 | 820 | 0.82 |
| 105 | 1000000 | 1000 | 1 |
| 125 | 1200000 | 1200 | 1.2 |
| 155 | 1500000 | 1500 | 1.5 |
| 225 | 2200000 | 2200 | 2.2 |
| 335 | 3300000 | 3300 | 3.3 |
| 475 | 4700000 | 4700 | 4.7 |
| 685 | 6800000 | 6800 | 6.8 |
| 106 | 10000000 | 10000 | 10 |
| 226 | 22000000 | 22000 | 22 |
| 476 | 47000000 | 47000 | 47 |
| 107 | 100000000 | 100000 | 100 |

## License

The JavaScript formulas and CSV reference table are available under the [MIT license](LICENSE). The website implementation and branding are outside this release.

See also: [Ceramic Capacitor Tolerance Chart & CLI](https://github.com/wst2zy2wst-pixel/ceramic-capacitor-tolerance-chart) to find the minimum and maximum capacitance of a part marked `104K`.
