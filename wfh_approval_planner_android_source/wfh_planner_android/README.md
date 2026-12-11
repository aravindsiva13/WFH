# WFH Approval Planner — Android APK project

This is the Capacitor Android wrapper for the existing WFH Approval Planner v1.6. The app's HTML is bundled locally in `www/`; it does not need Netlify or another website host to run as an Android app.

## Fastest APK build using GitHub Actions

1. Create a new empty GitHub repository.
2. Extract this ZIP and upload all its contents to the repository root.
3. Open the repository's **Actions** tab and enable GitHub Actions if prompted.
4. Select **Build Android APK** and click **Run workflow** (or push a commit to `main`).
5. Wait for the workflow to finish, open the completed run, and download the `wfh-planner-debug-apk` artifact.
6. Extract the artifact ZIP. It contains `app-debug.apk`.
7. Transfer `app-debug.apk` to your Motorola Edge 70 Fusion and tap it to install. If Android asks, allow your file manager/browser to install unknown apps.

## Build locally on Windows

Requirements: Node.js 22+, Android Studio, and Android SDK. Android Studio supplies a compatible JDK. See the official Capacitor environment guide: https://capacitorjs.com/docs/getting-started/environment-setup

Open a terminal in this folder and run:

```bash
npm install
npx cap add android
npx cap sync android
npx cap open android
```

In Android Studio, wait for Gradle sync, then choose **Build > Build Bundle(s) / APK(s) > Build APK(s)**. The debug APK is normally at `android/app/build/outputs/apk/debug/app-debug.apk`.

## App identity

- Name: WFH Approval Planner
- Package ID: `com.zivaaq.wfhplanner`
- Capacitor: v9
- Android application runs the bundled local web app.
- Data is stored locally in the app's WebView storage. Export a backup before uninstalling.
- This first wrapper does not include a push server, a native alarm scheduler, native haptics plugin, or direct Google Calendar OAuth. The app's existing in-page reminders are not guaranteed when Android has closed the app.
- The HTML includes a remote GSAP CDN enhancement; core app content is bundled locally.

## Release signing

The workflow creates a **debug APK** for direct personal installation. For Play Store distribution or stable future updates, create a signed release build and securely retain the keystore. Do not lose the signing key or change the package ID for updates.
