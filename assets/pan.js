// 圆形天地盘（十二宫）SVG 渲染，供排盘页与首页共用
(function () {
  const ZHI = LRAstro.ZHI;
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  // 子在下、午在上（南上北下），顺时针布十二支
  function svg(chart, fp, opts) {
    opts = opts || {};
    const cx = 320, cy = 320, R = 206, W = 104, H = 110;
    const kong = chart.xun.kong;
    const sikeTops = new Set((chart.courses || []).map(c => c.top));
    const ssByZhi = chart.shensha && chart.shensha.byZhi ? chart.shensha.byZhi : null;
    const brief = (typeof LRJudge !== 'undefined' && LRJudge.JIANG_BRIEF) ? LRJudge.JIANG_BRIEF : {};
    let cells = '';
    for (let i = 0; i < 12; i++) {
      const a = (90 + 30 * i) * Math.PI / 180;
      const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      const t = chart.tianpan[i];
      const j = chart.tianjiang.map[t];
      const dg = chart.xun.dungan[t];
      const isKong = kong.includes(t);
      const ssList = ssByZhi && ssByZhi[t] ? ssByZhi[t] : [];
      const ssArr = ssList.map(z => z.name);
      const ss = ssArr.slice(0, opts.maxSs == null ? 2 : opts.maxSs).join(' ');
      const isSike = sikeTops.has(t);
      const mark = isSike ? ' mark' : '';
      const tips = [];
      if (j) tips.push(`天将 ${j}${brief[j] ? '：' + brief[j] : ''}`);
      tips.push(`天盘 ${ZHI[t]}${dg ? '（遁干 ' + dg + '）' : ''}${isKong ? ' · 旬空' : ''}`);
      if (isSike) tips.push('四课上神');
      if (ssList.length) tips.push('神煞 ' + ssList.map(z => z.note || z.name).join('；'));
      tips.push(`地盘 ${ZHI[i]}`);
      const tip = tips.join(' ｜ ');
      cells += `<g class="pal-g" data-tip="${esc(tip)}" tabindex="0" role="button" aria-label="${esc(tip)}">
      <title>${esc(tip)}</title>
      <rect class="pal${mark}" x="${(x - W / 2).toFixed(1)}" y="${(y - H / 2).toFixed(1)}" width="${W}" height="${H}" rx="12"/>
      ${isSike ? `<text class="t-mark" x="${(x - W / 2 + 8).toFixed(1)}" y="${(y - H / 2 + 15).toFixed(1)}" text-anchor="start">课</text>` : ''}
      <text class="t-jiang" x="${x.toFixed(1)}" y="${(y - 32).toFixed(1)}" text-anchor="middle">${esc(j || '')}</text>
      <text class="t-gz${isKong ? ' t-kong' : ''}" x="${x.toFixed(1)}" y="${(y + 2).toFixed(1)}" text-anchor="middle">${dg ? `<tspan class="t-gan">${dg}</tspan>` : ''}${ZHI[t]}${isKong ? '<tspan class="t-gan t-kong" dx="2">空</tspan>' : ''}</text>
      <text class="t-ss" x="${x.toFixed(1)}" y="${(y + 21).toFixed(1)}" text-anchor="middle">${esc(ss)}</text>
      <text class="t-di" x="${x.toFixed(1)}" y="${(y + 39).toFixed(1)}" text-anchor="middle">地盘 ${ZHI[i]}</text>
    </g>`;
    }
    const keti = chart.sanchuan && chart.sanchuan.keti ? chart.sanchuan.keti : '';
    const center = `<circle class="disk" cx="${cx}" cy="${cy}" r="112"/>
    <text class="t-c" x="${cx}" y="${cy - 64}" text-anchor="middle">四 柱</text>
    <text class="t-gz" x="${cx}" y="${cy - 30}" text-anchor="middle" style="font-size:21px">${fp.year.gz} ${fp.month.gz}</text>
    <text class="t-gz" x="${cx}" y="${cy + 2}" text-anchor="middle" style="font-size:21px">${fp.day.gz} ${fp.hour.gz}</text>
    <text class="t-jiang" x="${cx}" y="${cy + 32}" text-anchor="middle">${esc(fp.yuejiang && fp.yuejiang.label || '')}</text>
    <text class="t-keti" x="${cx}" y="${cy + 60}" text-anchor="middle">${esc(keti)}</text>`;
    const rings = `<circle class="ring" cx="${cx}" cy="${cy}" r="292"/>
    <circle class="ring dash" cx="${cx}" cy="${cy}" r="130"/>
    <circle class="ring" cx="${cx}" cy="${cy}" r="112"/>`;
    const pillars = `${fp.year.gz}年 ${fp.month.gz}月 ${fp.day.gz}日 ${fp.hour.gz}时`;
    const yjLabel = fp.yuejiang && fp.yuejiang.label ? fp.yuejiang.label : '';
    const aria = `大六壬天地盘：${pillars}${yjLabel ? '，' + yjLabel : ''}${keti ? '，' + keti : ''}`;
    return `<svg class="pan-svg" viewBox="0 0 640 640" role="img" aria-label="${esc(aria)}"><g>${rings}</g>${cells}${center}</svg>`;
  }
  window.LRPan = { svg };
})();
