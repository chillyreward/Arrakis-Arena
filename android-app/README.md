# Arrakis Arena for Android

A native Android app (APK) built with Capacitor. It opens the live site inside the app, so website deploys update the
app automatically; a new APK is needed only when something in this folder changes.

- **Get it:** https://github.com/chillyreward/Arrakis-Arena/releases/latest/download/arrakis-arena.apk
- **Build:** GitHub Actions (`.github/workflows/android.yml`) runs on every push to `main` that touches this folder, or by hand from the Actions tab (Android APK → Run workflow).
- **Back button:** the site listens for Android's back button through `@capacitor/app` (see `src/components/PwaBits.tsx`).
- **Data:** the app keeps its own storage, separate from Chrome. Use Backup to move data between the app, Chrome and the laptop.
