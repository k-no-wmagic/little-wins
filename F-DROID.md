# F-Droid preparation status

Little Wins is being prepared for a possible F-Droid submission. This file is
a checklist, not a claim that F-Droid has accepted or listed the app.

## Current submission status

- The first inclusion merge request, !56380, was closed by an F-Droid
  maintainer on 2026-11-09.
- The maintainer said the app-inclusion merge request template was not
  followed and the app had not yet been actively developed for at least three
  months.
- The public Git history currently shows work beginning on 2026-11-04. If
  active development continues, 2027-02-04 is the earliest date supported by
  that visible history for a new request. This is not a promise of acceptance.
- The failed CI identity check was not listed as a reason for closing the
  request. Do not provide payment-card details to try to rerun CI.

## Prepared locally

- Added an MIT license. It permits commercial use and redistribution of the
  source, provided the copyright and license notice are retained.
- Removed the remote Google Fonts stylesheet; the interface now uses fonts
  supplied by Android or the user's operating system.
- The current app has no account system, analytics SDK, advertising SDK, or
  remote app backend. Task data is stored on the device.
- Removed an unused Google Services Gradle plugin dependency.
- Added initial store text under `fastlane/metadata/android/en-US/`.
- Added the app listing icon and two phone screenshots under
  `fastlane/metadata/android/en-US/images/`.
- Fixed the task-category label spacing for the next release.
- Added a remove control for personal tasks locally; this improvement has not
  yet been released.
- Added ignores for machine-specific files, signing material, and generated
  Capacitor/Android build output.
- Confirmed the web assets build with Vite, Capacitor sync completes, and a
  local unsigned Android release APK builds successfully.
- Checked the lockfile's npm license declarations: the packages declare MIT,
  ISC, Apache-2.0, BSD-3-Clause, 0BSD, Unlicense, or BlueOak-1.0.0. This is a
  first pass, not a complete review of Android/Gradle transitive dependencies.

## Remaining before an F-Droid submission

1. Finish reviewing and testing the local changes. The `v1.0.1` tag still
   declares version name `1.0` and version code `1`, so release the next version
   as `1.0.2` with version code `3`. Commit that change and a matching
   changelog before creating the `v1.0.2` tag. Keep the existing release tags
   unchanged. Do not upload signing keys, passwords, `node_modules`, or
   generated build output.
2. Audit all direct and transitive npm and Android dependencies and confirm
   their licenses and source availability.
3. Verify an F-Droid build recipe from a clean checkout and with F-Droid's
   `fdroid lint` / `fdroid build` tools. A likely recipe is to install npm
   dependencies without lifecycle scripts, build the web app, run Capacitor
   sync, then build the Android module from source. The local Gradle build
   passed, but this recipe has not yet been validated by F-Droid's build tools
   or server.
4. Build and install a release APK from a clean checkout, then confirm the
   version name (`1.0.2`), version code (`3`), and application ID
   (`com.littlewins.app`).
5. Check that the application ID is available/unique for the intended
   repository.
6. After at least three months of active development (or if an applicable
   policy exception can be demonstrated), start a new inclusion request using
   F-Droid's exact App inclusion merge request template and complete every
   section. Link any related request and provide the required app details.
   Acceptance and listing are not automatic.

## Important license note

The MIT license allows others to use, modify, redistribute, and sell copies
of this code, including in closed-source products, as long as the required
notices are retained. The Little Wins author retains copyright in their own
contributions. Review the license choice before publishing the source online.
