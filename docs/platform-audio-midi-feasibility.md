# Audio and MIDI platform feasibility

**Status:** Initial code/configuration assessment against the owner-confirmed launch requirements. This is not a claim of end-to-end hardware or runtime validation.

## Current evidence

The target app currently contains a small MIDI prototype, not a complete music-exercise audio stack:

- The web UI uses `WebMidi.enable()`, lists browser MIDI devices, listens for note-on events, and sends a fixed test note.
- The Tauri desktop bridge uses Rust `midir` to enumerate ports, listen for note-on events, and send a fixed test note.
- The desktop input bridge currently forwards note-on with non-zero velocity; note-off and sustained-note behavior are not demonstrated.
- Web and Tauri desktop now have a small Web Audio test-tone path with explicit play/stop controls. This is not yet integrated into exercise playback and has not been verified on physical audio devices.
- Android now has a native `AudioTrack` test-tone path. It is not yet integrated into exercises and has not been tested on physical Android hardware.
- The legacy app's `smplr`/Web Audio sound generator is browser-oriented and does not by itself establish an iOS audio implementation.
- The target README explicitly excludes MIDI from the current iOS/Android spike.

Relevant implementation and configuration: `App.tsx`, `src/desktopMidi.ts`, `src-tauri/src/main.rs`, `README.md`, and `package.json`.

## Capability matrix

“Implemented” below means a code path exists; it does not mean the path has been tested with a real device on that OS.

| Target  | Current MIDI evidence                                                                                | Current app audio evidence                              | Runtime validation                                                                         |
| ------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| iOS     | No native MIDI path identified in this spike                                                         | No app audio playback path identified                   | Not performed                                                                              |
| Android | No native MIDI path identified in this spike                                                         | Native `AudioTrack` test tone and stop path             | CI APK build passed; Pixel 8 audio/runtime check pending                                   |
| Web     | Web MIDI input note-on and fixed test-note output paths exist; browser/secure-context support varies | Web Audio API test tone and stop path                   | Unit-tested; local browser click smoke test passed; physical-device/browser matrix pending |
| Windows | Tauri/`midir` device enumeration, note-on input, and fixed test-note output commands exist           | Web Audio API test tone and stop path via Tauri WebView | CI package build passed; Windows audio/MIDI runtime pending                                |
| macOS   | Tauri/`midir` device enumeration, note-on input, and fixed test-note output commands exist           | Web Audio API test tone and stop path via Tauri WebView | Code/build checked; physical audio/MIDI runtime not performed                              |
| Linux   | Tauri/`midir` device enumeration, note-on input, and fixed test-note output commands exist           | Web Audio API test tone and stop path via Tauri WebView | CI package build passed; Linux audio/MIDI runtime pending                                  |

Build/CI configuration or static code inspection is not evidence that operating-system permissions, audio output, or physical MIDI devices work correctly.

## Checks run

At the initial assessment, `npm run check` passed with one Jest test. After adding platform test tones, the same check passes with 2 suites and 5 tests. These checks do not validate audio/MIDI hardware.

## Recommended service boundary

Keep exercise code independent of platform APIs. Confirm the final contract while selecting implementations for the owner-approved targets:

- **Audio output:** initialize from a user gesture where required; play one or more notes with duration/velocity; stop/cancel active playback; report unavailable or failed playback.
- **MIDI access:** request access where required; enumerate and select input/output devices; subscribe to note-on and note-off events; send notes with a reliable note-off; handle disconnect/reconnect and denied access.
- **On-screen input:** keep this as an app-level input path so basic exercise use does not depend on external MIDI hardware.

Do not silently treat an unavailable MIDI path as a successful answer source. Surface supported alternatives and errors to the learner.

## Owner-approved launch requirements

