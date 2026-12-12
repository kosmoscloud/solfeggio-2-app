# Audio and MIDI platform feasibility

**Status:** Initial code/configuration assessment for owner verification. This is not a claim of end-to-end hardware or runtime validation.

## Current evidence

The target app currently proves a small MIDI path, not a complete music-exercise audio stack:

- The web UI uses `WebMidi.enable()`, lists browser MIDI devices, listens for note-on events, and sends a fixed test note.
- The Tauri desktop bridge uses Rust `midir` to enumerate ports, listen for note-on events, and send a fixed test note.
- The desktop input bridge currently forwards note-on with non-zero velocity; note-off and sustained-note behavior are not demonstrated.
- The target app has no general-purpose audio playback implementation. Sending a MIDI test note is not the same as rendering audio in the app.
- The legacy app's `smplr`/Web Audio sound generator is browser-oriented and does not by itself establish an iOS/Android audio implementation.
- The target README explicitly excludes MIDI from the current iOS/Android spike.

Relevant implementation and configuration: `App.tsx`, `src/desktopMidi.ts`, `src-tauri/src/main.rs`, `README.md`, and `package.json`.

## Capability matrix

“Implemented” below means a code path exists; it does not mean the path has been tested with a real device on that OS.

| Target | Current MIDI evidence | Current app audio evidence | Runtime validation |
| --- | --- | --- | --- |
| iOS | No native MIDI path identified in this spike | No app audio playback path identified | Not performed |
| Android | No native MIDI path identified in this spike | No app audio playback path identified | Not performed |
| Web | Web MIDI input note-on and fixed test-note output paths exist; browser/secure-context support varies | No app audio playback path identified | Not performed with a MIDI device |
| Windows | Tauri/`midir` device enumeration, note-on input, and fixed test-note output commands exist | No app audio playback path identified | Not performed with a MIDI device |
| macOS | Tauri/`midir` device enumeration, note-on input, and fixed test-note output commands exist | No app audio playback path identified | Not performed with a MIDI device |
| Linux | Tauri/`midir` device enumeration, note-on input, and fixed test-note output commands exist | No app audio playback path identified | Not performed with a MIDI device |

Build/CI configuration or static code inspection is not evidence that operating-system permissions, audio output, or physical MIDI devices work correctly.

## Checks run for this assessment

`npm run check` passed on the current macOS development environment: TypeScript, ESLint, Jest (1 test), Prettier, and the Vite production web build. Vite emitted warnings that React Native Web's `"use client"` directives were ignored; the build completed successfully. These checks do not validate native iOS/Android builds or audio/MIDI hardware.

## Recommended service boundary

Keep exercise code independent of platform APIs. Confirm the final contract after choosing the MVP platform requirements:

- **Audio output:** initialize from a user gesture where required; play one or more notes with duration/velocity; stop/cancel active playback; report unavailable or failed playback.
- **MIDI access:** request access where required; enumerate and select input/output devices; subscribe to note-on and note-off events; send notes with a reliable note-off; handle disconnect/reconnect and denied access.
- **On-screen input:** keep this as an app-level input path so basic exercise use does not depend on external MIDI hardware.

Do not silently treat an unavailable MIDI path as a successful answer source. Surface supported alternatives and errors to the learner.

## Runtime proof still required

For each platform and capability marked required by the owner-approved scope in [issue #2](https://github.com/kosmoscloud/solfeggio-2-app/issues/2):

1. Build and launch the app on the target OS and record the OS/device and app build.
2. Verify audio from an actual exercise prompt (not just MIDI output), including start, stop, repeated playback, and interruption/error handling.
3. If MIDI is required, use a physical or loopback device to verify permissions, enumeration, selection, input note-on/note-off, output note-on/note-off, and unplug/reconnect behavior.
4. Verify no-device, denied-permission, unsupported-browser, and unavailable-audio states.
5. Record the result as passed, failed, or not tested. Keep unsupported targets explicit and agree on a product fallback.

## Owner decisions

- [ ] Confirm which platforms require built-in audio playback at launch.
- [ ] Confirm whether MIDI input and output are launch requirements for every platform or only selected platforms.
- [ ] Confirm whether on-screen input is the required fallback where MIDI is unavailable.
- [ ] Select the target hardware/OS versions for runtime checks.
- [ ] Approve an audio engine and native MIDI approach after the required-platform matrix is fixed.

Close this feasibility work only after the required runtime checks and implementation choices above are verified; this document alone is an initial assessment.
