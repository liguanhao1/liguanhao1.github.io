// 排盘页界面逻辑（网站版）
(function () {
  const $ = id => document.getElementById(id);
  const ZHI = LRAstro.ZHI, GAN = LRAstro.GAN;
  let current = null;

  const pad2 = n => String(n).padStart(2, '0');

  function setNow() {
    const d = new Date();
    $('date').value = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    $('time').value = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }
  setNow();

  $('nowBtn').addEventListener('click', () => { setNow(); $('form').requestSubmit(); });
  $('printBtn').addEventListener('click', () => window.print());
  $('adv').addEventListener('change', () => { $('advbox').style.display = $('adv').checked ? '' : 'none'; });

  const SUBQ_OPTS = {
    tianqi: [['雨', '问雨'], ['晴', '问晴']],
    shiwu: [['一般', '一般失物'], ['钱财', '钱财'], ['衣物', '衣物'], ['文书', '文书'], ['首饰', '金银首饰'], ['车', '舟车'], ['木器', '木器'], ['其他', '其他']],
    xunren: [['其他', '所寻：不限'], ['父母', '父母'], ['配偶', '配偶'], ['子女', '子女'], ['兄弟朋友', '兄弟朋友']],
    kaoshi: [['一般', '一般考试／文书'], ['功名', '功名（会试殿试类）']],
  };
  function updateSubq() {
    const opts = SUBQ_OPTS[$('cat').value];
    const sel = $('subq'), lab = $('subqLabel');
    if (!opts) { lab.style.display = 'none'; sel.innerHTML = ''; return; }
    sel.innerHTML = opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    lab.style.display = '';
  }
  $('cat').addEventListener('change', updateSubq);
  updateSubq();

  // 城市 → 经度 快捷选择；手动改经度时反查城市
  function syncCityFromLon() {
    const sel = $('city'); if (!sel) return;
    const v = String(parseFloat($('lon').value));
    const hit = [...sel.options].find(o => o.value === v);
    sel.value = hit ? hit.value : 'custom';
  }
  if ($('city')) {
    $('city').addEventListener('change', () => {
      const v = $('city').value;
      if (v && v !== 'custom') $('lon').value = v;
      else if ($('adv')) { $('adv').checked = true; $('advbox').style.display = ''; $('lon').focus(); }
    });
    $('lon').addEventListener('input', syncCityFromLon);
    syncCityFromLon();
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function readForm() {
    const [y, m, d] = $('date').value.split('-').map(Number);
    const [hh, mm] = $('time').value.split(':').map(Number);
    const birthStr = $('birth').value.trim();
    return {
      y, m, d, hh, mm,
      lon: parseFloat($('lon').value) || 120,
      useTST: $('useTST').checked,
      gender: $('gender').value,
      birth: birthStr ? parseInt(birthStr, 10) : null,
      cat: $('cat').value,
      subq: $('subq').value || '',
      question: $('question').value.trim(),
      guirenStyle: $('guirenStyle').value,
      shMode: $('shMode').value,
      shStart: $('shStart').value,
    };
  }

  function compute(inp) {
    const fp = LRAstro.fourPillars(inp.y, inp.m, inp.d, inp.hh, inp.mm, inp.lon, inp.useTST);
    const chart = LRLiuren.buildChart(fp, { guirenStyle: inp.guirenStyle, shMode: inp.shMode, shStart: inp.shStart });
    const jd = LRJudge.judgeChart(chart, inp);
    return { inp, fp, chart, jd };
  }

  // ---------- 渲染 ----------
  function renderHead(r) {
    const { inp, fp, chart } = r;
    const tst = fp.tst;
    const tstStr = `${tst.y}-${pad2(tst.m)}-${pad2(tst.d)} ${pad2(tst.h)}:${pad2(tst.min)}`;
    const offset = tst.offsetMin != null ? tst.offsetMin : (inp.lon - 120) * 4;
    const tj = chart.tianjiang;
    const P = [['年柱', fp.year.gz, ''], ['月柱', fp.month.gz, ''], ['日柱', fp.day.gz, ' day'], ['时柱', fp.hour.gz, '']]
      .map(([l, gz, c]) => `<div class="pillar${c}"><div class="lab">${l}</div><div class="gz">${gz}</div></div>`).join('');
    const F = [];
    F.push(`<div><b>北京时间</b><span>${inp.y}-${pad2(inp.m)}-${pad2(inp.d)} ${pad2(inp.hh)}:${pad2(inp.mm)}</span></div>`);
    if (inp.useTST) F.push(`<div><b>真太阳时</b><span>${tstStr} <span class="muted small">（经度 ${inp.lon}°E；校正 ${offset >= 0 ? '+' : ''}${offset.toFixed(1)} 分，其中均时差 ${tst.eot != null ? tst.eot.toFixed(1) : '—'} 分）</span></span></div>`);
    else F.push(`<div><b>真太阳时</b><span class="muted">未启用（按北京时间直接起课）</span></div>`);
    F.push(`<div><b>占时</b><span>${ZHI[fp.hour.zhi]}时（时柱 ${fp.hour.gz}）</span></div>`);
    F.push(`<div><b>月将</b><span>${fp.yuejiang.label} · 月建 ${fp.month.gz.slice(1)}月</span></div>`);
    F.push(`<div><b>旬</b><span>${chart.xun.xunName} · 旬空 ${chart.xun.kong.map(z => ZHI[z]).join('、')}</span></div>`);
    F.push(`<div><b>贵人</b><span>${tj.isDay ? '昼贵' : '夜贵'} ${ZHI[tj.gui]} · 贵人临地盘 ${ZHI[tj.linDipan]} · ${tj.shun ? '顺布' : '逆布'}</span></div>`);
    if (inp.question) F.push(`<div><b>所问</b><span>${esc(inp.question)}</span></div>`);
    F.push(`<div><b>占类</b><span>${esc(r.jd.catName || inp.cat)}${inp.subq ? ' · ' + esc(inp.subq) : ''}</span></div>`);
    return `<div class="pillars">${P}</div><div class="facts">${F.join('')}</div>`;
  }

  function renderPan(r) {
    const { chart, fp } = r;
    return `<div class="pan-tools no-print"><button type="button" class="btn sm" data-pan-zoom aria-pressed="false">放大查看</button><button type="button" class="btn sm" data-pan-png>导出盘面图片</button><span class="muted small">手机上可左右滑动或横屏查看；点按任一宫看天将释义</span></div>
      <div class="pan-wrap">${LRPan.svg(chart, fp)}</div>
      <div class="pan-legend">外圈为地盘十二支（子在下方、午在上方）｜ 每宫自上而下：天将 · 遁干+天盘支 · 神煞 · 地盘 ｜ <span style="color:var(--cinnabar)">朱框＋左上角「课」字</span> = 四课上神 ｜ <span style="color:var(--bad)">「空」字</span> = 旬空 ｜ 点按任一宫看天将白话释义</div>`;
  }

  function renderSike(r) {
    const c = r.chart.courses;
    const names = ['一课 · 干阳', '二课 · 干阴', '三课 · 支阳', '四课 · 支阴'];
    return `<div class="sike-grid">` + c.map((x, i) => `<div class="sike-col">
        <div class="cap">${names[i]}</div>
        <div class="jiang">${esc(x.topJiang || '')}</div>
        <div class="top">${x.topName}${x.topKong ? ' <span class="kong small">空</span>' : ''}</div>
        <div class="lq">${esc(x.topLiuqin)}</div>
        <div class="hr"></div>
        <div class="bottom${x.isGan ? ' gan' : ''}">${x.isGan ? x.bottomName : x.bottomName}</div>
      </div>`).join('') + `</div>`;
  }

  function renderChuan(r) {
    const ch = r.chart.chuan;
    const sc = r.chart.sanchuan;
    const nodes = ch.map((x, i) => `<div class="chuan-node">
        <div class="pos">${x.pos}</div>
        <div class="zhi">${x.gan ? `<span class="gan">${x.gan}</span>` : ''}${x.zhiName}${x.kong ? ' <span class="kong small">空</span>' : ''}</div>
        <div class="meta"><span>${esc(x.jiang || '')}</span><span>${esc(x.liuqin)}</span><span>上神 ${x.shang != null ? ZHI[x.shang] : '—'}</span></div>
      </div>${i < 2 ? '<div class="chuan-arrow">→</div>' : ''}`).join('');
    const extra = sc.detail ? `<details><summary>涉害计数明细（${esc(sc.sub || '')}）</summary><div class="small">${sc.detail.map(d => `${ZHI[d.top]}临${ZHI[d.bottom]}：涉害 ${d.cnt} 重（${d.detail.join('、') || '无'}）`).join('<br>')}</div></details>` : '';
    return `<div class="chuan-flow">${nodes}</div>
      <div class="keti-box"><div class="kname">${esc(sc.keti)} <span class="ksub">${esc(sc.method)} · ${esc(sc.sub || '')}</span></div>
      ${r.jd.ketiText ? `<p>${esc(r.jd.ketiText)}</p>` : ''}</div>${extra}`;
  }

  function renderJudge(r) {
    const jd = r.jd;
    const lv = ['偏不利', '略不利', '平', '略利', '偏利'];
    const bar = `<div class="vbar">${lv.map(v => `<span class="${v === jd.verdict ? 'on' : ''}">${v}</span>`).join('')}</div>`;
    const pos = jd.indicators.filter(it => it.pts > 0).sort((a, b) => b.pts - a.pts);
    const neg = jd.indicators.filter(it => it.pts < 0).sort((a, b) => a.pts - b.pts);
    const item = it => {
      const sign = it.pts > 0 ? '+' : '';
      return `<li><span class="pts ${it.pts > 0 ? 'good' : 'bad'}">${sign}${it.pts}</span><span>${esc(it.text)}${it.src ? ` <span class="src">〔${esc(it.src)}〕</span>` : ''}</span></li>`;
    };
    const ys = (jd.yaoshen || []).map(x => `<li class="chip">${esc(x)}</li>`).join('');
    return `<div class="verdict-band">
        <span class="v-tag">条文倾向</span>
        <span class="v-label v-${esc(jd.verdict)}">${esc(jd.verdict)}</span>
        <span class="v-count"><b>${pos.length}</b> 条有利 ｜ <b>${neg.length}</b> 条不利</span>
        <span class="v-score">条文加权净分 ${jd.score > 0 ? '+' : ''}${jd.score} · 规则引擎，不是预测</span>${bar}
      </div>
      ${jd.summary ? `<div class="summary-box">${esc(jd.summary)}</div>` : ''}
      ${ys ? `<h3>类神</h3><ul class="chips">${ys}</ul>` : ''}
      <div class="ind-cols">
        <div class="ind-col"><h3>有利条文（${pos.length}）</h3><ul class="ind-list">${pos.map(item).join('') || '<li class="muted">无</li>'}</ul></div>
        <div class="ind-col"><h3>不利条文（${neg.length}）</h3><ul class="ind-list">${neg.map(item).join('') || '<li class="muted">无</li>'}</ul></div>
      </div>
      <p class="judge-note-line">注：以上为规则引擎按古籍条文机械加权的条文对照，不是事实预测，不构成医疗、法律、投资等决策依据。</p>
      ${jd.note ? `<details><summary>断法说明 / 出处</summary><div class="small">${jd.note}</div></details>` : ''}`;
  }

  function renderExtras(r) {
    const parts = [];
    const nm = r.jd.nianming;
    if (nm) {
      parts.push(`<div class="facts" style="margin-bottom:10px"><div><b>本命</b><span>${esc(nm.benmingText || '')}</span></div>${nm.xingnianText ? `<div><b>行年</b><span>${esc(nm.xingnianText)}</span></div>` : ''}</div>`);
    }
    if (r.chart.shensha && r.chart.shensha.list && r.chart.shensha.list.length) {
      const list = r.chart.shensha.list;
      parts.push(`<ul class="chips">${list.map(x => `<li class="chip" title="${esc(x.note || '')}">${esc(x.name)} · ${esc(x.zhiNames)}</li>`).join('')}</ul>`);
      parts.push(`<details class="ss-legend"><summary>神煞释义（${list.length} 项，含白话说明）</summary><ul class="ss-legend-list">${list.map(x => `<li><b>${esc(x.name)}</b>（${esc(x.zhiNames)}）<span class="muted">${esc(x.note || '')}</span></li>`).join('')}</ul></details>`);
    }
    parts.push(`<details><summary>方法说明（口径 / 出处）</summary><div class="small">${(r.jd.methodNote || '').replace(/\n/g, '<br>')}</div></details>`);
    return parts.join('');
  }

  function render(r) {
    const out = $('out');
    const secs = [];
    let n = 0;
    const add = (title, html) => { secs.push(`<section class="card res-sec"><h2><span class="no">${++n}</span>${title}</h2>${html}</section>`); };
    add('起课信息', renderHead(r));
    add('天地盘', renderPan(r));
    add('四课', renderSike(r));
    add('三传与课体', renderChuan(r));
    add('条文对照与白话小结 <span class="ksub" style="font:400 12.5px var(--font-sans);color:var(--muted)">规则引擎 · 非预测</span>', renderJudge(r));
    const ex = renderExtras(r);
    if (ex) add('年命 · 神煞 · 出处', ex);
    out.innerHTML = secs.join('');
  }

  // ---------- 文本版（复制用） ----------
  function buildText(r) {
    const { inp, fp, chart, jd } = r;
    const L = [];
    L.push('【大六壬排盘】');
    L.push(`北京时间：${inp.y}-${pad2(inp.m)}-${pad2(inp.d)} ${pad2(inp.hh)}:${pad2(inp.mm)}  经度 ${inp.lon}°E${inp.useTST ? '（已作真太阳时校正）' : '（未用真太阳时）'}`);
    if (inp.useTST) L.push(`真太阳时：${fp.tst.y}-${pad2(fp.tst.m)}-${pad2(fp.tst.d)} ${pad2(fp.tst.h)}:${pad2(fp.tst.min)}`);
    L.push(`四柱：${fp.year.gz} ${fp.month.gz} ${fp.day.gz} ${fp.hour.gz}`);
    L.push(`月将：${fp.yuejiang.label}；月建：${fp.month.gz.slice(1)}月；旬：${chart.xun.xunName}；旬空：${chart.xun.kong.map(z => ZHI[z]).join('')}`);
    L.push('');
    L.push('天地盘（地盘→天盘·天将·遁干）：');
    L.push(ZHI.map((z, i) => `${z}→${ZHI[chart.tianpan[i]]}(${chart.tianjiang.map[chart.tianpan[i]]}${chart.xun.dungan[chart.tianpan[i]] ? '·' + chart.xun.dungan[chart.tianpan[i]] : ''}${chart.xun.kong.includes(chart.tianpan[i]) ? '·空' : ''})`).join('  '));
    L.push('');
    L.push('四课：' + chart.courses.map((c, i) => `${['一', '二', '三', '四'][i]}课 ${c.topName}${c.topKong ? '(空)' : ''}/${c.bottomName}(${c.topJiang})`).join('  '));
    L.push(`三传：${chart.chuan.map(x => `${x.pos} ${x.gan || ''}${x.zhiName}(${x.jiang} ${x.liuqin}${x.kong ? ' 空' : ''})`).join(' → ')}`);
    L.push(`课体：${chart.sanchuan.keti}（${chart.sanchuan.method}·${chart.sanchuan.sub || ''}）`);
    L.push('');
    L.push(`【条文对照 · ${jd.catName}】条文倾向：${jd.verdict}（有利 ${jd.posCount} 条 / 不利 ${jd.negCount} 条；加权净分 ${jd.score > 0 ? '+' : ''}${jd.score}；规则引擎，不是预测）`);
    if (jd.summary) L.push(jd.summary);
    (jd.yaoshen || []).forEach(x => L.push('类神：' + x));
    L.push('有利条文：');
    (jd.indicators || []).filter(it => it.pts > 0).forEach(it => L.push(`  +${it.pts}  ${it.text}${it.src ? '〔' + it.src + '〕' : ''}`));
    L.push('不利条文：');
    (jd.indicators || []).filter(it => it.pts < 0).forEach(it => L.push(`  ${it.pts}  ${it.text}${it.src ? '〔' + it.src + '〕' : ''}`));
    if (jd.nianming) L.push('年命：' + (jd.nianming.benmingText || '') + (jd.nianming.xingnianText ? '；' + jd.nianming.xingnianText : ''));
    L.push('');
    L.push('（传统术数文化整理，仅供自省，不构成决策依据）');
    return L.join('\n');
  }

  $('copyBtn').addEventListener('click', async () => {
    if (!current) { if (window.LRSite) LRSite.toast('先起课，再复制结果'); return; }
    const txt = buildText(current);
    try {
      await navigator.clipboard.writeText(txt);
      $('copyBtn').textContent = '已复制';
      setTimeout(() => $('copyBtn').textContent = '复制文本结果', 1200);
    } catch (e) {
      $('txt').style.display = 'block';
      $('txt').textContent = txt;
      const range = document.createRange();
      range.selectNodeContents($('txt'));
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      document.execCommand('copy');
      $('copyBtn').textContent = '已复制（选中文本亦可 Ctrl+C）';
      setTimeout(() => $('copyBtn').textContent = '复制文本结果', 1500);
    }
  });

  function run(opts) {
    try {
      const inp = readForm();
      if (!inp.y || isNaN(inp.y)) return;
      const r = compute(inp);
      current = r;
      render(r);
      if (!opts || opts.scroll !== false) {
        const anchor = $('res-anchor') || $('out');
        anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch (err) {
      console.error(err);
      $('out').innerHTML = `<section class="card res-sec"><h2><span class="no">!</span>起课失败</h2>
        <p>请检查输入：日期是否在 1900–2100 年之间、时间是否填全、经度是否在 -180 到 180 之间；确认后再点一次「起课」。</p>
        <details><summary class="small">技术细节（反馈时可附上）</summary><pre class="small">${esc(String(err && err.stack || err))}</pre></details>
      </section>`;
    }
  }
  $('form').addEventListener('submit', ev => { ev.preventDefault(); run(); syncUrl(); });

  // 天地盘：放大 / 恢复、导出 PNG（结果区每次起课会重绘，用事件委托）
  $('out').addEventListener('click', ev => {
    if (!ev.target.closest) return;
    if (ev.target.closest('[data-pan-png]')) { exportPanPng(); return; }
    const btn = ev.target.closest('[data-pan-zoom]');
    if (!btn) return;
    const sec = btn.closest('.res-sec');
    const wrap = sec && sec.querySelector('.pan-wrap');
    if (!wrap) return;
    const on = wrap.classList.toggle('zoom');
    btn.textContent = on ? '恢复大小' : '放大查看';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });

  // ---------- 本课可分享 / 可复现：把当前一课写进地址栏 ----------
  const URL_FIELDS = ['date', 'time', 'lon', 'cat', 'subq', 'gender', 'birth', 'question', 'guirenStyle', 'shMode', 'shStart'];
  const URL_CHECKS = ['useTST', 'adv'];
  const PREF_FIELDS = ['lon', 'gender', 'birth', 'guirenStyle', 'shMode', 'shStart'];

  function buildQuery() {
    const q = new URLSearchParams();
    URL_FIELDS.forEach(k => { const el = $(k); if (el && el.value !== '') q.set(k, el.value); });
    URL_CHECKS.forEach(k => { const el = $(k); if (el && el.checked) q.set(k, '1'); });
    return q.toString();
  }
  function syncUrl() {
    const qs = buildQuery();
    try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '')); } catch (e) { /* file:// 等不允许改写地址栏的环境，忽略 */ }
  }
  function restoreFromUrl() {
    const q = new URLSearchParams(location.search);
    if (!q.get('date') || !q.get('time')) return false;
    const catEl = $('cat');
    if (q.get('cat') && [...catEl.options].some(o => o.value === q.get('cat'))) { catEl.value = q.get('cat'); updateSubq(); }
    URL_FIELDS.forEach(k => { const el = $(k); if (el && q.get(k) != null) el.value = q.get(k); });
    URL_CHECKS.forEach(k => { const el = $(k); if (el) el.checked = q.get(k) === '1'; });
    $('advbox').style.display = $('adv').checked ? '' : 'none';
    syncCityFromLon();
    return true;
  }

  // 没带参数时用 localStorage 记住常改的偏好（URL 参数优先）
  const LS_KEY = 'lr-prefs-v1';
  function loadPrefs() {
    try {
      const p = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      PREF_FIELDS.forEach(k => { const el = $(k); if (el && p[k] != null && p[k] !== '') el.value = p[k]; });
      syncCityFromLon();
    } catch (e) { /* 隐私模式等 localStorage 不可用时忽略 */ }
  }
  function savePrefs() {
    try {
      const p = {};
      PREF_FIELDS.forEach(k => { const el = $(k); if (el) p[k] = el.value; });
      localStorage.setItem(LS_KEY, JSON.stringify(p));
    } catch (e) { /* ignore */ }
  }
  $('form').addEventListener('change', savePrefs);

  const linkBtn = $('linkBtn');
  if (linkBtn) linkBtn.addEventListener('click', async () => {
    if (!current) { if (window.LRSite) LRSite.toast('先起课，再复制链接'); return; }
    syncUrl();
    const qs = buildQuery();
    const url = location.href.split(/[?#]/)[0] + (qs ? '?' + qs : '');
    try {
      await navigator.clipboard.writeText(url);
      if (window.LRSite) LRSite.toast('本课链接已复制：对方打开就是这一课');
    } catch (e) {
      if (window.LRSite) LRSite.toast('复制失败，请直接复制地址栏');
    }
  });

  // ---------- 天地盘导出图片（SVG → canvas → PNG） ----------
  function exportPanPng() {
    const svg = $('out').querySelector('.pan-svg');
    if (!svg || !current) { if (window.LRSite) LRSite.toast('先起课，再导出图片'); return; }
    // 把 CSS 变量/类算出的最终样式内联进克隆，导出的图才带颜色
    const clone = svg.cloneNode(true);
    const PROPS = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'fill-opacity', 'stroke-opacity', 'font-family', 'font-size', 'font-weight', 'font-style', 'letter-spacing'];
    const inline = (src, dst) => { const cs = getComputedStyle(src); dst.style.cssText = PROPS.map(p => p + ':' + cs.getPropertyValue(p)).join(';'); };
    inline(svg, clone);
    const srcEls = svg.querySelectorAll('*'), dstEls = clone.querySelectorAll('*');
    for (let i = 0; i < srcEls.length; i++) inline(srcEls[i], dstEls[i]);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', '1280'); clone.setAttribute('height', '1280');
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 1280;
      const c2 = cv.getContext('2d');
      c2.fillStyle = getComputedStyle(document.body).backgroundColor || '#f4eee1';
      c2.fillRect(0, 0, 1280, 1280);
      c2.drawImage(img, 0, 0, 1280, 1280);
      cv.toBlob(blob => {
        if (!blob) { if (window.LRSite) LRSite.toast('生成图片失败，可改用「打印 / 存 PDF」'); return; }
        const { fp } = current;
        const a = document.createElement('a');
        a.download = `大六壬-${fp.day.gz}日-${fp.hour.gz}时-${fp.yuejiang.label}.png`;
        a.href = URL.createObjectURL(blob);
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        if (window.LRSite) LRSite.toast('盘面图片已导出（1280×1280 PNG）');
      }, 'image/png');
    };
    img.onerror = () => { if (window.LRSite) LRSite.toast('生成图片失败，可改用「打印 / 存 PDF」'); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
  }

  // 一个示例：直接看完整结果
  function fillDemo() {
    $('date').value = '2026-12-20';
    $('time').value = '10:00';
    $('lon').value = '120';
    syncCityFromLon();
    $('useTST').checked = true;
    $('gender').value = 'm';
    $('birth').value = '1995';
    $('cat').value = 'shiwu';
    updateSubq();
    $('subq').value = '一般';
    $('question').value = '示例：钥匙不见了';
    $('adv').checked = false;
    $('advbox').style.display = 'none';
    $('guirenStyle').value = 'standard';
    $('shMode').value = 'depth';
    $('shStart').value = 'exclude';
  }
  const demoBtn = $('demoBtn');
  if (demoBtn) demoBtn.addEventListener('click', () => { fillDemo(); $('form').requestSubmit(); });
  try {
    const q = new URLSearchParams(location.search);
    if (q.get('demo')) setTimeout(() => { fillDemo(); $('form').requestSubmit(); }, 60);
    else if (restoreFromUrl()) run({ scroll: false });
    else loadPrefs();
  } catch (e) { /* ignore */ }
})();