Per [issue #2](https://github.com/kosmoscloud/solfeggio-2-app/issues/2), the first release requires built-in app audio and both MIDI input and output on iOS, Android, Web, Windows, macOS, and Linux. Keep on-screen note input available when MIDI is missing or permission is denied. These are product requirements; the current code/configuration matrix above does not demonstrate that they are met.

If built-in audio cannot initialize, audio-dependent exercises must be blocked and provide retry/check-device guidance. The current prototype reports playback errors; exercise-level blocking UX is not implemented yet.

## Runtime proof still required

For each of the six launch platforms:

1. Build and launch the app on the target OS and record the OS/device and app build.
2. Verify audio from an actual exercise prompt (not just MIDI output), including start, stop, repeated playback, and interruption/error handling.
3. If MIDI is required, use a physical or loopback device to verify permissions, enumeration, selection, input note-on/note-off, output note-on/note-off, and unplug/reconnect behavior.
4. Verify no-device, denied-permission, unsupported-browser, and unavailable-audio states.
5. Record the result as passed, failed, or not tested. Keep unsupported targets explicit and agree on a product fallback.

## Implementation spike results

These build spikes verify toolchain/package viability only. They do not verify real audio output or physical MIDI behavior.

| Target  | Build/code spike                            | Result                                                                                      |
| ------- | ------------------------------------------- | ------------------------------------------------------------------------------------------- |
| iOS     | GitHub Actions iOS simulator build on macOS | Passed                                                                                      |
| iOS     | Local iOS build on this machine             | Not tested: active developer directory is Command Line Tools, not a full Xcode installation |
| Android | GitHub Actions release build                | Passed                                                                                      |
| Android | Local release build                         | Not tested: `ANDROID_HOME`/`sdk.dir` is not configured on this machine                      |
| Web     | `npm run check` and `npm run web:build`     | Passed; Web MIDI hardware remains untested                                                  |
| Windows | GitHub Actions NSIS/Tauri build             | Passed                                                                                      |
| macOS   | Local Tauri DMG build                       | Passed                                                                                      |
| macOS   | GitHub Actions DMG/Tauri build              | Passed                                                                                      |
| Linux   | GitHub Actions DEB/Tauri build              | Passed                                                                                      |

The latest GitHub Actions cross-platform run is [48970988743](https://github.com/kosmoscloud/solfeggio-2-app/actions/runs/48970988743); Android, iOS, Web, Windows, macOS, and Linux jobs all passed on `main`.

The implementation branch produced current test packages:

- [Android APK build (run 49522078886)](https://github.com/kosmoscloud/solfeggio-2-app/actions/runs/49522078886) — passed; download the `android-release-apk` artifact and extract `app-release.apk`.
- [Windows installer build (run 49521192506)](https://github.com/kosmoscloud/solfeggio-2-app/actions/runs/49521192506) — passed.
- [Linux DEB build (run 49521192478)](https://github.com/kosmoscloud/solfeggio-2-app/actions/runs/49521192478) — passed.

The Windows and Linux packages were built from the same desktop code at commit `ad7d450`; the subsequent Android-only Kotlin fix does not affect them. The Android APK was built from `bcf1734`.

## Candidate implementation choices

The Web and Android test-tone paths below are implemented prototypes; their physical-device behavior and exercise integration still need validation. The native iOS audio/MIDI and Android MIDI paths remain implementation candidates.

- **Web audio:** The test tone uses Web Audio API and initializes from a user gesture. Exercise audio and browser MIDI behavior still need runtime validation.
- **iOS audio/MIDI:** AVAudioEngine for app audio and CoreMIDI for native MIDI input/output. A React Native bridge or native module is required.
- **Android audio:** The test tone uses native `AudioTrack` PCM output. Evaluate AAudio/Oboe if device testing shows the exercise use case needs lower latency.
- **Android MIDI:** Android `MidiManager` for API 23+ device enumeration and I/O, plus a USB accessory permission flow where required.
- **Windows/macOS/Linux desktop:** Tauri/midir for MIDI remains the existing path. Web Audio API now provides a test tone through the Tauri WebView; verify output on each target before using it for exercises.
- **macOS/iOS notes:** Keep the existing on-screen input path independent of MIDI; do not require external hardware for basic answering.

The Web Audio path is implemented as a minimal test-tone path for web and Tauri desktop; Android uses a native `AudioTrack` test-tone path. Native iOS audio and exercise-level integration remain unimplemented; platform-specific MIDI implementations also remain incomplete.

After adding the test-tone paths, `npm run check` passes (2 Jest suites, 5 tests), and the local browser smoke test confirmed that the play control starts audio without reporting an error. Android native code compiles in CI. These checks do not substitute for checking actual output on the PO-approved device/OS matrix.

Before approval, each choice must pass physical-device or loopback runtime tests for initialization, start/stop/repeat playback, interruption handling, note-on/note-off, reconnect, permission denial, no-device behavior, and unavailable-audio behavior.

## Owner decisions

- [x] Launch platforms: iOS, Android, Web, Windows, macOS, and Linux.
- [x] Built-in app audio and MIDI input/output are required on all six launch platforms.
- [x] On-screen note input remains available when MIDI is unavailable or denied.
- [x] Target hardware/OS versions for runtime checks:
  - iOS 18 on iPhone 15
  - Android 15 (API 35) on Pixel 8
  - Latest stable Chrome, Firefox, Safari, and Edge
  - Windows 11
  - The latest two supported macOS releases
  - Ubuntu 24.04
- [x] Run platform implementation spikes before approving audio-engine and native MIDI choices.
- [x] If built-in audio cannot initialize, block audio-dependent exercises and provide clear retry/check-device guidance.

Close this feasibility work only after the required runtime checks and implementation choices above are verified; this document alone is an initial assessment.
