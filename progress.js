/*
 * MindBridge – Emotional Diary, Daily DBT Card, Pattern Insights & Clinician Handover (v2.0.0 – Final Release)
 * Non-judgmental offline analytics: Pre/Post intensity shift, emotion frequency, helpful skills ranking,
 * trigger theme clusters, 4-module DBT progress bars, 7-Day Daily DBT Card matrix, UTF-8 CSV export,
 * and Explicit-Consent Private Printable Clinician Handover Summary.
 * Developed and owned by: Dr. Yohanis Ewunetu
 * ©2026 Dr. Yohanis Ewunetu. All rights reserved.
 */

window.MindBridgeProgress = (function () {
  'use strict';

  const EMOTIONS = ['calm', 'happy', 'sad', 'anxious', 'angry', 'overwhelmed', 'empty', 'lonely', 'frustrated', 'numb', 'other'];
  const QUICK_SKILLS = ['Wise Mind', 'Observe/Describe', '4–6 Breath', '5-4-3-2-1', 'STOP', 'TIP', 'ACCEPTS', 'Self-Soothe', 'IMPROVE', 'Radical Acceptance', 'Check the Facts', 'Opposite Action', 'Problem Solving', 'ABC PLEASE', 'DEAR MAN', 'GIVE / FAST'];

  function esc(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function formatDate(iso, lang) {
    try {
      return new Date(iso).toLocaleString(lang === 'am' ? 'am-ET' : undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch (e) { return iso || ''; }
  }

  function filterByTimeframe(items, tf, dateField) {
    if (tf === 'all') return items;
    const days = tf === '30' ? 30 : 7;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return items.filter((item) => {
      const raw = item[dateField || 'createdAt'];
      const ts = new Date(raw).getTime();
      return !isNaN(ts) && ts >= cutoff;
    });
  }

  function renderPrePostIntensitySVG(entries, title) {
    const recent = entries.slice(0, 10).reverse();
    if (!recent.length) return '';
    const w = 310, h = 122, pad = 22;
    const slot = (w - pad * 2) / recent.length;
    const barW = Math.max(8, Math.min(18, Math.floor(slot / 2) - 2));
    const bars = recent.map((e, i) => {
      const pre = Number(e.intensity || 0);
      const hasPost = e.postIntensity !== undefined && e.postIntensity !== null && e.postIntensity !== '';
      const post = hasPost ? Number(e.postIntensity) : null;
      const preH = Math.max(4, Math.round((pre / 10) * (h - 38)));
      const x = pad + i * slot;
      const yPre = h - 20 - preH;
      let out = `<rect x="${x.toFixed(1)}" y="${yPre}" width="${barW}" height="${preH}" rx="3" fill="#4A7C9B" fill-opacity="0.78"/>
                 <text x="${(x + barW / 2).toFixed(1)}" y="${yPre - 3}" text-anchor="middle" font-size="8.5" fill="#4A7C9B">${pre}</text>`;
      if (post !== null) {
        const postH = Math.max(4, Math.round((post / 10) * (h - 38)));
        const yPost = h - 20 - postH;
        const x2 = x + barW + 2;
        out += `<rect x="${x2.toFixed(1)}" y="${yPost}" width="${barW}" height="${postH}" rx="3" fill="#2F7D7A"/>
                <text x="${(x2 + barW / 2).toFixed(1)}" y="${yPost - 3}" text-anchor="middle" font-size="8.5" fill="#225E5C">${post}</text>`;
      }
      return out;
    }).join('');

    return `
      <div class="card">
        <h3>${esc(title)}</h3>
        <div class="small muted" style="display:flex;gap:12px;margin-bottom:6px;">
          <span><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:#4A7C9B;margin-right:4px;"></span>Pre-skill</span>
          <span><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:#2F7D7A;margin-right:4px;"></span>Post-skill</span>
        </div>
        <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;" role="img" aria-label="Pre and post skill intensity chart">
          <line x1="${pad}" y1="${h - 20}" x2="${w - pad}" y2="${h - 20}" stroke="#E2DFD7" stroke-width="1.5"/>
          ${bars}
        </svg>
      </div>
    `;
  }

  function computeAnalytics(diaryList, checkinsList, cardsList, t) {
    // 1. Emotion frequencies across diary + checkins
    const emoCounts = {};
    diaryList.forEach((d) => (d.emotions || []).forEach((em) => { emoCounts[em] = (emoCounts[em] || 0) + 1; }));
    checkinsList.forEach((c) => (c.emotions || []).forEach((em) => { emoCounts[em] = (emoCounts[em] || 0) + 1; }));
    const topEmotions = Object.entries(emoCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

    // 2. Most helpful skills
    const skillStats = {};
    diaryList.forEach((d) => {
      if (!d.skills) return;
      d.skills.split(',').map((s) => s.trim()).filter(Boolean).forEach((sk) => {
        if (!skillStats[sk]) skillStats[sk] = { total: 0, helped: 0 };
        skillStats[sk].total += 1;
        if (d.helped === 'yes' || d.helped === 'somewhat') skillStats[sk].helped += 1;
      });
    });
    const topSkills = Object.entries(skillStats)
      .sort((a, b) => b[1].helped - a[1].helped || b[1].total - a[1].total)
      .slice(0, 5);

    // 3. Common trigger themes (simple offline bilingual keyword clustering)
    const themeDefs = [
      { key: 'Relationship / Family', re: /family|parent|partner|friend|message|reply|love|call|argument|ቤተሰብ|ጓደኛ|ፍቅረኛ|መልዕክት|ክርክር|ወላጅ/i },
      { key: 'Work / Study / Exams', re: /work|exam|study|class|boss|deadline|grade|money|rent|ሥራ|ፈተና|ጥናት|ትምህርት|ገንዘብ|ኪራይ/i },
      { key: 'Sleep / Fatigue / Health', re: /sleep|tired|night|exhaust|headache|sick|insomnia|እንቅልፍ|ድካም|ሌሊት|ሕመም/i },
      { key: 'Criticism / Self-Doubt', re: /critic|fail|shame|mistake|useless|reject|ትችት|ውድቀት|ሀፍረት|ስህተት|መገፋት/i }
    ];
    const themeCounts = {};
    diaryList.forEach((d) => {
      const txt = [d.trigger, d.thoughts].join(' ');
      if (!txt.trim()) return;
      themeDefs.forEach((td) => {
        if (td.re.test(txt)) themeCounts[td.key] = (themeCounts[td.key] || 0) + 1;
      });
    });
    const topTriggers = Object.entries(themeCounts).sort((a, b) => b[1] - a[1]);

    // 4. Intensity & sleep averages
    const avgInt = diaryList.length
      ? (diaryList.reduce((s, d) => s + Number(d.intensity || 0), 0) / diaryList.length).toFixed(1)
      : '—';

    const withPost = diaryList.filter((d) => d.postIntensity !== undefined && d.postIntensity !== null && d.postIntensity !== '');
    const avgShift = withPost.length
      ? (withPost.reduce((s, d) => s + (Number(d.intensity || 0) - Number(d.postIntensity || 0)), 0) / withPost.length).toFixed(1)
      : '—';

    const withSleep = cardsList.filter((c) => Number(c.sleepHours) > 0);
    const avgSleep = withSleep.length
      ? (withSleep.reduce((s, c) => s + Number(c.sleepHours), 0) / withSleep.length).toFixed(1) + 'h'
      : '—';

    return { topEmotions, topSkills, topTriggers, avgInt, avgShift, avgSleep };
  }

  function exportDiaryCSV(diaryList) {
    const header = ['Date', 'Emotions', 'PreIntensity(0-10)', 'PostIntensity(0-10)', 'Situation/Trigger', 'Thoughts', 'BodySensations', 'Urges', 'SkillsPracticed', 'SkillHelped', 'ActionAndOutcome', 'Notes'];
    const rows = diaryList.map((d) => [
      d.createdAt, (d.emotions || []).join('; '), d.intensity,
      d.postIntensity !== undefined ? d.postIntensity : '',
      d.trigger, d.thoughts, d.body, d.urges, d.skills, d.helped, d.outcome, d.notes
    ].map((v) => '"' + String(v || '').replace(/"/g, '""') + '"').join(','));
    const csv = '\uFEFF' + [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'MindBridge_Emotional_Diary_' + new Date().toISOString().slice(0, 10) + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function renderHandoverView(container, ctx) {
    const { state, t, onRender } = ctx;
    const lang = window.MindBridgeI18N.getLang();
    const ho = state.handoverOpts;
    const days = ho.range === '30' ? '30' : '7';
    const fDiary = filterByTimeframe(state.diary, days, 'createdAt');
    const fCheckins = filterByTimeframe(state.checkins, days, 'createdAt');
    const fCards = filterByTimeframe(state.diaryCards || [], days, 'date');
    const stats = computeAnalytics(fDiary, fCheckins, fCards, t);
    const sp = state.safetyPlan;

    if (ho.preview) {
      container.innerHTML = `
        <div class="no-print btn-row" style="margin-bottom:14px;">
          <button class="btn btn-secondary btn-sm" id="hoBackEditBtn">← ${esc(t('handoverBackBtn'))}</button>
          <button class="btn btn-primary btn-sm" id="hoPrintNowBtn">${esc(t('handoverPrintBtn'))}</button>
        </div>

        <div class="card">
          <h1 style="margin-bottom:4px;">${esc(t('handoverDocHeading'))}</h1>
          <p class="muted small">${esc(t('handoverRange'))}: ${days === '30' ? esc(t('tf30')) : esc(t('tf7'))} · ${esc(new Date().toLocaleDateString())}</p>
          <p class="small" style="padding:8px 10px;background:var(--surface-soft);border-radius:8px;">${esc(t('handoverDocDisclaimer'))}</p>

          ${ho.clientNote ? `<div class="divider"></div><h3>${esc(t('handoverClientNote'))}</h3><p class="small">${esc(ho.clientNote)}</p>` : ''}

          ${ho.incMetrics ? `
            <div class="divider"></div>
            <div class="stat-row">
              <div class="stat-box"><span class="stat-val">${stats.avgInt}/10</span><span class="stat-lbl">${esc(t('avgIntensity'))}</span></div>
              <div class="stat-box"><span class="stat-val">${stats.avgShift === '—' ? '—' : '-' + stats.avgShift}</span><span class="stat-lbl">${esc(t('avgPrePost'))}</span></div>
              <div class="stat-box"><span class="stat-val">${stats.avgSleep}</span><span class="stat-lbl">${esc(t('avgSleep'))}</span></div>
            </div>
          ` : ''}

          ${ho.incEmotions ? `
            <div class="divider"></div>
            <h3>${esc(t('topEmotionsTitle'))}</h3>
            <p class="small">${stats.topEmotions.length ? stats.topEmotions.map(([em, c]) => `${esc(t('emotions.' + em))} (${c})`).join(' · ') : '—'}</p>
            <h3>${esc(t('topSkillsTitle'))}</h3>
            <p class="small">${stats.topSkills.length ? stats.topSkills.map(([sk, st]) => `${esc(sk)} (${st.helped}/${st.total})`).join(' · ') : '—'}</p>
          ` : ''}

          ${ho.incCards && fCards.length ? `
            <div class="divider"></div>
            <h3>${esc(t('cardMatrixTitle'))}</h3>
            <table class="mini-table">
              <thead><tr><th>${esc(t('cardDateLabel'))}</th><th>Distress</th><th>SH Urge</th><th>Sleep</th><th>Skills (0–7)</th></tr></thead>
              <tbody>
                ${fCards.slice(0, 14).map((c) => `<tr><td>${esc(c.date)}</td><td>${c.maxDistress}/10</td><td>${c.selfHarmUrge}/5</td><td>${c.sleepHours}h</td><td>${c.skillsUse}/7</td></tr>`).join('')}
              </tbody>
            </table>
          ` : ''}

          ${ho.incDiary && fDiary.length ? `
            <div class="divider"></div>
            <h3>${esc(t('diaryTitle'))} (${fDiary.length})</h3>
            ${fDiary.slice(0, 12).map((d) => `
              <div style="padding:8px 0;border-top:1px solid var(--border);">
                <strong class="small">${esc(formatDate(d.createdAt, lang))} · ${d.intensity}${d.postIntensity !== undefined && d.postIntensity !== '' ? '→' + d.postIntensity : ''}/10</strong>
                <p class="small" style="margin:2px 0;">${(d.emotions || []).map((em) => esc(t('emotions.' + em))).join(', ')} ${d.skills ? '| Skills: ' + esc(d.skills) : ''}</p>
                ${d.trigger ? `<p class="small muted" style="margin:0;">${esc(d.trigger)}</p>` : ''}
              </div>
            `).join('')}
          ` : ''}

          ${ho.incSafety ? `
            <div class="divider"></div>
            <h3>${esc(t('safetyTitle'))}</h3>
            <p class="small"><strong>${esc(t('sp1'))}:</strong> ${esc(sp.warningSigns || '—')}</p>
            <p class="small"><strong>${esc(t('sp5'))}:</strong> ${esc([sp.supportPersonName, sp.supportPersonPhone].filter(Boolean).join(' · ') || '—')}</p>
            <p class="small"><strong>${esc(t('sp6'))}:</strong> ${esc([sp.clinicianName, sp.clinicianClinic, sp.clinicianPhone].filter(Boolean).join(' · ') || '—')}</p>
            <p class="small" style="margin:0;"><strong>${esc(t('sp10'))}:</strong> ${esc(sp.preferredHospital || '—')}</p>
          ` : ''}

          <div class="divider"></div>
          <p class="small muted" style="margin:0;">MindBridge v2.0.0 · Offline Self-Reported Summary · ©2026 Dr. Yohanis Ewunetu</p>
        </div>
      `;

      container.querySelector('#hoBackEditBtn').onclick = () => { ho.preview = false; onRender(); };
      container.querySelector('#hoPrintNowBtn').onclick = () => window.print();
      return;
    }

    container.innerHTML = `
      <button class="btn btn-secondary btn-sm" style="margin-bottom:12px;" id="hoCancelBtn">← ${esc(t('handoverBackBtn'))}</button>
      <h1>${esc(t('handoverTitle'))}</h1>
      <div class="card card-amber">
        <p class="small" style="margin:0;">${esc(t('handoverNotice'))}</p>
      </div>
      <div class="card">
        <div class="field">
          <label>${esc(t('handoverRange'))}</label>
          <select id="hoRangeSel">
            <option value="7" ${ho.range === '7' ? 'selected' : ''}>${esc(t('tf7'))}</option>
            <option value="30" ${ho.range === '30' ? 'selected' : ''}>${esc(t('tf30'))}</option>
          </select>
        </div>
        <label class="check-item"><input type="checkbox" id="hoIncMetrics" ${ho.incMetrics ? 'checked' : ''} /><span class="small">${esc(t('handoverIncMetrics'))}</span></label>
        <label class="check-item"><input type="checkbox" id="hoIncEmotions" ${ho.incEmotions ? 'checked' : ''} /><span class="small">${esc(t('handoverIncEmotions'))}</span></label>
        <label class="check-item"><input type="checkbox" id="hoIncCards" ${ho.incCards ? 'checked' : ''} /><span class="small">${esc(t('handoverIncCards'))}</span></label>
        <label class="check-item"><input type="checkbox" id="hoIncDiary" ${ho.incDiary ? 'checked' : ''} /><span class="small">${esc(t('handoverIncDiary'))}</span></label>
        <label class="check-item"><input type="checkbox" id="hoIncSafety" ${ho.incSafety ? 'checked' : ''} /><span class="small">${esc(t('handoverIncSafety'))}</span></label>
        <div class="field" style="margin-top:10px;">
          <label>${esc(t('handoverClientNote'))}</label>
          <textarea id="hoClientNote" placeholder="...">${esc(ho.clientNote || '')}</textarea>
        </div>
        <button class="btn btn-primary btn-block" id="hoGenBtn">${esc(t('handoverGenerateBtn'))}</button>
      </div>
    `;

    container.querySelector('#hoCancelBtn').onclick = () => { state.handoverMode = false; onRender(); };
    container.querySelector('#hoGenBtn').onclick = () => {
      ho.range = container.querySelector('#hoRangeSel').value;
      ho.incMetrics = container.querySelector('#hoIncMetrics').checked;
      ho.incEmotions = container.querySelector('#hoIncEmotions').checked;
      ho.incCards = container.querySelector('#hoIncCards').checked;
      ho.incDiary = container.querySelector('#hoIncDiary').checked;
      ho.incSafety = container.querySelector('#hoIncSafety').checked;
      ho.clientNote = container.querySelector('#hoClientNote').value.trim();
      ho.preview = true;
      onRender();
    };
  }

  function renderDiaryAndProgressView(container, ctx) {
    const { state, t, toast, onOpenSafety, onRender } = ctx;
    const lang = window.MindBridgeI18N.getLang();
    if (!state.diaryTimeframe) state.diaryTimeframe = '7';
    if (!state.diaryPostIntensity && state.diaryPostIntensity !== 0) state.diaryPostIntensity = 3;
    if (!state.diaryQuickSkills) state.diaryQuickSkills = [];
    if (!state.handoverOpts) {
      state.handoverOpts = { range: '7', incMetrics: true, incEmotions: true, incCards: true, incDiary: true, incSafety: false, clientNote: '', preview: false };
    }

    if (state.handoverMode) {
      return renderHandoverView(container, ctx);
    }

    const lessons = window.MindBridgeI18N.getLessons();
    const completedLessons = Object.values(state.exercises).filter((e) => e.completed).length;

    let bodyHtml = '';

    // ===== TAB 1: NEW EMOTIONAL DIARY ENTRY =====
    if (state.diaryTab === 'new') {
      bodyHtml = `
        <div class="card">
          <p class="small" style="font-weight:600;">${esc(t('checkinQ1'))}</p>
          <div class="chip-group" id="diaryEmoChips">
            ${EMOTIONS.map((em) => `<button type="button" class="chip ${state.diaryEmotions.includes(em) ? 'selected' : ''}" data-demo="${em}">${esc(t('emotions.' + em))}</button>`).join('')}
          </div>

          <div class="slider-wrap">
            <div class="slider-header">
              <label for="diaryIntSlider" class="small" style="font-weight:600;">${esc(t('checkinQ2'))}</label>
              <span class="intensity-badge" id="diaryIntVal">${state.diaryIntensity} / 10</span>
            </div>
            <input type="range" id="diaryIntSlider" min="0" max="10" value="${state.diaryIntensity}" />
          </div>

          <div class="field"><label>${esc(t('diaryTrigger'))}</label><textarea id="dTrigger"></textarea></div>
          <div class="field"><label>${esc(t('diaryThoughts'))}</label><textarea id="dThoughts"></textarea></div>
          <div class="field"><label>${esc(t('diaryBody'))}</label><input type="text" id="dBody" /></div>
          <div class="field"><label>${esc(t('diaryUrges'))}</label><input type="text" id="dUrges" /></div>

          <div class="field">
            <label>${esc(t('diaryQuickSkills'))}</label>
            <div class="chip-group" id="diarySkillChips">
              ${QUICK_SKILLS.map((sk) => `<button type="button" class="chip ${state.diaryQuickSkills.includes(sk) ? 'selected' : ''}" data-qsk="${esc(sk)}">${esc(sk)}</button>`).join('')}
            </div>
            <input type="text" id="dSkills" placeholder="STOP, Wise Mind, 4–6 Breath, DEAR MAN..." value="${esc(state.diaryQuickSkills.join(', '))}" />
          </div>

          <div class="slider-wrap">
            <div class="slider-header">
              <label for="diaryPostSlider" class="small" style="font-weight:600;">${esc(t('diaryPostIntensity'))}</label>
              <span class="intensity-badge" id="diaryPostVal">${state.diaryPostIntensity} / 10</span>
            </div>
            <input type="range" id="diaryPostSlider" min="0" max="10" value="${state.diaryPostIntensity}" />
          </div>

          <div class="field" style="margin-top:10px;">
            <label>${esc(t('diaryHelped'))}</label>
            <select id="dHelped">
              <option value="yes">${esc(t('helpedYes'))}</option>
              <option value="somewhat">${esc(t('helpedSome'))}</option>
              <option value="no">${esc(t('helpedNo'))}</option>
            </select>
          </div>

          <div class="field"><label>${esc(t('diaryOutcome'))}</label><textarea id="dOutcome"></textarea></div>
          <div class="field"><label>${esc(t('diaryNotes'))}</label><textarea id="dNotes"></textarea></div>

          <button class="btn btn-primary btn-block" id="saveDiaryBtn">${esc(t('saveDiaryBtn'))}</button>
        </div>
      `;

    // ===== TAB 2: DAILY DBT CHECK-IN CARD =====
    } else if (state.diaryTab === 'card') {
      const todayKey = todayISO();
      const cards = (state.diaryCards || []).slice().sort((a, b) => b.date.localeCompare(a.date));
      const existing = cards.find((c) => c.date === todayKey) || {
        date: todayKey, maxDistress: 4, selfHarmUrge: 0, sleepHours: 7,
        pleaseMeds: false, pleaseMeals: false, pleaseNoSub: true, pleaseMove: false,
        skillsUse: 4, highlight: ''
      };
      const skillsLabels = t('cardSkillsScale');

      bodyHtml = `
        <div class="card">
          <h2>${esc(t('cardTitle'))}</h2>
          <p class="muted small">${esc(t('cardSub'))}</p>

          <div class="field">
            <label>${esc(t('cardDateLabel'))}</label>
            <input type="text" id="dcDate" value="${esc(existing.date)}" />
          </div>

          <div class="slider-wrap">
            <div class="slider-header">
              <label for="dcDistress" class="small" style="font-weight:600;">${esc(t('cardMaxDistress'))}</label>
              <span class="intensity-badge" id="dcDistressVal">${existing.maxDistress} / 10</span>
            </div>
            <input type="range" id="dcDistress" min="0" max="10" value="${existing.maxDistress}" />
          </div>

          <div class="slider-wrap">
            <div class="slider-header">
              <label for="dcShUrge" class="small" style="font-weight:600;">${esc(t('cardUrgeSelfHarm'))}</label>
              <span class="intensity-badge" id="dcShUrgeVal">${existing.selfHarmUrge} / 5</span>
            </div>
            <input type="range" id="dcShUrge" min="0" max="5" value="${existing.selfHarmUrge}" />
          </div>

          <div id="dcUrgentAlert" class="card card-urgent" style="display:${existing.selfHarmUrge >= 3 ? 'block' : 'none'};margin-top:8px;">
            <p class="small" style="margin-bottom:8px;"><strong>${esc(t('cardUrgeHighAlert'))}</strong></p>
            <button type="button" class="btn btn-urgent btn-sm btn-block" id="dcGotoSafetyBtn">${esc(t('viewSafetyPlan'))}</button>
          </div>

          <div class="field" style="margin-top:10px;">
            <label for="dcSleep">${esc(t('cardSleepHours'))}</label>
            <input type="number" id="dcSleep" min="0" max="16" step="0.5" value="${esc(existing.sleepHours)}" style="width:100%;padding:11px 12px;border-radius:var(--radius-sm);border:1px solid var(--border);background:var(--bg);color:var(--text);font-family:inherit;font-size:0.94rem;" />
          </div>

          <p class="small" style="font-weight:600;margin-bottom:6px;">${esc(t('cardPleaseChecks'))}</p>
          <label class="check-item"><input type="checkbox" id="dcMeds" ${existing.pleaseMeds ? 'checked' : ''} /><span class="small">${esc(t('cardPleaseMeds'))}</span></label>
          <label class="check-item"><input type="checkbox" id="dcMeals" ${existing.pleaseMeals ? 'checked' : ''} /><span class="small">${esc(t('cardPleaseMeals'))}</span></label>
          <label class="check-item"><input type="checkbox" id="dcNoSub" ${existing.pleaseNoSub ? 'checked' : ''} /><span class="small">${esc(t('cardPleaseNoSub'))}</span></label>
          <label class="check-item"><input type="checkbox" id="dcMove" ${existing.pleaseMove ? 'checked' : ''} /><span class="small">${esc(t('cardPleaseMove'))}</span></label>

          <div class="field" style="margin-top:10px;">
            <label for="dcSkillsUse">${esc(t('cardSkillsUseLabel'))}</label>
            <select id="dcSkillsUse">
              ${skillsLabels.map((lbl, idx) => `<option value="${idx}" ${Number(existing.skillsUse) === idx ? 'selected' : ''}>${esc(lbl)}</option>`).join('')}
            </select>
          </div>

          <div class="field">
            <label for="dcHighlight">${esc(t('cardHighlight'))}</label>
            <textarea id="dcHighlight" placeholder="...">${esc(existing.highlight || '')}</textarea>
          </div>

          <button class="btn btn-primary btn-block" id="saveCardBtn">${esc(t('cardSaveBtn'))}</button>
        </div>

        <div class="card">
          <h3>${esc(t('cardMatrixTitle'))}</h3>
          ${cards.length ? `
            <div style="overflow-x:auto;">
              <table class="mini-table">
                <thead><tr><th>${esc(t('cardDateLabel'))}</th><th>Distress</th><th>Urge</th><th>Sleep</th><th>PLEASE</th><th>Skills</th></tr></thead>
                <tbody>
                  ${cards.slice(0, 7).map((c) => {
                    const pCnt = [c.pleaseMeds, c.pleaseMeals, c.pleaseNoSub, c.pleaseMove].filter(Boolean).length;
                    return `<tr><td>${esc(c.date.slice(5))}</td><td>${c.maxDistress}/10</td><td>${c.selfHarmUrge}/5</td><td>${c.sleepHours}h</td><td>${pCnt}/4</td><td>${c.skillsUse}/7</td></tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
          ` : `<p class="muted small" style="margin:0;">${esc(t('cardNoRows'))}</p>`}
        </div>
      `;

    // ===== TAB 3: INSIGHTS, 4-MODULE PROGRESS, HISTORY & HANDOVER =====
    } else {
      const fDiary = filterByTimeframe(state.diary, state.diaryTimeframe, 'createdAt');
      const fCheckins = filterByTimeframe(state.checkins, state.diaryTimeframe, 'createdAt');
      const fCards = filterByTimeframe(state.diaryCards || [], state.diaryTimeframe, 'date');
      const stats = computeAnalytics(fDiary, fCheckins, fCards, t);

      const modMeta = [
        { id: 'mindfulness', label: t('modMindfulness'), color: 'var(--teal)' },
        { id: 'distress_tolerance', label: t('modDistress'), color: 'var(--blue)' },
        { id: 'emotion_regulation', label: t('modEmotion'), color: 'var(--amber)' },
        { id: 'interpersonal_effectiveness', label: t('modInterpersonal'), color: 'var(--lavender)' }
      ];

      bodyHtml = `
        <div class="illustration-frame no-print">
          <img src="./diary-insights.svg" alt="Compassionate Progress Patterns" />
        </div>

        <div class="pill-tabs no-print">
          <button class="pill-tab ${state.diaryTimeframe === '7' ? 'active' : ''}" data-tf="7">${esc(t('tf7'))}</button>
          <button class="pill-tab ${state.diaryTimeframe === '30' ? 'active' : ''}" data-tf="30">${esc(t('tf30'))}</button>
          <button class="pill-tab ${state.diaryTimeframe === 'all' ? 'active' : ''}" data-tf="all">${esc(t('tfAll'))}</button>
        </div>

        <div class="stat-row">
          <div class="stat-box"><span class="stat-val">${stats.avgInt}</span><span class="stat-lbl">${esc(t('avgIntensity'))}</span></div>
          <div class="stat-box"><span class="stat-val">${stats.avgShift === '—' ? '—' : (Number(stats.avgShift) >= 0 ? '-' + stats.avgShift : '+' + Math.abs(stats.avgShift))}</span><span class="stat-lbl">${esc(t('avgPrePost'))}</span></div>
          <div class="stat-box"><span class="stat-val">${stats.avgSleep}</span><span class="stat-lbl">${esc(t('avgSleep'))}</span></div>
        </div>

        <div class="stat-row">
          <div class="stat-box"><span class="stat-val">${state.practiceLog.length}</span><span class="stat-lbl">${esc(t('statPractices'))}</span></div>
          <div class="stat-box"><span class="stat-val">${completedLessons}/${lessons.length}</span><span class="stat-lbl">${esc(t('statLessons'))}</span></div>
          <div class="stat-box"><span class="stat-val">${fDiary.length}</span><span class="stat-lbl">${esc(t('statEntries'))}</span></div>
        </div>

        <div class="btn-row no-print" style="margin-bottom:14px;">
          <button class="btn btn-primary btn-sm" id="openHandoverBtn">${esc(t('handoverBtn'))}</button>
          <button class="btn btn-secondary btn-sm" id="exportCsvBtn">${esc(t('exportCsvBtn'))}</button>
          <button class="btn btn-secondary btn-sm" id="printDiaryBtn">${esc(t('printViewBtn'))}</button>
        </div>

        ${renderPrePostIntensitySVG(fDiary, t('intensityTrendTitle'))}

        <!-- Emotion & Helpful Skills Analytics -->
        <div class="card">
          <h3>${esc(t('topEmotionsTitle'))}</h3>
          ${stats.topEmotions.length ? stats.topEmotions.map(([em, cnt]) => {
            const maxC = stats.topEmotions[0][1] || 1;
            const wPct = Math.round((cnt / maxC) * 100);
            return `<div style="margin-bottom:8px;">
              <div style="display:flex;justify-content:space-between;" class="small"><span>${esc(t('emotions.' + em))}</span><strong>${cnt}</strong></div>
              <div class="progress-track" style="height:8px;margin:4px 0;"><div class="progress-fill" style="width:${wPct}%;background:var(--lavender);"></div></div>
            </div>`;
          }).join('') : `<p class="muted small" style="margin:0;">${esc(t('noAnalyticsYet'))}</p>`}

          <div class="divider"></div>
          <h3>${esc(t('topSkillsTitle'))}</h3>
          ${stats.topSkills.length ? stats.topSkills.map(([sk, st]) => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px solid var(--border);" class="small">
              <span>${esc(sk)}</span>
              <span class="badge badge-green" style="margin:0;">${st.helped}/${st.total}</span>
            </div>
          `).join('') : `<p class="muted small" style="margin:0;">${esc(t('noAnalyticsYet'))}</p>`}

          ${stats.topTriggers.length ? `
            <div class="divider"></div>
            <h3>${esc(t('topTriggersTitle'))}</h3>
            <div class="chip-group" style="margin:4px 0 0 0;">
              ${stats.topTriggers.map(([th, c]) => `<span class="badge badge-blue">${esc(th)} (${c})</span>`).join('')}
            </div>
          ` : ''}
        </div>

        <!-- 4-Module DBT Mastery Progress -->
        <div class="card">
          <h3>${esc(t('moduleMasteryTitle'))}</h3>
          ${modMeta.map((m) => {
            const modLessons = lessons.filter((l) => l.module === m.id);
            const doneCnt = modLessons.filter((l) => state.exercises[l.id] && state.exercises[l.id].completed).length;
            const pct = modLessons.length ? Math.round((doneCnt / modLessons.length) * 100) : 0;
            return `<div style="margin-bottom:9px;">
              <div style="display:flex;justify-content:space-between;" class="small"><span>${esc(m.label)}</span><strong>${doneCnt}/${modLessons.length}</strong></div>
              <div class="progress-track" style="height:8px;margin:4px 0;"><div class="progress-fill" style="width:${pct}%;background:${m.color};"></div></div>
            </div>`;
          }).join('')}
        </div>

        <!-- Detailed Entries List -->
        ${fDiary.length ? fDiary.map((d) => `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:8px;">
              <span class="small muted">${esc(formatDate(d.createdAt, lang))}</span>
              <div>
                <span class="badge badge-teal">${d.intensity}${d.postIntensity !== undefined && d.postIntensity !== '' ? ' → ' + d.postIntensity : ''}/10</span>
                <button type="button" class="btn btn-secondary btn-sm no-print" style="min-height:28px;padding:3px 8px;font-size:0.74rem;" data-del-diary="${esc(d.id)}">${esc(t('diaryDeleteBtn'))}</button>
              </div>
            </div>
            ${d.emotions && d.emotions.length ? `<div style="margin-bottom:6px;">${d.emotions.map((em) => `<span class="badge badge-lavender">${esc(t('emotions.' + em))}</span>`).join('')}</div>` : ''}
            ${d.trigger ? `<p class="small"><strong>${esc(t('diaryTrigger'))}:</strong> ${esc(d.trigger)}</p>` : ''}
            ${d.thoughts ? `<p class="small"><strong>${esc(t('diaryThoughts'))}:</strong> ${esc(d.thoughts)}</p>` : ''}
            ${d.body ? `<p class="small"><strong>${esc(t('diaryBody'))}:</strong> ${esc(d.body)}</p>` : ''}
            ${d.urges ? `<p class="small"><strong>${esc(t('diaryUrges'))}:</strong> ${esc(d.urges)}</p>` : ''}
            ${d.skills ? `<p class="small"><strong>${esc(t('diarySkills'))}:</strong> ${esc(d.skills)}</p>` : ''}
            ${d.outcome ? `<p class="small"><strong>${esc(t('diaryOutcome'))}:</strong> ${esc(d.outcome)}</p>` : ''}
            ${d.notes ? `<p class="small muted">${esc(d.notes)}</p>` : ''}
          </div>
        `).join('') : `<div class="card"><p class="muted small" style="margin:0;">${esc(t('noDiaryYet'))}</p></div>`}
      `;
    }

    container.innerHTML = `
      <h1>${esc(t('diaryTitle'))}</h1>
      <p class="muted small">${esc(t('diarySub'))}</p>
      <div class="pill-tabs no-print">
        <button class="pill-tab ${state.diaryTab === 'new' ? 'active' : ''}" data-dtab="new">${esc(t('newEntryTab'))}</button>
        <button class="pill-tab ${state.diaryTab === 'card' ? 'active' : ''}" data-dtab="card">${esc(t('dailyCardTab'))}</button>
        <button class="pill-tab ${state.diaryTab === 'history' ? 'active' : ''}" data-dtab="history">${esc(t('insightsTab'))}</button>
      </div>
      ${bodyHtml}
    `;

    container.querySelectorAll('[data-dtab]').forEach((b) => {
      b.onclick = () => { state.diaryTab = b.getAttribute('data-dtab'); onRender(); };
    });

    if (state.diaryTab === 'new') {
      container.querySelectorAll('#diaryEmoChips .chip').forEach((btn) => {
        btn.onclick = () => {
          const em = btn.getAttribute('data-demo');
          state.diaryEmotions = state.diaryEmotions.includes(em) ? state.diaryEmotions.filter((x) => x !== em) : [...state.diaryEmotions, em];
          btn.classList.toggle('selected');
        };
      });
      container.querySelectorAll('#diarySkillChips .chip').forEach((btn) => {
        btn.onclick = () => {
          const sk = btn.getAttribute('data-qsk');
          state.diaryQuickSkills = state.diaryQuickSkills.includes(sk) ? state.diaryQuickSkills.filter((x) => x !== sk) : [...state.diaryQuickSkills, sk];
          btn.classList.toggle('selected');
          container.querySelector('#dSkills').value = state.diaryQuickSkills.join(', ');
        };
      });
      const sl = container.querySelector('#diaryIntSlider');
      sl.oninput = () => { state.diaryIntensity = Number(sl.value); container.querySelector('#diaryIntVal').textContent = state.diaryIntensity + ' / 10'; };
      const psl = container.querySelector('#diaryPostSlider');
      psl.oninput = () => { state.diaryPostIntensity = Number(psl.value); container.querySelector('#diaryPostVal').textContent = state.diaryPostIntensity + ' / 10'; };

      container.querySelector('#saveDiaryBtn').onclick = async () => {
        const entry = {
          id: 'dia_' + Date.now(),
          emotions: [...state.diaryEmotions],
          intensity: state.diaryIntensity,
          postIntensity: state.diaryPostIntensity,
          trigger: container.querySelector('#dTrigger').value.trim(),
          thoughts: container.querySelector('#dThoughts').value.trim(),
          body: container.querySelector('#dBody').value.trim(),
          urges: container.querySelector('#dUrges').value.trim(),
          skills: container.querySelector('#dSkills').value.trim(),
          helped: container.querySelector('#dHelped').value,
          outcome: container.querySelector('#dOutcome').value.trim(),
          notes: container.querySelector('#dNotes').value.trim(),
          createdAt: new Date().toISOString()
        };
        await window.MindBridgeDB.put('diary', entry);
        state.diary.unshift(entry);
        state.diaryEmotions = [];
        state.diaryQuickSkills = [];
        state.diaryIntensity = 5;
        state.diaryPostIntensity = 3;
        state.diaryTab = 'history';
        toast(t('diarySaved'));
        onRender();
      };
    } else if (state.diaryTab === 'card') {
      const dSl = container.querySelector('#dcDistress');
      dSl.oninput = () => { container.querySelector('#dcDistressVal').textContent = dSl.value + ' / 10'; };
      const shSl = container.querySelector('#dcShUrge');
      shSl.oninput = () => {
        container.querySelector('#dcShUrgeVal').textContent = shSl.value + ' / 5';
        container.querySelector('#dcUrgentAlert').style.display = Number(shSl.value) >= 3 ? 'block' : 'none';
      };
      const goSafe = container.querySelector('#dcGotoSafetyBtn');
      if (goSafe) goSafe.onclick = () => onOpenSafety(true);

      container.querySelector('#saveCardBtn').onclick = async () => {
        const rec = {
          date: container.querySelector('#dcDate').value.trim() || todayISO(),
          maxDistress: Number(dSl.value),
          selfHarmUrge: Number(shSl.value),
          sleepHours: Number(container.querySelector('#dcSleep').value) || 0,
          pleaseMeds: container.querySelector('#dcMeds').checked,
          pleaseMeals: container.querySelector('#dcMeals').checked,
          pleaseNoSub: container.querySelector('#dcNoSub').checked,
          pleaseMove: container.querySelector('#dcMove').checked,
          skillsUse: Number(container.querySelector('#dcSkillsUse').value),
          highlight: container.querySelector('#dcHighlight').value.trim(),
          updatedAt: new Date().toISOString()
        };
        await window.MindBridgeDB.put('diary_cards', rec);
        state.diaryCards = [rec, ...(state.diaryCards || []).filter((c) => c.date !== rec.date)].sort((a, b) => b.date.localeCompare(a.date));
        toast(t('cardSaved'));
        onRender();
      };
    } else {
      container.querySelectorAll('[data-tf]').forEach((b) => {
        b.onclick = () => { state.diaryTimeframe = b.getAttribute('data-tf'); onRender(); };
      });
      const hoBtn = container.querySelector('#openHandoverBtn');
      if (hoBtn) hoBtn.onclick = () => { state.handoverMode = true; state.handoverOpts.preview = false; onRender(); };
      const csvBtn = container.querySelector('#exportCsvBtn');
      if (csvBtn) csvBtn.onclick = () => exportDiaryCSV(state.diary);
      const prBtn = container.querySelector('#printDiaryBtn');
      if (prBtn) prBtn.onclick = () => window.print();
      container.querySelectorAll('[data-del-diary]').forEach((b) => {
        b.onclick = async () => {
          if (!confirm(t('diaryDeleteConfirm'))) return;
          const id = b.getAttribute('data-del-diary');
          await window.MindBridgeDB.remove('diary', id);
          state.diary = state.diary.filter((x) => x.id !== id);
          toast(t('diaryDeleted'));
          onRender();
        };
      });
    }
  }

  return {
    renderDiaryAndProgressView,
    exportDiaryCSV
  };
})();
