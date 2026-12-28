# MindBridge – Installation & Deployment Guide (v2.0.0)

## 1. Local Testing on Windows / macOS / Linux PC
Because MindBridge loads `./english.json` and `./amharic.json` via `fetch()`, run a simple local web server (rather than double-clicking `index.html` over `file://`):

```bash
cd path/to/extracted-mindbridge-files
python -m http.server 8080
```
Then open `http://localhost:8080` in Chrome or Edge.

## 2. Deploying to GitHub Pages
1. Unzip `MindBridge_v2.0.0_GitHub_Flat.zip`. Verify `index.html`, `manifest.json`, and `service-worker.js` are directly at the top level (no outer `mindbridge/` folder).
2. Create a new GitHub repository (e.g., `mindbridge-dbt`).
3. Upload all extracted files and folders (``, ``, `data/`, `assets/`, ``, and root files) to the repository root and commit to `main`.
4. Open **Settings → Pages → Build and deployment**:
   - Select **Deploy from a branch** → branch `main` → `/ (root)` → **Save**.
5. After 1–2 minutes, open `https://<username>.github.io/<repo-name>/`.

## 3. Installing as an Offline Android App (PWA)
1. Open the GitHub Pages URL in **Google Chrome** on Android while online.
2. Wait 3–5 seconds for `service-worker.js` to finish precaching all assets.
3. Tap Chrome menu (`⋮`) → **Add to Home screen** / **Install app**.
4. Turn on **Airplane Mode** and open MindBridge from your Android Home Screen to confirm full offline functionality.

## 4. Optional Standalone Android APK Packaging (Separate Process)
GitHub Pages does **not** directly generate an `.apk`. To create an installable Android `.apk` or Play Store `.aab` from your live GitHub Pages PWA:
1. Ensure your GitHub Pages HTTPS URL is live and passes Lighthouse PWA checks.
2. Visit [PWABuilder](https://www.pwabuilder.com/) (or use Google's `bubblewrap` CLI) and enter your GitHub Pages URL.
3. Generate an **Android Trusted Web Activity (TWA)** package (`.apk` / `.aab`) signed with your own Android keystore.
4. For completely self-contained offline sideloading without Chrome TWA, wrap the exact same `index.html` + assets directory in **Capacitor** (`@capacitor/android`) and compile with Android Studio (`./gradlew assembleRelease`).
