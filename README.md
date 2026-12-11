# Solfeggio 2 App

Cross-platform compatibility spike for Solfeggio 2. The app uses plain React Native for iOS and Android, and React Native Web in a Tauri desktop host for Windows, macOS, and Linux. Tauri uses each operating system's built-in WebView instead of bundling Chromium, keeping desktop installers small. Browser MIDI uses WebMIDI.js; desktop MIDI uses Rust `midir`.

## Platform strategy

| Target  | App/runtime                 | MIDI path                                                 |
| ------- | --------------------------- | --------------------------------------------------------- |
| iOS     | React Native CLI            | Not in this spike                                         |
| Android | React Native CLI            | Not in this spike                                         |
| Web     | React Native Web with Vite  | Web MIDI API (HTTPS or localhost; browser support varies) |
| Windows | Tauri with React Native Web | Native MIDI through `midir`                               |
| macOS   | Tauri with React Native Web | CoreMIDI through `midir`                                  |
| Linux   | Tauri with React Native Web | ALSA through `midir`                                      |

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

The app's **Connect MIDI** control lists available ports and listens to the first input. Select a listed output to send a short test note. On the web, MIDI access requires a supporting browser and a secure context; browser support varies.

## Build workflows

GitHub Actions builds Android, iOS Simulator, Windows, macOS, Linux, and web on pushes and pull requests. A separate **Validate changes** workflow runs TypeScript, ESLint, Jest, Prettier, the web production build, and Rust formatting, Clippy, and tests; make its `validate` check required in branch protection to block merges that fail validation. Tauri desktop installers use the system WebView and package only the app and its web assets; Linux builds a `.deb` so WebKitGTK is supplied as a system dependency rather than bundled in a large AppImage. CI enforces a 30 MB maximum size for each desktop installer. Use **Actions → Cross-platform builds → Run workflow** to build one selected platform on demand. The default branch also publishes the web build to GitHub Pages. Enable GitHub Pages with **GitHub Actions** as the deployment source in repository settings.

Run the local JavaScript and web checks with `npm run check`. The platform build workflow also runs all native builds on pull requests; require its Android, iOS, Windows, macOS, Linux, and web checks in branch protection if every platform build must pass before merge.

The iOS artifact is an unsigned Simulator build. Building a device-installable iOS app or submitting to the App Store requires Apple signing credentials and a release workflow, which are intentionally not configured in this spike. Desktop artifacts are unsigned compatibility builds; desktop signing and store submission are also left for a later release setup. CI packaging does not publish GitHub Releases; it uploads build artifacts to the workflow run.
