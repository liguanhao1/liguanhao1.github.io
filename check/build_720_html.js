// 生成 720 课对拍表网页版 720.html（配合 cmp720.js / out_720.csv）
// 用法：node check/build_720_html.js
const fs = require('fs');
const path = require('path');
const LR = require(path.join(__dirname, '..', 'assets', 'liuren.js'));
const sim = require(path.join(__dirname, 'sim720.json'));
const ZHI = '子丑寅卯辰巳午未申酉戌亥';
const GAN = '甲乙丙丁戊己庚辛壬癸';

const COMBOS = [
  { tag: 'exc', label: '默认（不含起临位）', opts: { shMode: 'depth', shStart: 'exclude' } },
  { tag: 'inc', label: '含起临位', opts: { shMode: 'depth', shStart: 'include' } },
  { tag: 'znj', label: '《指南》法', opts: { shMode: 'znj', shStart: 'exclude' } },
];

function ketiText(ch) {
  const s = ch.sanchuan;
  return s.keti + (s.sub ? '（' + s.sub + '）' : '');
}
function esc(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

const rows = [];
let bad = 0;
for (let di = 0; di < 60; di++) {
  const day = GAN[di % 10] + ZHI[di % 12];
  for (let off = 0; off < 12; off++) {
    const fp = { day: { gan: di % 10, zhi: di % 12, idx: di, gz: day }, hour: { zhi: 0 }, yuejiang: { zhi: off } };
    const r = { no: rows.length + 1, di, off, day, yj: ZHI[off], cells: {} };
    for (const c of COMBOS) {
      const ch = LR.buildChart(fp, c.opts);
      const san = ch.chuan.map(x => x.zhiName).join('');
      const ref = sim[c.tag][di * 12 + off];
      const ok = san === ref.split('|')[0];
      if (!ok) bad++;
      r.cells[c.tag] = { san, keti: ketiText(ch), sub: ch.sanchuan.sub || '', ref, ok };
    }
    rows.push(r);
  }
}

const trs = rows.map(r => {
  const cell = tag => {
    const c = r.cells[tag];
    return `<td>${c.san} <span class="muted">· ${esc(c.keti)}</span>${c.ok ? '' : ' <b class="bad">✗</b>'}</td>`;
  };
  const allOk = r.cells.exc.ok && r.cells.inc.ok && r.cells.znj.ok;
  return `<tr><td>${r.no}</td><td>${r.day}</td><td>${r.yj}</td><td>子</td>${cell('exc')}${cell('inc')}${cell('znj')}<td>${allOk ? '✓ 3/3' : '✗'}</td></tr>`;
}).join('\n');

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#9c3a29">
<title>720 课对拍表 · 大六壬排盘占断</title>
<meta name="description" content="大六壬 60 日 × 12 相对天地盘共 720 课，本程序与独立 Python 第二实现在三种涉害口径下的逐条对拍表。">
<link rel="canonical" href="https://liguanhao1.github.io/check/720.html">
<meta property="og:type" content="website">
<meta property="og:site_name" content="大六壬排盘占断">
<meta property="og:locale" content="zh_CN">
<meta property="og:title" content="720 课对拍表 · 大六壬排盘占断">
<meta property="og:description" content="大六壬 60 日 × 12 相对天地盘共 720 课，本程序与独立 Python 第二实现在三种涉害口径下的逐条对拍表。">
<meta property="og:url" content="https://liguanhao1.github.io/check/720.html">
<meta property="og:image" content="https://liguanhao1.github.io/assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="大六壬排盘占断：示例天地盘与站名">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://liguanhao1.github.io/assets/og.png">
<link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" sizes="180x180" href="../assets/apple-touch-icon.png">
<link rel="stylesheet" href="../assets/style.css">
<style>
  .tbl-wrap { overflow-x: auto; }
  table.p720 { border-collapse: collapse; width: 100%; font-size: 13px; background: var(--card); }
  table.p720 th, table.p720 td { border: 1px solid var(--line); padding: 4px 8px; white-space: nowrap; text-align: left; }
  table.p720 th { background: #f1e9d8; position: sticky; top: 0; }
  table.p720 tr:nth-child(12n+1) td { border-top: 2px solid var(--line-2); }
  .bad { color: var(--bad); }
  .lead { color: var(--muted); font-size: 14px; max-width: 62em; }
</style>
</head>
<body>
<header class="site-head">
  <div class="wrap">
    <a class="brand" href="../index.html" title="大六壬排盘占断"><span class="seal" aria-hidden="true">壬</span><span><b>大六壬</b><small> 排盘占断</small></span></a>
    <nav class="nav">
      <a href="../index.html">首页</a>
      <a href="../paipan.html">排盘</a>
      <a href="../dupan.html">读盘</a>
      <a href="../guli.html">古例</a>
      <a href="../fangfa.html">方法</a>
      <a href="../pro.html">专业版</a>
    </nav>
  </div>
</header>
<main class="wrap">
  <div class="page-head">
    <div class="eyebrow">校验数据</div>
    <h1 class="page-title">720 课对拍表</h1>
    <p class="lead">枚举方式：60 日（甲子 … 癸亥）× 12 相对天地盘（占时固定子时，月将遍历十二支；相对盘 0＝伏吟、6＝返吟）。每格为本程序 <code>assets/liuren.js</code> 的三传与课体；三种口径均与独立 Python 第二实现（<a href="lr_sim.py">lr_sim.py</a> → <a href="sim720.json">sim720.json</a>）逐条比对，${bad ? `<b class="bad">有 ${bad} 处不一致</b>` : '720 × 3 全部一致'}。脚本：<a href="cmp720.js">cmp720.js</a> · 数据：<a href="out_720.csv">out_720.csv</a> · 说明：<a href="README.md">README.md</a> · 口径：<a href="../fangfa.html#jiaoyan">方法 · 校验记录</a></p>
  </div>
  <div class="card">
    <div class="tbl-wrap">
      <table class="p720">
        <thead><tr><th>#</th><th>日干支</th><th>月将</th><th>占时</th><th>默认（不含起临位）</th><th>含起临位</th><th>《指南》法</th><th>对拍</th></tr></thead>
        <tbody>
${trs}
        </tbody>
      </table>
    </div>
  </div>
</main>
<footer class="site-foot">
  <div class="wrap">
    <div>本页由 <code>node check/build_720_html.js</code> 生成；对拍 <code>node check/cmp720.js</code>；表格数据另见 <code>check/out_720.csv</code>。</div>
    <div><a href="../index.html">首页</a> · <a href="../paipan.html">排盘</a> · <a href="../dupan.html">读盘</a> · <a href="../fangfa.html">方法与口径</a> · <a href="https://github.com/liguanhao1/liguanhao1.github.io/issues">反馈 / 纠错</a> · <a href="https://github.com/liguanhao1/liguanhao1.github.io">源码仓库</a></div>
  </div>
</footer>
<script src="../assets/site.js"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(__dirname, '720.html'), html, 'utf8');
console.log('720.html rows', rows.length, 'mismatch', bad);
