// 《六壬大全》课经 / 《大六壬探原》回归算例 + 涉害起点切换 + 《指南》法标尺课
// 运行：node test_regress.js
globalThis.SOLAR_TERMS = require('../assets/solar_terms_table.js');
globalThis.LRAstro = require('../assets/astro.js');
const L = require('../assets/liuren.js');
const Z = '子丑寅卯辰巳午未申酉戌亥', G = '甲乙丙丁戊己庚辛壬癸';
const idxOf = gz => { for (let i = 0; i < 60; i++) if (G[i % 10] === gz[0] && Z[i % 12] === gz[1]) return i; throw new Error(gz); };
const mk = (dayGz, hz, yj, off) => {
  const idx = idxOf(dayGz);
  const h = off != null ? 0 : Z.indexOf(hz), y = off != null ? off : Z.indexOf(yj);
  return { day: { gan: idx % 10, zhi: idx % 12, idx, gz: dayGz }, hour: { zhi: h }, yuejiang: { zhi: y } };
};
const san = (fp, opts) => L.buildChart(fp, opts).chuan.map(c => c.zhiName).join('');

// 《六壬大全》课经 / 《大六壬探原》 回归算例（默认口径）
const cases = [
  ['重审', '甲子', '寅', '戌', '戌午寅'],
  ['元首', '丁丑', '子', '申', '巳丑酉'],
  ['知一', '壬辰', '巳', '辰', '戌酉申'],
  ['涉害', '丁卯', '丑', '亥', '亥酉未'],
  ['见机', '庚子', '戌', '申', '午辰寅'],
  ['察微', '庚戌', '辰', '申', '辰申子'],
  ['缀瑕', '戊辰', '巳', '子', '子未寅'],
  ['蒿矢', '壬辰', '巳', '申', '戌丑辰'],
  ['弹射', '壬申', '申', '亥', '巳申亥'],
  ['虎视', '戊申', '卯', '辰', '戌酉午'],
  ['冬蛇掩目', '丁丑', '辰', '丑', '子辰戌'],
  ['别责阳', '丙辰', '卯', '辰', '亥午午'],
  ['别责阴', '辛酉', '子', '亥', '丑酉酉'],
  ['八专阳', '甲寅', '辰', '丑', '丑亥亥'],
  ['八专阴', '丁未', '丑', '辰', '亥戌戌'],
  ['独足', '己未', '未', '酉', '酉酉酉'],
  ['伏吟不虞', '癸巳', '午', '午', '丑戌未'],
  ['伏吟自任', '丙辰', '申', '申', '巳申寅'],
  ['伏吟自信', '丁丑', '未', '未', '丑戌未'],
  ['伏吟杜传', '壬辰', '酉', '酉', '亥辰戌'],
  ['伏吟乙酉', '乙酉', '卯', '卯', '辰酉卯'],
  ['伏吟子卯互刑', '丁卯', '卯', '卯', '卯子午'],
  ['返吟有克', '庚戌', '寅', '申', '寅申寅'],
  ['返吟井栏射', '辛丑', '巳', '亥', '亥未辰'],
];
let bad = 0;
for (const [name, gz, hz, yj, want] of cases) {
  const got = san(mk(gz, hz, yj));
  if (got !== want) { bad++; console.log('FAIL', name, gz, hz + '时', yj + '将', 'got', got, 'want', want); }
}
console.log(`回归 ${cases.length - bad}/${cases.length}`);

// 涉害起点口径切换（720 课里仅 6 课不同）
const six = [
  ['丁卯', 4, '未亥卯', '亥卯未'],
  ['己卯', 4, '未亥卯', '亥卯未'],
  ['辛卯', 4, '未亥卯', '亥卯未'],
  ['乙卯', 4, '未亥卯', '亥卯未'],
  ['己亥', 4, '未亥卯', '亥卯未'],
  ['甲辰', 5, '寅未子', '子巳戌'],
];
let bad2 = 0;
for (const [gz, off, wantExc, wantInc] of six) {
  const e = san(mk(gz, null, null, off), { shStart: 'exclude' });
  const i = san(mk(gz, null, null, off), { shStart: 'include' });
  if (e !== wantExc || i !== wantInc) { bad2++; console.log('FAIL 起点', gz, off, e, i); }
}
console.log(`起点口径 ${six.length - bad2}/${six.length}`);

// 指南法（只取孟仲季）：丁卯日 丑时亥将 → 丑亥酉（标尺课）
const z1 = san(mk('丁卯', '丑', '亥'), { shMode: 'znj' });
console.log('指南法 丁卯亥将丑时 →', z1, z1 === '丑亥酉' ? 'OK' : 'FAIL');
