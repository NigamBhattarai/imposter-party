# Imposter Party

Offline pass-and-play imposter word game built with Expo React Native. It runs on Android, iOS, and web with no backend, no login, no ads, and all word packs bundled locally.

## Features

- 3-20 named players with editable emoji avatars
- Locally saved Party Groups through AsyncStorage
- 1 to n-1 imposters
- 15 multi-select categories with curated offline word objects and per-word hints
- Difficulty filtering uses word metadata instead of array slicing
- Easy, Medium, and Hard difficulty
- Optional custom word and custom category
- Press-and-hold pass-and-play role reveal; release hides the word immediately
- Imposter modes: no word, vague hint, or first-letter hint
- Discussion timer from 2-10 minutes
- Optional voting phase with no self-voting and clear winner reveal
- Dark-mode aware mobile-first UI
- Vibration hooks for role reveal and timer end

## Local Development Setup

1. Install Node.js. Expo SDK 56 requires Node.js 22.13.x or newer.
2. Install dependencies:

```bash
npm install
```

3. Start locally:

```bash
npx expo start
```

4. Open on Android:

```bash
npm run android
```

You can also scan the QR code with Expo Go if your installed Expo Go version supports SDK 56, or use a development build.

## APK Generation With Expo EAS

EAS Build is the preferred near-zero-effort path because it handles Android signing and native build infrastructure in the cloud.

1. Install EAS CLI:

```bash
npm install -g eas-cli
```

2. Log in:

```bash
eas login
```

3. Configure the project once if needed:

```bash
eas build:configure
```

4. Build a downloadable APK:

```bash
npm run build:apk
```

This runs:

```bash
eas build -p android --profile apk
```

EAS returns a URL where you can download the APK after the cloud build finishes.

## Production AAB

For Google Play distribution:

```bash
npm run build:aab
```

This runs:

```bash
eas build -p android --profile production
```

## Build Automation Script

On macOS/Linux/Git Bash:

```bash
./scripts/build-apk.sh
```

On Windows PowerShell:

```powershell
npm run build:apk
```

## Offline Guarantee

Core gameplay does not call any network APIs. All categories and generated word packs live in `/data`, saved groups stay in device AsyncStorage, and active game state is kept in React component state.

## Project Structure

```text
/screens      App screens for setup, reveal, discussion, voting, results
/components   Reusable UI controls
/gameLogic    Round generation and scoring
/data         Offline categories and word generation
/assets       App assets
/scripts      Build automation helpers
```

## Sources

This project targets Expo SDK 56, which Expo announced on May 21, 2026 with React Native 0.85 and React 19.2 support. See the Expo SDK 56 changelog and Expo SDK reference:

- https://expo.dev/changelog/sdk-56
- https://docs.expo.dev/versions/latest/
