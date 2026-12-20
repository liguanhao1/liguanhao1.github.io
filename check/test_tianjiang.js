// 《六壬断案》15 古例：十二天将对照原书断语中「某（天将·六亲·遁干）」的记载
// 运行：node test_tianjiang.js
const fs = require('fs'); const LR = require('../assets/liuren.js');
const ex = JSON.parse(fs.readFileSync(__dirname + '/examples.json', 'utf8'));
const G = '甲乙丙丁戊己庚辛壬癸', Z = '子丑寅卯辰巳午未申酉戌亥';
function idx(gz) { for (let i = 0; i < 60; i++) if (G[i % 10] === gz[0] && Z[i % 12] === gz[1]) return i; }
let ok = 0, chk = 0, skip = 0;
ex.forEach((e, i) => {
  const k = idx(e.day_gz);
  const ch = LR.buildChart({ day: { gan: k % 10, zhi: k % 12, idx: k }, hour: { zhi: Z.indexOf(e.time_zhi) }, yuejiang: { zhi: Z.indexOf(e.yuejiang) } }, {});
  const m = e.note.match(/三传：([^。]*)/);
  if (!m) { skip++; return; }
  const items = [...m[1].matchAll(/([子丑寅卯辰巳午未申酉戌亥])（([^·）]+)·/g)].map(x => [x[1], x[2]]);
  if (items.length !== 3) { skip++; return; }
  const got = ch.chuan.map(c => c.jiang);
  const want = items.map(x => x[1]);
  chk++;
  const same = JSON.stringify(got) === JSON.stringify(want);
  if (same) ok++; else console.log(`[${i + 1}] ${e.day_gz} ${e.time_zhi}时 天将 ours=${got.join(',')} 原书=${want.join(',')}`);
});
console.log('天将 原书可读例', ok + '/' + chk, 'skip', skip);
