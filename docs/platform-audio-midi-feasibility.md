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
| Android | No native MIDI path identified in this spike                                                         | Native `AudioTrack` test tone and stop path             | Unit-tested at the JS bridge; Android build and Pixel runtime checks pending               |
| Web     | Web MIDI input note-on and fixed test-note output paths exist; browser/secure-context support varies | Web Audio API test tone and stop path                   | Unit-tested; local browser click smoke test passed; physical-device/browser matrix pending |
| Windows | Tauri/`midir` device enumeration, note-on input, and fixed test-note output commands exist           | Web Audio API test tone and stop path via Tauri WebView | Code/build checked; Windows runtime not performed                                          |
| macOS   | Tauri/`midir` device enumeration, note-on input, and fixed test-note output commands exist           | Web Audio API test tone and stop path via Tauri WebView | Code/build checked; physical audio/MIDI runtime not performed                              |
| Linux   | Tauri/`midir` device enumeration, note-on input, and fixed test-note output commands exist           | Web Audio API test tone and stop path via Tauri WebView | Code/build checked; Linux runtime not performed                                            |

Build/CI configuration or static code inspection is not evidence that operating-system permissions, audio output, or physical MIDI devices work correctly.

## Checks run for this assessment

`npm run check` passed on the current macOS development environment: TypeScript, ESLint, Jest (1 test), Prettier, and the Vite production web build. Vite emitted warnings that React Native Web's `"use client"` directives were ignored; the build completed successfully. These checks do not validate native iOS/Android builds or audio/MIDI hardware.

## Recommended service boundary

Keep exercise code independent of platform APIs. Confirm the final contract while selecting implementations for the owner-approved targets:

- **Audio output:** initialize from a user gesture where required; play one or more notes with duration/velocity; stop/cancel active playback; report unavailable or failed playback.
- **MIDI access:** request access where required; enumerate and select input/output devices; subscribe to note-on and note-off events; send notes with a reliable note-off; handle disconnect/reconnect and denied access.
- **On-screen input:** keep this as an app-level input path so basic exercise use does not depend on external MIDI hardware.

Do not silently treat an unavailable MIDI path as a successful answer source. Surface supported alternatives and errors to the learner.

## Owner-approved launch requirements

Per [issue #2](https://github.com/kosmoscloud/solfeggio-2-app/issues/2), the first release requires built-in app audio and both MIDI input and output on iOS, Android, Web, Windows, macOS, and Linux. Keep on-screen note input available when MIDI is missing or permission is denied. These are product requirements; the current code/configuration matrix above does not demonstrate that they are met.

The fallback when built-in audio cannot initialize is intentionally deferred until this feasibility work establishes what each platform can support.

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

## Candidate implementation choices

The following choices are implementation candidates to prove on the PO-approved runtime matrix; they are not yet approved:

- **Web audio:** Web Audio API for exercise output, initialized from a user gesture, with Web MIDI for browser MIDI input/output.
- **iOS audio/MIDI:** AVAudioEngine for app audio and CoreMIDI for native MIDI input/output. A React Native bridge or native module is required.
- **Android audio:** The initial test tone uses native `AudioTrack` PCM output. Evaluate AAudio/Oboe if device testing shows the exercise use case needs lower latency.
- **Android MIDI:** Android `MidiManager` for API 23+ device enumeration and I/O, plus a USB accessory permission flow where required.
- **Windows/macOS/Linux desktop:** Tauri/midir for MIDI remains a viable spike; app audio is not yet implemented. Candidate desktop audio libraries require native-runtime and output-device testing.
- **macOS/iOS notes:** Keep the existing on-screen input path independent of MIDI; do not require external hardware for basic answering.

The Web Audio path is implemented as a minimal test-tone path for web and Tauri desktop; Android uses a native `AudioTrack` test-tone path. Native iOS audio and exercise-level integration remain unimplemented; platform-specific MIDI implementations also remain incomplete.

After adding the test-tone path, `npm run check` passes (2 Jest suites, 3 tests), and the local browser smoke test confirmed that the play control starts audio without reporting an error. This does not substitute for checking actual output on the PO-approved browser/device matrix.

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
