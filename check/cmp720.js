// 720 课对拍：JS 主实现（../assets/liuren.js） vs Python 第二实现（lr_sim.py 经 p720.py 生成 sim720.json）
// 运行：node cmp720.js
const LR = require('../assets/liuren.js');
const sim = require('./sim720.json');
const ZHI = '子丑寅卯辰巳午未申酉戌亥';

function run(opts) {
  const rows = [];
  for (let di = 0; di < 60; di++) for (let off = 0; off < 12; off++) {
    const fp = { day: { gan: di % 10, zhi: di % 12, idx: di, gz: '' }, hour: { zhi: 0 }, yuejiang: { zhi: off } };
    const ch = LR.buildChart(fp, opts);
    rows.push(ch.chuan.map(c => c.zhiName).join(''));
  }
  return rows;
}

const combos = [
  ['exc 默认：数深浅·不含起临位', { shMode: 'depth', shStart: 'exclude' }],
  ['inc 数深浅·含起临位', { shMode: 'depth', shStart: 'include' }],
  ['znj 《指南》法·只取孟仲季', { shMode: 'znj', shStart: 'exclude' }],
];
for (const [label, opts] of combos) {
  const rows = run(opts);
  const tag = label.split(' ')[0];
  const simSan = sim[tag].map(r => r.split('|')[0]);
  const bad = [];
  for (let i = 0; i < 720; i++) if (rows[i] !== simSan[i]) bad.push(i);
  console.log(`${label}：${720 - bad.length}/720 一致`);
  bad.slice(0, 30).forEach(i => {
    const di = Math.floor(i / 12), off = i % 12;
    console.log('  日', ZHI[di % 12], 'off', off, 'ours=' + rows[i], 'sim=' + simSan[i], sim[tag][i].split('|')[1]);
  });
}
