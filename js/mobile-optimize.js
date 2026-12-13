/**
 * 移动端增强（2026-12-13 修订）
 *  - 首屏信息玻璃卡（文章/分类/标签统计，压在头图底边，可点击滑到内容）
 *  - 返回顶部按钮（SVG 图标）
 *  - 左边缘右滑返回
 * 兼容 PJAX 无刷新跳转。
 *
 * 说明：底部导航已按站长要求移除；图标一律内联 SVG，不使用 emoji。
 */
;(function () {
  'use strict';

  var ICON_ARROW_UP =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" ' +
    'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>';

  function isMobile() {
    return window.innerWidth <= 767;
  }

  function currentPath() {
    return window.location.pathname.replace(/\/+$/, '');
  }

  /* ---------------- 首屏信息玻璃卡（仅首页） ---------------- */
  function buildHeroCard() {
    if (!isMobile()) return;
    var p = currentPath();
    if (p !== '' && p !== '/index.html') return;
    if (document.querySelector('.m-hero-card')) return;

    var header = document.getElementById('header');
    if (!header || !header.parentElement) return;

    // 从侧栏统计读数字（手机上侧栏隐藏但 DOM 在）
    var nums = document.querySelectorAll('.sidebar-state-number');
    if (nums.length < 3) return;

    var stats = [
      ['文章', (nums[0].textContent || '').trim()],
      ['分类', (nums[1].textContent || '').trim()],
      ['标签', (nums[2].textContent || '').trim()]
    ];

    var card = document.createElement('div');
    card.className = 'm-hero-card';
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', '查看文章列表');

    var html = '<div class="m-hero-stats">';
    stats.forEach(function (s) {
      html += '<div class="m-hero-stat"><b>' + s[1] + '</b><span>' + s[0] + '</span></div>';
    });
    html += '</div>';
    card.innerHTML = html;

    function scrollToContent() {
      var c = document.getElementById('content');
      var top = c ? c.getBoundingClientRect().top + window.scrollY - 56 : window.innerHeight * 0.6;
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
    btn.innerHTML = ICON_ARROW_UP;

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

  /* ---------------- 左边缘右滑返回 ---------------- */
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

    document.addEventListener(
      'touchend',
      function () {
        tracking = false;
      },
      { passive: true }
    );
  }

  function init() {
    buildHeroCard();
    buildBackToTop();
    setupSwipeBack();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // PJAX 切页：重建信息卡与按钮
  document.addEventListener('pjax:complete', function () {
    var hero = document.querySelector('.m-hero-card');
    if (hero) hero.remove();
    var btn = document.getElementById('back-to-top');
    if (btn) btn.remove();
    setTimeout(init, 80);
  });

  // 横竖屏切换
  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (isMobile()) {
        if (!document.querySelector('.m-hero-card')) buildHeroCard();
      } else {
        var hero = document.querySelector('.m-hero-card');
        if (hero) hero.remove();
        var btn = document.getElementById('back-to-top');
        if (btn) btn.remove();
      }
    }, 220);
  });
})();
