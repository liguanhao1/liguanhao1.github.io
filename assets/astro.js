// 大六壬核心 - 天文历法部分（可在 Node 与浏览器共用）
const LRAstro = (() => {
  const GAN = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
  const ZHI = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  const mod = (a, n) => ((a % n) + n) % n;

  // 公历（格里高利）日期正午的儒略日整数
  function jdn(y, m, d) {
    const a = Math.floor((14 - m) / 12);
    const yy = y + 4800 - a;
    const mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }

  // 日干支序号 0=甲子 … 59=癸亥；基准：2000-01-01 戊午(54)
  function dayGzIndex(y, m, d) {
    return mod(jdn(y, m, d) - 2451545 + 54, 60);
  }

  // 黄经（度）—— Meeus 低精度太阳位置，精度约 0.01°
  function sunLongitude(jdUT) {
    const T = (jdUT - 2451545) / 36525;
    const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * Math.PI / 180;
    const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M)
            + (0.019993 - 0.000101 * T) * Math.sin(2 * M)
            + 0.000289 * Math.sin(3 * M);
    const omega = (125.04 - 1934.136 * T) * Math.PI / 180;
    return mod(L0 + C - 0.00569 - 0.00478 * Math.sin(omega), 360);
  }

  // 求某年太阳黄经达到 target 的儒略日（用猜点附近牛顿迭代）
  function solarTermJD(year, targetLong, guessMonth, guessDay) {
    let jd = jdn(year, guessMonth, guessDay) - 0.5;
    for (let i = 0; i < 20; i++) {
      const lam = sunLongitude(jd);
      const diff = mod(lam - targetLong + 180, 360) - 180;
      jd -= diff / 0.9856;
      if (Math.abs(diff) < 1e-8) break;
    }
    return jd;
  }

  // JD(UT) → 北京时间字符串
  function jdToBeijingString(jd) {
    const ms = (jd - 2440587.5) * 86400000 + 8 * 3600000;
    const dt = new Date(Math.round(ms));
    const p = n => String(n).padStart(2, '0');
    return `${dt.getUTCFullYear()}-${p(dt.getUTCMonth() + 1)}-${p(dt.getUTCDate())} ${p(dt.getUTCHours())}:${p(dt.getUTCMinutes())}`;
  }

  // 均时差（分钟）—— 由太阳黄经算：E = L0 − 0.0057183 − α
  function eqOfTimeFromSun(jdUT) {
    const T = (jdUT - 2451545) / 36525;
    const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    const lam = sunLongitude(jdUT) * Math.PI / 180;
    const eps = (23.439291 - 0.0130042 * T) * Math.PI / 180;
    let alpha = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)) * 180 / Math.PI;
    let E = mod(L0 - 0.0057183 - alpha + 180, 360) - 180;
    return E * 4; // 度→分钟
  }

  // 粗糙均时差（备用/展示）
  function eqOfTimeMinutes(doy) {
    const B = 2 * Math.PI * (doy - 81) / 364;
    return 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  }

  // 节气表查询（1899-2101）—— 返回该年该节气距 1 月 1 日 00:00 的分钟数
  // idx: 0 小寒 1 大寒 2 立春 3 雨水 4 惊蛰 5 春分 6 清明 7 谷雨 8 立夏 9 小满 10 芒种 11 夏至
  //      12 小暑 13 大暑 14 立秋 15 处暑 16 白露 17 秋分 18 寒露 19 霜降 20 立冬 21 小雪 22 大雪 23 冬至
  function termMinute(year, idx) {
    const tbl = (typeof SOLAR_TERMS !== 'undefined') ? SOLAR_TERMS : null;
    if (!tbl) return null;
    const i = year - tbl.y0;
    if (i < 0 || i >= tbl.data.length) return null;
    return tbl.data[i][idx];
  }

  function dayOfYear(y, m, d) {
    const t0 = Date.UTC(y, 0, 1);
    const t1 = Date.UTC(y, m - 1, d);
    return Math.round((t1 - t0) / 86400000) + 1;
  }

  // 北京时间（UTC+8）→ 真太阳时（返回 {y,m,d,h,min,minutes,offsetMin,eot}）
  function trueSolarTime(y, m, d, hour, minute, lon) {
    const jd = jdFromBeijing(y, m, d, hour, minute);
    const eot = eqOfTimeFromSun(jd);
    const offsetMin = (lon - 120) * 4 + eot;
    const base = Date.UTC(y, m - 1, d, hour, minute) + Math.round(offsetMin * 60000);
    const dt = new Date(base);
    const hh = dt.getUTCHours(), mm = dt.getUTCMinutes();
    return {
      y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(),
      h: hh, min: mm, minutes: hh * 60 + mm,
      offsetMin: offsetMin, eot: eot
    };
  }

  // 由北京时间构造 UTC 儒略日
  function jdFromBeijing(y, m, d, hour, minute) {
    const utcHours = hour + minute / 60 - 8;
    return jdn(y, m, d) - 0.5 + utcHours / 24;
  }

  // 四柱；useTST=false 时直接用输入的钟表时间，不做真太阳时校正
  function fourPillars(y, m, d, hour, minute, lon, useTST = true) {
    const tst = useTST ? trueSolarTime(y, m, d, hour, minute, lon)
      : { y, m, d, h: hour, min: minute, minutes: hour * 60 + minute, offsetMin: 0, eot: 0 };
    // 日界：23:00 子初换日（真太阳时）
    let dy = tst.y, dm = tst.m, dd = tst.d;
    if (tst.h >= 23) {
      const nx = new Date(Date.UTC(dy, dm - 1, dd + 1));
      dy = nx.getUTCFullYear(); dm = nx.getUTCMonth() + 1; dd = nx.getUTCDate();
    }
    const dayIdx = dayGzIndex(dy, dm, dd);
    const dayGan = dayIdx % 10, dayZhi = dayIdx % 12;

    // 时支：23-1 子、1-3 丑 …（边界取整：h+1 整除 2）
    const hourZhi = Math.floor(((tst.h + 1) % 24) / 2);
    const hourGan = (dayGan % 5 * 2 + hourZhi) % 10;

    // 即时时刻（北京时间）距该年 1 月 1 日 00:00 的分钟数
    const minsOfYear = (Date.UTC(y, m - 1, d, hour, minute) - Date.UTC(y, 0, 1)) / 60000;
    const jd = jdFromBeijing(y, m, d, hour, minute);
    const lam = sunLongitude(jd);

    let gzYear, monthZhi, yjZhi;
    if (termMinute(y, 0) !== null) {
      // 用高精度节气表
      const lichun = termMinute(y, 2);
      gzYear = minsOfYear < lichun ? y - 1 : y;
      // 节（偶数下标）：找 ≤ 当前时刻的最近一个节
      let jie = -1;
      for (let j = 0; j <= 22; j += 2) if (termMinute(y, j) <= minsOfYear) jie = j;
      monthZhi = jie < 0 ? 0 : (jie / 2 + 1) % 12; // 无 → 子月（承上年大雪）
      // 中气（奇数下标）：找 ≤ 当前时刻的最近一个中气
      let zq = -1;
      for (let j = 1; j <= 23; j += 2) if (termMinute(y, j) <= minsOfYear) zq = j;
      yjZhi = zq < 0 ? 1 : mod(-(zq - 1) / 2, 12); // 无 → 丑将（承上年冬至）
    } else {
      // 超出节气表范围（<1899 或 >2101）→ 黄经近似
      const lichunJD = solarTermJD(y, 315, 2, 4);
      gzYear = jd < lichunJD ? y - 1 : y;
      const kM = Math.floor(mod(lam - 315, 360) / 30);
      monthZhi = mod(2 + kM, 12);
      const kJ = Math.floor(mod(lam - 330, 360) / 30);
      yjZhi = mod(11 - kJ, 12);
    }

    const yearIdx = mod(gzYear - 1984, 60);
    const yearGan = yearIdx % 10, yearZhi = yearIdx % 12;
    const yinGan = (yearGan % 5 * 2 + 2) % 10;
    const monthGan = (yinGan + mod(monthZhi - 2, 12)) % 10;
    const YUEJIANG_NAMES = ['神后','大吉','功曹','太冲','天罡','太乙','胜光','小吉','传送','从魁','河魁','登明'];

    const ganzhi = (g, z) => GAN[g] + ZHI[z];
    return {
      tst,
      dayIdx,
      year: { gz: ganzhi(yearGan, yearZhi), gan: yearGan, zhi: yearZhi, gzYear },
      month: { gz: ganzhi(monthGan, monthZhi), gan: monthGan, zhi: monthZhi },
      day: { gz: ganzhi(dayGan, dayZhi), gan: dayGan, zhi: dayZhi, idx: dayIdx },
      hour: { gz: ganzhi(hourGan, hourZhi), gan: hourGan, zhi: hourZhi },
      sunLongitude: lam,
      yuejiang: { zhi: yjZhi, name: YUEJIANG_NAMES[yjZhi], label: ZHI[yjZhi] + '将·' + YUEJIANG_NAMES[yjZhi] }
    };
  }

  return { GAN, ZHI, mod, jdn, dayGzIndex, sunLongitude, solarTermJD, jdToBeijingString, eqOfTimeMinutes, dayOfYear, trueSolarTime, jdFromBeijing, fourPillars };
})();
if (typeof module !== 'undefined') module.exports = LRAstro;
