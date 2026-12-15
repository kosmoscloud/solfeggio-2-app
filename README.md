# Solfeggio 2 App

Cross-platform compatibility spike for Solfeggio 2. The app uses plain React Native for iOS and Android, and React Native Web in a Tauri desktop host for Windows, macOS, and Linux. Tauri uses each operating system's built-in WebView instead of bundling Chromium, keeping desktop installers small. Browser MIDI uses WebMIDI.js; desktop MIDI uses Rust `midir`. A Web Audio test tone is available in browsers and the Tauri desktop host; Android has a native `AudioTrack` test tone. Native iOS audio is not implemented yet.

## Platform strategy

| Target  | App/runtime                 | Audio path                          | MIDI path                                                 |
| ------- | --------------------------- | ----------------------------------- | --------------------------------------------------------- |
| iOS     | React Native CLI            | Not implemented                     | Not in this spike                                         |
| Android | React Native CLI            | Native `AudioTrack` test tone       | Not in this spike                                         |
| Web     | React Native Web with Vite  | Web Audio API test tone             | Web MIDI API (HTTPS or localhost; browser support varies) |
| Windows | Tauri with React Native Web | Web Audio API test tone via WebView | Native MIDI through `midir`                               |
| macOS   | Tauri with React Native Web | Web Audio API test tone via WebView | CoreMIDI through `midir`                                  |
| Linux   | Tauri with React Native Web | Web Audio API test tone via WebView | ALSA through `midir`                                      |

This avoids depending on out-of-tree React Native Windows/macOS versions that do not currently match the React Native version in this project. Linux uses Tauri rather than an unsupported native React Native platform.

## Requirements

- Node.js `22.13+` or `24.3+`
- Rust stable toolchain for desktop builds
- Android Studio and Android SDK for Android builds
- Xcode and CocoaPods for iOS builds
- Visual Studio 2022 C++ build tools and WebView2 for Windows desktop builds
- `libwebkit2gtk-4.1-dev`, `libgtk-3-dev`, `libasound2-dev`, and a C toolchain for Linux desktop builds

Tauri uses the operating system WebView (WebView2 on Windows, WebKit on macOS and Linux). Linux `.deb` packages rely on system WebKitGTK dependencies, which the package manager can install. This avoids shipping a second browser runtime in the installer.

## Install and run

```sh
npm ci
npm start
```

In another terminal, launch the iOS or Android app:

```sh
npm run ios
npm run android
```

Run the web version:

```sh
npm run web
```

Build and launch the Tauri desktop app:

```sh
npm run desktop
```

Package for the current desktop operating system:

```sh
npm run desktop:package
```

On Android, in browsers, and in the Tauri desktop app, use **Play built-in audio test note** to play a short C4 tone and **Stop built-in audio** to cancel it. Web audio initializes from the play button gesture. The app's **Connect MIDI** control lists available ports and listens to the first input. Select a listed output to send a short MIDI test note. On the web, MIDI access requires a supporting browser and a secure context; browser support varies. The test tone is not yet wired into exercises; native iOS audio remains unimplemented.

## Build workflows

GitHub Actions builds Android, iOS Simulator, Windows, macOS, Linux, and web on pushes to `main` and on manual dispatch. Pull requests run only the lightweight **Validate changes** workflow, which checks TypeScript, ESLint, Jest, Prettier, the web production build, and Rust formatting, Clippy, and tests. Make its `validate` check required in branch protection to block merges that fail validation. Tauri desktop installers use the system WebView and package only the app and its web assets; Linux builds a `.deb` so WebKitGTK is supplied as a system dependency rather than bundled in a large AppImage. CI enforces a 30 MB maximum size for each desktop installer. Use **Actions → Cross-platform builds → Run workflow** to build one selected platform on demand. The default branch also publishes the web build to GitHub Pages. Enable GitHub Pages with **GitHub Actions** as the deployment source in repository settings.

Run the local JavaScript and web checks with `npm run check`. Platform builds run on pushes to `main`; they do not run on pull requests.

For Android device testing, download the `android-release-apk` artifact from the [Android workflow run](https://github.com/kosmoscloud/solfeggio-2-app/actions/runs/49522078886), extract `app-release.apk`, and install it on the device. This test APK is signed with the project's debug key and is not suitable for distribution.

The Windows installer and Linux DEB test packages are available from the [Windows build](https://github.com/kosmoscloud/solfeggio-2-app/actions/runs/49521192506) and [Linux build](https://github.com/kosmoscloud/solfeggio-2-app/actions/runs/49521192478) workflow runs.

The iOS artifact is an unsigned Simulator build. Building a device-installable iOS app or submitting to the App Store requires Apple signing credentials and a release workflow, which are intentionally not configured in this spike. Desktop artifacts are unsigned compatibility builds; desktop signing and store submission are also left for a later release setup. CI packaging does not publish GitHub Releases; it uploads build artifacts to the workflow run.
