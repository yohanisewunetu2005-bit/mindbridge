# Changelog – MindBridge DBT Skills & Emotional Wellness Coach

All notable changes across incremental development phases are documented here.

## [2.0.0] – 2026-12-28 (Phase 5 – Final Clinical, Bilingual, Security & Android QA Release)

### Added
- `LICENSE`: Formal ownership, copyright (`©2026 Dr. Yohanis Ewunetu`), clinical disclaimer, and third-party clinical framework boundary notice.
- `.gitignore` & `.nojekyll`: Clean GitHub repository hygiene and direct GitHub Pages static serving.
- `QA_AUDIT_REPORT.md`: Complete Phase 5 clinical, bilingual, security, offline airplane-mode, and Android mobile QA verification record.
- **Strict Local-Only Content Security Policy (`index.html`):** Enforces zero external script/network connections directly in the browser.
- **Manual "Lock App Now" + Keyboard Accessibility (`app.js`, `styles.css`):** Instant manual PIN locking from Settings (stopping audio safely while keeping Emergency Help unblocked), Enter-key PIN unlock, Escape-key modal close, Enter/Space keyboard launch on lesson cards, and visible `:focus-visible` focus rings.

### Fixed & Hardened
- **Backup Restore Validation (`database.js`):** Validates keyPaths and object structure on JSON backup import while preserving backwards compatibility with `v1.0.0`–`v1.3.0` backups.
- **Strict `tel:` Sanitization (`safety.js`):** Strips non-dialable characters from saved contact links.
- **Clinician Handover Escaping & Version Alignment (`progress.js`):** Added defensive HTML escaping across emotion/skill labels and aligned document footer to `v2.0.0`.
- **Documentation & Version Alignment:** Updated `README.md`, `index.html`, `service-worker.js` (`mindbridge-v2.0.0`), `english.json` & `amharic.json` (358 paired UI keys), `USER_GUIDE.md`, `INSTALLATION.md`, `DEVELOPMENT.md`, `CLINICAL_REFERENCES.md`, and `README.md` to `v2.0.0`.

## [1.3.0] – 2026-12-28 (Phase 4 – Offline Calm Audio Studio, Gentle Reminders & Accessibility)

### Added
- `breath-in.wav`, `breath-out.wav`, `calm-chime.wav`: 3 bundled, precached 100% offline calming harmonic bell cues (zero external audio streams).
- `audio-calm.svg`: 15th original offline SVG illustration.
- `audio-engine.js`: Dedicated 100% offline Audio & Soundscape Engine featuring precached WAV cues with Web Audio fallback, 3 synthesized offline ambient soundscapes (*Soft Highland Rain*, *Warm Breathing Pad*, *Gentle Night Breeze*), adjustable audio volume (`0–100%`) and offline SpeechSynthesis voice speed (`Slow`, `Calm`, `Normal`), plus private on-device voice recording (`MediaRecorder`) and local audio file import stored in IndexedDB (`custom_audio`).
- `reminders.js`: Gentle, non-punitive, user-controlled daily reminders (*Morning Grounding*, *Midday Breath Pause*, *Evening Daily DBT Card*, *Optional Medication/PLEASE Care*) with 1-tap daily dismiss, optional browser Notification API, and **1-tap Offline Android Calendar Export (`.ics`)** for native offline alerts even when Chrome is closed.
- **1-Tap Calm Presets** in `Practice With Me` (*Morning Steady Start*, *High Distress Reset*, *Evening Sleep Wind-Down*) + dedicated **Calm Audio & Voice** studio tab.
- **Accessibility & Offline Cache Health Controls** in Settings: **High-Contrast Mode**, **Reduced Motion Mode**, local storage summary, and **Verify Offline Airplane-Mode Cache** diagnostic button.
- **IndexedDB Non-Destructive Schema v3 (`database.js`):** Added `custom_audio` store while preserving 100% of existing Phases 1–3 data and backup compatibility.

### Modified
- `english.json` & `amharic.json` (`v1.3.0`, 357 paired UI keys), `database.js`, `app.js`, `styles.css`, `index.html` (`v1.3.0`), `service-worker.js` (`mindbridge-v1.3.0`), `README.md`, `CHANGELOG.md`, `README.md`, `DEVELOPMENT.md`, `USER_GUIDE.md`.

### Unchanged (Preserved Intact from Phases 1–3)
- `manifest.json`, `LICENSE`, `.gitignore`, `localization.js`, `navigation.js`, `safety.js`, `skills-coach.js`, `progress.js`, `INSTALLATION.md`, `CLINICAL_REFERENCES.md`, all 29 bilingual lessons, 8 guided practices, 4 communication scenarios, and all 14 prior SVGs + 2 PNG icons.

## [1.2.0] – 2026-12-28 (Phase 3 – Enhanced Coaching, Daily DBT Card, Analytics & Clinician Handover)

