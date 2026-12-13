# Required offline mantra audio

Place these two files in this folder before building the Android APK:

- `surya-mantra.mp3`
- `ganesh-mantra.mp3`

The Android build script copies them into `android/app/src/main/res/raw/` as `surya_mantra.mp3` and `ganesh_mantra.mp3`. The app uses these bundled files for offline playback through Android Media3.

The repository build intentionally fails if either file is missing. This prevents publishing an APK whose mantra player cannot play its promised offline audio.

The owner-provided audio files are not committed in this source tree yet. Extract the supplied `wfh-planner-audio-assets.zip` into this project folder so that the two MP3 files appear in `audio/`.
