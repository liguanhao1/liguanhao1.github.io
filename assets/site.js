// 全站通用：导航高亮、toast、首页示例盘、专业版按钮
(function () {
  const seg = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const map = { 'index.html': 'home', '': 'home', 'paipan.html': 'paipan', 'dupan.html': 'dupan', 'guli.html': 'guli', 'fangfa.html': 'fangfa', 'pro.html': 'pro' };
  const key = map[seg] || 'home';
  document.querySelectorAll('.nav a').forEach(a => { if (a.getAttribute('data-nav') === key) a.classList.add('active'); });

  let t = null;
  function toast(msg) {
    let el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('show');
    clearTimeout(t); t = setTimeout(() => el.classList.remove('show'), 2600);
  }
  window.LRSite = { toast };

  document.querySelectorAll('[data-pro]').forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    toast('专业版筹备中：目前全部功能免费开放，上线后将在此接入微信支付。');
  }));

  // 天地盘：点按 / 回车任一宫 → 弹出释义（天将白话、旬空、神煞、地盘）
  function palaceTip(ev) {
    const g = ev.target && ev.target.closest ? ev.target.closest('.pan-svg g[data-tip]') : null;
    if (!g) return;
    if (ev.type === 'keydown' && ev.key !== 'Enter' && ev.key !== ' ') return;
    if (ev.type === 'keydown') ev.preventDefault();
    toast(g.getAttribute('data-tip') || '');
  }
  document.addEventListener('click', palaceTip);
  document.addEventListener('keydown', palaceTip);

  // 方法页目录：手机端默认折叠
  try {
    if (window.matchMedia && window.matchMedia('(max-width: 560px)').matches) {
      document.querySelectorAll('details.toc-fold').forEach(d => { d.open = false; });
    }
  } catch (e) { /* ignore */ }

  // 首页示例盘
  const hp = document.getElementById('hero-pan');
  if (hp) {
    try {
      const fp = LRAstro.fourPillars(2026, 12, 20, 10, 0, 120, true);
      const ch = LRLiuren.buildChart(fp, {});
      LRJudge.judgeChart(ch, { cat: 'general', subq: '', gender: 'm', birth: 1995, question: '' });
      hp.innerHTML = LRPan.svg(ch, fp, { maxSs: 1 });
    } catch (e) { console.error(e); }
  }
})();
