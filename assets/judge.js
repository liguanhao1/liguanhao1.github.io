// 大六壬断法：神煞、年命、类神、规则引擎
// 依据：《六壬大全》《大六壬指南》《御定六壬直指》《大六壬类集》《毕法赋》等通行口径
// 断语为规则加权，仅供文化研究/自省，不是预测。
const LRJudge = (() => {
  const A = LRAstro, L = LRLiuren;
  const { GAN, ZHI, mod } = A;
  const { WX_ZHI, WX_GAN, KE, SHENG, JIGONG } = L;

  const JI_JIANG = ['贵人', '六合', '青龙', '太常', '太阴', '天后'];
  const XIONG_JIANG = ['螣蛇', '朱雀', '勾陈', '天空', '白虎', '玄武'];
  // 天将五行（0木 1火 2土 3金 4水）
  const JIANG_WX = { '贵人': 2, '螣蛇': 1, '朱雀': 1, '六合': 0, '勾陈': 2, '青龙': 0, '天空': 2, '白虎': 3, '太常': 2, '玄武': 4, '太阴': 3, '天后': 4 };
  const JIANG_BRIEF = {
    '贵人': '官爵、诏命、福德；吉将', '螣蛇': '惊恐、怪异、口舌；凶将', '朱雀': '文书、信息、口舌词讼；凶将',
    '六合': '和合、婚姻、交易、媒妁；吉将', '勾陈': '词讼、勾连、田土；凶将', '青龙': '财喜、升迁、婚姻；吉将',
    '天空': '虚诈、不实、脱空；凶将', '白虎': '疾病、死丧、道路、血光；凶将', '太常': '印绶、衣禄、宴会；吉将',
    '玄武': '盗贼、暗昧、遗失；凶将', '太阴': '阴私、妇女、隐蔽；吉将', '天后': '妇女、婚姻、恩泽；吉将',
  };
  // 五行墓
  const MU_WX = [7, 10, 10, 1, 4]; // 木未 火戌 土戌 金丑 水辰

  const chong = z => mod(z + 6, 12);
  const liuhe = z => mod(1 - z, 12);
  const isSanhe = (a, b) => a !== b && mod(a - b, 12) % 4 === 0;

  // ---------- 神煞 ----------
  function sanheGroup(z) { return z % 4; } // 0 申子辰 1 巳酉丑 2 寅午戌 3 亥卯未

  function tianyi(monthZhi) { return mod(monthZhi + 2, 12); }   // 天医：正月辰顺行（月建+2）
  function diyi(monthZhi) { return mod(monthZhi + 8, 12); }     // 地医：天医对冲
  function tianma(monthZhi) { return mod(6 + 2 * mod(monthZhi - 2, 12), 12); } // 天马：正月午顺行六阳
  function tianzhao(monthZhi) { return mod(monthZhi + 9, 12); } // 天诏：正月亥顺行十二
  function yuepo(monthZhi) { return chong(monthZhi); }
  // 天德：寅月丁(折未)、卯月坤(申)、辰月壬(亥)、巳月辛(戌)、午月乾(亥)、未月甲(寅)、申月癸(丑)、酉月艮(寅)、戌月丙(巳)、亥月乙(辰)、子月巽(巳)、丑月庚(申)
  const TIANDE_ZHI = [7, 8, 11, 10, 11, 2, 1, 2, 5, 4, 5, 8];
  // 月德（正月巳，逆行四孟；三合旺干之禄）：申子辰→亥，巳酉丑→申，寅午戌→巳，亥卯未→寅
  const YUEDE_ZHI = [11, 8, 5, 2];
  // 日德：甲己寅 乙庚申 丙辛戊癸巳 丁壬亥
  const RIDE = [2, 8, 5, 11, 5, 2, 8, 5, 11, 5];
  // 季煞（按季节 0 春 1 夏 2 秋 3 冬）：天喜 春戌夏丑秋辰冬未；皇书 春寅夏巳秋申冬亥
  const JI_XI = [10, 1, 4, 7];
  const HUANG_SHU = [2, 5, 8, 11];

  function seasonOf(monthZhi) { // 0 春 1 夏 2 秋 3 冬
    return Math.floor(mod(monthZhi - 2, 12) / 3);
  }

  function shenshaOf(chart) {
    const fp = chart.fp;
    const dayGan = fp.day.gan, dayZhi = fp.day.zhi, monthZhi = fp.month.zhi;
    const list = [];
    const byZhi = Array.from({ length: 12 }, () => []);
    function add(name, zhis, note) {
      if (zhis == null) return;
      const arr = (Array.isArray(zhis) ? zhis : [zhis]).filter(z => z != null);
      list.push({ name, zhiNames: arr.map(z => ZHI[z]).join('、'), note: note || '' });
      for (const z of arr) byZhi[z].push({ name, note: note || '' });
    }
    const sg = sanheGroup(dayZhi), sgM = sanheGroup(monthZhi), se = seasonOf(monthZhi);
    add('驿马', L.yima(dayZhi), '驿马：主出行、迁动、走失；日支三合头冲');
    add('天马', tianma(monthZhi), '天马：主出行、迁动；月煞，正月午顺行六阳');
    add('桃花', [9, 6, 3, 0][sg], '桃花（咸池）：主情缘、酒色、喜庆；日支三合');
    add('劫煞', [5, 2, 11, 8][sg], '劫煞：凶神，主劫夺、损耗；日支三合');
    add('灾煞', [6, 3, 0, 9][sg], '灾煞：凶神，主灾病、意外；日支三合');
    add('日禄', [2, 3, 5, 6, 5, 6, 8, 9, 11, 0][dayGan], '日禄：日干之禄，主财禄、俸给');
    add('日德', RIDE[dayGan], '日德：吉神，主福泽、解厄');
    add('天医', tianyi(monthZhi), '天医：主医药、治病；正月辰顺行');
    add('地医', diyi(monthZhi), '地医：天医对冲，亦主医药');
    add('月破', yuepo(monthZhi), '月破：与月建相冲，主破散、不合');
    add('月德', YUEDE_ZHI[sgM], '月德：吉神，主福德、解厄；正月巳逆行四孟');
    add('天德', TIANDE_ZHI[mod(monthZhi - 2, 12)], '天德：吉神，主福佑、解厄');
    add('天诏', tianzhao(monthZhi), '天诏：主诏命、文书、征召；正月亥顺行十二');
    add('天喜', JI_XI[se], '天喜：吉神，主喜庆、婚姻；季煞');
    add('皇书', HUANG_SHU[se], '皇书：主诏命、文书、功名；季煞');
    add('旬丁', chart.xun.xunDing, '旬丁（丁马）：主变动、信息；旬内丁神');
    add('旬仪', chart.xun.xunYi, '旬仪：旬首支，主仪礼、贵人');
    add('旬癸', chart.xun.xunGui, '旬癸（闭口）：主闭塞、隐情');
    return { list, byZhi };
  }

  // ---------- 年命 / 行年 ----------
  function nianming(chart, inp) {
    if (!inp.birth) return null;
    const gzYear = chart.fp.year.gzYear;
    const age = gzYear - inp.birth + 1;
    const benmingZhi = mod(inp.birth - 4, 12); // 1984 甲子
    let xingnianZhi = null, xingnianGz = '';
    if (age > 0) {
      let idx;
      if (inp.gender === 'm') idx = mod(2 + (age - 1), 60);  // 男一岁丙寅顺行
      else idx = mod(8 - (age - 1), 60);                      // 女一岁壬申逆行
      xingnianZhi = idx % 12;
      xingnianGz = GAN[idx % 10] + ZHI[idx % 12];
    }
    return {
      benmingZhi,
      xingnianZhi,
      benming: ZHI[benmingZhi],
      benmingText: `${inp.birth} 年生 · 本命 ${ZHI[benmingZhi]}（年命上神 ${ZHI[chart.tianpan[benmingZhi]]}）`,
      xingnianText: xingnianZhi == null ? '' : `虚岁 ${age} · 行年 ${xingnianGz}（行年上神 ${ZHI[chart.tianpan[xingnianZhi]]}）`,
    };
  }

  // ---------- 课体断辞 ----------
  const KETI_TEXT = {
    '重审课': '重审：下贼上为用。「顺天厚载，柔顺利贞……事宜后起，祸从内生……诸般谋望，先难后成。」（《课经》）先难后成，防内患。',
    '元首课': '元首：上克下为用。「天地得位，品物咸新……用兵客胜，论讼先陈……官职首擢，柱石元勋。」（《课经》）事顺，利先举、公事、升迁。',
    '知一课': '知一（比用）：二三克贼，取与日干阴阳相比者为用。「比者为喜，不比为忧……寻人失物，近处堪求。」事有岐，择同类而从，宜近不宜远。',
    '涉害课': '涉害：涉地盘归本家，受克深者为用。「风波险恶，度涉艰难；谋为名利，多费机关；婚姻有阻，疾病难安；胎孕迟滞，行人未还。」宜见机速改。',
    '蒿矢课': '遥克·蒿矢：上神遥克日干。「始有凶势，愈久愈休；忧喜未实，文书虚谋。」虚而不实，久则休。',
    '弹射课': '遥克·弹射：日干遥克上神。「始有凶势，愈久愈休；忧喜未实，文书虚谋。」我求于彼，费力可得。',
    '昴星课': '昴星：无克无遥克。阳日「虎视转蓬」、阴日「冬蛇掩目」。「关梁闭塞，越度稽留……家居守静，方免闲忧」「访人不见，作事难成」。闭塞宜静。',
    '别责课': '别责：四课不全，无克。「谋为处正，财物不全。临兵选将，欲渡寻船。求婚别娶，胎孕多延。损而能益，事遇神仙。」事不周全，须借径外助。',
    '八专课': '八专：干支同位，四课两课。「二人同心，其利断金。阳进男喜，阴进女淫。兵资众捷，物失内寻。」事多重叠，失物内寻。',
    '伏吟课': '伏吟：天地盘相同。「伏吟呻吟……静中思动，守旧待新；静则宜，动则滞。」行人近至、失物近；动则滞。',
    '返吟课': '返吟：天地盘相冲。「高岸为谷，深谷为陵。得物乃失，败物反成……得生于外，害人自承。」反复不宁，来者思去。',
  };

  // 课体基础倾向（通用，中性占）
  const KETI_BASE = {
    '元首课': 1, '重审课': 0, '知一课': 1, '涉害课': -1, '蒿矢课': -1, '弹射课': -1,
    '昴星课': -1, '别责课': -1, '八专课': 0, '伏吟课': -1, '返吟课': -1,
  };

  // ---------- 旺相休囚死（按月建） ----------
  function wxStateOf(wx, monthZhi) {
    const mw = WX_ZHI[monthZhi];
    // 当令者旺，我生者相，生我者休，克我者囚，我克者死
    if (wx === mw) return { s: '旺', pts: 1 };
    if (SHENG[mw] === wx) return { s: '相', pts: 1 };
    if (SHENG[wx] === mw) return { s: '休', pts: -1 };
    if (KE[wx] === mw) return { s: '囚', pts: -1 };
    return { s: '死', pts: -1 };
  }

  // ---------- 判定 ----------
  function judgeChart(chart, inp) {
    chart.shensha = shenshaOf(chart);
    const fp = chart.fp;
    const dayGan = fp.day.gan, dayZhi = fp.day.zhi, monthZhi = fp.month.zhi;
    const dgWx = WX_GAN[dayGan];
    const chuan = chart.chuan;
    const chuanZhi = chuan.map(x => x.zhi);
    const tianpan = chart.tianpan;
    const jg = JIGONG[dayGan];
    const jiangMap = chart.tianjiang.map;

    const ind = [];
    const push = (pts, text, src) => { if (pts) ind.push({ pts, text, src: src || '' }); };

    // 天将 → 所乘天盘支
    const jiangBranch = {};
    for (let b = 0; b < 12; b++) jiangBranch[jiangMap[b]] = b;

    const nm = nianming(chart, inp);

    const c = {
      chart, inp, fp, dayGan, dayZhi, monthZhi, dgWx, chuan, chuanZhi, tianpan,
      jg, shift: chart.shift, jiangMap, jiangBranch,
      ganShang: tianpan[jg], zhiShang: tianpan[dayZhi],
      yj: fp.yuejiang.zhi,
      nm,
      push,
      jiangOf: z => jiangMap[z],
      wx: z => WX_ZHI[z],
      kong: z => chart.xun.kong.includes(z),
      po: z => z === yuepo(monthZhi),
      liuqin: z => L.liuQin(dayGan, z),
      inChuan: z => chuanZhi.indexOf(z),
      chuanHas: z => chuanZhi.includes(z),
      chuanCountWx: wx => chuanZhi.filter(z => WX_ZHI[z] === wx).length,
      branchesOfLq: lq => ZHI.map((_, i) => i).filter(z => L.liuQin(dayGan, z) === lq),
      state: wx => wxStateOf(wx, monthZhi),
      chong, liuhe, isSanhe,
      // 年命上神（可能 null）
      nmShang: (kind) => {
        if (!nm) return null;
        if (kind === 'benming') return tianpan[nm.benmingZhi];
        if (kind === 'xingnian') return nm.xingnianZhi == null ? null : tianpan[nm.xingnianZhi];
        return null;
      },
      yaoshen: [],
    };

    // ===== 通用规则 =====
    // 三传与日干
    for (const [i, x] of chuan.entries()) {
      const wx = WX_ZHI[x.zhi];
      if (SHENG[wx] === dgWx) push(1, `${x.pos} ${x.zhiName} 生干，事有助`);
      else if (KE[wx] === dgWx) push(-1, `${x.pos} ${x.zhiName} 克干，事有阻`);
    }
    // 三传递生 / 递克
    const cw = chuan.map(x => WX_ZHI[x.zhi]);
    if (SHENG[cw[0]] === cw[1] && SHENG[cw[1]] === cw[2] && SHENG[cw[2]] === dgWx) push(2, '三传递生日干（初生中、中生末、末生干）', '三传递生人举荐');
    if (KE[cw[0]] === cw[1] && KE[cw[1]] === cw[2] && KE[cw[2]] === dgWx) push(-2, '三传递克日干（初克中、中克末、末克干）', '三传互克众人欺');
    // 空亡
    if (c.kong(chuan[0].zhi)) push(-1, `初传 ${chuan[0].zhiName} 旬空（先无着）`);
    if (c.kong(chuan[1].zhi)) push(-1, `中传 ${chuan[1].zhiName} 旬空（事将成而中止）`);
    if (c.kong(chuan[2].zhi)) push(-2, `末传 ${chuan[2].zhiName} 旬空（终无结果）`);
    // 三传皆鬼不空
    if (cw.every(w => KE[w] === dgWx) && !chuan.some(x => c.kong(x.zhi))) push(-2, '三传皆鬼且不空', '三传克日众鬼难堪');
    // 三传三合局
    if (new Set(chuanZhi).size === 3 && chuanZhi.every(z => z % 4 === chuanZhi[0] % 4)) push(1, `三传成三合局（${chuan.map(x => x.zhiName).join('')}）`);
    // 末传归干上 / 支上
    if (chuan[2].zhi === c.ganShang || chuan[2].zhi === c.zhiShang) push(1, '末传归干上/支上（决事在末，有所归着）');
    // 干支上神关系
    {
      const gs = c.ganShang, zs = c.zhiShang;
      const gw = WX_ZHI[gs], zw = WX_ZHI[zs];
      if (gs === zs || liuhe(gs) === zs || isSanhe(gs, zs) || SHENG[gw] === zw || SHENG[zw] === gw) push(1, `干上神 ${ZHI[gs]} 与支上神 ${ZHI[zs]} 比和/生合`);
      else if (KE[gw] === zw || KE[zw] === gw) push(-1, `干上神 ${ZHI[gs]} 与支上神 ${ZHI[zs]} 相克`);
    }
    // 课体 base
    const keti = chart.sanchuan.keti;
    if (KETI_BASE[keti] !== undefined) push(KETI_BASE[keti], `课体：${keti}`);

    // ===== 分类判定 =====
    const catKey = CATS[inp.cat] ? inp.cat : 'general';
    const cat = CATS[catKey];
    cat.judge(c);

    // 汇总：倾向标签只作条文概览，不是事实预测
    const score = ind.reduce((s, x) => s + x.pts, 0);
    const posCount = ind.filter(x => x.pts > 0).length;
    const negCount = ind.filter(x => x.pts < 0).length;
    let verdict;
    if (score >= 5) verdict = '偏利';
    else if (score >= 2) verdict = '略利';
    else if (score >= -1) verdict = '平';
    else if (score >= -4) verdict = '略不利';
    else verdict = '偏不利';

    let summary = '';
    summary = cat.summary ? cat.summary(c, verdict, score, ind) : summarize(ind, verdict, score, catKey);

    return {
      catName: cat.name,
      verdict, score, posCount, negCount, indicators: ind,
      yaoshen: c.yaoshen,
      summary,
      note: cat.note || '',
      ketiText: KETI_TEXT[keti] || '',
      nianming: nm,
      methodNote: METHOD_NOTE,
    };
  }

  // ========== 公共：类神一组的基础打分 ==========
  function scoreSpirit(c, set, label, src) {
    // set: 支数组（类神集合）
    if (!set || !set.length) return;
    const inC = set.filter(z => c.inChuan(z) >= 0);
    if (inC.length) {
      c.push(2, `${label} ${inC.map(z => ZHI[z]).join('、')} 入三传`, src || '百事三传见类神');
      if (c.inChuan(inC[0]) === 0 || inC.some(z => c.inChuan(z) === 0)) c.push(1, `${label}发用（初传）`, src || '发用为用神则速');
    }
    for (const z of inC) {
      if (c.kong(z)) c.push(-2, `${label} ${ZHI[z]} 旬空`, '吉神落空，喜叶难逢');
      if (c.po(z)) c.push(-1, `${label} ${ZHI[z]} 月破`);
    }
    // 临日干上神 / 年命上神
    if (set.includes(c.ganShang)) c.push(1, `${label}临日干上神 ${ZHI[c.ganShang]}`);
    const bm = c.nmShang('benming'); if (bm != null && set.includes(bm)) c.push(1, `${label}临本命上神 ${ZHI[bm]}`);
    const xn = c.nmShang('xingnian'); if (xn != null && set.includes(xn)) c.push(1, `${label}临行年上神 ${ZHI[xn]}`);
    // 旺相休囚（取集合中第一支或入传者）
    const rep = inC.length ? inC[0] : set[0];
    const st = c.state(WX_ZHI[rep]);
    if (st.pts > 0) c.push(1, `${label} ${ZHI[rep]} ${st.s}（月建 ${ZHI[c.monthZhi]} 月）`);
    else c.push(-1, `${label} ${ZHI[rep]} ${st.s}（月建 ${ZHI[c.monthZhi]} 月）`);
    // 乘将
    const jj = c.jiangOf(rep);
    if (JI_JIANG.includes(jj)) c.push(1, `${label}乘吉将 ${jj}`);
    else if (XIONG_JIANG.includes(jj)) c.push(-1, `${label}乘凶将 ${jj}`);
    // 天将五行生克日干
    const jw = JIANG_WX[jj];
    if (jw != null) {
      if (SHENG[jw] === c.dgWx) c.push(1, `${label}所乘 ${jj}（${L.WX_NAMES[jw]}）生干`);
      else if (KE[jw] === c.dgWx) c.push(-1, `${label}所乘 ${jj}（${L.WX_NAMES[jw]}）克干`);
    }
  }

  // ========== 条文白话小结（只复述条文，不是预测） ==========
  const TAIL = {
    general: { '偏利': '条文以有利居多，可按计划推进，同时留意下列不利条文。', '略利': '条文略偏有利，留意不利条文即可。', '平': '有利与不利条文大体相抵，宜多方求证、缓行观察。', '略不利': '不利条文偏多，宜守不宜进，谋事宜缓。', '偏不利': '不利条文居多，不宜强求，暂缓为上。' },
    tianqi: { '偏利': '所问之象（雨或晴）相关条文偏有利；传统应期看水神/火神所临地盘之辰。', '略利': '所问之象相关条文略占优，应期看水神/火神所临。', '平': '雨晴之象条文相持，古法多主难定。', '略不利': '与所问相反之象的条文偏占优。', '偏不利': '与所问相反之象的条文占优。' },
    shiwu: { '偏利': '失物类条文多主可寻，可往类神所临方位寻找。', '略利': '失物类条文略偏可寻，可先从家中、近处找起。', '平': '失物类条文吉凶参半，可细看类神所临方位。', '略不利': '失物类条文偏主难寻，或已移动、被带走。', '偏不利': '失物类条文多主难回。' },
    xunren: { '偏利': '行人类条文多主有归意，不久或有音信。', '略利': '行人类条文略有归象，可稍候。', '平': '行人类条文归期未定，宜再候或托人问讯。', '略不利': '行人类条文主归迟、音信稀少。', '偏不利': '行人类条文主远滞，短期难归。' },
    chuxing: { '偏利': '出行类条文多主宜行、途中平顺。', '略利': '出行类条文略偏可行，留意前述小忌。', '平': '出行类条文可行可止，无急事宜缓。', '略不利': '出行类条文偏主不宜急行，改期较妥。', '偏不利': '出行类条文多主行程多阻，不宜急行。' },
    kaoshi: { '偏利': '考试／文书类条文多主文星得力。', '略利': '考试／文书类条文略偏有利，细节勿失。', '平': '考试／文书类条文平常，仍需用功。', '略不利': '考试／文书类条文偏主不利，文书细节多检查。', '偏不利': '考试／文书类条文多主不利，宜加倍准备或改期。' },
    qiucai: { '偏利': '求财类条文多主有利，宜进取。', '略利': '求财类条文略偏有利，防劫耗。', '平': '求财类条文财来财去，宜稳。', '略不利': '求财类条文偏主费力，防破耗。', '偏不利': '求财类条文多主不利，宜守旧。' },
    hunyin: { '偏利': '婚姻／感情类条文多主和合可成。', '略利': '婚姻／感情类条文略有希望，宜主动沟通。', '平': '婚姻／感情类条文缘分未定，顺其自然。', '略不利': '婚姻／感情类条文阻力偏多，勿急。', '偏不利': '婚姻／感情类条文多主不成或阻力大，宜缓议。' },
    jibing: { '偏利': '疾病类条文多主病势可缓，治疗顺利。', '略利': '疾病类条文偏主病轻，及时医治。', '平': '疾病类条文主病情牵延，宜认真调治。', '略不利': '疾病类条文偏主病势较重，须重视并及时就医。', '偏不利': '疾病类条文多主病势凶险，务必立即就医、遵从正规医疗。' },
    guansi: { '偏利': '官讼类条文多主我理占优，可胜或调解得利。', '略利': '官讼类条文略有优势，宜和解了事。', '平': '官讼类条文胜负未分，宜调解。', '略不利': '官讼类条文偏主对方占优，宜守。', '偏不利': '官讼类条文多主不利，宜尽早和解并咨询执业律师。' },
    jianren: { '偏利': '见人类条文多主对方愿见，约见可成。', '略利': '见人类条文大致可见，守约即可。', '平': '见人类条文见与不见两可，宜确认。', '略不利': '见人类条文偏主对方推托。', '偏不利': '见人类条文多主不见，改约为宜。' },
  };

  function summarize(ind, v, s, catKey) {
    const fmt = x => x.text.replace(/^课体：/, '课体·');
    const posAll = ind.filter(x => x.pts > 0).sort((a, b) => b.pts - a.pts);
    const negAll = ind.filter(x => x.pts < 0).sort((a, b) => a.pts - b.pts);
    const pos = posAll.slice(0, 3).map(fmt);
    const neg = negAll.slice(0, 3).map(fmt);
    const t = (TAIL[catKey] && TAIL[catKey][v]) || '';
    const a = pos.length ? `有利条文：${pos.join('；')}${posAll.length > 3 ? ' 等 ' + posAll.length + ' 条' : ''}` : '有利条文：无';
    const b = neg.length ? `不利条文：${neg.join('；')}${negAll.length > 3 ? ' 等 ' + negAll.length + ' 条' : ''}` : '不利条文：无';
    const cav = catKey === 'jibing' ? '（以上为术数条文加权，不是诊断，务必遵从正规医疗。）' : '';
    return `【条文小结】有利 ${posAll.length} 条、不利 ${negAll.length} 条（加权净分 ${s > 0 ? '+' : ''}${s}；倾向「${v}」仅为条文概览，不是预测）。` + a + '。' + b + '。' + t + cav;
  }

  // ========== 十类占事 ==========
  const CATS = {
    general: {
      name: '综合／其他',
      judge(c) {},
    },

    tianqi: {
      name: '天气（晴雨）',
      judge(c) {
        const rain = (c.inp.subq || '雨') !== '晴';
        const sign = rain ? 1 : -1;
        const water = [11, 0], fire = [6, 5]; // 亥子 / 巳午
        const wIn = c.chuanZhi.filter(z => water.includes(z));
        const fIn = c.chuanZhi.filter(z => fire.includes(z));
        c.yaoshen.push('问' + (rain ? '雨' : '晴') + '：水神 亥子（主雨）／火神 巳午（主晴）；兼看玄武太阴天后（雨）、螣蛇朱雀（晴）');
        if (wIn.length) c.push(sign * 1, `水神 ${wIn.map(z => ZHI[z]).join('、')} 入传（主雨）`, rain ? '' : '问晴则此为主雨之象');
        if (fIn.length) c.push(-sign * 1, `火神 ${fIn.map(z => ZHI[z]).join('、')} 入传（主晴）`);
        for (const z of water) if (c.kong(z)) c.push(sign * -1, `水神 ${ZHI[z]} 空亡（水空主晴）`);
        for (const z of fire) if (c.kong(z)) c.push(sign * 1, `火神 ${ZHI[z]} 空亡（火空主雨）`);
        // 三传 水上火下 / 火上水下
        const wi = c.chuanZhi.findIndex(z => water.includes(z));
        const fi = c.chuanZhi.findIndex(z => fire.includes(z));
        if (wi >= 0 && fi >= 0) {
          if (wi < fi) c.push(sign * 1, '三传水上火下（主雨）');
          else c.push(-sign * 1, '三传火上水下（主晴）');
        }
        // 三传 金水多 → 雨；火土多 → 晴
        const cntWx = wx => c.chuanCountWx(wx);
        const rainy = cntWx(4) + cntWx(3); // 水金
        const sunny = cntWx(1) + cntWx(2); // 火土
        if (rainy > sunny) c.push(sign * 1, `三传金水多（${rainy} vs ${sunny}）主雨`);
        else if (sunny > rainy) c.push(-sign * 1, `三传火土多（${sunny} vs ${rainy}）主晴`);
        // 纯阴 / 纯阳
        const allYin = c.chuanZhi.every(z => z % 2 === 1);
        const allYang = c.chuanZhi.every(z => z % 2 === 0);
        if (allYin) c.push(sign * 1, '三传纯阴（主雨）');
        if (allYang) c.push(-sign * 1, '三传纯阳（主晴）');
        // 传克日 / 日克传
        const dgWx = c.dgWx;
        const chuanKeDay = c.chuanZhi.some(z => KE[WX_ZHI[z]] === dgWx);
        const dayKeChuan = c.chuanZhi.some(z => KE[dgWx] === WX_ZHI[z]);
        if (chuanKeDay && !dayKeChuan) c.push(sign * 1, '传克日（主雨）');
        if (dayKeChuan && !chuanKeDay) c.push(-sign * 1, '日克传（主晴）');
        // 初传天将
        const j0 = c.jiangOf(c.chuan[0].zhi);
        if (['玄武', '太阴', '天后'].includes(j0)) c.push(sign * 1, `初传乘 ${j0}（阴雨之将）`);
        if (['螣蛇', '朱雀'].includes(j0)) c.push(-sign * 1, `初传乘 ${j0}（晴燥之将）`);
      },
    },

    shiwu: {
      name: '失物',
      judge(c) {
        const sub = c.inp.subq || '一般';
        let spirit = null, label = '失物类神';
        const map = { '首饰': 9, '车': 3, '木器': 2, '文书': 4 };
        if (sub === '首饰') { spirit = [9]; label = '类神酉（金银首饰）'; }
        else if (sub === '车') { spirit = [3]; label = '类神卯（舟车）'; }
        else if (sub === '木器') { spirit = [2]; label = '类神寅（木器桌凳）'; }
        else if (sub === '文书') { spirit = c.branchesOfLq('父母'); label = '文书类神（父母爻）'; }
        else if (sub === '衣物') { spirit = [c.jiangBranch['太常']]; label = '类神太常所乘'; }
        else { spirit = c.branchesOfLq('妻财'); label = '财爻'; }
        c.yaoshen.push(`${label}：${spirit.map(z => ZHI[z]).join('、')}；玄武（盗）所乘：${ZHI[c.jiangBranch['玄武']]}`);
        scoreSpirit(c, spirit, label, '类神见三传');
        // 财物主看财爻
        if (sub !== '一般' && sub !== '钱财' && sub !== '其他') scoreSpirit(c, c.branchesOfLq('妻财'), '财爻');
        // 玄武
        const xuanwu = c.jiangBranch['玄武'];
        const xwIn = c.chuanZhi.includes(xuanwu);
        if (spirit.includes(xuanwu)) c.push(-2, `类神乘玄武 ${ZHI[xuanwu]}（被人盗去）`, '类神乘玄武，为人盗去');
        if (xwIn) c.push(-1, `玄武 ${ZHI[xuanwu]} 入传`);
        // 日上神制玄武
        const gsWx = WX_ZHI[c.ganShang], xwWx = WX_ZHI[xuanwu];
        if (KE[gsWx] === xwWx) c.push(1, `日上神 ${ZHI[c.ganShang]} 克玄武所乘 ${ZHI[xuanwu]}（可获）`);
        // 勾陈制玄武
        const gouchen = c.jiangBranch['勾陈'];
        if (KE[WX_ZHI[gouchen]] === xwWx) c.push(1, '勾陈制玄武（可破）');
        // 类神在支上两课 / 干上两课
        const shang4 = [c.chart.courses[0].top, c.chart.courses[1].top, c.chart.courses[2].top, c.chart.courses[3].top];
        const inZhi2 = spirit.some(z => z === shang4[2] || z === shang4[3]);
        const inGan2 = spirit.some(z => z === shang4[0] || z === shang4[1]);
        if (inZhi2) c.push(1, '类神在支上两课（物在家中/近处）', '类神在支上两课，物在家中');
        else if (inGan2) c.push(-1, '类神在干上两课（物在外）');
        // 类神发用/中/末 迟速
        const ic = c.inChuan(spirit[0]);
        if (spirit.some(z => c.inChuan(z) === 1)) c.push(0, '类神在中期（得之稍迟）');
        if (spirit.some(z => c.inChuan(z) === 2)) c.push(-1, '类神在末传（得之很迟）');
        // 贵人顺行且玄武不见（不见于三传四课上神）
        const xwSeen = c.chuanZhi.includes(xuanwu) || shang4.includes(xuanwu);
        if (c.chart.tianjiang.shun && !xwSeen) c.push(1, '贵人顺行、玄武不见（乃遗失，非盗）');
      },
    },

    xunren: {
      name: '寻人',
      judge(c) {
        const sub = c.inp.subq || '其他';
        let lq = '兄弟';
        if (sub === '父母') lq = '父母';
        else if (sub === '子女') lq = '子孙';
        else if (sub === '配偶') lq = (c.inp.gender === 'm') ? '妻财' : '官鬼';
        const spirit = c.branchesOfLq(lq);
        c.yaoshen.push(`行人类神（${lq}爻）：${spirit.map(z => ZHI[z]).join('、')}；驿马 ${ZHI[L.yima(c.dayZhi)]}`);
        scoreSpirit(c, spirit, '行人');
        const ma = L.yima(c.dayZhi);
        if (c.chuanHas(ma)) c.push(2, `驿马 ${ZHI[ma]} 入传（有动象）`);
        if (c.kong(ma)) c.push(-2, '驿马旬空（马空不行）');
        // 三传逆 → 归
        const dz = [mod(c.chuanZhi[1] - c.chuanZhi[0], 12), mod(c.chuanZhi[2] - c.chuanZhi[1], 12)];
        if (dz[0] === 11 && dz[1] === 11) c.push(1, '三传皆逆（主归）');
        if (c.chuan[2].zhi === c.zhiShang) c.push(1, '末传归支上（归象）');
        if (c.chuan[2].zhi === MU_WX[c.dgWx]) c.push(1, '末传为日墓（归象）');
        if (ketiIs(c, '返吟课')) c.push(-1, '返吟课（来者思去，主不来）');
        // 行年 / 本命
        if (c.nm) {
          if (c.chuanZhi.includes(c.tianpan[c.nm.benmingZhi])) c.push(1, '行人本命上神入传');
        }
      },
    },

    chuxing: {
      name: '出行',
      judge(c) {
        c.yaoshen.push(`日上神（行者）${ZHI[c.ganShang]}；辰上神（目的地）${ZHI[c.zhiShang]}；驿马 ${ZHI[L.yima(c.dayZhi)]}`);
        const ma = L.yima(c.dayZhi);
        if (c.chuanHas(ma)) c.push(2, `驿马 ${ZHI[ma]} 入传`);
        if (c.kong(ma)) c.push(-2, '驿马旬空（马空不行）');
        if (c.chuanHas(MU_WX[c.dgWx])) c.push(-2, '日墓发用（不行）');
        if (ketiIs(c, '伏吟课') && !c.chuanHas(ma)) c.push(-2, '伏吟无丁马（静守之象）');
        // 辰上克日上
        const gw = WX_ZHI[c.ganShang], zw = WX_ZHI[c.zhiShang];
        if (KE[zw] === gw) c.push(-1, '辰上神克日上神（去而不利）');
        if (SHENG[zw] === gw) c.push(1, '辰上神生日上神（彼处有益）');
        // 日上/辰上神乘吉将
        if (JI_JIANG.includes(c.jiangOf(c.ganShang))) c.push(1, `日上神乘吉将 ${c.jiangOf(c.ganShang)}`);
        if (JI_JIANG.includes(c.jiangOf(c.zhiShang))) c.push(1, `辰上神乘吉将 ${c.jiangOf(c.zhiShang)}`);
        // 游子 / 斩关
        if (c.chuanZhi.every(z => WX_ZHI[z] === 2)) c.push(1, '三传皆土（游子课之象，利出行）');
        const kui = 10, gang = 4; // 魁戌 罡辰
        if (c.chuanZhi.includes(kui) || c.chuanZhi.includes(gang)) c.push(1, '魁罡入传（斩关之象，利行）');
        // 虎蛇作鬼
        for (const x of c.chuan) {
          if ((x.jiang === '白虎' || x.jiang === '螣蛇') && KE[WX_ZHI[x.zhi]] === c.dgWx) c.push(-2, `${x.pos} ${x.zhiName} 乘 ${x.jiang} 克干（途中有险）`);
        }
        // 三传阳 / 阴
        if (c.chuanZhi.every(z => z % 2 === 0)) c.push(1, '三传纯阳（宜动）');
        if (c.chuanZhi.every(z => z % 2 === 1)) c.push(-1, '三传纯阴（宜守）');
      },
    },

    kaoshi: {
      name: '考试／文书',
      judge(c) {
        const gongming = c.inp.subq === '功名';
        const fumu = c.branchesOfLq('父母'), guangui = c.branchesOfLq('官鬼');
        c.yaoshen.push(`文书＝父母爻 ${fumu.map(z => ZHI[z]).join('、')}；功名＝官鬼爻 ${guangui.map(z => ZHI[z]).join('、')}；朱雀所乘 ${ZHI[c.jiangBranch['朱雀']]}`);
        scoreSpirit(c, fumu, '父母（文书）');
        // 幕贵：昼占看夜贵、夜占看昼贵
        const isDay = c.chart.tianjiang.isDay;
        const muGui = L.GUI[c.dayGan][isDay ? 1 : 0];
        const muGuiVis = c.chuanZhi.includes(muGui) || c.ganShang === muGui || (c.nm && (c.tianpan[c.nm.benmingZhi] === muGui));
        if (muGuiVis) c.push(2, `幕贵 ${ZHI[muGui]} 见课传/临干（帘幕贵人高甲第）`, '毕法赋·帘幕贵人高甲第');
        // 朱雀
        const zhuque = c.jiangBranch['朱雀'];
        if (c.chuanHas(zhuque)) {
          if (c.kong(zhuque)) c.push(-2, `朱雀 ${ZHI[zhuque]} 空亡（文章不利）`);
          else c.push(1, `朱雀 ${ZHI[zhuque]} 入传（文字显）`);
          const dz = c.chart.dipanOf[zhuque];
          if ([11, 0].includes(zhuque) || [11, 0].includes(dz)) c.push(-1, '朱雀乘亥子（投江，文字不畅）');
          if ([8, 9].includes(dz) || [8, 9].includes(zhuque)) c.push(-1, '朱雀临申酉（克战）');
        }
        if (c.kong(zhuque)) c.push(-2, '朱雀旬空');
        // 官鬼 polarity
        if (c.chuanZhi.some(z => guangui.includes(z))) {
          if (gongming) c.push(1, '官鬼入传（功名：会试殿试重官鬼）');
          else c.push(-1, '官鬼入传（学试省试专重文书，官鬼克我）');
        }
        // 印绶禄马
        if (c.chuanHas(MU_WX[c.dgWx])) c.push(-1, '墓神入传（文章晦）');
        if (c.jiangOf(c.chuan[0].zhi) === '天空') c.push(-1, '天空发用（虚文）');
        if (c.chuan.filter(x => c.kong(x.zhi)).length >= 2) c.push(-1, '三传多空（卷疏失）');
        // 日德发用 / 天驿二马 / 天魁 / 太常
        const lu = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0][c.dayGan];
        if (c.chuanHas(lu)) c.push(1, `日禄 ${ZHI[lu]} 入传`);
        if (c.chuanHas(10)) c.push(1, '天魁戌入传（印绶）');
      },
    },

    qiucai: {
      name: '求财',
      judge(c) {
        const cai = c.branchesOfLq('妻财');
        const caiWx = (() => { for (let w = 0; w < 5; w++) if (KE[c.dgWx] === w) return w; })();
        c.yaoshen.push(`财爻（日干所克，${L.WX_NAMES[caiWx]}）：${cai.map(z => ZHI[z]).join('、')}；青龙所乘 ${ZHI[c.jiangBranch['青龙']]}`);
        scoreSpirit(c, cai, '财爻');
        // 青龙
        const ql = c.jiangBranch['青龙'];
        const qlJiang = c.jiangOf(ql);
        if (c.chuanHas(ql)) {
          if (c.kong(ql)) c.push(-2, `青龙 ${ZHI[ql]} 空亡`);
          else if ([8, 9].includes(ql)) c.push(-1, `青龙乘 ${ZHI[ql]}（折足）`);
          else c.push(1, `青龙 ${ZHI[ql]} 入传`);
        }
        if (ql === c.ganShang || ql === c.zhiShang) c.push(1, '青龙临日辰（财喜）');
        // 子孙（财源）、兄弟（劫财）
        if (c.chuanZhi.some(z => c.liuqin(z) === '子孙')) c.push(1, '子孙入传（财源）');
        if (c.chuanZhi.some(z => c.liuqin(z) === '兄弟')) c.push(-1, '兄弟入传（劫财）');
        // 三传皆财 / 财多化鬼
        if (c.chuanZhi.every(z => c.liuqin(z) === '妻财')) c.push(-2, '三传皆财（财多化鬼，防长上灾）', '三传俱作日之财，得此须知长上灾');
        // 三传成财局
        if (new Set(c.chuanZhi).size === 3 && c.chuanZhi.every(z => z % 4 === c.chuanZhi[0] % 4) && WX_ZHI[c.chuanZhi[0]] === caiWx) c.push(1, '三传合成财局');
        // 日克三传 / 日生三传
        const dgWx = c.dgWx;
        if (c.chuanZhi.every(z => KE[dgWx] === WX_ZHI[z])) c.push(1, '日克三传（求财可羡）');
        if (c.chuanZhi.every(z => SHENG[dgWx] === WX_ZHI[z])) c.push(-1, '日生三传（财源耗）');
      },
    },

    hunyin: {
      name: '婚姻／感情',
      judge(c) {
        const male = c.inp.gender === 'm';
        const dui = male ? c.branchesOfLq('妻财') : c.branchesOfLq('官鬼');
        const duiLabel = male ? '妻财（男占妻）' : '官鬼（女占夫）';
        c.yaoshen.push(`${duiLabel}：${dui.map(z => ZHI[z]).join('、')}；天后所乘 ${ZHI[c.jiangBranch['天后']]}；六合所乘 ${ZHI[c.jiangBranch['六合']]}`);
        scoreSpirit(c, dui, duiLabel);
        // 干支上神生合/刑冲克
        const gw = WX_ZHI[c.ganShang], zw = WX_ZHI[c.zhiShang];
        if (c.ganShang === c.zhiShang || liuhe(c.ganShang) === c.zhiShang || isSanhe(c.ganShang, c.zhiShang) || SHENG[gw] === zw || SHENG[zw] === gw)
          c.push(1, `干上神 ${ZHI[c.ganShang]} 与支上神 ${ZHI[c.zhiShang]} 生合（婚易成）`);
        else if (KE[gw] === zw || KE[zw] === gw) c.push(-2, '干支上神相克（朝夕背）', '干支刑克朝夕背');
        // 龙后
        const long = c.jiangBranch['青龙'], hou = c.jiangBranch['天后'], he = c.jiangBranch['六合'];
        if (c.chuanHas(long) || c.chuanHas(hou)) c.push(1, '龙/后入传（婚姻吉将）');
        if (c.chuanHas(he)) c.push(1, '六合入传（媒人得力）');
        // 六合临孟仲季
        const heDipan = c.chart.dipanOf[he];
        if ([1, 4, 7, 10].includes(heDipan)) c.push(1, '六合临季（媒言实）');
        else if ([2, 5, 8, 11].includes(heDipan)) c.push(-1, '六合临孟（媒言虚）');
        // 后合乘卯酉 / 玄武
        if ((c.chuanZhi.includes(3) || c.chuanZhi.includes(9)) && (c.jiangOf(3) === '六合' || c.jiangOf(3) === '天后' || c.jiangOf(9) === '六合' || c.jiangOf(9) === '天后'))
          c.push(-2, '后合乘卯酉（私合之象）');
        // 财生鬼
        for (const x of c.chuan) {
          if (c.liuqin(x.zhi) === '妻财' && c.chuan.some(y => c.liuqin(y.zhi) === '官鬼')) { c.push(-1, '传见财生鬼之象'); break; }
        }
        // 三传三合/六合
        const cz = c.chuanZhi;
        if ((liuhe(cz[0]) === cz[1] || liuhe(cz[1]) === cz[2] || liuhe(cz[0]) === cz[2]) || (isSanhe(cz[0], cz[1]) && isSanhe(cz[1], cz[2]))) c.push(1, '三传三合/六合');
        // 年命
        if (c.nm && c.nm.xingnianZhi != null) {
          const xnShang = c.tianpan[c.nm.xingnianZhi];
          c.push(0, `行年上神 ${ZHI[xnShang]}（合婚兼看年命）`);
        }
      },
    },

    jibing: {
      name: '疾病',
      judge(c) {
        const gui = c.branchesOfLq('官鬼'), zi = c.branchesOfLq('子孙');
        c.yaoshen.push(`病＝官鬼爻 ${gui.map(z => ZHI[z]).join('、')}；医＝子孙爻 ${zi.map(z => ZHI[z]).join('、')}；天医 ${ZHI[tianyi(c.monthZhi)]}`);
        // 日上神克辰上神 吉；辰上神克日上神 凶
        const gw = WX_ZHI[c.ganShang], zw = WX_ZHI[c.zhiShang];
        if (KE[gw] === zw) c.push(1, `日上神 ${ZHI[c.ganShang]} 克辰上神 ${ZHI[c.zhiShang]}（日上神克辰吉）`);
        if (KE[zw] === gw) c.push(-2, `辰上神 ${ZHI[c.zhiShang]} 克日上神 ${ZHI[c.ganShang]}（辰上神克日凶）`);
        // 虎鬼
        for (const x of c.chuan) {
          if (x.jiang === '白虎' && KE[WX_ZHI[x.zhi]] === c.dgWx) c.push(-3, `${x.pos} ${x.zhiName} 乘白虎克干（虎鬼最凶）`, '病症之源寻虎鬼');
          else if (KE[WX_ZHI[x.zhi]] === c.dgWx) c.push(-2, `${x.pos} ${x.zhiName} 官鬼克干（病症）`);
        }
        // 三传皆鬼
        if (c.chuanZhi.every(z => KE[WX_ZHI[z]] === c.dgWx) && !c.chuan.some(x => c.kong(x.zhi))) c.push(-3, '三传皆鬼不空');
        // 子孙 / 天医 制鬼
        if (c.chuanZhi.some(z => c.liuqin(z) === '子孙')) c.push(2, '子孙入传（福德解厄，医药可治）', '福德加临名解厄');
        const ty = tianyi(c.monthZhi), dy = diyi(c.monthZhi);
        if (c.chuanHas(ty) || c.chuanHas(dy)) c.push(2, `天医/地医 ${ZHI[ty]}、${ZHI[dy]} 入传（有医）`);
        if (c.kong(ty) && c.kong(dy)) c.push(-1, '天医地医皆空');
        // 白虎状态
        const baihu = c.jiangBranch['白虎'];
        if (c.kong(baihu)) c.push(1, '白虎空亡（病势减）');
        if (c.chuanZhi.every(z => c.liuqin(z) === '子孙')) c.push(-1, '三传皆子孙（虚脱，乱投医）');
        // 年命
        if (c.nm) {
          const bm = c.nmShang('benming');
          if (KE[WX_ZHI[bm]] === c.dgWx) c.push(-1, '本命上神克干（病临身）');
        }
      },
    },

    guansi: {
      name: '官讼',
      judge(c) {
        c.yaoshen.push(`官鬼 ${c.branchesOfLq('官鬼').map(z => ZHI[z]).join('、')}；勾陈所乘 ${ZHI[c.jiangBranch['勾陈']]}；朱雀所乘 ${ZHI[c.jiangBranch['朱雀']]}`);
        const dgWx = c.dgWx;
        const gou = c.jiangBranch['勾陈'], que = c.jiangBranch['朱雀'];
        for (const [nm, b] of [['勾陈', gou], ['朱雀', que]]) {
          if (KE[WX_ZHI[b]] === dgWx) c.push(-2, `${nm} ${ZHI[b]} 克日（理难伸雪）`, '朱勾克日莫兴词');
          if (SHENG[WX_ZHI[b]] === dgWx) c.push(1, `${nm} ${ZHI[b]} 生日干（勘官昭雪）`);
        }
        if (KE[dgWx] === WX_ZHI[gou]) c.push(2, `日干克勾陈 ${ZHI[gou]}（讼得理伸）`);
        // 官鬼克日
        if (c.chuanZhi.some(z => KE[WX_ZHI[z]] === dgWx)) c.push(-2, '官鬼入传克干（我方受制）');
        // 子孙制鬼 / 父母化官
        if (c.chuanZhi.some(z => c.liuqin(z) === '子孙')) c.push(1, '子孙入传制鬼（有救）');
        if (c.chuanZhi.some(z => c.liuqin(z) === '父母')) c.push(1, '父母入传化官（祸无伤）');
        // 太岁贵人
        const gui = c.chart.tianjiang.gui;
        if (c.chuanHas(gui) || c.ganShang === gui) c.push(2, '贵人临课传/日上（作恩星，罪轻）');
        // 白虎同勾陈克日
        for (const x of c.chuan) if (x.jiang === '白虎' && KE[WX_ZHI[x.zhi]] === dgWx) c.push(-2, '白虎入传克日（刑戮之象）');
        // 日上神 vs 支上神
        const gw = WX_ZHI[c.ganShang], zw = WX_ZHI[c.zhiShang];
        if (KE[gw] === zw) c.push(1, '日上神克支上神（我胜）');
        if (KE[zw] === gw) c.push(-1, '支上神克日上神（彼胜）');
        // 发用克日/克支
        const chu = c.chuan[0].zhi;
        if (KE[WX_ZHI[chu]] === dgWx) c.push(-1, '发用克日（客败）');
        if (KE[WX_ZHI[chu]] === WX_ZHI[c.dayZhi]) c.push(1, '发用克支（主败）');
        // 末传冲鬼
        const guiZ = c.chuanZhi.find(z => KE[WX_ZHI[z]] === dgWx);
        if (guiZ != null && chong(c.chuan[2].zhi) === guiZ) c.push(1, '末传冲鬼（讼有散期）', '末传冲处定散期');
      },
    },

    jianren: {
      name: '见人／约见',
      judge(c) {
        c.yaoshen.push(`我＝干上神 ${ZHI[c.ganShang]}；彼＝支上神 ${ZHI[c.zhiShang]}；天乙所乘 ${ZHI[c.chart.tianjiang.gui]}`);
        // 天乙所乘神 生合/刑冲克日干
        const gui = c.chart.tianjiang.gui;
        const gw = WX_ZHI[gui];
        if (SHENG[gw] === c.dgWx || gw === c.dgWx) c.push(2, `天乙所乘 ${ZHI[gui]} 生合日干（喜见必会）`);
        else if (KE[gw] === c.dgWx) c.push(-2, `天乙所乘 ${ZHI[gui]} 克日干（不见）`);
        else if (SHENG[c.dgWx] === gw) c.push(1, '天乙所乘神受日干之生');
        // 干上 / 支上
        const gWx = WX_ZHI[c.ganShang], zWx = WX_ZHI[c.zhiShang];
        if (SHENG[zWx] === gWx || liuhe(c.zhiShang) === c.ganShang || c.zhiShang === c.ganShang) c.push(1, '辰上神生日上神/比合（相见喜）');
        if (KE[zWx] === gWx) c.push(-2, '辰上神克日上神（对方克我，不见或见之无益）');
        if (SHENG[gWx] === zWx) c.push(0, '日上神生辰上神（见之无益）');
        // 空亡 / 天空 / 玄武
        for (const [nm, z] of [['干上神', c.ganShang], ['支上神', c.zhiShang]]) {
          if (c.kong(z)) c.push(-2, `${nm} ${ZHI[z]} 空亡（不见）`);
          const jj = c.jiangOf(z);
          if (jj === '天空' || jj === '玄武') c.push(-2, `${nm}乘 ${jj}（虚而不见）`);
        }
        // 天罡加孟仲季
        const gangDipan = c.chart.dipanOf[4]; // 天盘辰落地盘
        if ([2, 5, 8, 11].includes(gangDipan)) c.push(1, `天罡加孟（${ZHI[gangDipan]}，在家见且亲）`);
        else if ([1, 4, 7, 10].includes(gangDipan)) c.push(-2, `天罡加季（${ZHI[gangDipan]}，在外不得见）`);
        // 昴星 / 伏吟
        if (ketiIs(c, '昴星课') || ketiIs(c, '伏吟课')) c.push(-2, `${c.chart.sanchuan.keti}（主人藏匿，访人不见）`);
      },
    },
  };

  function ketiIs(c, k) { return c.chart.sanchuan.keti === k; }

  const METHOD_NOTE = [
    '【起盘口径】公历→真太阳时（经度差＋均时差）；日界 23:00 子初换日；年柱以立春、月柱以节、月将以中气换将（节气时刻用高精度表，1899–2101）；月将加时布天盘。',
    '【四课三传】日干寄宫取干上神；先看伏吟、返吟；常课依序：贼克（重审/元首；先下贼上，后上克下）→比用（知一）→涉害→八专（干支同位两课，论克不论遥）→遥克（蒿矢/弹射）→昴星（四课全）→别责（三课不备）。',
    '【涉害】默认《六壬大全》课经古法：自所临地盘支顺行至本家（终点不计），按「地盘支本气＋寄宫干」逐项计；下贼上数克上神者，上克下数上神所克者；深者发用，相等则临孟见机→临仲察微→复等缀瑕（阳日取干上神、阴日取支上神）。默认「不含起临位」（《六壬大全》课经算例：丑加卯一重、亥加丑五重、午加庚二重、戌加子一重；《六壬断案》原书同此）；可切「含起临位」（《御定六壬直指》《大六壬探原》表；探原 60 日表可解析处与此口径全中）；另可切《指南》法「只取孟仲季」。三种口径的 720 课已与参考实现枚举对拍一致：起点两口径 6 课三传不同，默认对指南法 17 课不同（含起点对指南法 23 课不同）。',
    '【伏吟】有克取克；无克阳日自任（干上神）、阴日自信（支上神）；中末依刑。自刑发用则中传取「颠倒日辰」（初传为干上取支上，反之取干上）；中传自刑、或中传之刑回到初传（子卯互刑）则末传取冲。',
    '【其他】八专日无克不取遥克（论克不论遥），阳日干上神顺数三神、阴日第四课上神逆数三神；别责阳日取干合寄宫之上神，阴日取支三合前一位本支（支+4）；昴星阳日取地盘酉上神、阴日取天盘酉下神；返吟无克（丑未日）取驿马发用，中支上神、末干上神。',
    '【贵人天将】甲戊庚牛羊、乙己鼠猴乡、丙丁猪鸡位、壬癸兔蛇藏、六辛逢马虎；昼贵用卯至申、夜贵用酉至寅；贵人临地盘亥子丑寅卯辰顺布，巳午未申酉戌逆布。',
    '【断法】按《御定六壬直指》《大六壬指南》《六壬大全》《毕法赋》《大六壬类集》条文作规则加权，仅得倾向，不可当结论；有分歧处（涉害孟仲、天医起法、昼夜分界、行年起法等）已择通行一说。',
    '【参考】《六壬大全》(四库本)、《大六壬指南》(陈公献)、《御定六壬直指》、《大六壬类集》、《毕法赋》、《六壬粹言》。',
  ].join('\n');

  return { judgeChart, shenshaOf, nianming, wxStateOf, KETI_TEXT, CATS, JI_JIANG, XIONG_JIANG, JIANG_WX, JIANG_BRIEF, tianyi, diyi, tianma, yuepo, METHOD_NOTE };
})();
if (typeof module !== 'undefined') module.exports = LRJudge;
