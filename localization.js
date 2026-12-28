/*
 * MindBridge – Bilingual Localization Loader (English & Amharic / አማርኛ)
 * Loads decoupled JSON translation & curriculum bundles from ./english.json & ./amharic.json.
 * Developed and owned by: Dr. Yohanis Ewunetu
 * ©2026 Dr. Yohanis Ewunetu. All rights reserved.
 */

window.MindBridgeI18N = (function () {
  'use strict';

  const bundles = { en: null, am: null };
  let currentLang = 'en';

  async function init(initialLang) {
    currentLang = initialLang === 'am' ? 'am' : 'en';
    const [enResp, amResp] = await Promise.all([
      fetch('./english.json'),
      fetch('./amharic.json')
    ]);
    if (!enResp.ok || !amResp.ok) {
      throw new Error('Could not load local language data files.');
    }
    bundles.en = await enResp.json();
    bundles.am = await amResp.json();
    return bundles;
  }

  function setLang(lang) {
    currentLang = lang === 'am' ? 'am' : 'en';
    document.documentElement.setAttribute('lang', currentLang);
    return currentLang;
  }

  function getLang() {
    return currentLang;
  }

  function getBundle(lang) {
    const code = lang || currentLang;
    return bundles[code] || bundles.en;
  }

  function t(path) {
    const bundle = getBundle();
    const fallback = bundles.en;
    const parts = path.split('.');
    let cur = bundle ? bundle.ui : null;
    for (const p of parts) {
      if (cur && cur[p] !== undefined) cur = cur[p];
      else { cur = undefined; break; }
    }
    if (cur !== undefined) return cur;

    let fb = fallback ? fallback.ui : null;
    for (const p of parts) {
      if (fb && fb[p] !== undefined) fb = fb[p];
      else return path;
    }
    return fb !== undefined ? fb : path;
  }

  function getLessons() {
    const b = getBundle();
    return b && Array.isArray(b.lessons) ? b.lessons : [];
  }

  function getLessonById(id) {
    return getLessons().find((l) => l.id === id) || null;
  }

  function getPractices() {
    const b = getBundle();
    return b && Array.isArray(b.practices) ? b.practices : [];
  }

  function getPracticeById(id) {
    return getPractices().find((p) => p.id === id) || null;
  }

  function getCommunicationScenarios() {
    const b = getBundle();
    return b && Array.isArray(b.communicationScenarios) ? b.communicationScenarios : [];
  }

  return {
    init,
    setLang,
    getLang,
    getBundle,
    t,
    getLessons,
    getLessonById,
    getPractices,
    getPracticeById,
    getCommunicationScenarios
  };
})();
