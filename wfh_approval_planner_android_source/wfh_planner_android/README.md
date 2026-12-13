# WFH Approval Planner — Android APK project v1.8

This is the Capacitor Android wrapper for the existing WFH Approval Planner v1.7. The app's HTML is bundled locally in `www/`; it does not need Netlify or another website host to run as an Android app.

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
npm run build
npx cap add android
npm run android:patch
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
- Native daily reminders use Capacitor Local Notifications and are scheduled on-device; no push server is needed for these recurring reminders.
- Surya reminder opens https://youtu.be/mI5MzyG5Nvg with a **Listen now** notification action (108-count practice).
- Ganesh reminder opens https://youtu.be/n36MrlKVIG8 with a **Listen now** notification action (11-count practice).
- The reminder channel uses Android notification sound/vibration settings. The user must grant notification permission and, where Android requests it, Alarms & reminders / exact-alarm access. Battery optimization or manufacturer restrictions may still delay alerts.
- Reminder times can be edited in the app's Settings. Saving settings reschedules native reminders.
- A test-notification button is included in Settings.
- Native scheduled notifications can fire while the app is closed. Android may clear exact alarms if the user revokes exact-alarm access; open the app and re-enable reminders.
- No push server, native haptics plugin, or direct Google Calendar OAuth is included. Calendar export remains .ics.
- The HTML includes a remote GSAP CDN enhancement; core app content is bundled locally.

## Release signing

The workflow creates a **debug APK** for direct personal installation. For Play Store distribution or stable future updates, create a signed release build and securely retain the keystore. Do not lose the signing key or change the package ID for updates.

### Build dependency mirror

The GitHub Actions workflow adds Google's Maven Central mirror (https://maven-central.storage-download.googleapis.com/maven2/) before the standard Maven Central repository. This is a fallback for transient HTTP 429 rate limits from Maven Central during Gradle dependency resolution.

## v1.8 discipline, notes and mantra player

The current web application includes the illustrated offline Notes workspace (daily plan, gratitude, reflection, ideas and quick note templates), searchable and pinnable notes, local backup support, and an editable daily schedule.

Default daily schedule (Asia/Kolkata):
- 05:00 — Wake-up alarm
- 05:15 — Surya mantra
- 05:30 — Ganesh mantra
- 19:00 — Evening review

Schedule items can be added, edited, disabled and deleted in the Schedule tab. The discipline reminder settings include a configurable snooze allowance (default two snoozes, five minutes each). Dismissing a reminder never marks a practice complete.

### Required audio files before Android build

Extract `wfh-planner-audio-assets.zip` into the project root so the following paths exist:
- `audio/surya-mantra.mp3`
- `audio/ganesh-mantra.mp3`

The Android native patch script installs a Media3 ExoPlayer + MediaSession foreground playback service and registers the Capacitor `WFHMedia` plugin. It copies the two MP3 files into Android raw resources. The workflow checks that both resources exist before compiling. Without these user-provided files, the APK build intentionally stops rather than producing a broken offline player.

### Build and validation

1. Extract the two audio files into the `audio/` folder as described above.
2. Push the files to the repository (GitHub web upload is fine).
3. Open Actions → Build Android APK → Run workflow.
4. Download `wfh-planner-debug-apk` only after the workflow succeeds.
5. Test exact alarm permission, 05:00 alert, two 5-minute snoozes, screen-locked audio, notification controls, loop, manual counters, and notes on a physical Android device.

Android exact-alarm delivery, full-screen alarm presentation, and background playback remain subject to the OS permissions, manufacturer battery policies, and device testing. The MediaSession notification provides system media controls while the foreground media service is active.
