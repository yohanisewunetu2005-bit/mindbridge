/*
 * MindBridge – Mobile View Navigation Controller
 * Coordinates the 7 core views while preserving 1-tap emergency access and clean 5-icon bottom bar.
 * Developed and owned by: Dr. Yohanis Ewunetu
 * ©2026 Dr. Yohanis Ewunetu. All rights reserved.
 */

window.MindBridgeNav = (function () {
  'use strict';

  const VALID_VIEWS = ['home', 'help', 'learn', 'practice', 'coach', 'diary', 'safety'];
  let currentView = 'home';
  let onRouteChange = null;

  function setHandler(fn) {
    onRouteChange = fn;
  }

  function getView() {
    return currentView;
  }

  function go(viewName, opts) {
    const targetName = VALID_VIEWS.includes(viewName) ? viewName : 'home';
    currentView = targetName;

    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === 'view-' + targetName);
    });

    // Highlight matching primary bottom nav tab (coach maps softly to practice/home context)
    document.querySelectorAll('.nav-item').forEach((btn) => {
      const v = btn.getAttribute('data-view');
      btn.classList.toggle('active', v === targetName);
    });

    if (typeof onRouteChange === 'function') {
      onRouteChange(targetName, opts || {});
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function bindBottomNav() {
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const view = btn.getAttribute('data-view');
        go(view, { resetSubView: true });
      });
    });
  }

  return {
    setHandler,
    getView,
    go,
    bindBottomNav
  };
})();
