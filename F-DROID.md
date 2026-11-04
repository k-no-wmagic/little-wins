# F-Droid preparation status

Little Wins is being prepared for a possible F-Droid submission. This file is
a checklist, not a claim that F-Droid has accepted or listed the app.

## Prepared locally

- Added an MIT license. It permits commercial use and redistribution of the
  source, provided the copyright and license notice are retained.
- Removed the remote Google Fonts stylesheet; the interface now uses fonts
  supplied by Android or the user's operating system.
- The current app has no account system, analytics SDK, advertising SDK, or
  remote app backend. Task data is stored on the device.
- Removed an unused Google Services Gradle plugin dependency.
- Added initial store text under `fastlane/metadata/android/en-US/`.
- Added ignores for machine-specific files, signing material, and generated
  Capacitor/Android build output.
- Confirmed the web assets build with Vite, Capacitor sync completes, and a
  local unsigned Android release APK builds successfully.
- Checked the lockfile's npm license declarations: the packages declare MIT,
  ISC, Apache-2.0, BSD-3-Clause, 0BSD, Unlicense, or BlueOak-1.0.0. This is a
  first pass, not a complete review of Android/Gradle transitive dependencies.

## Remaining before an F-Droid submission

1. Put the complete source in a public Git repository and publish a versioned
   source release. Do not upload signing keys, passwords, `node_modules`, or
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
   version name (`1.0`), version code (`1`), and application ID
   (`com.littlewins.app`).
5. Add a proper app icon and screenshots, and check the application ID is
   available/unique for the intended repository.
6. Publish the source and a versioned tag in a public Git repository. Never
   publish signing keys, passwords, `node_modules`, or generated build output.
7. Create the F-Droid metadata file in the `fdroiddata` repository and submit
   a merge request for review. Acceptance and listing are not automatic.

## Important license note

The MIT license allows others to use, modify, redistribute, and sell copies
of this code, including in closed-source products, as long as the required
notices are retained. The Little Wins author retains copyright in their own
contributions. Review the license choice before publishing the source online.
