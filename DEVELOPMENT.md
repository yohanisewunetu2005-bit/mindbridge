# MindBridge – Architecture & Incremental Development Guide

**Current Release:** `v2.0.0` (Phase 5 – Final Verified Production Release)  
**Owner:** Dr. Yohanis Ewunetu ©2026

## Flat Zero-Subfolder Project Layout (GitHub Web-Upload Ready)
All 45 files reside directly in the repository root with **zero subfolders**, allowing single-step `Ctrl+A` upload via GitHub's web uploader on both PC and Android while keeping code cleanly modularized:
```
├── index.html, manifest.json, service-worker.js, styles.css
├── app.js, database.js, localization.js, navigation.js
├── safety.js, skills-coach.js, progress.js, audio-engine.js, reminders.js
├── english.json, amharic.json
├── icon-192.png, icon-512.png
├── breath-in.wav, breath-out.wav, calm-chime.wav
├── 15 original offline SVG illustrations (*.svg)
└── README.md, CHANGELOG.md, LICENSE, USER_GUIDE.md, INSTALLATION.md,
    CLINICAL_REFERENCES.md, DEVELOPMENT.md, QA_AUDIT_REPORT.md, .gitignore, .nojekyll
```
- **Offline Audio:** `breath-in.wav` (396 Hz), `breath-out.wav` (297 Hz), and `calm-chime.wav` (432 Hz) are precached locally; ambient soundscapes synthesize offline via Web Audio API; custom user voice clips store privately in IndexedDB (`custom_audio`).
- **Offline Ethiopic Fonts:** Uses native device font stacks (`Noto Sans Ethiopic`, `Abyssinica SIL`, `Nyala`, `Ebrima`) requiring zero internet downloads.

## Incremental Upgrade Contract (Phases 2–5)
- **Preserve IndexedDB schema backwards compatibility:** Always increment `DB_VERSION` in `database.js` safely without wiping existing user diary entries or safety plans.
- **Bump `CACHE_VERSION` in `service-worker.js`** on every release (e.g., `mindbridge-v1.1.0`) so existing installed Android PWAs automatically detect updates via the gentle Update banner.
- **Keep translations decoupled:** Expand lessons and interactive worksheets primarily inside `english.json` and `amharic.json` while keeping code changes minimal and clean.

## Roadmap
- **Phase 1 (`v1.0.0` – Complete):** Offline PWA foundation, bilingual JSON engine, 16 original lessons across all 4 modules, offline lesson search, 4 guided practices with Web Audio chime, Help Me Right Now (4 paths), 10-section Safety Plan, 7-step Skills Coach, Emotional Diary & Progress, PIN lock, JSON/CSV/PDF exports.
- **Phase 2 (`v1.1.0` – Complete):** Complete expanded DBT curriculum across all 4 modules (IMPROVE the Moment, Mindfulness of Current Thoughts, Emotion Myths, Problem Solving, ABC PLEASE, Sleep/Nightmare protocols, Dime Game, Levels of Validation, Ending Destructive Relationships, Dialectical Thinking, and interactive Ethiopian Communication Scenario Simulator).
- **Phase 3 (`v1.2.0` – Complete):** Enhanced Weekly/Monthly diary analytics, trigger pattern clustering, expanded Skills Coach decision branches, and explicit-consent therapist handover summary PDF.
- **Phase 4 (`v1.3.0` – Complete):** Pre-recorded calm offline English & Amharic audio library in `` with offline download/cache management and optional user-controlled gentle reminders.
- **Phase 5 (`v2.0.0` – Complete):** Formal bilingual clinical translation review, security & accessibility audit, multi-device Android QA, and optional TWA/APK release packaging.
