# MindBridge – DBT Skills & Emotional Wellness Coach

**Version:** `2.0.0` (Phase 5 – Final Verified Production Release)  
**Developer and Owner:** Dr. Yohanis Ewunetu  
**Copyright:** ©2026 Dr. Yohanis Ewunetu. All rights reserved.  
**Languages:** English & Amharic (አማርኛ)  
**Platform:** Android-First Progressive Web App (PWA) · Compatible with iOS, Desktop & GitHub Pages

---

## Project Description

MindBridge is a completely offline, bilingual (English and Amharic) Dialectical Behavior Therapy (DBT) skills and emotional wellness companion designed for both clinical users (including people experiencing emotional dysregulation, Borderline Personality Disorder traits, self-harm urges, or interpersonal stress) and general users seeking mindfulness, distress tolerance, and emotional resilience.

No diagnosis, login, internet connection, external API, or cloud database is required. All personal diary entries, safety plans, and saved exercises remain **100% private on the user's own device** via IndexedDB.

> **Clinical Disclaimer:** MindBridge is a self-help educational companion, not a substitute for professional psychiatric care, psychotherapy, or emergency medical services. It does not diagnose mental health conditions or predict suicide risk.

---

## Delivered Features (`v2.0.0` – All 5 Phases Complete & Verified)

- **100% Offline Architecture:** Runs reliably in Airplane Mode after first load via `service-worker.js` and IndexedDB. Zero external fonts, CDNs, trackers, or API keys.
- **Full Bilingual Support (`EN` / `አማ`):** Decoupled `english.json` and `amharic.json` datasets with 1-tap switching on every screen.
- **Home Screen & Emotional Check-In:** Multi-select emotions, 0–10 intensity slider, goal selector, non-diagnostic skill recommendations, 2-tap Quick Practice, Guided Skills Coach, and Progress snapshot.
- **Help Me Right Now (`አሁን እርዳታ እፈልጋለሁ`):** 1-tap accessible everywhere (including from the optional PIN lock screen) with 4 safety pathways (urgent medical care/overdose, suicidal crisis/human support, strong self-harm urges, and high distress while safe). Never invents local emergency phone numbers.
- **Learn Skills (All 4 DBT Modules + Instant Offline Search):** 29 complete original bilingual lessons grounded in Linehan (1993, 2015), WHO *Doing What Matters in Times of Stress*, Stanley–Brown Safety Planning, and NICE NG225 — each with definition, rationale, cautions, steps, Ethiopian everyday example, interactive exercise, reflection, and Clinical Reference Record.
- **Practice With Me:** 8 offline guided practices with category filters (1-Min STOP Pause, 3-Min 4–6 Paced Breathing with soft offline chime, 3-Min 5-4-3-2-1 Grounding, 5-Min Wise Mind & Willing Hands, 5-Min Paired Muscle Relaxation, 5-Min Loving-Kindness, 5-Min Riding the Emotional Wave, and 10-Min Evening Sleep Wind-Down).
- **Interactive DBT Worksheets & Ethiopian Communication Simulator:** Offline 7-step Emotion Chain (1-tap Diary import), Problem Solving, Cope Ahead, Crisis Pros & Cons, live Wise Mind Boundary Intensity Helper, and 4 realistic Ethiopian communication scenarios.
- **Enhanced Multi-Branch Offline Skills Coach:** Context-aware coaching across 6 life contexts and 9 urge pathways, automatic Skills Breakdown Point alerts, Pre/Post intensity shift tracking, 1-tap Diary saving, and session history.
- **Daily DBT Card, Pattern Insights & Clinician Handover:** 1-minute Daily DBT Check-In Card with 7-day matrix, quick-pick DBT skill chips, 7/30/All-time analytics (Pre/Post SVG chart, top emotions, helpful skills ranking, trigger themes, 4-module progress), UTF-8 CSV export, and explicit-consent printable Clinician/Therapist Handover PDF.
- **My Personal Safety Plan:** Editable 10-section offline safety plan with Quick-Read Crisis Mode and private Print/PDF export.
- **Offline Calm Audio Studio & 1-Tap Presets:** Precached offline harmonic chimes (`.wav`), 3 synthesized offline ambient soundscapes (*Soft Highland Rain*, *Warm Breathing Pad*, *Gentle Night Breeze*), adjustable volume & voice speed, and private on-device voice recording/import stored in IndexedDB.
- **Gentle User-Controlled Reminders:** Zero-guilt Morning, Midday, Evening, and custom PLEASE/medication prompts with in-app banners, optional device notifications, and 1-tap offline Android Calendar (`.ics`) export.
- **Privacy, Accessibility & Offline Health:** High-Contrast Mode, Reduced Motion Mode, Offline Cache Verification panel, strict offline Content Security Policy, manual Lock App Now, optional SHA-256 hashed 4-digit PIN lock, Light/Dark mode, 4 text sizes (`SM`–`XL`), JSON backup/restore with clear local-storage backup warning, and 1-tap Delete All Data.

---

## GitHub Upload & GitHub Pages Deployment

1. Extract `MindBridge_v2.0.0_GitHub_Flat.zip` — the repository files (`index.html`, `manifest.json`, `service-worker.js`, ``, ``, `data/`, `assets/`, ``, etc.) appear directly at the root with **no enclosing project folder**.
2. Create a new public repository on GitHub (e.g., `mindbridge-dbt`).
3. Upload all extracted root files and folders directly into the repository root (via GitHub's **Add file → Upload files** drag-and-drop in Chrome/Edge, GitHub Desktop, or `git push`). Confirm `index.html` is directly at the root of the repository.
4. Go to **Settings → Pages**:
   - **Source:** Deploy from a branch.
   - **Branch:** `main` · **Folder:** `/ (root)` → click **Save**.
5. Wait 1–2 minutes for GitHub Pages to publish `https://<your-username>.github.io/<repo-name>/`.

---

## Android Installation & Airplane-Mode Testing

1. Open your GitHub Pages URL once in **Google Chrome on Android** while connected to the internet.
2. Wait 3–5 seconds on the Home screen so `service-worker.js` caches all local files, JSON data, and illustrations.
3. Tap Chrome's menu (`⋮`) → **Add to Home screen** → **Install** (standalone app mode).
4. Enable **Airplane Mode** (turn off Wi-Fi and Mobile Data).
5. Launch the **MindBridge** icon from your Android Home Screen and verify all screens, `EN/አማ` switching, lesson search, breathing timer, Diary, and Safety Plan work completely offline.

> **Note on Android APK Packaging:** GitHub Pages hosts a live installable Progressive Web App (PWA); it does **not** directly compile an `.apk` file. If you also need a standalone `.apk` or `.aab` for offline sideloading or Play Store distribution, see `INSTALLATION.md` for Trusted Web Activity (TWA) / PWABuilder packaging steps.

---

## Documentation

- `USER_GUIDE.md` – How to use every section safely
- `INSTALLATION.md` – GitHub Pages, local PC testing, Android PWA install & optional APK packaging
- `CLINICAL_REFERENCES.md` – Evidence records, contraindications & official clinical sources
- `DEVELOPMENT.md` – Architecture & completed 5-phase engineering history
- `QA_AUDIT_REPORT.md` – Phase 5 clinical, bilingual, security, offline & Android QA report
- `CHANGELOG.md` – Version history and file-level change log
- `LICENSE` – Ownership and third-party clinical copyright boundaries
