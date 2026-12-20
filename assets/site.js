// 全站通用：导航高亮、toast、首页示例盘、专业版按钮
(function () {
  const seg = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const map = { 'index.html': 'home', '': 'home', 'paipan.html': 'paipan', 'guli.html': 'guli', 'fangfa.html': 'fangfa', 'pro.html': 'pro' };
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

  // 首页示例盘
  const hp = document.getElementById('hero-pan');
  if (hp) {
    try {
      const fp = LRAstro.fourPillars(2026, 12, 20, 10, 0, 120, true);
      const ch = LRLiuren.buildChart(fp, {});
      LRJudge.judgeChart(ch, { cat: 'general', subq: '', gender: 'm', birth: 1995, question: '' });
      hp.innerHTML = LRPan.svg(ch, fp);
    } catch (e) { console.error(e); }
  }
})();
