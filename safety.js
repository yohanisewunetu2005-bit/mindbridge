/*
 * MindBridge – Crisis Support ("Help Me Right Now") & Personal Safety Plan Module
 * Grounded in Stanley–Brown Safety Planning principles & NICE Guideline NG225.
 * Zero invented phone numbers; no exercise ever delays urgent emergency care.
 * Developed and owned by: Dr. Yohanis Ewunetu
 * ©2026 Dr. Yohanis Ewunetu. All rights reserved.
 */

window.MindBridgeSafety = (function () {
  'use strict';

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderSavedContactsCard(safetyPlan, t) {
    const contacts = [];
    if (safetyPlan.emergencyServicePhone) {
      contacts.push({
        label: safetyPlan.emergencyServiceLabel || t('sp7Label'),
        phone: safetyPlan.emergencyServicePhone,
        urgent: true
      });
    }
    if (safetyPlan.supportPersonPhone) {
      contacts.push({
        label: safetyPlan.supportPersonName || t('sp5'),
        phone: safetyPlan.supportPersonPhone,
        urgent: false
      });
    }
    if (safetyPlan.clinicianPhone) {
      contacts.push({
        label: [safetyPlan.clinicianName, safetyPlan.clinicianClinic].filter(Boolean).join(' · ') || t('sp6'),
        phone: safetyPlan.clinicianPhone,
        urgent: false
      });
    }

    return `
      <div class="card">
        <h3>${esc(t('savedContactsTitle'))}</h3>
        ${safetyPlan.preferredHospital ? `<p class="small"><strong>${esc(t('preferredHospitalLabel'))}:</strong> ${esc(safetyPlan.preferredHospital)}</p>` : ''}
        ${contacts.length ? contacts.map((c) => `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 0;border-top:1px solid var(--border);">
            <div>
              <strong style="display:block;font-size:0.94rem;">${esc(c.label)}</strong>
              <span class="muted small">${esc(c.phone)}</span>
            </div>
            <a class="btn ${c.urgent ? 'btn-urgent' : 'btn-primary'} btn-sm" href="tel:${esc(c.phone.replace(/[^0-9+*#()-]/g, ''))}">${esc(t('callNow'))}</a>
          </div>
        `).join('') : `<p class="muted small">${esc(t('noContactsYet'))}</p>`}
        <button class="btn btn-secondary btn-block btn-sm" style="margin-top:8px;" id="crisisEditContactsBtn">${esc(t('configureContactsBtn'))}</button>
      </div>
    `;
  }

  function renderHelpView(container, ctx) {
    const { state, t, onOpenPractice, onOpenLesson, onOpenSafety, onRender } = ctx;
    const path = state.crisisPath;
    const contactsHtml = renderSavedContactsCard(state.safetyPlan, t);

    let html = '';
    if (!path) {
      html = `
        <div class="card card-teal">
          <h2>${esc(t('crisisTitle'))}</h2>
          <p style="margin:0;">${esc(t('crisisIntro'))}</p>
        </div>

        <p style="font-weight:700;margin-bottom:10px;">${esc(t('crisisStep1'))}</p>

        <button class="triage-btn urgent" data-path="D">
          <strong>${esc(t('pathDTitle'))}</strong>
          <span class="small muted">${esc(t('pathDSub'))}</span>
        </button>

        <button class="triage-btn urgent" data-path="C">
          <strong>${esc(t('pathCTitle'))}</strong>
          <span class="small muted">${esc(t('pathCSub'))}</span>
        </button>

        <button class="triage-btn" data-path="B" style="border-color:var(--amber);">
          <strong>${esc(t('pathBTitle'))}</strong>
          <span class="small muted">${esc(t('pathBSub'))}</span>
        </button>

        <button class="triage-btn" data-path="A" style="border-color:var(--teal);">
          <strong>${esc(t('pathATitle'))}</strong>
          <span class="small muted">${esc(t('pathASub'))}</span>
        </button>

        ${contactsHtml}
      `;
    } else if (path === 'D') {
      const steps = t('pathDSteps');
      html = `
        <button class="btn btn-secondary btn-sm" style="margin-bottom:12px;" id="crisisResetBtn">← ${esc(t('crisisBack'))}</button>
        <div class="card card-urgent">
          <h2 style="color:var(--urgent);">${esc(t('pathDHeading'))}</h2>
          <p><strong>${esc(t('pathDBody'))}</strong></p>
          <ul class="step-list">
            ${steps.map((s, i) => `<li><span class="step-num" style="background:var(--urgent);">${i + 1}</span><span>${esc(s)}</span></li>`).join('')}
          </ul>
        </div>
        ${contactsHtml}
      `;
    } else if (path === 'C') {
      const steps = t('pathCSteps');
      html = `
        <button class="btn btn-secondary btn-sm" style="margin-bottom:12px;" id="crisisResetBtn">← ${esc(t('crisisBack'))}</button>
        <div class="card card-urgent">
          <h2 style="color:var(--urgent);">${esc(t('pathCHeading'))}</h2>
          <p>${esc(t('pathCBody'))}</p>
          <ul class="step-list">
            ${steps.map((s, i) => `<li><span class="step-num" style="background:var(--urgent);">${i + 1}</span><span>${esc(s)}</span></li>`).join('')}
          </ul>
          <button class="btn btn-primary btn-block" id="crisisOpenPlanBtn">${esc(t('viewSafetyPlan'))}</button>
        </div>
        ${contactsHtml}
      `;
    } else if (path === 'B') {
      const steps = t('pathBSteps');
      html = `
        <button class="btn btn-secondary btn-sm" style="margin-bottom:12px;" id="crisisResetBtn">← ${esc(t('crisisBack'))}</button>
        <div class="card card-amber">
          <h2>${esc(t('pathBHeading'))}</h2>
          <p>${esc(t('pathBBody'))}</p>
          <ul class="step-list">
            ${steps.map((s, i) => `<li><span class="step-num">${i + 1}</span><span>${esc(s)}</span></li>`).join('')}
          </ul>
          <button class="btn btn-primary btn-block" id="crisisOpenPlanBtn">${esc(t('viewSafetyPlan'))}</button>
        </div>
        ${contactsHtml}
        <div class="card">
          <h3>${esc(t('pathAHeading'))}</h3>
          <div class="btn-row">
            <button class="btn btn-primary" data-practice="stop_reset">STOP (1 min)</button>
            <button class="btn btn-primary" data-practice="paced_breathing">4–6 Breath (3 min)</button>
            <button class="btn btn-secondary" data-practice="grounding_54321">5-4-3-2-1</button>
          </div>
        </div>
      `;
    } else if (path === 'A') {
      const lSoothe = window.MindBridgeI18N.getLessonById('m2_self_soothe');
      const lAccepts = window.MindBridgeI18N.getLessonById('m2_accepts');
      html = `
        <button class="btn btn-secondary btn-sm" style="margin-bottom:12px;" id="crisisResetBtn">← ${esc(t('crisisBack'))}</button>
        <div class="card card-teal">
          <h2>${esc(t('pathAHeading'))}</h2>
          <p>${esc(t('pathABody'))}</p>
          <div class="btn-row">
            <button class="btn btn-primary" data-practice="stop_reset">STOP (1 min)</button>
            <button class="btn btn-primary" data-practice="paced_breathing">4–6 Breath (3 min)</button>
            <button class="btn btn-secondary" data-practice="grounding_54321">5-4-3-2-1</button>
            <button class="btn btn-secondary" data-practice="wise_mind_scan">Wise Mind (5 min)</button>
          </div>
        </div>
        <div class="card">
          <h3>${esc(t('learnTitle'))}</h3>
          ${lSoothe ? `<button class="btn btn-secondary btn-block btn-sm" style="margin-bottom:8px;" data-open-lesson="${esc(lSoothe.id)}">${esc(lSoothe.title)}</button>` : ''}
          ${lAccepts ? `<button class="btn btn-secondary btn-block btn-sm" data-open-lesson="${esc(lAccepts.id)}">${esc(lAccepts.title)}</button>` : ''}
        </div>
        ${contactsHtml}
      `;
    }

    container.innerHTML = html;

    container.querySelectorAll('[data-path]').forEach((b) => {
      b.onclick = () => {
        state.crisisPath = b.getAttribute('data-path');
        onRender();
      };
    });
    const resetBtn = container.querySelector('#crisisResetBtn');
    if (resetBtn) resetBtn.onclick = () => { state.crisisPath = null; onRender(); };

    const openPlan = container.querySelector('#crisisOpenPlanBtn');
    if (openPlan) openPlan.onclick = () => onOpenSafety(true);

    const editContacts = container.querySelector('#crisisEditContactsBtn');
    if (editContacts) editContacts.onclick = () => onOpenSafety(false);

    container.querySelectorAll('[data-practice]').forEach((b) => {
      b.onclick = () => onOpenPractice(b.getAttribute('data-practice'));
    });
    container.querySelectorAll('[data-open-lesson]').forEach((b) => {
      b.onclick = () => onOpenLesson(b.getAttribute('data-open-lesson'));
    });
  }

  function renderSafetyPlanView(container, ctx) {
    const { state, t, toast, onRender } = ctx;
    const sp = state.safetyPlan;


    const filledChecks = [
      sp.warningSigns, sp.triggers, sp.internalCoping, sp.distractionPeoplePlaces,
      sp.supportPersonName || sp.supportPersonPhone,
      sp.clinicianName || sp.clinicianPhone,
      sp.emergencyServicePhone,
      sp.safeEnvironmentSteps, sp.reasonsToStaySafe, sp.preferredHospital
    ].filter((v) => String(v || '').trim().length > 0).length;
    const readyPct = Math.round((filledChecks / 10) * 100);

    if (state.safetyCrisisReadMode) {
      container.innerHTML = `
        <div class="no-print" style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">
          <button class="btn btn-secondary btn-sm" id="toggleSafetyEditBtn">${esc(t('editModeToggle'))}</button>
          <button class="btn btn-secondary btn-sm" id="printSafetyBtn">${esc(t('printSafetyBtn'))}</button>
        </div>

        <div class="card card-teal">
          <h1>${esc(t('safetyTitle'))}</h1>
          <p class="small" style="margin:0;">${esc(t('safetySub'))}</p>
        </div>

        ${renderSavedContactsCard(sp, t)}

        <div class="card">
          <h3>${esc(t('sp1'))}</h3>
          <p class="small">${esc(sp.warningSigns || '—')}</p>
          <div class="divider"></div>
          <h3>${esc(t('sp2'))}</h3>
          <p class="small">${esc(sp.triggers || '—')}</p>
          <div class="divider"></div>
          <h3>${esc(t('sp3'))}</h3>
          <p class="small">${esc(sp.internalCoping || '—')}</p>
          <div class="divider"></div>
          <h3>${esc(t('sp4'))}</h3>
          <p class="small">${esc(sp.distractionPeoplePlaces || '—')}</p>
          <div class="divider"></div>
          <h3>${esc(t('sp8'))}</h3>
          <p class="small">${esc(sp.safeEnvironmentSteps || '—')}</p>
          <div class="divider"></div>
          <h3>${esc(t('sp9'))}</h3>
          <p class="small">${esc(sp.reasonsToStaySafe || '—')}</p>
          <div class="divider"></div>
          <h3>${esc(t('sp10'))}</h3>
          <p class="small" style="margin:0;">${esc(sp.preferredHospital || '—')}</p>
        </div>
      `;

      container.querySelector('#toggleSafetyEditBtn').onclick = () => { state.safetyCrisisReadMode = false; onRender(); };
      container.querySelector('#printSafetyBtn').onclick = () => window.print();
      const ec = container.querySelector('#crisisEditContactsBtn');
      if (ec) ec.onclick = () => { state.safetyCrisisReadMode = false; onRender(); };
      return;
    }

    container.innerHTML = `
      <h1>${esc(t('safetyTitle'))}</h1>
      <p class="muted small">${esc(t('safetySub'))}</p>

      <div class="illustration-frame no-print">
        <img src="./safety-anchor.svg" alt="Personal Safety Anchor" />
      </div>

      
      <div class="card card-teal no-print">
        <div style="display:flex;justify-content:space-between;align-items:center;" class="small">
          <strong>${esc(t('spProgressLabel'))}</strong>
          <span><strong>${filledChecks}/10</strong> ${esc(t('spSectionsFilled'))}</span>
        </div>
        <div class="progress-track" style="height:8px;margin:7px 0;"><div class="progress-fill" style="width:${readyPct}%;"></div></div>
        <p class="muted small" style="margin:0;">${esc(t('spReadyTip'))}</p>
      </div>

      <div class="card card-blue">
        <p class="small" style="margin:0;">${esc(t('clinicianNote'))}</p>
      </div>

      <div class="btn-row no-print" style="margin-bottom:14px;">
        <button class="btn btn-secondary btn-sm" id="toggleCrisisReadBtn">${esc(t('crisisViewToggle'))}</button>
        <button class="btn btn-secondary btn-sm" id="printSafetyBtn">${esc(t('printSafetyBtn'))}</button>
      </div>

      <div class="card">
        <div class="field"><label>${esc(t('sp1'))}</label><textarea id="sp_warningSigns">${esc(sp.warningSigns)}</textarea></div>
        <div class="field"><label>${esc(t('sp2'))}</label><textarea id="sp_triggers">${esc(sp.triggers)}</textarea></div>
        <div class="field"><label>${esc(t('sp3'))}</label><textarea id="sp_internalCoping">${esc(sp.internalCoping)}</textarea></div>
        <div class="field"><label>${esc(t('sp4'))}</label><textarea id="sp_distraction">${esc(sp.distractionPeoplePlaces)}</textarea></div>

        <div class="divider"></div>
        <h3>${esc(t('sp5'))}</h3>
        <div class="field"><label class="small">${esc(t('sp5Name'))}</label><input type="text" id="sp_supportName" value="${esc(sp.supportPersonName)}" /></div>
        <div class="field"><label class="small">${esc(t('sp5Phone'))}</label><input type="tel" id="sp_supportPhone" value="${esc(sp.supportPersonPhone)}" /></div>

        <div class="divider"></div>
        <h3>${esc(t('sp6'))}</h3>
        <div class="field"><label class="small">${esc(t('sp6Name'))}</label><input type="text" id="sp_clinName" value="${esc(sp.clinicianName)}" /></div>
        <div class="field"><label class="small">${esc(t('sp6Clinic'))}</label><input type="text" id="sp_clinClinic" value="${esc(sp.clinicianClinic)}" /></div>
        <div class="field"><label class="small">${esc(t('sp6Phone'))}</label><input type="tel" id="sp_clinPhone" value="${esc(sp.clinicianPhone)}" /></div>

        <div class="divider"></div>
        <h3>${esc(t('sp7'))}</h3>
        <div class="field"><label class="small">${esc(t('sp7Label'))}</label><input type="text" id="sp_emergLabel" value="${esc(sp.emergencyServiceLabel)}" /></div>
        <div class="field"><label class="small">${esc(t('sp7Phone'))}</label><input type="tel" id="sp_emergPhone" value="${esc(sp.emergencyServicePhone)}" /></div>

        <div class="divider"></div>
        <div class="field"><label>${esc(t('sp8'))}</label><textarea id="sp_safeEnv">${esc(sp.safeEnvironmentSteps)}</textarea></div>
        <div class="field"><label>${esc(t('sp9'))}</label><textarea id="sp_reasons">${esc(sp.reasonsToStaySafe)}</textarea></div>
        <div class="field"><label>${esc(t('sp10'))}</label><input type="text" id="sp_hospital" value="${esc(sp.preferredHospital)}" /></div>

        <button class="btn btn-primary btn-block" id="saveSafetyBtn">${esc(t('saveSafetyBtn'))}</button>
      </div>
    `;

    container.querySelector('#toggleCrisisReadBtn').onclick = () => { state.safetyCrisisReadMode = true; onRender(); };
    container.querySelector('#printSafetyBtn').onclick = () => window.print();
    container.querySelector('#saveSafetyBtn').onclick = async () => {
      const updated = {
        warningSigns: container.querySelector('#sp_warningSigns').value.trim(),
        triggers: container.querySelector('#sp_triggers').value.trim(),
        internalCoping: container.querySelector('#sp_internalCoping').value.trim(),
        distractionPeoplePlaces: container.querySelector('#sp_distraction').value.trim(),
        supportPersonName: container.querySelector('#sp_supportName').value.trim(),
        supportPersonPhone: container.querySelector('#sp_supportPhone').value.trim(),
        clinicianName: container.querySelector('#sp_clinName').value.trim(),
        clinicianClinic: container.querySelector('#sp_clinClinic').value.trim(),
        clinicianPhone: container.querySelector('#sp_clinPhone').value.trim(),
        emergencyServiceLabel: container.querySelector('#sp_emergLabel').value.trim(),
        emergencyServicePhone: container.querySelector('#sp_emergPhone').value.trim(),
        safeEnvironmentSteps: container.querySelector('#sp_safeEnv').value.trim(),
        reasonsToStaySafe: container.querySelector('#sp_reasons').value.trim(),
        preferredHospital: container.querySelector('#sp_hospital').value.trim()
      };
      state.safetyPlan = await window.MindBridgeDB.saveSafetyPlan(updated);
      toast(t('safetySaved'));
    };
  }

  return {
    renderSavedContactsCard,
    renderHelpView,
    renderSafetyPlanView
  };
})();
