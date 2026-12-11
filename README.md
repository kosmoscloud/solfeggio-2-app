# Solfeggio 2 App

Cross-platform compatibility spike for Solfeggio 2. The app uses plain React Native for iOS and Android, and React Native Web inside Electron for Windows, macOS, and Linux. Browser MIDI uses WebMIDI.js; desktop MIDI runs in Electron's main process through `@julusian/midi`.

## Platform strategy

| Target  | App/runtime                    | MIDI path                                                 |
| ------- | ------------------------------ | --------------------------------------------------------- |
| iOS     | React Native CLI               | Not in this spike                                         |
| Android | React Native CLI               | Not in this spike                                         |
| Web     | React Native Web with Vite     | Web MIDI API (HTTPS or localhost; browser support varies) |
| Windows | Electron with React Native Web | Native MIDI through Electron                              |
| macOS   | Electron with React Native Web | CoreMIDI through Electron                                 |
| Linux   | Electron with React Native Web | ALSA/JACK through Electron                                |

This avoids depending on out-of-tree React Native Windows/macOS versions that do not currently match the React Native version in this project. Linux uses Electron rather than an unsupported native React Native platform.

## Requirements

- Node.js `22.13+` or `24.3+`
- Android Studio and Android SDK for Android builds
- Xcode and CocoaPods for iOS builds
- Visual Studio 2022 with C++ build tools for Windows desktop builds
- `libasound2-dev` and a C++ toolchain for Linux MIDI builds

On macOS, the native MIDI module uses the available CoreMIDI toolchain. Electron packaging rebuilds the native module for the Electron runtime.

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

Build and launch the Electron desktop app:

```sh
npm run desktop
```

Package for the current desktop operating system:

```sh
npm run desktop:package
```

The app's **Connect MIDI** control lists available ports and listens to the first input. Select a listed output to send a short test note. On the web, MIDI access requires a supporting browser and a secure context; Chromium-based browsers are the primary target for this spike.

## Build workflows

GitHub Actions builds Android, iOS Simulator, Windows, macOS, Linux, and web on pushes and pull requests. Use **Actions → Cross-platform builds → Run workflow** to build one selected platform on demand. The default branch also publishes the web build to GitHub Pages. Enable GitHub Pages with **GitHub Actions** as the deployment source in repository settings.

The iOS artifact is an unsigned Simulator build. Building a device-installable iOS app or submitting to the App Store requires Apple signing credentials and a release workflow, which are intentionally not configured in this spike. Desktop artifacts are unsigned compatibility builds; desktop signing and store submission are also left for a later release setup. CI packaging does not publish GitHub Releases; it uploads build artifacts to the workflow run.
