// 《六壬断案》15 古例回测：四课 / 三传 对照原书
// 运行：node test_examples.js
const fs = require('fs');
const LR = require('../assets/liuren.js');
const ex = JSON.parse(fs.readFileSync(__dirname + '/examples.json', 'utf8'));
const GAN = '甲乙丙丁戊己庚辛壬癸', ZHI = '子丑寅卯辰巳午未申酉戌亥';

function gzIdx(gz) {
  const g = GAN.indexOf(gz[0]), z = ZHI.indexOf(gz[1]);
  for (let i = 0; i < 60; i++) if (i % 10 === g && i % 12 === z) return i;
  throw new Error('bad gz ' + gz);
}
let ok4 = 0, ok3 = 0;
ex.forEach((e, i) => {
  const idx = gzIdx(e.day_gz);
  const fp = {
    day: { gan: idx % 10, zhi: idx % 12, idx, gz: e.day_gz },
    hour: { zhi: ZHI.indexOf(e.time_zhi) },
    yuejiang: { zhi: ZHI.indexOf(e.yuejiang) },
  };
  const ch = LR.buildChart(fp, {});
  const sike = ch.courses.map(c => c.topName + '/' + c.bottomName);
  const san = ch.chuan.map(c => c.zhiName);
  const s4 = JSON.stringify(sike) === JSON.stringify(e.sike);
  const s3 = JSON.stringify(san) === JSON.stringify(e.sanchuan);
  if (s4) ok4++;
  if (s3) ok3++;
  const a = ch.sanchuan;
  console.log(`[${String(i + 1).padStart(2)}] ${e.day_gz} ${e.yuejiang}将${e.time_zhi}时 四课${s4 ? 'OK' : '✗ ' + JSON.stringify(sike) + ' vs ' + JSON.stringify(e.sike)}  三传${s3 ? 'OK' : '✗ ' + san.join('') + ' vs ' + e.sanchuan.join('')}  [${a.method}${a.sub ? '·' + a.sub : ''} ${a.keti}]  原书:${e.keti}`);
});
console.log(`四课 ${ok4}/${ex.length}  三传 ${ok3}/${ex.length}`);
