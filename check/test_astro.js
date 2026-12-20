// 历法锚点：儒略日、日干支、2024 二十四节气交节时刻（对照公开发布时刻）、四柱与真太阳时
// 运行：node test_astro.js
globalThis.SOLAR_TERMS = require('../assets/solar_terms_table.js');
const A = require('../assets/astro.js');
const pad = s => s;
console.log('jdn 2000-01-01 =', A.jdn(2000,1,1), '(expect 2451545)');
console.log('gz 2000-01-01 =', A.GAN[A.dayGzIndex(2000,1,1)%10]+A.ZHI[A.dayGzIndex(2000,1,1)%12], '(expect 戊午)');
console.log('gz 2024-02-10 =', A.GAN[A.dayGzIndex(2024,2,10)%10]+A.ZHI[A.dayGzIndex(2024,2,10)%12], '(expect 甲辰)');
console.log('gz 2026-12-19 =', A.GAN[A.dayGzIndex(2026,12,19)%10]+A.ZHI[A.dayGzIndex(2026,12,19)%12], '(expect 丁卯)');

// 2024 solar terms (Beijing time) — compare with published times
const terms = [
  [315,'立春',2,4,'16:27'], [330,'雨水',2,19,'12:13'], [345,'惊蛰',3,5,'10:22'], [0,'春分',3,20,'11:06'],
  [15,'清明',4,4,'15:02'], [30,'谷雨',4,19,'22:00'], [45,'立夏',5,5,'08:10'], [60,'小满',5,20,'21:00'],
  [75,'芒种',6,5,'12:10'], [90,'夏至',6,21,'04:51'], [105,'小暑',7,6,'22:20'], [120,'大暑',7,22,'15:44'],
  [135,'立秋',8,7,'08:09'], [150,'处暑',8,22,'22:55'], [165,'白露',9,7,'11:11'], [180,'秋分',9,22,'20:43'],
  [195,'寒露',10,8,'02:59'], [210,'霜降',10,23,'06:14'], [225,'立冬',11,7,'06:20'], [240,'小雪',11,22,'03:56'],
  [255,'大雪',12,6,'23:17'], [270,'冬至',12,21,'17:20'], [285,'小寒',1,5,'10:33'], [300,'大寒',1,20,'03:59']
];
let maxDiff = 0;
for (const [deg, name, gm, gd, expect] of terms) {
  let guessY = 2024, guessM = gm, guessD = gd;
  if (deg >= 285) { guessY = 2025; guessM = gm; guessD = gd; }
  const jd = A.solarTermJD(guessY, deg, guessM, guessD);
  const s = A.jdToBeijingString(jd);
  console.log(name, s, 'expect 2024/2025', expect);
}
// four pillars tests
for (const [y,m,d,h,mi,lon] of [
  [2024,2,10,12,0,120],
  [2024,2,4,12,0,120],
  [2024,2,4,17,0,120],
  [2024,2,19,13,0,120],
  [2024,3,20,12,0,120],
  [2026,12,20,10,0,120],
  [2026,12,20,10,0,116.4],
  [2000,1,1,12,0,120],
]) {
  const p = A.fourPillars(y,m,d,h,mi,lon);
  console.log(`${y}-${m}-${d} ${h}:${mi} lon${lon} | TST ${p.tst.y}-${p.tst.m}-${p.tst.d} ${p.tst.h}:${String(p.tst.min).padStart(2,'0')} | ${p.year.gz} ${p.month.gz} ${p.day.gz} ${p.hour.gz} | 月将 ${p.yuejiang.label} | λ=${p.sunLongitude.toFixed(3)}`);
}
