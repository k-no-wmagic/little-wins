# Little Wins

A mobile-first mini-task app prepared as a Capacitor Android project.

## What is set up

- Random short tasks in four starter collections
- Add tasks and enable or disable tasks
- Complete, skip, and shuffle actions
- Daily completion count, saved on the device
- Random task notifications at configurable random intervals from 2 to 30 minutes
- A queue of 400 upcoming random notifications, refreshed when the app opens or reminder settings are saved
- Android application ID: `com.littlewins.app`
- Android target SDK: API 36

Notifications use Android's inexact scheduling option so the app does not ask for the special exact-alarm access. Android may delay them to save battery. Users must grant notification permission on Android 13 and newer. The queue is replenished when the user opens the app or saves reminder settings.

## Preview in a browser

```bash
source "$HOME/.nvm/nvm.sh"
npm run dev
```

## Open the Android project

Install Android Studio and its Android SDK (API 36), then open this folder in Android Studio:

`android/`

To refresh the Android project after changing app files:

```bash
source "$HOME/.nvm/nvm.sh"
npm run build
npm run android:sync
```

From Android Studio, run on a connected Android phone or emulator. Before a Play Store release, create and safely back up a signing key, generate a signed Android App Bundle (`.aab`), prepare the app icon and store listing, complete privacy/data safety declarations, and test through Play Console.

The Android project has been generated and synced. Open it in Android Studio to run on an emulator or connected Android phone.

## F-Droid

This project has an MIT license and an initial F-Droid preparation checklist in [F-DROID.md](F-DROID.md). It is not yet submitted to or accepted by F-Droid. The complete source must be published in a public Git repository, and an F-Droid build recipe must be verified for this Node/npm + Capacitor project.
