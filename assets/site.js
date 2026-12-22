// 全站通用：导航高亮、toast、宫位释义浮层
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

  // 天地盘：点按 / 回车任一宫 → 常驻释义浮层（可选中复制；点别处、按 Esc 或滚动关闭）
  let pop = null, popG = null;
  function closeTip() { if (pop) { pop.remove(); pop = null; popG = null; } }
  function showTip(g) {
    if (popG === g) { closeTip(); return; }
    closeTip();
    popG = g;
    pop = document.createElement('div');
    pop.className = 'tip-pop';
    pop.setAttribute('role', 'note');
    pop.textContent = g.getAttribute('data-tip') || '';
    document.body.appendChild(pop);
    const r = g.getBoundingClientRect();
    const w = pop.offsetWidth, h = pop.offsetHeight;
    const x = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 8));
    const y = r.top - h - 8 > 8 ? r.top - h - 8 : Math.max(8, Math.min(r.bottom + 8, innerHeight - h - 8));
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
  }
  document.addEventListener('click', ev => {
    if (ev.target.closest && ev.target.closest('.tip-pop')) return; // 浮层内选中文字不关闭
    const g = ev.target.closest ? ev.target.closest('.pan-svg g[data-tip]') : null;
    if (g) showTip(g); else closeTip();
  });
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') { closeTip(); return; }
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    const g = ev.target.closest ? ev.target.closest('.pan-svg g[data-tip]') : null;
    if (!g) return;
    ev.preventDefault();
    showTip(g);
  });
  document.addEventListener('scroll', closeTip, { capture: true, passive: true });
  addEventListener('resize', closeTip);

  // 方法页目录：手机端默认折叠
  try {
    if (window.matchMedia && window.matchMedia('(max-width: 560px)').matches) {
      document.querySelectorAll('details.toc-fold').forEach(d => { d.open = false; });
    }
  } catch (e) { /* ignore */ }
})();
