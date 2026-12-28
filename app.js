/*
 * MindBridge – Main Application Controller (v2.0.0 – Phase 5 Final Release: Full Offline Bilingual DBT Coach)
 * Integrates Phases 1–4 seamlessly: 29 bilingual lessons, 8 guided practices, Offline Calm Audio Studio
 * (bundled WAV harmonic bells, offline ambient soundscapes, voice speed/volume, personal voice clips),
 * 1-Tap Calm Presets, Gentle User-Controlled Reminders (+ .ics Android Calendar export), High Contrast &
 * Reduced Motion accessibility, and Offline Cache Health verification.
 * Developed and owned by: Dr. Yohanis Ewunetu
 * ©2026 Dr. Yohanis Ewunetu. All rights reserved.
 */
(function () {
  'use strict';

  const EMOTIONS = ['calm', 'happy', 'sad', 'anxious', 'angry', 'overwhelmed', 'empty', 'lonely', 'frustrated', 'numb', 'other'];
  const GOALS = ['calm_body', 'manage_emotions', 'stop_impulse', 'self_harm_urge', 'understand', 'relationship', 'mindfulness', 'learn'];

  const state = {
    settings: window.MindBridgeDB.loadSettings(),
    safetyPlan: window.MindBridgeDB.defaultSafetyPlan(),
    checkins: [], diary: [], diaryCards: [], coachSessions: [], practiceLog: [], customAudio: [], exercises: {},
    checkinEmotions: [], checkinIntensity: 5, checkinGoal: '', lastRec: null,
    crisisPath: null, learnModule: 'all', learnSearch: '', activeLessonId: null,
    practiceTab: 'list', practiceFilter: 'all', activePracticeId: null,
    practiceTimer: null, practiceRunning: false, practiceElapsed: 0,
    diaryTab: 'new', diaryEmotions: [], diaryIntensity: 5,
    safetyCrisisReadMode: false,
    coachState: { situation: '', context: 'general', emotion: 'anxious', intensity: 6, postIntensity: 4, urge: 'steady', result: null, showAlt: false },
    handoverMode: false,
    commSimScenarioId: 'sc_partner_reply', commSimChoiceId: null,
    offlineCacheReport: '',
    unlocked: false, waitingSW: null
  };

  const t = (key) => window.MindBridgeI18N.t(key);
  const esc = (str) => String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function stopPracticeTimer() {
    if (state.practiceTimer) { clearInterval(state.practiceTimer); state.practiceTimer = null; }
    state.practiceRunning = false;
    if (window.MindBridgeAudio) {
      window.MindBridgeAudio.stopSpeech();
    }
  }

  function applyThemeAndFont() {
    document.documentElement.setAttribute('data-theme', state.settings.theme || 'light');
    document.documentElement.setAttribute('data-font', state.settings.fontSize || 'md');
    document.documentElement.setAttribute('data-contrast', state.settings.highContrast ? 'high' : 'normal');
    document.documentElement.setAttribute('data-motion', state.settings.reducedMotion ? 'reduced' : 'normal');
    window.MindBridgeI18N.setLang(state.settings.lang || 'en');
  }

  function savePreferences() { window.MindBridgeDB.saveSettings(state.settings); applyThemeAndFont(); }

  async function loadUserStores() {
    await window.MindBridgeDB.openDB();
    state.settings = window.MindBridgeDB.loadSettings();
    state.safetyPlan = await window.MindBridgeDB.getSafetyPlan();
    state.checkins = (await window.MindBridgeDB.getAll('checkins')).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    state.diary = (await window.MindBridgeDB.getAll('diary')).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    state.diaryCards = (await window.MindBridgeDB.getAll('diary_cards')).sort((a, b) => b.date.localeCompare(a.date));
    state.coachSessions = (await window.MindBridgeDB.getAll('coach_sessions')).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    state.practiceLog = (await window.MindBridgeDB.getAll('practice_log')).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    state.customAudio = (await window.MindBridgeDB.getAll('custom_audio')).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const exRows = await window.MindBridgeDB.getAll('exercises');
    state.exercises = {};
    exRows.forEach((r) => { state.exercises[r.lessonId] = r; });
  }

  function renderChrome() {
    document.getElementById('brandTitle').textContent = t('appName');
    document.getElementById('brandSub').textContent = t('appSubtitle');
    document.getElementById('topHelpLabel').textContent = t('helpNowShort');
    document.getElementById('langToggleBtn').textContent = state.settings.lang === 'en' ? 'አማ' : 'EN';
    document.getElementById('offlineStatusText').textContent = navigator.onLine ? t('offlineReady') : t('offlineMode');
    document.getElementById('updateBannerText').textContent = t('updateBanner');
    document.getElementById('updateReloadBtn').textContent = t('updateReloadBtn');
    document.getElementById('pinUnlockHeading').textContent = t('pinUnlockTitle');
    document.getElementById('pinUnlockBtn').textContent = t('pinUnlockBtn');
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.getAttribute('data-i18n')); });
  }

  function openLesson(lessonId) { state.activeLessonId = lessonId; state.settings.lastLessonId = lessonId; savePreferences(); window.MindBridgeNav.go('learn'); }
  function openPractice(practiceId, ambientOverride) {
    stopPracticeTimer();
    state.practiceTab = 'list';
    state.activePracticeId = practiceId;
    state.practiceElapsed = 0;
    if (ambientOverride) {
      state.settings.ambientSound = ambientOverride;
      savePreferences();
      window.MindBridgeAudio.startAmbient(ambientOverride, state.settings.audioVolume);
    }
    window.MindBridgeNav.go('practice');
  }
  function openSafety(crisisReadMode) { state.safetyCrisisReadMode = Boolean(crisisReadMode); window.MindBridgeNav.go('safety'); }
  function openHelp(crisisPath) { state.crisisPath = crisisPath === undefined ? null : crisisPath; window.MindBridgeNav.go('help'); }

  // ---------- HOME VIEW ----------
  function renderHome() {
    const el = document.getElementById('view-home');
    const hour = new Date().getHours();
    const greeting = hour < 12 ? t('greetMorning') : (hour < 18 ? t('greetAfternoon') : t('greetEvening'));
    const lessons = window.MindBridgeI18N.getLessons();
    const todayLesson = lessons[new Date().getDate() % lessons.length] || lessons[0];
    const lastLesson = window.MindBridgeI18N.getLessonById(state.settings.lastLessonId) || lessons[0];
    const completedCount = Object.values(state.exercises).filter((e) => e.completed).length;

    // Gentle non-punitive reminder banner if enabled & in time window
    const activeRem = window.MindBridgeReminders ? window.MindBridgeReminders.getActiveBanner(state.settings.reminders, t) : null;
    const remBannerHtml = activeRem ? `
      <div class="card card-blue" id="gentleRemBanner">
        <p class="small" style="font-weight:600;margin-bottom:8px;">${esc(activeRem.text)}</p>
        <div class="btn-row" style="margin-top:0;">
          <button class="btn btn-primary btn-sm" id="remActionBtn">${esc(t('remActionNow'))}</button>
          <button class="btn btn-secondary btn-sm" id="remDismissBtn">${esc(t('remDismissToday'))}</button>
        </div>
      </div>
    ` : '';

    let recHtml = '';
    if (state.lastRec) {
      const recLessons = state.lastRec.lessonIds.map((id) => window.MindBridgeI18N.getLessonById(id)).filter(Boolean);
      const recPractice = window.MindBridgeI18N.getPracticeById(state.lastRec.practiceId);
      recHtml = `<div class="card ${state.lastRec.urgentSafety ? 'card-urgent' : 'card-teal'}">
        <h3>${esc(t('recTitle'))}</h3>
        ${state.lastRec.urgentSafety ? `<p class="small"><strong>${esc(t('pathBBody'))}</strong></p>
          <div class="btn-row" style="margin-bottom:10px;">
            <button class="btn btn-urgent" data-action="goto-help-b">${esc(t('helpNowBtn'))}</button>
            <button class="btn btn-secondary" data-action="goto-safety">${esc(t('viewSafetyPlan'))}</button>
          </div>` : ''}
        ${recPractice ? `<button class="btn btn-primary btn-block btn-sm" data-practice="${esc(recPractice.id)}">${esc(t('quickPractice'))}: ${esc(recPractice.title)}</button>` : ''}
        <div style="margin-top:8px;">${recLessons.map((l) => `<button class="btn btn-secondary btn-block btn-sm" style="justify-content:space-between;margin-top:6px;" data-open-lesson="${esc(l.id)}"><span>${esc(l.title)}</span><span>→</span></button>`).join('')}</div>
        <p class="muted small" style="margin-top:10px;margin-bottom:0;">${esc(t('recDisclaimer'))}</p>
      </div>`;
    }

    el.innerHTML = `
      <div style="margin-bottom:14px;"><h1>${esc(greeting)}</h1><p class="muted">${esc(t('homeWelcome'))}</p></div>
      ${remBannerHtml}
      <button class="help-hero-btn" id="homeHelpBtn">
        <div><strong>${esc(t('helpNowBtn'))}</strong><span>${esc(t('helpNowSub'))}</span></div>
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><circle cx="12" cy="16" r="0.8" fill="currentColor"/></svg>
      </button>
      <div class="card">
        <h2>${esc(t('checkinTitle'))}</h2>
        <p class="muted small">${esc(t('checkinQ1'))}</p>
        <div class="chip-group" id="homeEmoChips">${EMOTIONS.map((em) => `<button type="button" class="chip ${state.checkinEmotions.includes(em) ? 'selected' : ''}" data-emo="${em}">${esc(t('emotions.' + em))}</button>`).join('')}</div>
        <div class="slider-wrap">
          <div class="slider-header"><label for="homeIntensity" class="small" style="font-weight:600;">${esc(t('checkinQ2'))}</label><span class="intensity-badge" id="homeIntensityVal">${state.checkinIntensity} / 10</span></div>
          <input type="range" id="homeIntensity" min="0" max="10" value="${state.checkinIntensity}" />
        </div>
        <div class="field" style="margin-top:12px;"><label for="homeGoalSelect">${esc(t('checkinQ3'))}</label>
          <select id="homeGoalSelect"><option value="">--</option>${GOALS.map((g) => `<option value="${g}" ${state.checkinGoal === g ? 'selected' : ''}>${esc(t('goals.' + g))}</option>`).join('')}</select>
        </div>
        <button class="btn btn-primary btn-block" id="submitCheckinBtn">${esc(t('checkinSubmit'))}</button>
      </div>
      ${recHtml}
      <div class="quick-grid">
        <button class="quick-tile" id="homeQuickPractice">
          <div class="tile-icon" style="background:var(--teal-soft);color:var(--teal-dark);"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polygon points="10 8 16 12 10 16 10 8"/></svg></div>
          <strong>${esc(t('quickPractice'))}</strong><span>${esc(t('quickPracticeSub'))}</span>
        </button>
        <button class="quick-tile" id="homeCoachTile">
          <div class="tile-icon" style="background:var(--blue-soft);color:var(--blue);"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></div>
          <strong>${esc(t('coachTileTitle'))}</strong><span>${esc(t('coachTileSub'))}</span>
        </button>
      </div>
      <div class="quick-grid">
        <button class="quick-tile" id="homeDailyCardTile">
          <div class="tile-icon" style="background:var(--green-soft);color:var(--green);"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div>
          <strong>${esc(t('dailyCardTileTitle'))}</strong><span>${esc(t('dailyCardTileSub'))}</span>
        </button>
        <button class="quick-tile" id="homeProgressCard">
          <div class="tile-icon" style="background:var(--lavender-soft);color:var(--lavender);"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg></div>
          <strong>${esc(t('myProgress'))}</strong><span>${esc(t('statLessons'))}: ${completedCount}/${lessons.length}</span>
        </button>
      </div>
      ${todayLesson ? `<div class="card card-green"><span class="badge badge-green">${esc(t('todaySkill'))}</span><h3>${esc(todayLesson.title)}</h3><p class="small">${esc(todayLesson.summary)}</p><button class="btn btn-primary btn-sm" data-open-lesson="${esc(todayLesson.id)}">${esc(t('openSkill'))}</button></div>` : ''}
      ${lastLesson ? `<div class="card"><span class="badge badge-blue">${esc(t('continueLearning'))}</span><h3>${esc(lastLesson.title)}</h3><p class="muted small">${esc(lastLesson.summary)}</p><button class="btn btn-secondary btn-sm" data-open-lesson="${esc(lastLesson.id)}">${esc(t('openSkill'))}</button></div>` : ''}
    `;

    if (activeRem) {
      el.querySelector('#remDismissBtn').onclick = () => {
        window.MindBridgeReminders.dismissToday(activeRem.id);
        renderHome();
      };
      el.querySelector('#remActionBtn').onclick = () => {
        window.MindBridgeReminders.dismissToday(activeRem.id);
        if (activeRem.action === 'breath') openPractice('paced_breathing');
        else if (activeRem.action === 'card' || activeRem.action === 'evening') { state.diaryTab = 'card'; state.handoverMode = false; window.MindBridgeNav.go('diary'); }
        else { renderHome(); }
      };
    }

    el.querySelector('#homeHelpBtn').onclick = () => openHelp(null);
    el.querySelector('#homeQuickPractice').onclick = () => openPractice('paced_breathing');
    el.querySelector('#homeCoachTile').onclick = () => window.MindBridgeNav.go('coach');
    el.querySelector('#homeDailyCardTile').onclick = () => { state.diaryTab = 'card'; state.handoverMode = false; window.MindBridgeNav.go('diary'); };
    el.querySelector('#homeProgressCard').onclick = () => { state.diaryTab = 'history'; state.handoverMode = false; window.MindBridgeNav.go('diary'); };
    el.querySelectorAll('#homeEmoChips .chip').forEach((btn) => {
      btn.onclick = () => {
        const em = btn.getAttribute('data-emo');
        state.checkinEmotions = state.checkinEmotions.includes(em) ? state.checkinEmotions.filter((x) => x !== em) : [...state.checkinEmotions, em];
        btn.classList.toggle('selected');
      };
    });
    const sl = el.querySelector('#homeIntensity');
    sl.oninput = () => { state.checkinIntensity = Number(sl.value); el.querySelector('#homeIntensityVal').textContent = state.checkinIntensity + ' / 10'; };
    el.querySelector('#homeGoalSelect').onchange = (e) => { state.checkinGoal = e.target.value; };
    el.querySelector('#submitCheckinBtn').onclick = async () => {
      state.lastRec = window.MindBridgeCoach.recommendFromCheckin(state.checkinEmotions, state.checkinIntensity, state.checkinGoal);
      const entry = { id: 'chk_' + Date.now(), emotions: [...state.checkinEmotions], intensity: state.checkinIntensity, goal: state.checkinGoal, createdAt: new Date().toISOString() };
      await window.MindBridgeDB.put('checkins', entry);
      state.checkins.unshift(entry);
      toast(t('checkinSaved'));
      renderHome();
    };
    el.querySelectorAll('[data-open-lesson]').forEach((b) => { b.onclick = () => openLesson(b.getAttribute('data-open-lesson')); });
    el.querySelectorAll('[data-practice]').forEach((b) => { b.onclick = () => openPractice(b.getAttribute('data-practice')); });
    const helpB = el.querySelector('[data-action="goto-help-b"]'); if (helpB) helpB.onclick = () => openHelp('B');
    const goSafe = el.querySelector('[data-action="goto-safety"]'); if (goSafe) goSafe.onclick = () => openSafety(true);
  }

  // ---------- LEARN VIEW ----------
  function moduleLabel(mod) {
    if (mod === 'mindfulness') return t('modMindfulness');
    if (mod === 'distress_tolerance') return t('modDistress');
    if (mod === 'emotion_regulation') return t('modEmotion');
    if (mod === 'interpersonal_effectiveness') return t('modInterpersonal');
    return t('modAll');
  }
  function moduleBadgeClass(mod) {
    if (mod === 'mindfulness') return 'badge-teal';
    if (mod === 'distress_tolerance') return 'badge-blue';
    if (mod === 'emotion_regulation') return 'badge-amber';
    return 'badge-lavender';
  }

  function renderLearn() {
    const el = document.getElementById('view-learn');
    if (state.activeLessonId) {
      const lesson = window.MindBridgeI18N.getLessonById(state.activeLessonId);
      if (lesson) return renderLessonDetail(el, lesson);
    }
    const allLessons = window.MindBridgeI18N.getLessons();
    const q = (state.learnSearch || '').trim().toLowerCase();
    const filtered = allLessons.filter((l) => {
      if (state.learnModule !== 'all' && l.module !== state.learnModule) return false;
      if (!q) return true;
      return [l.title, l.summary, l.definition, (l.steps || []).join(' ')].join(' ').toLowerCase().includes(q);
    });
    const mods = ['all', 'mindfulness', 'distress_tolerance', 'emotion_regulation', 'interpersonal_effectiveness'];

    el.innerHTML = `
      <h1>${esc(t('learnTitle'))}</h1>
      <p class="muted small">${esc(t('learnSub'))}</p>
      <div class="search-box">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input type="search" id="lessonSearchInput" placeholder="${esc(t('searchPlaceholder'))}" value="${esc(state.learnSearch)}" />
      </div>
      <div class="pill-tabs" role="tablist">
        ${mods.map((m) => {
          const cnt = m === 'all' ? allLessons.length : allLessons.filter((l) => l.module === m).length;
          return `<button class="pill-tab ${state.learnModule === m ? 'active' : ''}" data-mod="${m}">${esc(moduleLabel(m))} (${cnt})</button>`;
        }).join('')}
      </div>
      ${state.learnModule === 'interpersonal_effectiveness' ? `
        <div class="card card-lavender" style="display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;" id="quickOpenCommSim">
          <div><strong style="display:block;">${esc(t('commSimTitle'))}</strong><span class="muted small">${esc(t('commSimSub'))}</span></div>
          <span style="font-weight:700;color:var(--lavender);">→</span>
        </div>` : ''}
      <div id="lessonListWrap">
        ${filtered.length ? filtered.map((lesson) => {
          const done = state.exercises[lesson.id] && state.exercises[lesson.id].completed;
          return `<div class="lesson-card" data-lesson-id="${esc(lesson.id)}" role="button" tabindex="0">
            <div class="lesson-thumb"><img src="${esc(lesson.image)}" alt="" loading="lazy" /></div>
            <div class="lesson-meta">
              <div><span class="badge ${moduleBadgeClass(lesson.module)}">${esc(moduleLabel(lesson.module))} · ${lesson.durationMin}m</span>${done ? `<span class="badge badge-green">✓ ${esc(t('completedBadge'))}</span>` : ''}</div>
              <h3>${esc(lesson.title)}</h3>
              <p class="muted small" style="margin:0;">${esc(lesson.summary)}</p>
            </div>
          </div>`;
        }).join('') : `<div class="card"><p class="muted small" style="margin:0;">${esc(t('searchNoResults'))}</p></div>`}
      </div>
    `;

    el.querySelector('#lessonSearchInput').oninput = (e) => {
      state.learnSearch = e.target.value;
      const pos = e.target.selectionStart;
      renderLearn();
      const refreshed = document.getElementById('lessonSearchInput');
      if (refreshed) { refreshed.focus(); try { refreshed.setSelectionRange(pos, pos); } catch (err) {} }
    };
    const quickComm = el.querySelector('#quickOpenCommSim');
    if (quickComm) quickComm.onclick = () => openLesson('m4_validation_listening');
    el.querySelectorAll('.pill-tab').forEach((btn) => { btn.onclick = () => { state.learnModule = btn.getAttribute('data-mod'); renderLearn(); }; });
    el.querySelectorAll('.lesson-card').forEach((card) => {
      const goLesson = () => openLesson(card.getAttribute('data-lesson-id'));
      card.onclick = goLesson;
      card.onkeydown = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); goLesson(); } };
    });
  }

  function renderCommSimulatorHTML() {
    const scenarios = window.MindBridgeI18N.getCommunicationScenarios();
    if (!scenarios.length) return '';
    const activeSc = scenarios.find((s) => s.id === state.commSimScenarioId) || scenarios[0];
    const chosenOpt = activeSc.options.find((o) => o.id === state.commSimChoiceId) || null;
    return `
      <div class="pill-tabs" style="margin-top:8px;">
        ${scenarios.map((s) => `<button type="button" class="pill-tab ${s.id === activeSc.id ? 'active' : ''}" data-sim-sc="${esc(s.id)}">${esc(s.context)}</button>`).join('')}
      </div>
      <div class="card card-blue" style="margin-bottom:10px;"><p class="small" style="margin:0;"><strong>${esc(activeSc.context)}:</strong> ${esc(activeSc.situation)}</p></div>
      <p class="small" style="font-weight:600;margin-bottom:8px;">${esc(t('commChoosePrompt'))}</p>
      ${activeSc.options.map((o) => `<button type="button" class="sim-option ${state.commSimChoiceId === o.id ? ('selected-' + o.score) : ''}" data-sim-opt="${esc(o.id)}"><span class="small">${esc(o.text)}</span></button>`).join('')}
      ${chosenOpt ? `<div class="card ${chosenOpt.score === 'effective' ? 'card-green' : (chosenOpt.score === 'partial' ? 'card-amber' : 'card-urgent')}" style="margin-top:10px;margin-bottom:0;">
        <span class="badge ${chosenOpt.score === 'effective' ? 'badge-green' : 'badge-amber'}">${esc(chosenOpt.style)}</span>
        <h4 style="margin-bottom:4px;">${esc(t('commFeedbackHeading'))}</h4>
        <p class="small" style="margin:0;">${esc(chosenOpt.feedback)}</p>
      </div>` : ''}
    `;
  }

  function renderLessonDetail(el, lesson) {
    const saved = state.exercises[lesson.id] || { lessonId: lesson.id, text: '', checks: [], prosAct: '', consAct: '', prosResist: '', consResist: '', chain: {}, ps: {}, cope: {}, reflection: '', completed: false };
    const ref = lesson.clinicalRecord;
    const exType = lesson.exercise.type;

    let exerciseHtml = '';
    if (exType === 'text_prompt') {
      exerciseHtml = `<p class="small">${esc(lesson.exercise.prompt)}</p><textarea id="exTextInput" placeholder="...">${esc(saved.text || '')}</textarea>`;
    } else if (exType === 'checklist') {
      exerciseHtml = lesson.exercise.items.map((item, idx) => `<label class="check-item"><input type="checkbox" class="ex-check" data-idx="${idx}" ${(saved.checks || []).includes(idx) ? 'checked' : ''} /><span class="small">${esc(item)}</span></label>`).join('');
    } else if (exType === 'pros_cons') {
      exerciseHtml = `<p class="small">${esc(lesson.exercise.prompt)}</p><div class="quad-grid">
        <div class="field"><label class="small">${esc(t('pcProsAct'))}</label><textarea id="pcProsAct">${esc(saved.prosAct || '')}</textarea></div>
        <div class="field"><label class="small">${esc(t('pcConsAct'))}</label><textarea id="pcConsAct">${esc(saved.consAct || '')}</textarea></div>
        <div class="field"><label class="small">${esc(t('pcProsResist'))}</label><textarea id="pcProsResist">${esc(saved.prosResist || '')}</textarea></div>
        <div class="field"><label class="small">${esc(t('pcConsResist'))}</label><textarea id="pcConsResist">${esc(saved.consResist || '')}</textarea></div>
      </div>`;
    } else if (exType === 'launch_practice') {
      exerciseHtml = `<p class="small">${esc(lesson.exercise.prompt)}</p><button class="btn btn-primary btn-block" id="launchLessonPracticeBtn">${esc(t('startNow'))}</button>`;
    } else if (exType === 'emotion_chain') {
      const ch = saved.chain || {};
      exerciseHtml = `<p class="small">${esc(lesson.exercise.prompt)}</p>
        <div class="field"><label class="small">${esc(t('chainSituation'))}</label><input type="text" id="chSit" value="${esc(ch.situation || '')}" /></div>
        <div class="field"><label class="small">${esc(t('chainThought'))}</label><input type="text" id="chTho" value="${esc(ch.thought || '')}" /></div>
        <div class="field"><label class="small">${esc(t('chainEmotion'))}</label><input type="text" id="chEmo" value="${esc(ch.emotion || '')}" /></div>
        <div class="field"><label class="small">${esc(t('chainBody'))}</label><input type="text" id="chBod" value="${esc(ch.body || '')}" /></div>
        <div class="field"><label class="small">${esc(t('chainUrge'))}</label><input type="text" id="chUrg" value="${esc(ch.urge || '')}" /></div>
        <div class="field"><label class="small">${esc(t('chainAction'))}</label><input type="text" id="chAct" value="${esc(ch.action || '')}" /></div>
        <div class="field"><label class="small">${esc(t('chainConsequence'))}</label><input type="text" id="chCon" value="${esc(ch.consequence || '')}" /></div>
        <button class="btn btn-secondary btn-block btn-sm" id="sendChainDiaryBtn">${esc(t('chainSaveDiaryBtn'))}</button>`;
    } else if (exType === 'problem_solving') {
      const ps = saved.ps || {};
      exerciseHtml = `<p class="small">${esc(lesson.exercise.prompt)}</p>
        <div class="field"><label class="small">${esc(t('psStep1'))}</label><textarea id="ps1">${esc(ps.s1 || '')}</textarea></div>
        <div class="field"><label class="small">${esc(t('psStep2'))}</label><input type="text" id="ps2" value="${esc(ps.s2 || '')}" /></div>
        <div class="field"><label class="small">${esc(t('psStep3'))}</label><textarea id="ps3">${esc(ps.s3 || '')}</textarea></div>
        <div class="field"><label class="small">${esc(t('psStep4'))}</label><textarea id="ps4">${esc(ps.s4 || '')}</textarea></div>`;
    } else if (exType === 'cope_ahead') {
      const cp = saved.cope || {};
      exerciseHtml = `<p class="small">${esc(lesson.exercise.prompt)}</p>
        <div class="field"><label class="small">${esc(t('copeEvent'))}</label><input type="text" id="cp1" value="${esc(cp.event || '')}" /></div>
        <div class="field"><label class="small">${esc(t('copeEmotions'))}</label><input type="text" id="cp2" value="${esc(cp.emotions || '')}" /></div>
        <div class="field"><label class="small">${esc(t('copeSkills'))}</label><textarea id="cp3">${esc(cp.skills || '')}</textarea></div>
        <div class="field"><label class="small">${esc(t('copeRehearse'))}</label><textarea id="cp4">${esc(cp.rehearse || '')}</textarea></div>`;
    } else if (exType === 'boundary_helper') {
      const cnt = (saved.checks || []).length;
      const guideMsg = cnt <= 2 ? t('boundaryScoreLow') : (cnt <= 4 ? t('boundaryScoreMid') : t('boundaryScoreHigh'));
      exerciseHtml = `<p class="small">${esc(lesson.exercise.prompt)}</p>
        ${lesson.exercise.factors.map((fac, idx) => `<label class="check-item"><input type="checkbox" class="ex-check boundary-chk" data-idx="${idx}" ${(saved.checks || []).includes(idx) ? 'checked' : ''} /><span class="small">${esc(fac)}</span></label>`).join('')}
        <div class="card card-teal" style="margin-top:10px;margin-bottom:0;" id="boundaryResultBox">
          <strong class="small" style="display:block;margin-bottom:4px;">${esc(t('boundaryCalcHeading'))} (${cnt}/${lesson.exercise.factors.length})</strong>
          <p class="small" style="margin:0;" id="boundaryResultText">${esc(guideMsg)}</p>
        </div>`;
    } else if (exType === 'comm_simulator') {
      exerciseHtml = `<p class="small">${esc(lesson.exercise.prompt)}</p>${renderCommSimulatorHTML()}`;
    }

    el.innerHTML = `
      <button class="btn btn-secondary btn-sm" style="margin-bottom:12px;" id="backLessonsBtn">← ${esc(t('backToModules'))}</button>
      <div class="card">
        <span class="badge ${moduleBadgeClass(lesson.module)}">${esc(moduleLabel(lesson.module))}</span>
        ${saved.completed ? `<span class="badge badge-green">✓ ${esc(t('completedBadge'))}</span>` : ''}
        <h1>${esc(lesson.title)}</h1>
        <div class="illustration-frame"><img src="${esc(lesson.image)}" alt="${esc(lesson.title)}" /></div>
        <p>${esc(lesson.definition)}</p>
      </div>
      <div class="card"><h3>${esc(t('secWhy'))}</h3><p class="small">${esc(lesson.whyUseful)}</p><div class="divider"></div><h3>${esc(t('secWhen'))}</h3><p class="small" style="margin:0;">${esc(lesson.whenToUse)}</p></div>
      <div class="card card-amber"><h3>${esc(t('secCautions'))}</h3><p class="small" style="margin:0;">${esc(lesson.cautions)}</p></div>
      <div class="card"><h3>${esc(t('secSteps'))}</h3><ul class="step-list">${lesson.steps.map((s, i) => `<li><span class="step-num">${i + 1}</span><span class="small">${esc(s)}</span></li>`).join('')}</ul></div>
      <div class="card card-blue"><h3>${esc(t('secExample'))}</h3><p class="small" style="margin:0;">${esc(lesson.example)}</p></div>
      <div class="card">
        <h3>${esc(t('secExercise'))}</h3>
        ${exerciseHtml}
        <div class="divider"></div>
        <h3>${esc(t('secReflection'))}</h3>
        <p class="muted small">${esc(lesson.reflection)}</p>
        <textarea id="lessonReflInput" placeholder="...">${esc(saved.reflection || '')}</textarea>
        <div class="btn-row">
          <button class="btn btn-secondary" id="saveExBtn">${esc(t('saveExerciseBtn'))}</button>
          <button class="btn btn-primary" id="markCompleteBtn">${saved.completed ? '✓ ' + esc(t('completedBadge')) : esc(t('markCompleteBtn'))}</button>
        </div>
      </div>
      <details class="ref-box">
        <summary>${esc(t('secClinicalRef'))}</summary>
        <div class="small muted" style="margin-top:8px;">
          <p><strong>Skill:</strong> ${esc(ref.skillName)}</p>
          <p><strong>Clinical Source:</strong> ${esc(ref.clinicalSource)}</p>
          <p><strong>Original Author:</strong> ${esc(ref.originalAuthor)}</p>
          <p><strong>Evidence Category:</strong> ${esc(ref.evidenceCategory)}</p>
          <p><strong>Intended Population:</strong> ${esc(ref.intendedPopulation)}</p>
          <p><strong>Contraindications / Cautions:</strong> ${esc(ref.contraindications)}</p>
          <p style="margin:0;"><strong>Review:</strong> ${esc(ref.reviewerName)} · ${esc(ref.reviewDate)} (v${esc(ref.contentVersion)})</p>
        </div>
      </details>
    `;

    el.querySelector('#backLessonsBtn').onclick = () => { state.activeLessonId = null; renderLearn(); };
    const lpBtn = el.querySelector('#launchLessonPracticeBtn');
    if (lpBtn) lpBtn.onclick = () => openPractice(lesson.exercise.practiceId);

    el.querySelectorAll('.boundary-chk').forEach((chk) => {
      chk.onchange = () => {
        const cntNow = el.querySelectorAll('.boundary-chk:checked').length;
        const msg = cntNow <= 2 ? t('boundaryScoreLow') : (cntNow <= 4 ? t('boundaryScoreMid') : t('boundaryScoreHigh'));
        const box = el.querySelector('#boundaryResultBox');
        if (box) { box.querySelector('strong').textContent = `${t('boundaryCalcHeading')} (${cntNow}/${lesson.exercise.factors.length})`; box.querySelector('#boundaryResultText').textContent = msg; }
      };
    });

    el.querySelectorAll('[data-sim-sc]').forEach((b) => { b.onclick = () => { state.commSimScenarioId = b.getAttribute('data-sim-sc'); state.commSimChoiceId = null; renderLessonDetail(el, lesson); }; });
    el.querySelectorAll('[data-sim-opt]').forEach((b) => { b.onclick = () => { state.commSimChoiceId = b.getAttribute('data-sim-opt'); renderLessonDetail(el, lesson); }; });

    function buildExerciseRecord(markDone) {
      const checks = Array.from(el.querySelectorAll('.ex-check:checked')).map((c) => Number(c.getAttribute('data-idx')));
      return {
        lessonId: lesson.id,
        text: el.querySelector('#exTextInput') ? el.querySelector('#exTextInput').value : (saved.text || ''),
        checks,
        prosAct: el.querySelector('#pcProsAct') ? el.querySelector('#pcProsAct').value : (saved.prosAct || ''),
        consAct: el.querySelector('#pcConsAct') ? el.querySelector('#pcConsAct').value : (saved.consAct || ''),
        prosResist: el.querySelector('#pcProsResist') ? el.querySelector('#pcProsResist').value : (saved.prosResist || ''),
        consResist: el.querySelector('#pcConsResist') ? el.querySelector('#pcConsResist').value : (saved.consResist || ''),
        chain: el.querySelector('#chSit') ? { situation: el.querySelector('#chSit').value.trim(), thought: el.querySelector('#chTho').value.trim(), emotion: el.querySelector('#chEmo').value.trim(), body: el.querySelector('#chBod').value.trim(), urge: el.querySelector('#chUrg').value.trim(), action: el.querySelector('#chAct').value.trim(), consequence: el.querySelector('#chCon').value.trim() } : (saved.chain || {}),
        ps: el.querySelector('#ps1') ? { s1: el.querySelector('#ps1').value.trim(), s2: el.querySelector('#ps2').value.trim(), s3: el.querySelector('#ps3').value.trim(), s4: el.querySelector('#ps4').value.trim() } : (saved.ps || {}),
        cope: el.querySelector('#cp1') ? { event: el.querySelector('#cp1').value.trim(), emotions: el.querySelector('#cp2').value.trim(), skills: el.querySelector('#cp3').value.trim(), rehearse: el.querySelector('#cp4').value.trim() } : (saved.cope || {}),
        reflection: el.querySelector('#lessonReflInput').value,
        completed: markDone ? true : Boolean(saved.completed),
        updatedAt: new Date().toISOString()
      };
    }

    async function persistLesson(markDone) {
      const rec = buildExerciseRecord(markDone);
      await window.MindBridgeDB.put('exercises', rec);
      state.exercises[lesson.id] = rec;
      if (markDone) {
        const log = { id: 'pr_' + Date.now(), skillId: lesson.id, title: lesson.title, createdAt: new Date().toISOString() };
        await window.MindBridgeDB.put('practice_log', log);
        state.practiceLog.unshift(log);
      }
      toast(t('exerciseSaved'));
      renderLessonDetail(el, lesson);
    }

    const sendDiaryBtn = el.querySelector('#sendChainDiaryBtn');
    if (sendDiaryBtn) {
      sendDiaryBtn.onclick = async () => {
        const rec = buildExerciseRecord(true);
        await window.MindBridgeDB.put('exercises', rec);
        state.exercises[lesson.id] = rec;
        const ch = rec.chain;
        const diaryEntry = { id: 'dia_' + Date.now(), emotions: ch.emotion ? ['other'] : [], intensity: 5, trigger: ch.situation || '', thoughts: ch.thought || '', body: ch.body || '', urges: ch.urge || '', skills: lesson.title, helped: 'yes', outcome: [ch.action, ch.consequence].filter(Boolean).join(' → '), notes: ch.emotion ? ('Emotion named: ' + ch.emotion) : '', createdAt: new Date().toISOString() };
        await window.MindBridgeDB.put('diary', diaryEntry);
        state.diary.unshift(diaryEntry);
        toast(t('chainSentToDiary'));
        renderLessonDetail(el, lesson);
      };
    }
    el.querySelector('#saveExBtn').onclick = () => persistLesson(false);
    el.querySelector('#markCompleteBtn').onclick = () => persistLesson(true);
  }

  // ---------- PRACTICE VIEW + PHASE 4 OFFLINE CALM AUDIO STUDIO ----------
  function renderAudioStudioHTML() {
    const activeAmb = window.MindBridgeAudio.getActiveAmbient();
    const recordingNow = window.MindBridgeAudio.isRecording();
    const playingClipId = window.MindBridgeAudio.getActiveClipId();
    const canRec = window.MindBridgeAudio.canRecord();

    return `
      <div class="illustration-frame">
        <img src="./audio-calm.svg" alt="Offline Calm Audio Studio" />
      </div>

      <div class="card">
        <h2>${esc(t('audioStudioTitle'))}</h2>
        <p class="muted small">${esc(t('audioStudioSub'))}</p>

        <label class="check-item" style="margin-bottom:8px;">
          <input type="checkbox" id="chimeToggleBox" ${state.settings.chimeEnabled ? 'checked' : ''} />
          <span class="small">${esc(t('chimeToggle'))}</span>
        </label>
        <label class="check-item" style="margin-bottom:10px;">
          <input type="checkbox" id="voiceToggleBox" ${state.settings.voiceGuidance ? 'checked' : ''} />
          <span class="small">${esc(t('voiceToggle'))}</span>
        </label>

        <div class="slider-wrap">
          <div class="slider-header">
            <label for="audioVolSlider" class="small" style="font-weight:600;">${esc(t('audioVolumeLabel'))}</label>
            <span class="intensity-badge" id="audioVolVal">${state.settings.audioVolume}%</span>
          </div>
          <input type="range" id="audioVolSlider" min="0" max="100" value="${state.settings.audioVolume}" />
        </div>

        <div class="field" style="margin-top:10px;">
          <label>${esc(t('voiceSpeedLabel'))}</label>
          <div class="btn-row">
            ${[['slow', t('speedSlow')], ['calm', t('speedCalm')], ['normal', t('speedNormal')]].map(([sp, lbl]) => `
              <button class="btn btn-sm ${state.settings.voiceSpeed === sp ? 'btn-primary' : 'btn-secondary'}" data-vspeed="${sp}">${esc(lbl)}</button>
            `).join('')}
          </div>
        </div>

        <div class="btn-row">
          <button class="btn btn-secondary btn-sm" id="testChimeBtn">${esc(t('testChimeBtn'))}</button>
          <button class="btn btn-secondary btn-sm" id="testVoiceBtn">${esc(t('testVoiceBtn'))}</button>
        </div>
      </div>

      <!-- Offline Ambient Soundscapes -->
      <div class="card card-teal">
        <h3>${esc(t('ambientLabel'))}</h3>
        <div class="chip-group">
          ${[['none', t('ambientNone')], ['rain', t('ambientRain')], ['pad', t('ambientPad')], ['wind', t('ambientWind')]].map(([id, lbl]) => `
            <button type="button" class="chip ${state.settings.ambientSound === id ? 'selected' : ''}" data-amb="${id}">${esc(lbl)}</button>
          `).join('')}
        </div>
        <div class="btn-row">
          <button class="btn btn-primary btn-sm" id="toggleAmbPlayBtn">${activeAmb !== 'none' ? esc(t('ambientStopBtn')) : esc(t('ambientPlayBtn'))}</button>
        </div>
      </div>

      <!-- Personal Offline Voice Guidance Clips -->
      <div class="card">
        <h3>${esc(t('personalAudioTitle'))}</h3>
        <p class="muted small">${esc(t('personalAudioSub'))}</p>
        <div class="field">
          <input type="text" id="clipLabelInput" placeholder="${esc(t('recTitlePlaceholder'))}" />
        </div>
        ${!canRec ? `<p class="muted small">${esc(t('recNotSupported'))}</p>` : ''}
        <div class="btn-row" style="margin-bottom:12px;">
          ${canRec ? `<button class="btn ${recordingNow ? 'btn-urgent' : 'btn-primary'} btn-sm" id="recToggleBtn">${recordingNow ? esc(t('recStopBtn')) : esc(t('recStartBtn'))}</button>` : ''}
          <button class="btn btn-secondary btn-sm" id="importClipBtn">${esc(t('recImportBtn'))}</button>
        </div>

        ${state.customAudio.length ? state.customAudio.map((clip) => `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 0;border-top:1px solid var(--border);">
            <div style="min-width:0;">
              <strong class="small" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(clip.title)}</strong>
              <span class="muted small">${Math.max(1, Math.round((clip.size || 0) / 1024))} KB · Offline</span>
            </div>
            <div style="display:flex;gap:6px;flex-shrink:0;">
              <button class="btn ${playingClipId === clip.id ? 'btn-urgent' : 'btn-primary'} btn-sm" data-play-clip="${esc(clip.id)}">${playingClipId === clip.id ? esc(t('recStopPlayBtn')) : esc(t('recPlayBtn'))}</button>
              <button class="btn btn-secondary btn-sm" data-del-clip="${esc(clip.id)}">${esc(t('diaryDeleteBtn'))}</button>
            </div>
          </div>
        `).join('') : `<p class="muted small" style="margin:0;">${esc(t('recNoClips'))}</p>`}
      </div>
    `;
  }

  function renderPractice() {
    const el = document.getElementById('view-practice');
    const practices = window.MindBridgeI18N.getPractices();
    const active = window.MindBridgeI18N.getPracticeById(state.activePracticeId);

    if (!active) {
      let innerHtml = '';
      if (state.practiceTab === 'audio') {
        innerHtml = renderAudioStudioHTML();
      } else {
        const filters = [
          { id: 'all', label: t('practiceFilterAll') }, { id: 'quick', label: t('practiceFilterQuick') },
          { id: 'sleep', label: t('practiceFilterSleep') }, { id: 'emotion', label: t('practiceFilterEmotion') },
          { id: 'deep', label: t('practiceFilterDeep') }
        ];
        const shown = practices.filter((p) => state.practiceFilter === 'all' ? true : (state.practiceFilter === 'deep' ? p.durationSec >= 300 : p.filterGroup === state.practiceFilter));

        innerHtml = `
          <div class="card card-teal">
            <h3>${esc(t('presetsTitle'))}</h3>
            <button class="preset-card" id="presetMorningBtn">
              <div><strong>${esc(t('presetMorningTitle'))}</strong><span>${esc(t('presetMorningSub'))}</span></div>
              <span>→</span>
            </button>
            <button class="preset-card" id="presetCrisisBtn">
              <div><strong>${esc(t('presetCrisisTitle'))}</strong><span>${esc(t('presetCrisisSub'))}</span></div>
              <span>→</span>
            </button>
            <button class="preset-card" id="presetSleepBtn" style="margin-bottom:0;">
              <div><strong>${esc(t('presetSleepTitle'))}</strong><span>${esc(t('presetSleepSub'))}</span></div>
              <span>→</span>
            </button>
          </div>

          <div class="pill-tabs">${filters.map((f) => `<button class="pill-tab ${state.practiceFilter === f.id ? 'active' : ''}" data-pfilter="${f.id}">${esc(f.label)}</button>`).join('')}</div>
          ${shown.map((p) => `<div class="card" style="cursor:pointer;" data-start-practice="${esc(p.id)}"><span class="badge badge-teal">${esc(p.category)}</span><h3>${esc(p.title)}</h3><p class="muted small">${esc(p.desc)}</p><button class="btn btn-primary btn-sm">${esc(t('startNow'))}</button></div>`).join('')}
        `;
      }

      el.innerHTML = `
        <h1>${esc(t('practiceTitle'))}</h1>
        <p class="muted small">${esc(t('practiceSub'))}</p>
        <div class="pill-tabs">
          <button class="pill-tab ${state.practiceTab === 'list' ? 'active' : ''}" data-ptab="list">${esc(t('practiceListTab'))}</button>
          <button class="pill-tab ${state.practiceTab === 'audio' ? 'active' : ''}" data-ptab="audio">${esc(t('audioStudioTab'))}</button>
        </div>
        ${innerHtml}
      `;

      el.querySelectorAll('[data-ptab]').forEach((b) => {
        b.onclick = () => { state.practiceTab = b.getAttribute('data-ptab'); renderPractice(); };
      });

      if (state.practiceTab === 'audio') {
        el.querySelector('#chimeToggleBox').onchange = (e) => {
          state.settings.chimeEnabled = e.target.checked; savePreferences();
          if (e.target.checked) window.MindBridgeAudio.playCue('chime', state.settings);
        };
        el.querySelector('#voiceToggleBox').onchange = (e) => { state.settings.voiceGuidance = e.target.checked; savePreferences(); };
        const volSl = el.querySelector('#audioVolSlider');
        volSl.oninput = () => {
          state.settings.audioVolume = Number(volSl.value);
          el.querySelector('#audioVolVal').textContent = state.settings.audioVolume + '%';
          window.MindBridgeAudio.setAmbientVolume(state.settings.audioVolume);
          savePreferences();
        };
        el.querySelectorAll('[data-vspeed]').forEach((b) => {
          b.onclick = () => { state.settings.voiceSpeed = b.getAttribute('data-vspeed'); savePreferences(); renderPractice(); };
        });
        el.querySelector('#testChimeBtn').onclick = () => {
          const prev = state.settings.chimeEnabled;
          state.settings.chimeEnabled = true;
          window.MindBridgeAudio.playCue('chime', state.settings);
          state.settings.chimeEnabled = prev;
        };
        el.querySelector('#testVoiceBtn').onclick = () => {
          const sample = state.settings.lang === 'am' ? 'ቀስ ብለው ይተንፍሱ። በዚህ ቅጽበት ደህና ነዎት።' : 'Breathe in gently. You are steady in this moment.';
          const prev = state.settings.voiceGuidance;
          state.settings.voiceGuidance = true;
          window.MindBridgeAudio.speak(sample, state.settings);
          state.settings.voiceGuidance = prev;
        };
        el.querySelectorAll('[data-amb]').forEach((b) => {
          b.onclick = () => {
            state.settings.ambientSound = b.getAttribute('data-amb');
            savePreferences();
            if (window.MindBridgeAudio.getActiveAmbient() !== 'none' || state.settings.ambientSound !== 'none') {
              if (state.settings.ambientSound === 'none') window.MindBridgeAudio.stopAmbient();
              else window.MindBridgeAudio.startAmbient(state.settings.ambientSound, state.settings.audioVolume);
            }
            renderPractice();
          };
        });
        el.querySelector('#toggleAmbPlayBtn').onclick = () => {
          if (window.MindBridgeAudio.getActiveAmbient() !== 'none') {
            window.MindBridgeAudio.stopAmbient();
          } else {
            const pick = state.settings.ambientSound === 'none' ? 'rain' : state.settings.ambientSound;
            state.settings.ambientSound = pick;
            savePreferences();
            window.MindBridgeAudio.startAmbient(pick, state.settings.audioVolume);
          }
          renderPractice();
        };
        const recBtn = el.querySelector('#recToggleBtn');
        if (recBtn) {
          recBtn.onclick = async () => {
            if (window.MindBridgeAudio.isRecording()) {
              try {
                const res = await window.MindBridgeAudio.stopRecording();
                const label = (el.querySelector('#clipLabelInput').value || '').trim() || ('Voice Clip ' + new Date().toLocaleTimeString());
                const clip = { id: 'aud_' + Date.now(), title: label, dataUrl: res.dataUrl, mimeType: res.mimeType, size: res.size, createdAt: new Date().toISOString() };
                await window.MindBridgeDB.put('custom_audio', clip);
                state.customAudio.unshift(clip);
                toast(t('recSavedToast'));
                renderPractice();
              } catch (err) { toast('Could not save recording.'); }
            } else {
              try { await window.MindBridgeAudio.startRecording(); renderPractice(); }
              catch (err) { toast(t('recNotSupported')); }
            }
          };
        }
        el.querySelector('#importClipBtn').onclick = () => document.getElementById('importAudioInput').click();
        el.querySelectorAll('[data-play-clip]').forEach((b) => {
          b.onclick = () => {
            const id = b.getAttribute('data-play-clip');
            if (window.MindBridgeAudio.getActiveClipId() === id) {
              window.MindBridgeAudio.stopCustomClip();
              renderPractice();
            } else {
              const clip = state.customAudio.find((c) => c.id === id);
              if (clip) {
                window.MindBridgeAudio.playCustomClip(clip, state.settings.audioVolume, () => renderPractice());
                renderPractice();
              }
            }
          };
        });
        el.querySelectorAll('[data-del-clip]').forEach((b) => {
          b.onclick = async () => {
            const id = b.getAttribute('data-del-clip');
            if (window.MindBridgeAudio.getActiveClipId() === id) window.MindBridgeAudio.stopCustomClip();
            await window.MindBridgeDB.remove('custom_audio', id);
            state.customAudio = state.customAudio.filter((c) => c.id !== id);
            toast(t('recDeletedToast'));
            renderPractice();
          };
        });
      } else {
        el.querySelector('#presetMorningBtn').onclick = () => openPractice('paced_breathing', 'pad');
        el.querySelector('#presetCrisisBtn').onclick = () => {
          state.settings.chimeEnabled = true; savePreferences();
          window.MindBridgeAudio.playCue('chime', state.settings);
          openPractice('stop_reset');
        };
        el.querySelector('#presetSleepBtn').onclick = () => openPractice('sleep_wind_down_10', 'wind');
        el.querySelectorAll('[data-pfilter]').forEach((b) => { b.onclick = () => { state.practiceFilter = b.getAttribute('data-pfilter'); renderPractice(); }; });
        el.querySelectorAll('[data-start-practice]').forEach((c) => { c.onclick = () => openPractice(c.getAttribute('data-start-practice')); });
      }
      return;
    }

    // Active Practice Runner
    const pct = Math.min(100, Math.round((state.practiceElapsed / active.durationSec) * 100));
    const rem = Math.max(0, active.durationSec - state.practiceElapsed);
    const remLabel = `${Math.floor(rem / 60)}:${String(rem % 60).padStart(2, '0')}`;
    const activeAmb = window.MindBridgeAudio.getActiveAmbient();

    let stageHtml = '';
    if (active.type === 'breathing') {
      stageHtml = `<div class="breath-stage"><div id="breathCircle" class="breath-circle"><span id="breathPhaseText">${esc(t('ready'))}</span></div><p class="muted small">${esc(active.caution)}</p></div>`;
    } else if (active.type === 'guided_steps') {
      const idx = Math.min(active.steps.length - 1, Math.floor(state.practiceElapsed / (active.durationSec / active.steps.length)));
      stageHtml = `<div class="card card-teal" style="margin:14px 0;"><span class="badge badge-teal">${idx + 1} / ${active.steps.length}</span><p id="guidedStepPrompt" style="font-size:1.04rem;font-weight:600;margin:6px 0 0 0;">${esc(active.steps[idx])}</p></div>`;
    } else if (active.type === 'grounding_checklist') {
      stageHtml = `<div style="margin:14px 0;">${active.items.map((it, i) => `<label class="check-item"><input type="checkbox" class="ground-chk" data-i="${i}" /><span>${esc(it)}</span></label>`).join('')}</div>`;
    }

    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">
        <button class="btn btn-secondary btn-sm" id="backPracticesBtn">← ${esc(t('practiceTitle'))}</button>
        <button class="btn btn-secondary btn-sm" id="practiceAmbToggleBtn">${activeAmb !== 'none' ? esc(t('ambientStopBtn')) : esc(t('ambientPlayBtn'))}</button>
      </div>
      <div class="card">
        <span class="badge badge-teal">${esc(active.category)}</span>
        <h2>${esc(active.title)}</h2>
        <p class="muted small">${esc(active.desc)}</p>
        <div class="progress-track"><div class="progress-fill" id="practiceProgressBar" style="width:${pct}%;"></div></div>
        <div style="display:flex;justify-content:space-between;" class="small muted"><span id="practiceTimeRem">${remLabel}</span><span>${pct}%</span></div>
        ${stageHtml}
        ${active.type !== 'grounding_checklist' ? `<div class="btn-row"><button class="btn btn-primary" id="practiceToggleBtn">${state.practiceRunning ? esc(t('pauseBtn')) : (state.practiceElapsed > 0 ? esc(t('resumeBtn')) : esc(t('startBtn')))}</button><button class="btn btn-secondary" id="practiceRestartBtn">${esc(t('restartBtn'))}</button></div>` : ''}
        <div class="divider"></div>
        <p class="small muted">${esc(t('donePractice'))}</p>
        <button class="btn btn-secondary btn-block btn-sm" id="logPracticeNowBtn">${esc(t('logPracticeBtn'))}</button>
      </div>
    `;

    el.querySelector('#backPracticesBtn').onclick = () => { stopPracticeTimer(); window.MindBridgeAudio.stopAmbient(); state.activePracticeId = null; renderPractice(); };
    el.querySelector('#practiceAmbToggleBtn').onclick = () => {
      if (window.MindBridgeAudio.getActiveAmbient() !== 'none') {
        window.MindBridgeAudio.stopAmbient();
      } else {
        const pick = state.settings.ambientSound === 'none' ? 'rain' : state.settings.ambientSound;
        window.MindBridgeAudio.startAmbient(pick, state.settings.audioVolume);
      }
      renderPractice();
    };
    el.querySelector('#logPracticeNowBtn').onclick = async () => {
      const log = { id: 'pr_' + Date.now(), skillId: active.id, title: active.title, createdAt: new Date().toISOString() };
      await window.MindBridgeDB.put('practice_log', log);
      state.practiceLog.unshift(log);
      toast(t('exerciseSaved'));
    };

    if (active.type === 'grounding_checklist') {
      const boxes = el.querySelectorAll('.ground-chk');
      boxes.forEach((b) => { b.onchange = () => { el.querySelector('#practiceProgressBar').style.width = Math.round((el.querySelectorAll('.ground-chk:checked').length / boxes.length) * 100) + '%'; if (b.checked) window.MindBridgeAudio.playCue('chime', state.settings); }; });
      return;
    }

    function updateBreathUI(sec) {
      const circle = document.getElementById('breathCircle');
      const phaseText = document.getElementById('breathPhaseText');
      if (!circle || !phaseText) return;
      const c = sec % 11;
      let phase = 'inhale', label = t('inhale'), cue = 'inhale';
      if (c === 4) { phase = 'hold'; label = t('hold'); cue = ''; }
      else if (c >= 5) { phase = 'exhale'; label = t('exhale'); cue = 'exhale'; }
      if (circle.dataset.phase !== phase) {
        circle.className = 'breath-circle ' + phase;
        circle.dataset.phase = phase;
        phaseText.textContent = label;
        if (cue) window.MindBridgeAudio.playCue(cue, state.settings);
        window.MindBridgeAudio.speak(label, state.settings);
      }
    }

    function tickPractice() {
      state.practiceElapsed += 1;
      const pctNow = Math.min(100, Math.round((state.practiceElapsed / active.durationSec) * 100));
      const remNow = Math.max(0, active.durationSec - state.practiceElapsed);
      const bar = document.getElementById('practiceProgressBar'); const timeEl = document.getElementById('practiceTimeRem');
      if (bar) bar.style.width = pctNow + '%';
      if (timeEl) timeEl.textContent = `${Math.floor(remNow / 60)}:${String(remNow % 60).padStart(2, '0')}`;
      if (active.type === 'breathing') updateBreathUI(state.practiceElapsed);
      else if (active.type === 'guided_steps') {
        const idx = Math.min(active.steps.length - 1, Math.floor(state.practiceElapsed / (active.durationSec / active.steps.length)));
        const pEl = document.getElementById('guidedStepPrompt');
        if (pEl && pEl.textContent !== active.steps[idx]) {
          pEl.textContent = active.steps[idx];
          window.MindBridgeAudio.playCue('chime', state.settings);
          window.MindBridgeAudio.speak(active.steps[idx], state.settings);
        }
      }
      if (state.practiceElapsed >= active.durationSec) {
        stopPracticeTimer();
        window.MindBridgeAudio.playCue('chime', state.settings);
        renderPractice();
        toast(t('donePractice'));
      }
    }

    el.querySelector('#practiceToggleBtn').onclick = () => {
      if (state.practiceRunning) { stopPracticeTimer(); renderPractice(); }
      else {
        if (state.practiceElapsed >= active.durationSec) state.practiceElapsed = 0;
        state.practiceRunning = true;
        if (active.type === 'breathing') updateBreathUI(state.practiceElapsed);
        else if (active.type === 'guided_steps') {
          window.MindBridgeAudio.playCue('chime', state.settings);
          window.MindBridgeAudio.speak(active.steps[0], state.settings);
        }
        el.querySelector('#practiceToggleBtn').textContent = t('pauseBtn');
        state.practiceTimer = setInterval(tickPractice, 1000);
      }
    };
    el.querySelector('#practiceRestartBtn').onclick = () => { stopPracticeTimer(); state.practiceElapsed = 0; renderPractice(); };
  }

  // ---------- SETTINGS, REMINDERS, ACCESSIBILITY & OFFLINE HEALTH MODAL ----------
  function openSettingsModal() {
    const modal = document.getElementById('settingsModal');
    const sheet = document.getElementById('settingsSheetContent');
    const rem = state.settings.reminders || {};

    sheet.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h2>${esc(t('settingsTitle'))}</h2>
        <button class="btn btn-secondary btn-sm" id="closeSettingsBtn">${esc(t('closeBtn'))}</button>
      </div>

      <!-- Language, Theme & Accessibility -->
      <div class="card">
        <div class="field"><label>${esc(t('languageLabel'))}</label><div class="btn-row"><button class="btn btn-sm ${state.settings.lang === 'en' ? 'btn-primary' : 'btn-secondary'}" data-set-lang="en">English</button><button class="btn btn-sm ${state.settings.lang === 'am' ? 'btn-primary' : 'btn-secondary'}" data-set-lang="am">አማርኛ</button></div></div>
        <div class="field"><label>${esc(t('themeLabel'))}</label><div class="btn-row"><button class="btn btn-sm ${state.settings.theme === 'light' ? 'btn-primary' : 'btn-secondary'}" data-set-theme="light">${esc(t('themeLight'))}</button><button class="btn btn-sm ${state.settings.theme === 'dark' ? 'btn-primary' : 'btn-secondary'}" data-set-theme="dark">${esc(t('themeDark'))}</button></div></div>
        <div class="field"><label>${esc(t('fontLabel'))}</label><div class="btn-row">${['sm', 'md', 'lg', 'xl'].map((sz) => `<button class="btn btn-sm ${state.settings.fontSize === sz ? 'btn-primary' : 'btn-secondary'}" data-set-font="${sz}">${sz.toUpperCase()}</button>`).join('')}</div></div>
        <div class="divider"></div>
        <h3>${esc(t('accessibilityTitle'))}</h3>
        <label class="check-item"><input type="checkbox" id="highContrastBox" ${state.settings.highContrast ? 'checked' : ''} /><span class="small">${esc(t('highContrastLabel'))}</span></label>
        <label class="check-item" style="margin-bottom:0;"><input type="checkbox" id="reducedMotionBox" ${state.settings.reducedMotion ? 'checked' : ''} /><span class="small">${esc(t('reducedMotionLabel'))}</span></label>
      </div>

      <!-- Gentle User-Controlled Reminders -->
      <div class="card">
        <h3>${esc(t('remindersTitle'))}</h3>
        <p class="muted small">${esc(t('remindersSub'))}</p>
        <div class="rem-row">
          <label style="display:flex;align-items:center;gap:8px;margin:0;cursor:pointer;">
            <input type="checkbox" id="remMornChk" ${rem.morningEnabled ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--teal);" />
            <span class="small">${esc(t('remMorningLabel'))}</span>
          </label>
          <input type="time" id="remMornTime" value="${esc(rem.morningTime || '08:00')}" />
        </div>
        <div class="rem-row">
          <label style="display:flex;align-items:center;gap:8px;margin:0;cursor:pointer;">
            <input type="checkbox" id="remMidChk" ${rem.middayEnabled ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--teal);" />
            <span class="small">${esc(t('remMiddayLabel'))}</span>
          </label>
          <input type="time" id="remMidTime" value="${esc(rem.middayTime || '13:00')}" />
        </div>
        <div class="rem-row">
          <label style="display:flex;align-items:center;gap:8px;margin:0;cursor:pointer;">
            <input type="checkbox" id="remEveChk" ${rem.eveningEnabled ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--teal);" />
            <span class="small">${esc(t('remEveningLabel'))}</span>
          </label>
          <input type="time" id="remEveTime" value="${esc(rem.eveningTime || '21:00')}" />
        </div>
        <div class="rem-row">
          <label style="display:flex;align-items:center;gap:8px;margin:0;cursor:pointer;">
            <input type="checkbox" id="remCustChk" ${rem.customEnabled ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--teal);" />
            <span class="small">${esc(t('remCustomLabel'))}</span>
          </label>
          <input type="time" id="remCustTime" value="${esc(rem.customTime || '20:00')}" />
        </div>
        <div class="field"><input type="text" id="remCustText" placeholder="${esc(t('remCustomTextPlaceholder'))}" value="${esc(rem.customText || '')}" /></div>
        <button class="btn btn-primary btn-block btn-sm" id="saveRemBtn">${esc(t('remSaveBtn'))}</button>
        <div class="btn-row">
          <button class="btn btn-secondary btn-sm" id="reqNotifBtn">${esc(t('remNotifBtn'))}</button>
          <button class="btn btn-secondary btn-sm" id="exportIcsBtn">${esc(t('remExportIcsBtn'))}</button>
        </div>
      </div>

      <!-- Offline Readiness & Local Storage Health -->
      <div class="card">
        <h3>${esc(t('offlineHealthTitle'))}</h3>
        <p class="small muted">${esc(t('offlineStorageSummary'))}: ${state.diary.length} diary · ${state.diaryCards.length} cards · ${state.practiceLog.length} practices · ${state.customAudio.length} audio clips</p>
        ${state.offlineCacheReport ? `<p class="small" style="color:var(--green);font-weight:600;">✓ ${esc(state.offlineCacheReport)}</p>` : ''}
        <button class="btn btn-secondary btn-block btn-sm" id="verifyCacheBtn">${esc(t('offlineCacheCheckBtn'))}</button>
      </div>

      <!-- PIN Lock -->
      <div class="card">
        <h3>${esc(t('pinTitle'))}</h3><p class="muted small">${esc(t('pinDesc'))}</p>
        <div class="field"><input type="password" inputmode="numeric" maxlength="4" id="newPinInput" placeholder="${esc(t('pinPlaceholder'))}" /></div>
        <div class="btn-row"><button class="btn btn-primary btn-sm" id="savePinBtn">${esc(t('pinSetBtn'))}</button>${state.settings.pinHash ? `<button class="btn btn-secondary btn-sm" id="lockNowBtn">${esc(t('lockNowBtn'))}</button><button class="btn btn-secondary btn-sm" id="removePinBtn">${esc(t('pinRemoveBtn'))}</button>` : ''}</div>
      </div>

      <!-- Backup & Delete -->
      <div class="card">
        <h3>${esc(t('dataTitle'))}</h3>
        <div class="card card-amber" style="padding:12px;margin-bottom:10px;"><p class="small" style="margin:0;">${esc(t('backupWarning'))}</p></div>
        <div class="btn-row"><button class="btn btn-secondary btn-sm" id="backupJsonBtn">${esc(t('backupBtn'))}</button><button class="btn btn-secondary btn-sm" id="restoreJsonBtn">${esc(t('restoreBtn'))}</button></div>
        <button class="btn btn-outline-urgent btn-block btn-sm" style="margin-top:10px;" id="wipeAllBtn">${esc(t('wipeBtn'))}</button>
      </div>

      <!-- About & Copyright -->
      <div class="card card-teal">
        <h3>${esc(t('aboutTitle'))}</h3><p class="small">${esc(t('disclaimerText'))}</p>
        <div class="divider"></div><p class="small" style="white-space:pre-line;font-weight:700;margin:0;">${esc(t('copyrightBlock'))}</p>
      </div>
    `;
    modal.classList.add('open');

    sheet.querySelector('#closeSettingsBtn').onclick = () => modal.classList.remove('open');
    sheet.querySelectorAll('[data-set-lang]').forEach((b) => { b.onclick = () => { state.settings.lang = b.getAttribute('data-set-lang'); savePreferences(); renderActiveView(); openSettingsModal(); }; });
    sheet.querySelectorAll('[data-set-theme]').forEach((b) => { b.onclick = () => { state.settings.theme = b.getAttribute('data-set-theme'); savePreferences(); openSettingsModal(); }; });
    sheet.querySelectorAll('[data-set-font]').forEach((b) => { b.onclick = () => { state.settings.fontSize = b.getAttribute('data-set-font'); savePreferences(); openSettingsModal(); }; });
    sheet.querySelector('#highContrastBox').onchange = (e) => { state.settings.highContrast = e.target.checked; savePreferences(); };
    sheet.querySelector('#reducedMotionBox').onchange = (e) => { state.settings.reducedMotion = e.target.checked; savePreferences(); };

    sheet.querySelector('#saveRemBtn').onclick = () => {
      state.settings.reminders = {
        morningEnabled: sheet.querySelector('#remMornChk').checked,
        morningTime: sheet.querySelector('#remMornTime').value || '08:00',
        middayEnabled: sheet.querySelector('#remMidChk').checked,
        middayTime: sheet.querySelector('#remMidTime').value || '13:00',
        eveningEnabled: sheet.querySelector('#remEveChk').checked,
        eveningTime: sheet.querySelector('#remEveTime').value || '21:00',
        customEnabled: sheet.querySelector('#remCustChk').checked,
        customTime: sheet.querySelector('#remCustTime').value || '20:00',
        customText: sheet.querySelector('#remCustText').value.trim()
      };
      savePreferences();
      renderActiveView();
      toast(t('remSavedToast'));
    };

    sheet.querySelector('#reqNotifBtn').onclick = async () => {
      const res = await window.MindBridgeReminders.requestNotificationPermission();
      toast(res === 'granted' ? t('remNotifGranted') : t('remNotifDenied'));
    };

    sheet.querySelector('#exportIcsBtn').onclick = () => {
      sheet.querySelector('#saveRemBtn').click();
      window.MindBridgeReminders.exportRemindersICS(state.settings.reminders, t);
      toast(t('remIcsExported'));
    };

    sheet.querySelector('#verifyCacheBtn').onclick = async () => {
      try {
        if ('caches' in window) {
          const keys = await caches.keys();
          let count = 0;
          for (const k of keys) {
            if (k.startsWith('mindbridge-')) {
              const c = await caches.open(k);
              count += (await c.keys()).length;
            }
          }
          state.offlineCacheReport = `${t('offlineCacheVerified')}: ${count} ${t('offlineCacheFiles')}`;
        } else {
          state.offlineCacheReport = t('offlineReady');
        }
      } catch (e) {
        state.offlineCacheReport = t('offlineReady');
      }
      openSettingsModal();
    };

    sheet.querySelector('#savePinBtn').onclick = async () => {
      const val = sheet.querySelector('#newPinInput').value.trim();
      if (!/^\d{4}$/.test(val)) { toast(t('pinPlaceholder')); return; }
      state.settings.pinHash = await window.MindBridgeDB.hashPin(val); state.unlocked = true; savePreferences(); toast('PIN saved.'); openSettingsModal();
    };
    const lockBtn = sheet.querySelector('#lockNowBtn');
    if (lockBtn) {
      lockBtn.onclick = () => {
        stopPracticeTimer();
        window.MindBridgeAudio.stopAll();
        state.unlocked = false;
        modal.classList.remove('open');
        const pinScreen = document.getElementById('pinScreen');
        const pinIn = document.getElementById('pinUnlockInput');
        document.getElementById('pinErrorMsg').textContent = '';
        if (pinIn) pinIn.value = '';
        pinScreen.classList.add('open');
        if (pinIn) pinIn.focus();
      };
    }
    const rmPin = sheet.querySelector('#removePinBtn'); if (rmPin) rmPin.onclick = () => { state.settings.pinHash = ''; savePreferences(); toast('PIN removed.'); openSettingsModal(); };
    sheet.querySelector('#backupJsonBtn').onclick = async () => {
      const payload = await window.MindBridgeDB.exportAllData();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'MindBridge_Backup_' + new Date().toISOString().slice(0, 10) + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    sheet.querySelector('#restoreJsonBtn').onclick = () => document.getElementById('restoreFileInput').click();
    sheet.querySelector('#wipeAllBtn').onclick = async () => {
      if (!confirm(t('wipeConfirm'))) return;
      window.MindBridgeAudio.stopAll();
      await window.MindBridgeDB.wipeAllData();
      state.settings = window.MindBridgeDB.defaultSettings(); state.safetyPlan = window.MindBridgeDB.defaultSafetyPlan();
      state.checkins = []; state.diary = []; state.diaryCards = []; state.coachSessions = []; state.practiceLog = []; state.customAudio = []; state.exercises = {}; state.lastRec = null;
      applyThemeAndFont(); modal.classList.remove('open'); window.MindBridgeNav.go('home'); toast('All local data deleted.');
    };
  }

  function renderActiveView() {
    renderChrome();
    const v = window.MindBridgeNav.getView();
    if (v === 'home') renderHome();
    else if (v === 'learn') renderLearn();
    else if (v === 'practice') renderPractice();
    else if (v === 'help') window.MindBridgeSafety.renderHelpView(document.getElementById('view-help'), { state, t, onOpenPractice: openPractice, onOpenLesson: openLesson, onOpenSafety: openSafety, onRender: renderActiveView });
    else if (v === 'safety') window.MindBridgeSafety.renderSafetyPlanView(document.getElementById('view-safety'), { state, t, toast, onRender: renderActiveView });
    else if (v === 'coach') window.MindBridgeCoach.renderCoachView(document.getElementById('view-coach'), { state, t, toast, onOpenPractice: openPractice, onOpenLesson: openLesson, onOpenHelp: openHelp, onRender: renderActiveView });
    else if (v === 'diary') window.MindBridgeProgress.renderDiaryAndProgressView(document.getElementById('view-diary'), { state, t, toast, onOpenSafety: openSafety, onRender: renderActiveView });
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('./service-worker.js').then((reg) => {
      if (reg.waiting) { state.waitingSW = reg.waiting; document.getElementById('updateBanner').classList.add('show'); }
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing; if (!nw) return;
        nw.addEventListener('statechange', () => { if (nw.state === 'installed' && navigator.serviceWorker.controller) { state.waitingSW = nw; document.getElementById('updateBanner').classList.add('show'); } });
      });
    }).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => { window.location.reload(); });
  }

  async function init() {
    await loadUserStores();
    applyThemeAndFont();
    try { await window.MindBridgeI18N.init(state.settings.lang); }
    catch (err) {
      document.getElementById('view-home').innerHTML = `<div class="card card-amber"><h2>Local Server or GitHub Pages Required</h2><p class="small">MindBridge loads bilingual JSON files from <code>./english.json</code> and <code>./amharic.json</code>. Please open MindBridge via GitHub Pages (HTTPS) or a local web server rather than direct <code>file://</code> mode.</p></div>`;
      return;
    }
    registerServiceWorker();
    window.MindBridgeNav.setHandler((viewName, opts) => {
      if (viewName !== 'practice') stopPracticeTimer();
      if (viewName === 'learn' && opts.resetSubView) state.activeLessonId = null;
      if (viewName === 'practice' && opts.resetSubView) state.activePracticeId = null;
      renderActiveView();
    });
    window.MindBridgeNav.bindBottomNav();
    window.addEventListener('online', renderChrome);
    window.addEventListener('offline', renderChrome);
    document.getElementById('topHelpBtn').onclick = () => openHelp(null);
    document.getElementById('langToggleBtn').onclick = () => { state.settings.lang = state.settings.lang === 'en' ? 'am' : 'en'; savePreferences(); renderActiveView(); };
    document.getElementById('settingsOpenBtn').onclick = openSettingsModal;
    document.getElementById('settingsModal').onclick = (e) => { if (e.target.id === 'settingsModal') e.target.classList.remove('open'); };
    document.getElementById('updateReloadBtn').onclick = () => { if (state.waitingSW) state.waitingSW.postMessage({ type: 'SKIP_WAITING' }); else window.location.reload(); };

    document.getElementById('restoreFileInput').onchange = async (e) => {
      const file = e.target.files[0]; if (!file) return;
      try { const payload = JSON.parse(await file.text()); await window.MindBridgeDB.importAllData(payload); await loadUserStores(); applyThemeAndFont(); document.getElementById('settingsModal').classList.remove('open'); renderActiveView(); toast('Backup restored.'); }
      catch (err) { toast('Invalid backup file.'); }
      e.target.value = '';
    };

    document.getElementById('importAudioInput').onchange = async (e) => {
      const file = e.target.files[0]; if (!file) return;
      if (file.size > 8 * 1024 * 1024) { toast('Please select an audio file under 8 MB for offline storage.'); e.target.value = ''; return; }
      const reader = new FileReader();
      reader.onloadend = async () => {
        const labelInput = document.getElementById('clipLabelInput');
        const title = (labelInput && labelInput.value.trim()) ? labelInput.value.trim() : file.name;
        const clip = { id: 'aud_' + Date.now(), title, dataUrl: reader.result, mimeType: file.type || 'audio/mpeg', size: file.size, createdAt: new Date().toISOString() };
        await window.MindBridgeDB.put('custom_audio', clip);
        state.customAudio.unshift(clip);
        toast(t('recSavedToast'));
        renderPractice();
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    };

    const pinScreen = document.getElementById('pinScreen');
    const pinInput = document.getElementById('pinUnlockInput');
    async function attemptPinUnlock() {
      const hashed = await window.MindBridgeDB.hashPin(pinInput.value.trim());
      if (hashed === state.settings.pinHash) {
        state.unlocked = true;
        pinInput.value = '';
        document.getElementById('pinErrorMsg').textContent = '';
        pinScreen.classList.remove('open');
      } else {
        document.getElementById('pinErrorMsg').textContent = t('pinWrong');
        pinInput.value = '';
        pinInput.focus();
      }
    }
    document.getElementById('pinUnlockBtn').onclick = attemptPinUnlock;
    pinInput.onkeydown = (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); attemptPinUnlock(); } };
    document.getElementById('pinEmergencyBtn').onclick = () => { pinScreen.classList.remove('open'); openHelp(null); };
    if (state.settings.pinHash && !state.unlocked) {
      pinScreen.classList.add('open');
    }
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        const m = document.getElementById('settingsModal');
        if (m && m.classList.contains('open')) m.classList.remove('open');
      }
    });

    if (window.MindBridgeReminders) {
      window.MindBridgeReminders.maybeFireSoftNotification(state.settings.reminders, t);
    }
    renderActiveView();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
