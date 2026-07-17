# Στίβος του Μυαλού (Track of the Mind)

Brain-training Android app in Greek, built for Spilios Zacharopoulos: 1972 European Indoor 1500m silver medalist, two-time Olympian, lifelong middle-distance coach. Daily cognitive training framed as a runner's workout, from his son Ermis.

**Download:** [latest APK](https://github.com/Ennui92/stivos-myalou/releases/download/android-latest/stivos-myalou.apk)

## What it does

A daily "προπόνηση" (10-15 min): learn 5 words, play 3 short games, recall the words, one reminiscence prompt, then points and praise. A weekly "Αγώνας" benchmark tracks a 0-100 Form Index over time. A knowledge quiz (Greek athletics, 1950-2000 history, rempetiko, general culture) offers easy wins any time. Daily reminder notification at a configurable hour.

## Evidence base (honest version)

- **Speed-of-processing (UFOV) game**: modeled on the ACTIVE trial's speed training, the one paradigm with a demonstrated 29% lower 10-year dementia risk (Edwards 2017). It leads 2 of every 3 sessions.
- **Memory games teach strategies** (imagery, story method) rather than drilling: the approach with RCT support in MCI (Belleville et al.).
- **Reasoning** (number series), **inhibition** (Stroop, go/no-go), **trail-making**: near-transfer practice, honest about limits.
- **Reminiscence prompts**: Cochrane-supported for mood/QoL; personalized to his own career (Grenoble 1972, Munich, Atlanta 1996).
- Adaptive difficulty keeps success ~75-80% (adherence). Fonts are huge, buttons are 64px+, feedback is warm.
- The app says plainly it is not a medical device.

Full citations in-app under "Η Επιστήμη".

## Stack

Expo SDK 57 / React Native 0.86, TypeScript, expo-router, zustand + AsyncStorage (source of truth), Firebase Firestore (best-effort mirror so Ermis can follow progress), expo-notifications, react-native-svg. No login screens: an unguessable random device id keys the cloud mirror (rules block listing/enumeration). All sounds are synthesized (no copyrighted material).

## Development

```bash
npm install
npx expo start          # Expo Go / dev client
npx expo start --web    # web preview
npm run typecheck
```

## Release build

```bash
npx expo prebuild --platform android
# signing: preview.jks (shared local keystore) patched into android/app/build.gradle
cd android && JAVA_HOME=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home \
  ANDROID_HOME=/opt/homebrew/share/android-commandlinetools ./gradlew :app:assembleRelease
```

## Firebase

Project `stivos-myalou-ermis` (eur3). Progress mirrors to `stivos_users/{deviceId}` with per-session docs under `sessions/`. Rules in `firestore.rules` (deploy: `firebase deploy --only firestore:rules --project stivos-myalou-ermis`). The in-app "Κωδικός συγχρονισμού" in Settings shows the first 8 chars of the device id to find the doc in the console.

**Scale path:** enable Anonymous auth in the console (one click) and switch `firebase.ts` + rules to `request.auth.uid` keys; move quiz content to a Firestore collection for OTA content updates; add a family "coach view" web page reading the same doc.
