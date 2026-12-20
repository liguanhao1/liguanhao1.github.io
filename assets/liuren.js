// 大六壬起课核心（四课、九宗门、三传、天将、旬空、旬遁）
const LRLiuren = (() => {
  const A = (typeof module !== 'undefined') ? require('./astro.js') : LRAstro;
  const { GAN, ZHI, mod } = A;

  // 日干寄宫（支序号）：甲寅 乙辰 丙戊巳 丁己未 庚申 辛戌 壬亥 癸丑
  const JIGONG = [2, 4, 5, 7, 5, 7, 8, 10, 11, 1];
  const WX_GAN = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];        // 甲乙木 丙丁火 戊己土 庚辛金 壬癸水
  const WX_ZHI = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];  // 子水 丑土 寅木 卯木 辰土 巳火 午火 未土 申金 酉金 戌土 亥水
  const SHENG = [1, 2, 3, 4, 0];   // 木→火→土→金→水→木
  const KE = [2, 3, 4, 0, 1];      // 木克土 火克金 土克水 金克木 水克火
  const WX_NAMES = ['木', '火', '土', '金', '水'];

  // 刑：子→卯 丑→戌 寅→巳 卯→子 辰→辰 巳→申 午→午 未→丑 申→寅 酉→酉 戌→未 亥→亥
  const XING = [3, 10, 5, 0, 4, 8, 6, 1, 2, 9, 7, 11];

  // 十二天将
  const TJ = ['贵人', '螣蛇', '朱雀', '六合', '勾陈', '青龙', '天空', '白虎', '太常', '玄武', '太阴', '天后'];
  // 贵人起例：日干 → [昼贵, 夜贵]
  const GUI = [
    [1, 7],   // 甲 丑未
    [0, 8],   // 乙 子申
    [11, 9],  // 丙 亥酉
    [11, 9],  // 丁 亥酉
    [1, 7],   // 戊 丑未
    [0, 8],   // 己 子申
    [1, 7],   // 庚 丑未
    [6, 2],   // 辛 午寅
    [5, 3],   // 壬 巳卯（「壬癸蛇兔藏」前字昼贵）
    [5, 3],   // 癸 巳卯
  ];
  // 异说：《御定六壬直指》/协纪 阳贵阴贵表（昼/夜）—— 供切换
  const ALT_GUI = [
    [7, 1],   // 甲 未丑
    [8, 0],   // 乙 申子
    [9, 11],  // 丙 酉亥
    [11, 9],  // 丁 亥酉
    [1, 7],   // 戊 丑未
    [0, 8],   // 己 子申
    [1, 7],   // 庚 丑未
    [2, 6],   // 辛 寅午
    [3, 5],   // 壬 卯巳
    [5, 3],   // 癸 巳卯
  ];

  // 藏干（地支 → 干序号数组）
  const CANGAN = [
    [9],          // 子 癸
    [5, 9, 7],    // 丑 己癸辛
    [0, 2, 4],    // 寅 甲丙戊
    [1],          // 卯 乙
    [4, 1, 9],    // 辰 戊乙癸
    [2, 4, 6],    // 巳 丙戊庚
    [3, 5],       // 午 丁己
    [5, 3, 1],    // 未 己丁乙
    [6, 8, 4],    // 申 庚壬戊
    [7],          // 酉 辛
    [4, 7, 3],    // 戌 戊辛丁
    [8, 0],       // 亥 壬甲
  ];

  // 驿马（按日支）
  function yima(zhi) {
    const g = zhi % 4; // 申子辰 0 → 寅2；巳酉丑 1 → 亥11；寅午戌 2 → 申8；亥卯未 3 → 巳5
    return [2, 11, 8, 5][g];
  }

  function isKe(a, b) { return KE[a] === b; }        // a 克 b
  function isSheng(a, b) { return SHENG[a] === b; }  // a 生 b

  // 六亲：以日干为我
  function liuQin(dayGan, branchZhi) {
    const dw = WX_GAN[dayGan], bw = WX_ZHI[branchZhi];
    if (bw === dw) return '兄弟';
    if (isSheng(dw, bw)) return '子孙';
    if (isKe(dw, bw)) return '妻财';
    if (isKe(bw, dw)) return '官鬼';
    return '父母';
  }
  function liuQinByWx(dayGan, wx) {
    const dw = WX_GAN[dayGan];
    if (wx === dw) return '兄弟';
    if (isSheng(dw, wx)) return '子孙';
    if (isKe(dw, wx)) return '妻财';
    if (isKe(wx, dw)) return '官鬼';
    return '父母';
  }

  // 旬空 + 旬遁干
  function xunInfo(dayIdx) {
    const xunStart = dayIdx - (dayIdx % 10);
    const startZhi = xunStart % 12;
    const kong = [mod(startZhi + 10, 12), mod(startZhi + 11, 12)];
    const dungan = new Array(12).fill(null);
    for (let b = 0; b < 12; b++) {
      const off = mod(b - startZhi, 12);
      if (off < 10) dungan[b] = GAN[off];
    }
    return {
      xunStart, xunName: GAN[0] + ZHI[startZhi] + '旬', kong, dungan,
      xunYi: startZhi, xunDing: mod(startZhi + 3, 12), xunGui: mod(startZhi + 9, 12),
    };
  }

  // 天将布法
  function tianJiang(dayGan, hourZhi, shift, opts = {}) {
    const isDay = hourZhi >= 3 && hourZhi <= 8; // 卯~申 昼
    const guiTable = opts.guirenStyle === 'alt' ? ALT_GUI : GUI;
    let gui = guiTable[dayGan][isDay ? 0 : 1];
    const linDipan = mod(gui - shift, 12); // 贵人临地盘之支
    const shun = linDipan <= 4 || linDipan >= 11; // 亥子丑寅卯辰顺行
    const map = new Array(12).fill(null);
    for (let i = 0; i < 12; i++) map[mod(gui + (shun ? i : -i), 12)] = TJ[i];
    return { gui, isDay, linDipan, shun, map };
  }

  // ---------------- 九宗门 ----------------
  // 十干寄宫的反查：地盘支 → 寄在此支的天干
  const JIGONG_INV = (() => {
    const arr = Array.from({ length: 12 }, () => []);
    JIGONG.forEach((b, g) => arr[b].push(g));
    return arr;
  })();

  // 涉害深浅：自所临地盘支顺行至本家（终点本家不计），沿途以「地盘支本气 + 寄宫干」逐项计。
  // shStart='exclude'（默认）：不含起临位（《六壬大全》课经例：丑加卯一重、亥加丑五重、午加庚二重、戌加子一重）
  // shStart='include'：含起临位（《御定六壬直指》《大六壬探原》60 日表）
  // isZei=true（下贼上）数「克上神者」；isZei=false（上克下）数「上神所克者」。
  function xiangHaiCount(top, bottom, isZei, shStart = 'exclude') {
    const tw = WX_ZHI[top];
    let cnt = 0, detail = [];
    let p = shStart === 'include' ? bottom : mod(bottom + 1, 12);
    for (let guard = 0; guard < 12; guard++) {
      if (p === top) break;
      if (isZei) {
        if (KE[WX_ZHI[p]] === tw) { cnt++; detail.push(ZHI[p]); }
        for (const g of JIGONG_INV[p]) if (KE[WX_GAN[g]] === tw) { cnt++; detail.push(ZHI[p] + GAN[g]); }
      } else {
        if (KE[tw] === WX_ZHI[p]) { cnt++; detail.push(ZHI[p]); }
        for (const g of JIGONG_INV[p]) if (KE[tw] === WX_GAN[g]) { cnt++; detail.push(ZHI[p] + GAN[g]); }
      }
      p = mod(p + 1, 12);
    }
    return { cnt, detail };
  }

  function dedupeByTop(list) {
    const seen = new Set(); const out = [];
    for (const c of list) { if (!seen.has(c.top)) { seen.add(c.top); out.push(c); } }
    return out;
  }

  function pickFromCandidates(cands, dayGan, isZei, sh = {}) {
    // sh: { mode: 'depth'(古法数深浅，默认) | 'znj'(《指南》只取孟仲季), start: 'exclude'(默认) | 'include' }
    // 返回 {cand, how, detail}
    const shMode = sh.mode || 'depth', shStart = sh.start || 'exclude';
    cands = dedupeByTop(cands);
    if (cands.length === 1) return { cand: cands[0], how: 'single' };
    const yang = dayGan % 2 === 0;
    const bi = cands.filter(c => (c.top % 2 === 0) === yang);
    const pool0 = bi.length ? bi : cands;
    if (pool0.length === 1) return { cand: pool0[0], how: 'bi' };
    // 涉害：先数深浅（指南法跳过），再临孟 → 临仲 → 复等（缀瑕）
    const scored = pool0.map(c => ({ c, r: xiangHaiCount(c.top, c.bottom, isZei, shStart) }));
    const all = scored.map(x => ({ top: x.c.top, bottom: x.c.bottom, cnt: x.r.cnt, detail: x.r.detail }));
    let pool = pool0;
    if (shMode !== 'znj') {
      const max = Math.max(...all.map(x => x.cnt));
      pool = scored.filter(x => x.r.cnt === max).map(x => x.c);
      if (pool.length === 1) return { cand: pool[0], how: 'shehai', detail: all };
    }
    const isMeng = z => [2, 5, 8, 11].includes(z);
    const isZhong = z => [0, 3, 6, 9].includes(z);
    let t2 = pool.filter(c => isMeng(c.bottom));
    if (t2.length === 1) return { cand: t2[0], how: 'shehai-jianji', detail: all };
    if (t2.length === 0) {
      const tz = pool.filter(c => isZhong(c.bottom));
      if (tz.length === 1) return { cand: tz[0], how: 'shehai-chawei', detail: all };
      t2 = tz.length ? tz : pool;
    }
    // 复等缀瑕：阳日取干上神（第一课），阴日取支上神（第三课）；不在候选池则取课序先见者
    const pref = yang ? (t2.find(c => c.idx === 0) || null) : (t2.find(c => c.idx === 2) || null);
    if (pref) return { cand: pref, how: 'shehai-zhuiXia', detail: all };
    return { cand: t2[0], how: 'shehai-tie', detail: all };
  }

  function buildCourses(dayGan, dayZhi, tianpan) {
    const jg = JIGONG[dayGan];
    const c1 = { idx: 0, top: tianpan[jg], bottom: jg, isGan: true };
    const c2 = { idx: 1, top: tianpan[c1.top], bottom: c1.top, isGan: false };
    const c3 = { idx: 2, top: tianpan[dayZhi], bottom: dayZhi, isGan: false };
    const c4 = { idx: 3, top: tianpan[c3.top], bottom: c3.top, isGan: false };
    return [c1, c2, c3, c4];
  }

  function zeiKeList(courses, dayGan) {
    const zei = [], ke = [];
    for (const c of courses) {
      const tw = WX_ZHI[c.top];
      const bw = c.isGan ? WX_GAN[dayGan] : WX_ZHI[c.bottom];
      if (KE[bw] === tw) zei.push(c);
      else if (KE[tw] === bw) ke.push(c);
    }
    return { zei: dedupeByTop(zei), ke: dedupeByTop(ke) };
  }

  function faChuan(ctx) {
    const { courses, shift, dayGan, dayZhi, tianpan, dipanOf, jg, dayYang } = ctx;
    const sh = ctx.sh || {};
    const chong = z => mod(z + 6, 12);

    // 伏吟
    if (shift === 0) {
      const { zei, ke } = zeiKeList(courses, dayGan);
      let chu, sub;
      if (zei.length || ke.length) {
        const isZei = zei.length > 0;
        const src = isZei ? zei : ke;
        const pk = pickFromCandidates(src, dayGan, isZei, sh);
        chu = pk.cand.top;
        sub = '有克取克';
      } else if (dayYang) {
        chu = tianpan[jg]; sub = '自任格（阳日取干上神）';
      } else {
        chu = tianpan[dayZhi]; sub = '自信格（阴日取支上神）';
      }
      const ganShang = tianpan[jg], zhiShang = tianpan[dayZhi];
      let zhong, mo;
      // 自刑发用：次传颠倒日辰（初传为干上神则取支上神，反之取干上神）
      if (XING[chu] !== chu) zhong = XING[chu];
      else zhong = (chu === ganShang) ? zhiShang : ganShang;
      // 中传自刑、或中传之刑回到初传（子卯互刑）→ 末传取冲，不论刑
      if (XING[zhong] === zhong || XING[zhong] === chu) mo = chong(zhong);
      else mo = XING[zhong];
      return { method: '伏吟', keti: '伏吟课', sub, chu, zhong, mo, chain: '刑' };
    }

    // 返吟
    if (shift === 6) {
      const { zei, ke } = zeiKeList(courses, dayGan);
      if (zei.length || ke.length) {
        const isZei = zei.length > 0;
        const src = isZei ? zei : ke;
        const pk = pickFromCandidates(src, dayGan, isZei, sh);
        const chu = pk.cand.top;
        return { method: '返吟', keti: '返吟课', sub: '有克取克', chu, zhong: chong(chu), mo: chu };
      }
      const chu = yima(dayZhi);
      return { method: '返吟', keti: '返吟课', sub: '井栏射（无克，取驿马）', chu, zhong: tianpan[dayZhi], mo: tianpan[jg] };
    }

    const { zei, ke } = zeiKeList(courses, dayGan);
    if (zei.length || ke.length) {
      const isZei = zei.length > 0;
      const src = isZei ? zei : ke;
      if (src.length === 1) {
        return { method: '贼克', keti: isZei ? '重审课' : '元首课', sub: isZei ? '下贼上' : '上克下', chu: src[0].top };
      }
      const pk = pickFromCandidates(src, dayGan, isZei, sh);
      let keti;
      if (pk.how === 'bi') keti = '知一课';
      else keti = '涉害课';
      const howName = { bi: '比用（知一）', shehai: '涉害', 'shehai-jianji': '涉害·见机', 'shehai-chawei': '涉害·察微', 'shehai-zhuiXia': '涉害·缀瑕', 'shehai-tie': '涉害·复等' }[pk.how] || pk.how;
      return { method: pk.how === 'bi' ? '比用' : '涉害', keti, sub: (isZei ? '下贼上' : '上克下') + '·' + howName, chu: pk.cand.top, detail: pk.detail, how: pk.how };
    }

    // 课位重复数（四课全备 / 不备 / 八专两课）
    const uniq = new Set(courses.map(c => c.bottom + '-' + c.top)).size;

    // 八专（干支同位，止有两课）：《六壬大全》论克不论遥，无克直接取八专，不入遥克
    if (uniq === 2) {
      if (dayYang) {
        const chu = mod(tianpan[jg] + 2, 12);
        return { method: '八专', keti: '八专课', sub: '阳日干上神顺数三神', chu, zhong: tianpan[jg], mo: tianpan[jg] };
      }
      const chu = mod(courses[3].top - 2, 12);
      return { method: '八专', keti: '八专课', sub: '阴日四课上神逆数三神', chu, zhong: tianpan[jg], mo: tianpan[jg] };
    }

    // 遥克（只看二三四课上神；第一课若干支相克早已入贼克）
    const dgWx = WX_GAN[dayGan];
    const hao = [], tan = [];
    for (const c of courses.slice(1)) {
      const tw = WX_ZHI[c.top];
      if (KE[tw] === dgWx) hao.push(c);
      else if (KE[dgWx] === tw) tan.push(c);
    }
    if (hao.length || tan.length) {
      const isHao = hao.length > 0;
      const src = dedupeByTop(isHao ? hao : tan);
      if (src.length === 1) {
        return { method: '遥克', keti: isHao ? '蒿矢课' : '弹射课', sub: isHao ? '上神克日干' : '日干克上神', chu: src[0].top, how: 'single' };
      }
      // 多候选：先比用；仍多则涉害（蒿矢类比上克下，弹射类比下贼上；720 课中未触发）
      const pk = pickFromCandidates(src, dayGan, !isHao, sh);
      const howName = { bi: '比用（知一）', shehai: '涉害', 'shehai-jianji': '涉害·见机', 'shehai-chawei': '涉害·察微', 'shehai-zhuiXia': '涉害·缀瑕', 'shehai-tie': '涉害·复等' }[pk.how] || '';
      return { method: '遥克', keti: isHao ? '蒿矢课' : '弹射课', sub: (isHao ? '上神克日干' : '日干克上神') + (howName ? '·' + howName : ''), chu: pk.cand.top, how: pk.how, detail: pk.detail };
    }

    // 四课全否
    if (uniq === 4) {
      // 昴星
      if (dayYang) {
        return { method: '昴星', keti: '昴星课', sub: '虎视转蓬（阳日）', chu: tianpan[9], zhong: tianpan[dayZhi], mo: tianpan[jg] };
      }
      return { method: '昴星', keti: '昴星课', sub: '冬蛇掩目（阴日）', chu: dipanOf[9], zhong: tianpan[jg], mo: tianpan[dayZhi] };
    }
    // 别责（三课）
    if (dayYang) {
      const heGan = (dayGan + 5) % 10;
      const chu = tianpan[JIGONG[heGan]];
      return { method: '别责', keti: '别责课', sub: '阳日取干合上神', chu, zhong: tianpan[jg], mo: tianpan[jg] };
    }
    const chu = mod(dayZhi + 4, 12);
    return { method: '别责', keti: '别责课', sub: '阴日取支前三合', chu, zhong: tianpan[jg], mo: tianpan[jg] };
  }

  // ---------------- 组装整盘 ----------------
  function buildChart(fp, opts = {}) {
    const dayGan = fp.day.gan, dayZhi = fp.day.zhi;
    const hourZhi = fp.hour.zhi;
    const yjZhi = fp.yuejiang.zhi;
    const shift = mod(yjZhi - hourZhi, 12);
    const tianpan = []; for (let p = 0; p < 12; p++) tianpan[p] = mod(p + shift, 12);
    const dipanOf = []; for (let b = 0; b < 12; b++) dipanOf[b] = mod(b - shift, 12);
    const jg = JIGONG[dayGan];
    const dayYang = dayGan % 2 === 0;

    const courses = buildCourses(dayGan, dayZhi, tianpan);
    const ctx = { courses, shift, dayGan, dayZhi, tianpan, dipanOf, jg, dayYang, sh: { mode: opts.shMode, start: opts.shStart } };
    const ch = faChuan(ctx);

    const tj = tianJiang(dayGan, hourZhi, shift, opts);
    const xun = xunInfo(fp.day.idx);

    // 三传数组
    let chuanZhi = [ch.chu, ch.zhong, ch.mo];
    if (ch.method !== '伏吟' && ch.method !== '返吟' && ch.method !== '昴星' && ch.method !== '别责' && ch.method !== '八专') {
      chuanZhi = [ch.chu, mod(ch.chu + shift, 12), mod(ch.chu + 2 * shift, 12)];
    }
    const chuan = chuanZhi.map((z, i) => ({
      pos: ['初传', '中传', '末传'][i],
      zhi: z,
      zhiName: ZHI[z],
      gan: xun.dungan[z],
      liuqin: liuQin(dayGan, z),
      jiang: tj.map[z],
      kong: xun.kong.includes(z),
      shang: tianpan[z], // 该支之上神
    }));

    const sike = courses.map(c => ({
      ...c,
      topName: ZHI[c.top],
      bottomName: c.isGan ? GAN[dayGan] : ZHI[c.bottom],
      bottomZhiName: ZHI[c.bottom],
      topJiang: tj.map[c.top],
      topLiuqin: liuQin(dayGan, c.top),
      topKong: xun.kong.includes(c.top),
    }));

    return {
      fp, shift, tianpan, dipanOf, courses: sike,
      sanchuan: ch, chuan,
      tianjiang: tj, xun,
      yuejiang: fp.yuejiang,
    };
  }

  return { JIGONG, WX_GAN, WX_ZHI, WX_NAMES, SHENG, KE, XING, TJ, GUI, CANGAN,
           yima, isKe, isSheng, liuQin, liuQinByWx, xunInfo, tianJiang, faChuan, buildCourses, buildChart, zeiKeList, xiangHaiCount };
})();
if (typeof module !== 'undefined') module.exports = LRLiuren;
