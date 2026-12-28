/*
 * MindBridge – Enhanced Offline Structured Skills Coach & Non-Diagnostic Recommender (v2.0.0 – Final Release)
 * Deterministic multi-branch decision engine with Skills Breakdown Point detection, context-aware DBT routing,
 * Pre/Post intensity tracking, 1-tap Diary saving, and offline session history.
 * Immediately prioritizes human safety when self-harm or suicidal urges are selected.
 * Developed and owned by: Dr. Yohanis Ewunetu
 * ©2026 Dr. Yohanis Ewunetu. All rights reserved.
 */

window.MindBridgeCoach = (function () {
  'use strict';

  const EMOTIONS = ['calm', 'happy', 'sad', 'anxious', 'angry', 'overwhelmed', 'empty', 'lonely', 'frustrated', 'numb', 'other'];
  const CONTEXT_KEYS = ['general', 'relationship', 'work_study', 'sleep_fatigue', 'loss_change', 'body_panic'];
  const URGE_KEYS = ['hurt_self', 'lash_out', 'run_hide', 'isolate', 'rumination', 'substance_avoid', 'people_please', 'self_attack', 'steady'];

  function esc(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function formatShortDate(iso, lang) {
    try {
      return new Date(iso).toLocaleString(lang === 'am' ? 'am-ET' : undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch (e) { return iso || ''; }
  }

  // Preserved & enhanced Home Check-In Recommender
  function recommendFromCheckin(emotions, intensity, goal) {
    if (goal === 'self_harm_urge') {
      return { urgentSafety: true, lessonIds: ['m2_stop', 'm2_extreme_emotions', 'm2_self_soothe'], practiceId: 'paced_breathing' };
    }
    if (intensity >= 8 || goal === 'stop_impulse' || goal === 'calm_body') {
      return { urgentSafety: false, lessonIds: ['m2_stop', 'm2_tip', 'm2_extreme_emotions'], practiceId: 'paced_breathing' };
    }
    if (goal === 'relationship') {
      return { urgentSafety: false, lessonIds: ['m4_dear_man', 'm4_give_fast', 'm4_validation_listening'], practiceId: 'stop_reset' };
    }
    if (goal === 'understand' || goal === 'manage_emotions') {
      return { urgentSafety: false, lessonIds: ['m3_understand_emotions', 'm3_check_facts_opposite', 'm3_problem_solving'], practiceId: 'emotion_wave_surf' };
    }
    if (goal === 'mindfulness' || emotions.includes('anxious') || emotions.includes('overwhelmed') || emotions.includes('numb')) {
      return { urgentSafety: false, lessonIds: ['m1_grounding_compassion', 'm1_thoughts_emotions', 'm1_wise_mind'], practiceId: 'grounding_54321' };
    }
    if (emotions.includes('angry') || emotions.includes('frustrated')) {
      return { urgentSafety: false, lessonIds: ['m2_stop', 'm3_check_facts_opposite', 'm4_dialectical_thinking'], practiceId: 'stop_reset' };
    }
    if (emotions.includes('sad') || emotions.includes('lonely') || emotions.includes('empty')) {
      return { urgentSafety: false, lessonIds: ['m2_self_soothe', 'm2_improve', 'm3_abc'], practiceId: 'loving_kindness_5' };
    }
    return { urgentSafety: false, lessonIds: ['m1_wise_mind', 'm1_middle_path_mindfulness', 'm3_please_sleep'], practiceId: 'wise_mind_scan' };
  }

  // Enhanced Multi-Branch Clinical Decision Engine (EN & AM)
  function evaluateCoachTree(emotion, intensity, urge, context, lang) {
    const isAm = lang === 'am';

    // Branch 1: Active self-harm / suicidal urge -> immediate safety priority
    if (urge === 'hurt_self') {
      return {
        urgentSafety: true,
        breakdownPoint: true,
        skillTag: 'Crisis Safety Plan + Human Support',
        validation: isAm
          ? 'ይህ ቅጽበት በጣም ከባድ እንደሆነ እረዳለሁ። አሁን ቅድሚያው ደህንነትዎን መጠበቅና ከሰው ጋር መገናኘት ነው።'
          : 'I hear how heavy this moment feels. Right now, keeping you safe and connecting with human support comes first.',
        steps: isAm
          ? ['አሁንኑ የደህንነት እቅድዎን እና የአስቸኳይ ጊዜ ድጋፍን ይክፈቱ።', 'ብቻዎን ካሉ ወደ ደህንነቱ የተጠበቀ ቦታ ይሂዱና ከጎጂ ነገሮች ራቅ ይበሉ።', 'ለሚያምኑት ሰው ወይም ለሕክምና ባለሙያዎ ይደውሉ።']
          : ['Open Help Me Right Now and your Personal Safety Plan immediately.', 'Move to a safer, shared space and put distance from anything harmful.', 'Contact your trusted support person, clinician, or emergency service.'],
        practiceId: 'paced_breathing',
        lessonId: 'm2_extreme_emotions',
        altPracticeId: 'grounding_54321'
      };
    }

    // Branch 2: Skills Breakdown Point (8-10/10) or Body Panic
    if (intensity >= 8 || context === 'body_panic') {
      return {
        urgentSafety: false,
        breakdownPoint: intensity >= 8,
        skillTag: 'STOP + TIP + Paced Breathing',
        validation: isAm
          ? 'የስሜት ጥንካሬው በጣም ከፍ ስላለ ሰውነትዎ በድንጋጤ ንቃት ውስጥ ነው። ከማሰብና ከመወሰን በፊት መጀመሪያ ሰውነትዎን እናረጋጋ።'
          : 'Intensity is very high right now and your body is in alarm mode. Let us stabilize your nervous system first before analyzing or deciding.',
        steps: isAm
          ? ['STOP፦ ስልክዎን ያስቀምጡ፣ ቆም ይበሉና ለ60 ሰከንድ ምንም እርምጃ አይውሰዱ።', 'ለ3 ደቂቃ 4–6 ረጋ ያለ ትንፋሽ ይውሰዱ (ወይም ለጤናዎ ደህና ከሆነ ፊትዎን በቀዝቃዛ የቧንቧ ውኃ ይታጠቡ)።', 'ጥንካሬው ከ6/10 በታች ሲወርድ ብቻ ቀጣዩን ውሳኔ ይምረጡ።']
          : ['STOP: Set your phone down and freeze for 60 seconds without replying or acting.', 'Run 3 minutes of 4–6 Paced Breathing (or rinse your face with cool tap water if medically safe).', 'Wait until intensity drops below 6/10 before problem-solving or replying.'],
        practiceId: 'paced_breathing',
        lessonId: 'm2_tip',
        altPracticeId: 'paired_muscle_relax'
      };
    }

    // Branch 3: Anger / Lash Out
    if (urge === 'lash_out') {
      return {
        urgentSafety: false,
        breakdownPoint: false,
        skillTag: 'STOP + Check the Facts + GIVE',
        validation: isAm
          ? 'ንዴትና ብስጭት በፍጥነት ምላሽ እንዲሰጡ ይገፋፋሉ፤ የአንድ ደቂቃ ቆምታ ግን ግንኙነትዎንና የነገ ሰላምዎን ይጠብቃል።'
          : 'Anger pushes hard for an instant reaction — taking a one-minute pause protects both your dignity and tomorrow’s peace.',
        steps: isAm
          ? ['የ1 ደቂቃውን የSTOP ቆምታ ልምምድ ያድርጉ (የንዴት መልዕክት አይላኩ)።', 'እውነታውን ያረጋግጡ (Check the Facts)፦ የምናደደው በእውነታው ላይ ነው ወይስ በግምቴ?', 'ለመነጋገር ሲረጋጉ DEAR MAN እና GIVE (አክባሪነት) ይጠቀሙ።']
          : ['Run the 1-Minute STOP Pause (hold off on sending that text or raising your voice).', 'Check the Facts: Separate what was actually said/done from painful mind-reading.', 'When calmer, express your boundary clearly using DEAR MAN + GIVE.'],
        practiceId: 'stop_reset',
        lessonId: context === 'relationship' ? 'm4_dear_man' : 'm2_stop',
        altPracticeId: 'emotion_wave_surf'
      };
    }

    // Branch 4: People-pleasing / Abandoning Boundaries
    if (urge === 'people_please' || context === 'relationship') {
      return {
        urgentSafety: false,
        breakdownPoint: false,
        skillTag: 'DEAR MAN + FAST + Boundaries',
        validation: isAm
          ? 'ግንኙነትን መጠበቅ እየፈለጉ የራስዎን ፍላጎትና ክብር ማክበር ይከብዳል — ሁለቱም በአንድ ጊዜ ይቻላሉ (Both–And)።'
          : 'Caring about someone while holding your own boundary feels uncomfortable — yet both warmth and self-respect can exist together.',
        steps: isAm
          ? ['የድንበር ጥንካሬ መመሪያውን ተጠቅመው ቅድሚያዎን ይለዩ (ግብ፣ ግንኙነት ወይስ የራስ ክብር)።', 'ያለ ከመጠን በላይ ይቅርታ (FAST) ባለ 4 መስመር DEAR መልዕክት ያዘጋጁ።', 'በኢትዮጵያ የግንኙነት ልምምድ መድረክ ውስጥ አክባሪና ጽኑ ምላሽን ይለማመዱ።']
          : ['Use the Boundary Intensity Helper to clarify your priority (Objective, Relationship, or Self-Respect).', 'Draft a plain 4-line DEAR statement without over-apologizing (FAST).', 'Practice keeping your tone gentle yet firm (GIVE + FAST) in the Communication Simulator.'],
        practiceId: 'wise_mind_scan',
        lessonId: urge === 'people_please' ? 'm4_boundaries_intensity' : 'm4_dear_man',
        altPracticeId: 'stop_reset'
      };
    }

    // Branch 5: Sleep / Fatigue / Physical Stress
    if (context === 'sleep_fatigue') {
      return {
        urgentSafety: false,
        breakdownPoint: false,
        skillTag: 'PLEASE + Sleep Wind-Down',
        validation: isAm
          ? 'እንቅልፍ ማጣትና ድካም ማንኛውንም ስሜት እጥፍ ያከብዳሉ። አሁን ለሰውነትዎ እረፍት መስጠት ትልቁ ክህሎት ነው።'
          : 'Exhaustion and poor sleep magnify every emotion. Caring for your physical baseline right now is Wise Mind in action.',
        steps: isAm
          ? ['PLEASEን ይፈትሹ፦ ውኃ ጠጥተዋል? ምግብ በልተዋል? የስልክ ብርሃን ቀንሰዋል?', 'የ5 ደቂቃ የተጣመረ የጡንቻ ማላላት ወይም የ10 ደቂቃ የእንቅልፍ ማረጋጊያ ይሞክሩ።', 'ከባድ ውሳኔዎችን እስከ ነገ ጠዋት ድረስ ያሳድሩ።']
          : ['Check PLEASE basics: hydrate, eat something nourishing, and step back from bright screens.', 'Try the 5-Minute Paired Muscle Relaxation or 10-Minute Evening Sleep Wind-Down.', 'Postpone heavy decisions until after rest when Reasonable Mind is back online.'],
        practiceId: 'sleep_wind_down_10',
        lessonId: 'm3_please_sleep',
        altPracticeId: 'paired_muscle_relax'
      };
    }

    // Branch 6: Substance / Numbing / Avoidance urge
    if (urge === 'substance_avoid') {
      return {
        urgentSafety: false,
        breakdownPoint: false,
        skillTag: 'Pros & Cons + ACCEPTS + Wave Surf',
        validation: isAm
          ? 'ሕመምን በፍጥነት ለማጥፋት መፈለግ ተፈጥሯዊ ነው፤ ነገር ግን ይህን ማዕበል ሳይጎዱ ለ15 ደቂቃ ብቻ ማለፍ ይችላሉ።'
          : 'Wanting instant numbness from pain makes sense — and you only need to get through the next 15 minutes safely without adding regret tomorrow.',
        steps: isAm
          ? ['የቀውስ ጊዜ ጥቅምና ጉዳትን (Pros & Cons) በአጭሩ ይመልከቱ — የነገው ማንነትዎ ምን ይላል?', 'የ5 ደቂቃውን የስሜት ማዕበል መሻገሪያ (Urge Surfing) ልምምድ ይጀምሩ።', 'አንድ ጤናማ የACCEPTS ወይም የአምስቱ ህዋሳት መጽናኛ (ሙቅ ሻይ፣ ንጹህ አየር) ይምረጡ።']
          : ['Review Crisis Pros & Cons: compare 10 minutes of numbness against tomorrow’s peace and self-respect.', 'Ride the urge peak with the 5-Minute Riding the Emotional Wave practice.', 'Shift for 15 minutes with one healthy ACCEPTS or Five Senses comfort (warm tea, fresh air, calling a friend).'],
        practiceId: 'emotion_wave_surf',
        lessonId: 'm2_pros_cons',
        altPracticeId: 'grounding_54321'
      };
    }

    // Branch 7: Self-attack / Shame / Criticism
    if (urge === 'self_attack') {
      return {
        urgentSafety: false,
        breakdownPoint: false,
        skillTag: 'Nonjudgmentally + Loving-Kindness',
        validation: isAm
          ? 'ከባድ የውስጥ ትችት በሕመም ላይ ሀፍረት ይጨምራል። ስህተት ወይም ድካም ሰብዓዊ ዋጋዎን አይቀንሰውም።'
          : 'Harsh self-criticism piles shame on top of pain. Struggling or making a mistake does not take away your worth.',
        steps: isAm
          ? ['ከባድ መለያዎችን (' + "'ደካማ ነኝ'" + ') ወደ እውነታ ይቀይሩ፦ "ከባድ ቀን አሳልፌያለሁ፣ አሁንም እየተማርኩ ነው።"', 'የ5 ደቂቃውን የLoving-Kindness እና ራስን በርኅራኄ መመኘት ልምምድ ይጀምሩ።', 'ለቅርብ ጓደኛዎ በዚህ ሁኔታ የሚሉትን አንድ ደግ ዓረፍተ ነገር ለራስዎ ይበሉ።']
          : ['Swap harsh self-labels ("I am useless") for plain nonjudgmental facts ("I had a hard day and I am still learning").', 'Run the 5-Minute Loving-Kindness & Self-Compassion practice.', 'Ask: "What steady, fair sentence would I offer a close friend in this exact situation?"'],
        practiceId: 'loving_kindness_5',
        lessonId: 'm1_how_skills',
        altPracticeId: 'wise_mind_scan'
      };
    }

    // Branch 8: Disappointment / Loss / Unchangeable Pain
    if (context === 'loss_change' || urge === 'rumination') {
      return {
        urgentSafety: false,
        breakdownPoint: false,
        skillTag: 'Radical Acceptance + IMPROVE',
        validation: isAm
          ? 'ሊቀየር የማይችል ሀዘን ወይም ያለማቋረጥ የሚመላለስ ሐሳብ በጣም ያደክማል። ለአእምሮዎ እፎይታ እንስጠው።'
          : 'Carrying painful disappointment or non-stop replaying is deeply tiring. Let us soften this next hour.',
        steps: isAm
          ? ['ሐሳቡን ይሰይሙት፦ "አእምሮዬ ይህን ሐሳብ እየደጋገመ ነው።"', 'መዳፍዎን ወደ ላይ ዘርግተው (Willing Hands) Radical Acceptance ይለማመዱ።', 'ለሚቀጥለው አንድ ሰዓት አንድ የIMPROVE ወይም የACCEPTS እርምጃ ይምረጡ።']
          : ['Name the mental loop gently: "I notice my mind replaying this pain."', 'Open your palms upward (Willing Hands) and practice one breath of Radical Acceptance.', 'Pick one gentle IMPROVE or ACCEPTS step to make this next hour more bearable.'],
        practiceId: 'wise_mind_scan',
        lessonId: context === 'loss_change' ? 'm2_radical_acceptance' : 'm1_thoughts_emotions',
        altPracticeId: 'loving_kindness_5'
      };
    }

    // Branch 9: Run / Hide / Isolate / Academic-Work Pressure
    if (urge === 'run_hide' || urge === 'isolate' || context === 'work_study') {
      return {
        urgentSafety: false,
        breakdownPoint: false,
        skillTag: 'Problem Solving + Opposite Action',
        validation: isAm
          ? 'ጫና ወይም ሀዘን ሲበዛ መሸሽና መዝጋት ቀላል ቢመስልም፣ አንድ በጣም ትንሽ የ10 ደቂቃ እርምጃ ጫናውን ሊሰብረው ይችላል።'
          : 'When pressure or sadness feels heavy, avoiding or shutting down makes sense — yet one small 10-minute step can break the freeze.',
        steps: isAm
          ? ['መጀመሪያ በ5-4-3-2-1 መረጋጊያ በአሁኑ ቅጽበት ይረጋጉ።', 'ችግሩ ሊቀየር የሚችል ከሆነ በProblem Solving አንድ የ10 ደቂቃ ቀዳሚ እርምጃ ይጻፉ።', 'ትንሽ ተቃራኒ እርምጃ (Opposite Action) ይውሰዱ፦ ብርሃን ማስገባት፣ መራመድ ወይም ለአንድ ደጋፊ ሰው መልዕክት መላክ።']
          : ['Anchor in the present with 5-4-3-2-1 Sensory Grounding.', 'If the challenge is changeable, break it into one 10-minute step using Problem Solving.', 'Take one gentle Opposite Action: step into daylight, stretch, or message one supportive person.'],
        practiceId: 'grounding_54321',
        lessonId: context === 'work_study' ? 'm3_problem_solving' : 'm3_check_facts_opposite',
        altPracticeId: 'wise_mind_scan'
      };
    }

    // Default steady learning / Wise Mind branch
    return {
      urgentSafety: false,
      breakdownPoint: false,
      skillTag: 'Wise Mind + ABC Mastery',
      validation: isAm
        ? 'ስሜትዎን በተረጋጋ ሁኔታ ለመረዳት ጊዜ መስጠትዎ ጠንካራ እርምጃ ነው።'
        : 'Checking in with yourself steadily before distress spikes is a powerful preventive habit.',
      steps: isAm
        ? ['ለ2 ደቂቃ በጥበበኛ አእምሮ (Wise Mind) ትንፋሽዎን ያዳምጡ።', 'ስሜቱን በግልጽ ይሰይሙና እውነታውን ያረጋግጡ።', 'ዛሬ ለራስዎ አንድ ትንሽ የABC ደስታ ወይም የብቃት እርምጃ ያቅዱ።']
        : ['Pause for 2 calm minutes of Wise Mind breathing.', 'Name the emotion clearly and Check the Facts.', 'Schedule one small ABC positive or mastery activity for today.'],
      practiceId: 'wise_mind_scan',
      lessonId: 'm1_wise_mind',
      altPracticeId: 'paced_breathing'
    };
  }

  function renderCoachView(container, ctx) {
    const { state, t, toast, onOpenPractice, onOpenLesson, onOpenHelp, onRender } = ctx;
    const lang = window.MindBridgeI18N.getLang();
    const cs = state.coachState;
    if (!cs.context) cs.context = 'general';
    if (cs.postIntensity === undefined) cs.postIntensity = Math.max(0, cs.intensity - 2);

    let resultHtml = '';
    if (cs.result) {
      const r = cs.result;
      const lesson = window.MindBridgeI18N.getLessonById(r.lessonId);
      const practice = window.MindBridgeI18N.getPracticeById(r.practiceId);
      const altPractice = window.MindBridgeI18N.getPracticeById(r.altPracticeId);
      const diff = cs.intensity - cs.postIntensity;
      const shiftColor = diff > 0 ? 'var(--green)' : (diff < 0 ? 'var(--urgent)' : 'var(--teal-dark)');

      resultHtml = `
        <div class="card ${r.urgentSafety ? 'card-urgent' : 'card-teal'}">
          ${r.breakdownPoint && !r.urgentSafety ? `<div class="card card-amber" style="padding:10px 12px;margin-bottom:10px;"><p class="small" style="margin:0;font-weight:600;">${esc(t('coachBreakdownAlert'))}</p></div>` : ''}
          <span class="badge ${r.urgentSafety ? 'badge-amber' : 'badge-teal'}">${esc(r.skillTag)}</span>
          <p><strong>${esc(r.validation)}</strong></p>
          <ul class="step-list">
            ${r.steps.map((s, i) => `<li><span class="step-num" ${r.urgentSafety ? 'style="background:var(--urgent);"' : ''}>${i + 1}</span><span class="small">${esc(s)}</span></li>`).join('')}
          </ul>

          ${r.urgentSafety ? `
            <button class="btn btn-urgent btn-block" id="coachGotoHelpBtn">${esc(t('helpNowBtn'))}</button>
          ` : `
            <div class="btn-row">
              ${practice ? `<button class="btn btn-primary btn-sm" data-cprac="${esc(practice.id)}">${esc(t('startNow'))}: ${esc(practice.title)}</button>` : ''}
              ${lesson ? `<button class="btn btn-secondary btn-sm" data-clesson="${esc(lesson.id)}">${esc(t('openSkill'))}: ${esc(lesson.title)}</button>` : ''}
            </div>

            <div class="divider"></div>
            <div class="slider-wrap" style="margin:6px 0 10px 0;">
              <div class="slider-header">
                <label for="coachPostIntSlider" class="small" style="font-weight:600;">${esc(t('coachPostIntLabel'))}</label>
                <span class="intensity-badge" id="coachPostIntVal">${cs.postIntensity} / 10</span>
              </div>
              <input type="range" id="coachPostIntSlider" min="0" max="10" value="${cs.postIntensity}" />
              <p class="small" style="margin:4px 0 0 0;font-weight:700;color:${shiftColor};" id="coachShiftLine">
                ${esc(t('coachShiftResult'))}: ${cs.intensity} → ${cs.postIntensity} (${diff > 0 ? '-' + diff : (diff === 0 ? '0' : '+' + Math.abs(diff))})
              </p>
            </div>

            <p class="small" style="font-weight:600;margin-top:8px;">${esc(t('coachDidItHelp'))}</p>
            <div class="btn-row">
              <button class="btn btn-primary btn-sm" id="coachSaveDiaryBtn">${esc(t('coachSaveToDiaryBtn'))}</button>
              <button class="btn btn-secondary btn-sm" id="coachNoBtn">${esc(t('coachHelpedNo'))}</button>
            </div>

            ${cs.showAlt || cs.postIntensity >= 8 ? `
              <div class="card card-amber" style="margin-top:12px;margin-bottom:0;">
                <p class="small">${esc(t('coachNextHuman'))}</p>
                <div class="btn-row">
                  ${altPractice ? `<button class="btn btn-primary btn-sm" data-cprac="${esc(altPractice.id)}">${esc(altPractice.title)}</button>` : ''}
                  <button class="btn btn-urgent btn-sm" id="coachAltHelpBtn">${esc(t('helpNowShort'))}</button>
                </div>
              </div>
            ` : ''}
          `}
        </div>
      `;
    }

    const recentSessions = (state.coachSessions || []).slice(0, 5);
    const historyHtml = `
      <div class="card">
        <h3>${esc(t('coachHistoryTitle'))}</h3>
        ${recentSessions.length ? recentSessions.map((s) => `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--border);">
            <div>
              <strong class="small" style="display:block;">${esc(t('emotions.' + (s.emotion || 'other')))} · ${esc(s.skillTag || 'DBT Skill')}</strong>
              <span class="muted small">${esc(formatShortDate(s.createdAt, lang))}</span>
            </div>
            <span class="badge badge-teal">${s.intensity}${s.postIntensity !== undefined ? ' → ' + s.postIntensity : ''}/10</span>
          </div>
        `).join('') : `<p class="muted small" style="margin:0;">${esc(t('coachNoHistory'))}</p>`}
      </div>
    `;

    container.innerHTML = `
      <h1>${esc(t('coachTitle'))}</h1>
      <p class="muted small">${esc(t('coachSubtitle'))}</p>

      <div class="card">
        <div class="field">
          <label for="coachSitInput">${esc(t('coachStep1'))}</label>
          <textarea id="coachSitInput" placeholder="...">${esc(cs.situation)}</textarea>
        </div>

        <div class="field">
          <label for="coachCtxSel">${esc(t('coachContextLabel'))}</label>
          <select id="coachCtxSel">
            ${CONTEXT_KEYS.map((c) => `<option value="${c}" ${cs.context === c ? 'selected' : ''}>${esc(t('coachContexts.' + c))}</option>`).join('')}
          </select>
        </div>

        <div class="field">
          <label for="coachEmoSel">${esc(t('coachStep2'))}</label>
          <select id="coachEmoSel">
            ${EMOTIONS.map((e) => `<option value="${e}" ${cs.emotion === e ? 'selected' : ''}>${esc(t('emotions.' + e))}</option>`).join('')}
          </select>
        </div>

        <div class="slider-wrap">
          <div class="slider-header">
            <label for="coachIntSlider" class="small" style="font-weight:600;">${esc(t('coachStep3'))}</label>
            <span class="intensity-badge" id="coachIntVal">${cs.intensity} / 10</span>
          </div>
          <input type="range" id="coachIntSlider" min="0" max="10" value="${cs.intensity}" />
        </div>

        <div class="field" style="margin-top:12px;">
          <label for="coachUrgeSel">${esc(t('coachStep4'))}</label>
          <select id="coachUrgeSel">
            ${URGE_KEYS.map((u) => `<option value="${u}" ${cs.urge === u ? 'selected' : ''}>${esc(t('coachUrges.' + u))}</option>`).join('')}
          </select>
        </div>

        <button class="btn btn-primary btn-block" id="coachRunBtn">${esc(t('coachGetStep'))}</button>
      </div>

      ${resultHtml}
      ${historyHtml}
    `;

    const intSl = container.querySelector('#coachIntSlider');
    intSl.oninput = () => {
      cs.intensity = Number(intSl.value);
      container.querySelector('#coachIntVal').textContent = cs.intensity + ' / 10';
    };

    container.querySelector('#coachRunBtn').onclick = async () => {
      cs.situation = container.querySelector('#coachSitInput').value.trim();
      cs.context = container.querySelector('#coachCtxSel').value;
      cs.emotion = container.querySelector('#coachEmoSel').value;
      cs.urge = container.querySelector('#coachUrgeSel').value;
      cs.showAlt = false;
      cs.postIntensity = Math.max(0, cs.intensity - 2);
      cs.result = evaluateCoachTree(cs.emotion, cs.intensity, cs.urge, cs.context, lang);
      cs.activeSessionId = 'cs_' + Date.now();
      const sessionObj = {
        id: cs.activeSessionId,
        context: cs.context,
        emotion: cs.emotion,
        intensity: cs.intensity,
        urge: cs.urge,
        skillTag: cs.result.skillTag,
        createdAt: new Date().toISOString()
      };
      await window.MindBridgeDB.put('coach_sessions', sessionObj);
      state.coachSessions = [sessionObj, ...(state.coachSessions || [])];
      onRender();
    };

    const postSl = container.querySelector('#coachPostIntSlider');
    if (postSl) {
      postSl.oninput = () => {
        cs.postIntensity = Number(postSl.value);
        const diff = cs.intensity - cs.postIntensity;
        container.querySelector('#coachPostIntVal').textContent = cs.postIntensity + ' / 10';
        const slLine = container.querySelector('#coachShiftLine');
        if (slLine) {
          slLine.textContent = `${t('coachShiftResult')}: ${cs.intensity} → ${cs.postIntensity} (${diff > 0 ? '-' + diff : (diff === 0 ? '0' : '+' + Math.abs(diff))})`;
          slLine.style.color = diff > 0 ? 'var(--green)' : (diff < 0 ? 'var(--urgent)' : 'var(--teal-dark)');
        }
      };
    }

    const saveDiaryBtn = container.querySelector('#coachSaveDiaryBtn');
    if (saveDiaryBtn) {
      saveDiaryBtn.onclick = async () => {
        const diff = cs.intensity - cs.postIntensity;
        const helped = diff >= 2 ? 'yes' : (diff === 1 ? 'somewhat' : 'no');
        const entry = {
          id: 'dia_' + Date.now(),
          emotions: [cs.emotion],
          intensity: cs.intensity,
          postIntensity: cs.postIntensity,
          trigger: cs.situation || t('coachContexts.' + cs.context),
          thoughts: '',
          body: '',
          urges: t('coachUrges.' + cs.urge),
          skills: cs.result.skillTag,
          helped,
          outcome: `${t('coachShiftResult')}: ${cs.intensity} → ${cs.postIntensity}/10`,
          notes: '',
          createdAt: new Date().toISOString()
        };
        await window.MindBridgeDB.put('diary', entry);
        state.diary.unshift(entry);
        const log = { id: 'pr_' + Date.now(), skillId: cs.result.lessonId, title: cs.result.skillTag, createdAt: new Date().toISOString() };
        await window.MindBridgeDB.put('practice_log', log);
        state.practiceLog.unshift(log);
        if (cs.activeSessionId && state.coachSessions && state.coachSessions.length) {
          const cur = state.coachSessions.find((x) => x.id === cs.activeSessionId);
          if (cur) { cur.postIntensity = cs.postIntensity; await window.MindBridgeDB.put('coach_sessions', cur); }
        }
        toast(t('coachSavedToDiary'));
        onRender();
      };
    }

    const gotoHelp = container.querySelector('#coachGotoHelpBtn');
    if (gotoHelp) gotoHelp.onclick = () => onOpenHelp('B');
    const altHelp = container.querySelector('#coachAltHelpBtn');
    if (altHelp) altHelp.onclick = () => onOpenHelp(null);
    const noBtn = container.querySelector('#coachNoBtn');
    if (noBtn) noBtn.onclick = () => { cs.showAlt = true; onRender(); };

    container.querySelectorAll('[data-cprac]').forEach((b) => { b.onclick = () => onOpenPractice(b.getAttribute('data-cprac')); });
    container.querySelectorAll('[data-clesson]').forEach((b) => { b.onclick = () => onOpenLesson(b.getAttribute('data-clesson')); });
  }

  return {
    EMOTIONS,
    recommendFromCheckin,
    evaluateCoachTree,
    renderCoachView
  };
})();
