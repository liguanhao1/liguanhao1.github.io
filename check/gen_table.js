// 生成 720 课三传对拍表 out_720.csv（UTF-8 带 BOM，可直接用 Excel 打开）
// 运行：node gen_table.js
const fs = require('fs');
const path = require('path');
const LR = require('../assets/liuren.js');
const GAN = '甲乙丙丁戊己庚辛壬癸', ZHI = '子丑寅卯辰巳午未申酉戌亥';
const combos = [
  ['默认', { shMode: 'depth', shStart: 'exclude' }],
  ['含起临位', { shMode: 'depth', shStart: 'include' }],
  ['指南法', { shMode: 'znj', shStart: 'exclude' }],
];
function chart(di, off, opts) {
  const fp = { day: { gan: di % 10, zhi: di % 12, idx: di, gz: GAN[di % 10] + ZHI[di % 12] }, hour: { zhi: 0 }, yuejiang: { zhi: off } };
  return LR.buildChart(fp, opts);
}
const lines = ['序号,日干支,相对盘(0=月将同占时/伏吟·6=返吟),默认_三传,含起临位_三传,指南法_三传,默认_课体,口径差异'];
let n = 0, diff6 = 0, diff17 = 0, diff23 = 0;
for (let di = 0; di < 60; di++) for (let off = 0; off < 12; off++) {
  const res = combos.map(([, o]) => chart(di, off, o));
  const san = res.map(c => c.chuan.map(x => x.zhiName).join(''));
  const k = res[0].sanchuan;
  let note = '';
  if (san[0] !== san[1]) { diff6++; note += '默认≠含起临位;'; }
  if (san[0] !== san[2]) { diff17++; note += '默认≠指南法;'; }
  if (san[1] !== san[2]) diff23++;
  lines.push([++n, GAN[di % 10] + ZHI[di % 12], off, san[0], san[1], san[2], (k.keti || '') + '·' + (k.method || '') + (k.sub ? '·' + k.sub : ''), note.replace(/;$/, '')].join(','));
}
fs.writeFileSync(path.join(__dirname, 'out_720.csv'), '\uFEFF' + lines.join('\r\n') + '\r\n');
console.log('out_720.csv', n, 'rows | 默认≠含起临位', diff6, '| 默认≠指南法', diff17, '| 含起临位≠指南法', diff23);