### Added
- `diary-insights.svg`: 14th original offline SVG illustration for Pattern Insights & Progress.
- **IndexedDB Non-Destructive Schema v2 (`database.js`):** Added `diary_cards` store (keyed by date `YYYY-MM-DD`) and `remove()` helper while preserving 100% of existing Phase 1–2 user data and backwards-compatible JSON backups.
- **Enhanced Multi-Branch Offline Skills Coach (`skills-coach.js`):**
  - Context selector (6 life areas) + 9 structured urge pathways (added Substance/Numbing, People-Pleasing/Boundary Loss, and Self-Attack/Shame branches).
  - Automatic **Skills Breakdown Point (8–10/10)** body-first alert + immediate crisis escalation on self-harm urges.
  - **Pre- & Post-Skill Intensity Tracker (0–10)** showing real-time relief shift, 1-tap *Save to My Diary*, and **Recent Offline Coaching History**.
- **Daily DBT Check-In Card (`progress.js`):**
  - 1-minute daily card logging highest distress (0–10), self-harm urge (0–5, with gentle instant Safety Plan card if ≥ 3), sleep hours, daily PLEASE self-care checkboxes, and DBT Skills Use rating (0–7) + **7-Day Visual Matrix Grid**.
- **Weekly / Monthly Pattern Insights & Explicit-Consent Clinician Handover (`progress.js`):**
  - Timeframe selector (`7 Days`, `30 Days`, `All Time`), Pre- vs. Post-Skill SVG intensity bar chart, **Top Emotions**, **Most Helpful Skills Ranking**, **Trigger Theme Clustering**, and **4-Module DBT Learning Progress Bars** (zero guilt streaks).
  - Quick-pick **DBT Skill Chips**, Post-Skill Intensity slider, and individual entry delete inside Emotional Diary.
  - **Explicit-Consent Clinician / Therapist Handover Summary** letting users choose exact sections and timeframe to print or export as a private PDF (never transmitted automatically).
- **Safety Plan Readiness Indicator (`safety.js`):** Gentle `X/10 sections filled` readiness bar encouraging calm-time completion.
- **Home Shortcut (`app.js`):** Added 1-tap **Daily DBT Card** quick tile alongside Quick Practice, Guided Skills Coach, and Progress.

### Modified
- `english.json` & `amharic.json` (`v1.2.0`, 292 paired UI keys), `database.js`, `skills-coach.js`, `progress.js`, `safety.js`, `app.js`, `styles.css`, `service-worker.js` (`mindbridge-v1.2.0`), `index.html` (`v1.2.0`), `CHANGELOG.md`, `README.md`, `DEVELOPMENT.md`, `USER_GUIDE.md`.

### Unchanged (Preserved Intact from Phases 1–2)
- `manifest.json`, `LICENSE`, `.gitignore`, `localization.js`, `navigation.js`, `INSTALLATION.md`, `CLINICAL_REFERENCES.md`, all 29 bilingual lessons, 8 guided practices, 4 communication scenarios, and all 13 prior SVGs + 2 PNG icons.

## [1.1.0] – 2026-12-28 (Phase 2 – Complete 4-Module DBT Skills Library & Interactive Tools)

### Added
- 4 new original offline SVG illustrations (`emotion-chain.svg`, `abc-please.svg`, `middle-path.svg`, `sleep-calm.svg`) → 13 total original SVGs.
- 13 new complete bilingual English & Amharic lessons across all 4 modules (total: **29 complete lessons**, zero placeholders):
  - *Mindfulness (8 total):* Added Mindfulness of Current Thoughts & Emotions; Walking the Middle Path (Doing/Being Mind).
  - *Distress Tolerance (9 total):* Added IMPROVE the Moment; Willingness vs. Willfulness; Managing Extreme Emotions / Skills Breakdown Point.
  - *Emotion Regulation (6 total):* Added Emotion Myths; Problem Solving; ABC Skills; PLEASE & Balanced Sleep; upgraded Understanding Emotions with interactive 7-step Emotion Chain (with 1-tap Diary import).
  - *Interpersonal Effectiveness (6 total):* Added Setting Boundaries & Choosing Intensity (live 6-factor Wise Mind calculator); Active Listening, Validation & Handling Criticism; Maintaining Healthy Relationships & Ending Unhealthy Ones Safely; Dialectical Thinking ("Both–And").
- **Ethiopian Communication Practice Simulator** (4 realistic bilingual scenarios: Romantic, Family Boundary, Workplace/Academic, Healthcare Clinic) teaching DEAR MAN + GIVE + FAST.
- 4 new offline guided practices in **Practice With Me** (total: **8 practices**) + category filter pills (`All`, `1–3 min`, `Sleep & Calm`, `Emotion & Self`, `5–10 min`): Paired Muscle Relaxation (5m), Loving-Kindness (5m), Riding the Emotional Wave (5m), and Evening Sleep Wind-Down (10m).

