/**
 * 移动端优化 v2（2026-12-13）
 *  - 底部导航（玻璃胶囊，5 项）
 *  - 首屏信息玻璃卡（文章/分类/标签统计，压在头图底边）
 *  - 返回顶部按钮
 *  - 右滑返回上一页
 * 兼容 PJAX 无刷新跳转。
 *
 * v2 修复：旧版用 document.body.insertBefore(bar, header.nextSibling)，
 * 而 #header-outer 实际嵌在 #header 里，不是 body 的直接子节点 →
 * NotFoundError → 底部导航/返回顶部/右滑返回全部静默失效。
 * 现在统一 appendChild 到 body，位置交给 CSS（bottom 固定）。
 */
;(function () {
  'use strict';

  // 底栏 5 项（手机屏宽有限，8 项会挤成一团）
  var TAB_ITEMS = [
    { label: '首页', url: '/', icon: '🏠' },
    { label: '搜索', url: '/tags/', icon: '🔎' },
    { label: '学习', url: '/categories/学习/', icon: '📚' },
    { label: '日常', url: '/categories/日常/', icon: '📝' },
    { label: '工具箱', url: '/tools/', icon: '🧰' }
  ];

  function isMobile() {
    return window.innerWidth <= 767;
  }

  function currentPath() {
    return window.location.pathname.replace(/\/+$/, '');
  }

  /* ---------------- 底部导航 ---------------- */
  function buildTabBar() {
    if (!isMobile()) return;
    var old = document.getElementById('mobile-tab-bar');
    if (old) old.remove();

    var bar = document.createElement('nav');
    bar.id = 'mobile-tab-bar';
    bar.setAttribute('aria-label', '底部导航');

    var path = currentPath();

    TAB_ITEMS.forEach(function (item) {
      var a = document.createElement('a');
      a.className = 'tab-item';
      a.href = item.url;

      var target = item.url.replace(/\/+$/, '');
      var active =
        path === target ||
        (item.url === '/' && (path === '' || path === '/index.html')) ||
        (target !== '' && path.indexOf(target) === 0);
      if (active) a.classList.add('active');

      var icon = document.createElement('span');
      icon.className = 'tab-icon';
      icon.textContent = item.icon;

      var label = document.createElement('span');
      label.className = 'tab-label';
      label.textContent = item.label;

      a.appendChild(icon);
      a.appendChild(label);
      bar.appendChild(a);
    });

    // 关键修复：直接挂 body，位置由 CSS 控制（fixed bottom）
    document.body.appendChild(bar);
  }

  /* ---------------- 首屏信息玻璃卡（仅首页） ---------------- */
  function buildHeroCard() {
    if (!isMobile()) return;
    var p = currentPath();
    if (p !== '' && p !== '/index.html') return; // 仅首页
    if (document.querySelector('.m-hero-card')) return;

    var header = document.getElementById('header');
    if (!header || !header.parentElement) return;

    // 从侧栏统计读数字（手机上侧栏隐藏但 DOM 在）
    var nums = document.querySelectorAll('.sidebar-state-number');
    var stats = [];
    if (nums.length >= 3) {
      stats = [
        ['文章', (nums[0].textContent || '').trim()],
        ['分类', (nums[1].textContent || '').trim()],
        ['标签', (nums[2].textContent || '').trim()]
      ];
    }
    if (!stats.length) return;

    var card = document.createElement('div');
    card.className = 'm-hero-card';
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');

    var statsHTML = '<div class="m-hero-stats">';
    stats.forEach(function (s) {
      statsHTML +=
        '<div class="m-hero-stat"><b>' +
        s[1] +
        '</b><span>' +
        s[0] +
        '</span></div>';
    });
    statsHTML += '</div>';
    card.innerHTML = statsHTML + '<div class="m-hero-scroll">向下滑 ↓</div>';

    function scrollToContent() {
      var c = document.getElementById('content');
      var top = c
        ? c.getBoundingClientRect().top + window.scrollY - 56
        : window.innerHeight * 0.6;
      window.scrollTo({ top: top, behavior: 'smooth' });
    }
    card.addEventListener('click', scrollToContent);
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        scrollToContent();
      }
    });

    header.insertAdjacentElement('afterend', card);
  }

  /* ---------------- 返回顶部 ---------------- */
  function buildBackToTop() {
    if (!isMobile()) return;
    var old = document.getElementById('back-to-top');
    if (old) old.remove();

    var btn = document.createElement('button');
    btn.id = 'back-to-top';
    btn.setAttribute('aria-label', '回到顶部');
    btn.textContent = '↑';

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    document.body.appendChild(btn);

    var ticking = false;
    window.addEventListener(
      'scroll',
      function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          if (window.scrollY > 300) btn.classList.add('visible');
          else btn.classList.remove('visible');
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  /* ---------------- 右滑返回 ---------------- */
  function setupSwipeBack() {
    if (!isMobile()) return;
    if (window.__mSwipeBack) return;
    window.__mSwipeBack = true;

    var startX = 0;
    var startY = 0;
    var tracking = false;

    document.addEventListener(
      'touchstart',
      function (e) {
        if (e.touches.length !== 1) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        // 只在屏幕左边缘 60px 内起手才算返回手势，避免误触
        tracking = startX <= 60;
      },
      { passive: true }
    );

    document.addEventListener(
      'touchmove',
      function (e) {
        if (!tracking || e.touches.length !== 1) return;
        var dx = e.touches[0].clientX - startX;
        var dy = e.touches[0].clientY - startY;
        if (dx > 80 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          tracking = false;
          window.history.back();
        }
      },
      { passive: true }
    );

    document.addEventListener('touchend', function () {
      tracking = false;
    }, { passive: true });
  }

  function init() {
    buildTabBar();
    buildHeroCard();
    buildBackToTop();
    setupSwipeBack();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // PJAX 切页：重建底栏与信息卡
  document.addEventListener('pjax:complete', function () {
    var bar = document.getElementById('mobile-tab-bar');
    if (bar) bar.remove();
    var hero = document.querySelector('.m-hero-card');
    if (hero) hero.remove();
    var btn = document.getElementById('back-to-top');
    if (btn) btn.remove();
    setTimeout(init, 80);
  });

  // 横竖屏切换：补建或拆除
  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (isMobile()) {
        if (!document.getElementById('mobile-tab-bar')) buildTabBar();
      } else {
        var bar = document.getElementById('mobile-tab-bar');
        if (bar) bar.remove();
        var hero = document.querySelector('.m-hero-card');
        if (hero) hero.remove();
        var btn = document.getElementById('back-to-top');
        if (btn) btn.remove();
      }
    }, 220);
  });
})();