### Modified
- `english.json` & `amharic.json`, `localization.js`, `app.js`, `styles.css`, `service-worker.js` (`mindbridge-v1.1.0`), `index.html` (`v1.1.0`), `README.md`, `CLINICAL_REFERENCES.md`, `DEVELOPMENT.md`.

### Unchanged (Preserved Intact from Phase 1)
- `manifest.json`, `LICENSE`, `.gitignore`, `database.js`, `navigation.js`, `safety.js`, `skills-coach.js`, `progress.js`, `INSTALLATION.md`, `USER_GUIDE.md`.

## [1.0.0] – 2026-12-28 (Phase 1 – Offline-First Bilingual Foundation)

### Added (New Files)
- `index.html`: Mobile portrait-first PWA shell with persistent 1-tap **Help Me Right Now** button, bilingual `EN/አማ` toggle, 5-icon bottom navigation, update banner, and optional PIN lock overlay (with emergency bypass).
- `manifest.json`: Android Chrome PWA install configuration (`standalone` display, `portrait-primary`, relative `./` paths).
- `service-worker.js`: Cache-first offline Service Worker precaching all HTML, CSS, JS, JSON, SVG, and PNG assets with offline navigation fallback and versioned update activation.
- `styles.css`: Calm, non-hospital visual design system (soft teal, cream, muted blue, green, lavender), Dark Mode, 4 adjustable font sizes (`SM`–`XL`), accessible touch targets, and Print/PDF stylesheet.
- `database.js`: Local IndexedDB storage (`checkins`, `diary`, `practice_log`, `exercises`, `safety_plan`, `coach_sessions`), LocalStorage lightweight settings, SHA-256 PIN hashing, JSON export/import, and local wipe.
- `localization.js`: Decoupled bilingual JSON loader (`./english.json`, `./amharic.json`) supporting instant offline language switching.
- `navigation.js`: 7-view mobile navigation manager (`home`, `help`, `learn`, `practice`, `coach`, `diary`, `safety`).
- `safety.js`: 4-pathway **Help Me Right Now** (`አሁን እርዳታ እፈልጋለሁ`) triage (Paths D, C, B, A — zero invented phone numbers, urgent medical care never delayed) + 10-section offline **Personal Safety Plan** with Edit, Quick-Read Crisis Mode, and Print/PDF export.
- `skills-coach.js`: Non-diagnostic Home Check-In Recommender + deterministic 7-step offline **Guided Skills Coach** with automatic crisis escalation.
- `progress.js`: **My Emotional Diary** (full Situation → Thought → Body → Urge → Skills → Outcome chain), 7-day average intensity, offline pure-SVG trend chart, UTF-8 CSV export, and printable PDF view.
- `app.js`: Main controller integrating offline lesson search, guided practice runner with gentle offline Web Audio API chime and optional SpeechSynthesis, Service Worker updates, and Settings/Backup Warning modal.
- `english.json` & `amharic.json`: Complete UI localization + **16 original bilingual lessons** across all four DBT modules (6 Mindfulness, 6 Distress Tolerance, 2 Emotion Regulation starters, 2 Interpersonal Effectiveness starters) + 4 interactive guided practices + per-skill Clinical Reference Records.
- `assets/icons/icon-192.png` & `assets/icons/icon-512.png`: Custom MindBridge Android launcher icons.
- `*.svg`: 9 original offline vector educational illustrations.
- `README.md`, `LICENSE`, `.gitignore`, `CHANGELOG.md`, and `` (`USER_GUIDE.md`, `INSTALLATION.md`, `CLINICAL_REFERENCES.md`, `DEVELOPMENT.md`).

### Completed in Phase 1
- 100% offline airplane-mode operation with zero external CDNs or APIs.
- Full English & Amharic bilingual switching across all screens.
- Instant offline lesson search across all 4 DBT modules.
- Complete Crisis Support & Stanley–Brown/NICE-inspired Personal Safety Plan.
- Emotional Diary, Progress visualization, JSON backup/restore with clear data-loss warning, and SHA-256 PIN lock.

### Planned for Phase 2 (`v1.1.0`)
- Expand Module 2 (Distress Tolerance): IMPROVE the Moment, Mindfulness of Current Thoughts, full Reality Acceptance scenarios.
- Expand Module 3 (Emotion Regulation): Emotion Myths, full Problem Solving, ABC PLEASE, Sleep Hygiene & Nightmare Protocol education, interactive Emotion Chain worksheet.
- Expand Module 4 (Interpersonal Effectiveness): Dime Game intensity calculator, Levels of Validation, Ending Destructive Relationships (with safety priority), Dialectical Thinking, and interactive Ethiopian Communication Scenario Simulator.
