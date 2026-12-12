# Solfeggio 2 migration scope

**Status:** Draft updated with owner answers; keep open for verification. The audio-unavailable fallback remains deferred to the feasibility work in [issue #3](https://github.com/kosmoscloud/solfeggio-2-app/issues/3).

## Migration approach

Replace the legacy web UI rather than porting it page by page. Preserve confirmed music-learning behavior, but reimplement it behind a platform-independent exercise model and the new UI. Build one complete interval exercise first; use it to validate the design, audio/input services, and session lifecycle before delivering the remaining launch exercise families.

## Owner-confirmed launch scope

| Area | Current app behavior | Proposed treatment |
| --- | --- | --- |
| App shell and navigation | Menu and exercise screens built around browser layout and legacy React contexts | Redesign for phone, tablet, and desktop; do not port the old page structure |
| Interval practice | Generated interval prompts, configurable intervals/range/scale, keyboard answers, replay and hints | First vertical slice; expose allowed intervals, playback mode, and session length |
| Melody practice | Free, ascending, and descending melodies with configurable length and range | Required at launch; implement after the interval slice |
| Single-note identification | Identify a generated note after distractor notes | Required at launch; implement after the interval slice |
| Chord practice | Triads, sevenths, extended/random chords, inversions, and chord-specific options | Required at launch, including triads/sevenths and extended/random chords/inversions |
| Quiz exercises | Interval, triad, seventh, and inversion quiz variants | Required at launch; implement on the shared exercise/answer model |
| On-screen note input | Legacy piano keyboard used for note entry | Redesign as a first-class input and fallback when MIDI is unavailable |
| External MIDI | Legacy browser MIDI path; target app has browser and Tauri desktop MIDI prototypes | MIDI input and output are required on all six launch platforms; verify actual support in #3 |
| Audio playback | Legacy browser audio generator and soundfont playback | Built-in app audio is required on all six launch platforms; choose an implementation in #3 |
| Settings | Note range, scale, exercise options, melody length, playback options, instruments, language, and visual theme | For the interval slice, include allowed intervals, playback mode, and session length. Save selected settings locally |
| Language and theme | English, Spanish, Polish, and selectable visual themes in the legacy app | Polish only and one designed theme at launch |
| Results and progress | Correct/total counters for notes and examples | Persist learner progress/history locally; do not import legacy data |

## Proposed first-slice acceptance scenarios

1. A learner can open the exercise catalog and start interval practice.
2. The app generates and plays an interval using the configured allowed intervals and playback mode.
3. The learner can answer using external MIDI input or the on-screen keyboard; the on-screen keyboard remains available when MIDI is missing or denied.
4. The app evaluates the answer, gives clear feedback, and allows replay or progression.
5. The learner can set allowed intervals, playback mode, and session length, then see results and locally retained progress.
6. Built-in audio and MIDI input/output are available on iOS, Android, Web, Windows, macOS, and Linux.
7. Audio, input, and permission failures are explicit and do not leave the exercise in a false success state. The fallback when built-in audio is unavailable is deferred until #3 reports platform feasibility.

## Platform scope

Launch targets are iOS, Android, Web, Windows, macOS, and Linux. Built-in audio plus MIDI input and output are required on each. This is the product requirement, not a claim that the current implementation meets it. Use #3 to identify platform-specific gaps and propose implementation choices. On-screen input is the fallback when MIDI is unavailable; the built-in-audio failure fallback remains undecided pending feasibility findings.

## Data and preference migration

The new app should save exercise settings and learning progress/history locally on each device. Start users with fresh data; do not import legacy preferences or progress. The inspected legacy UI stores a selected stylesheet in browser `localStorage`, while most exercise settings are held in React state; no account or persistent learning-history model was identified in the inspected app code.

## Owner answers recorded; verify before closing issue #2

- [x] Launch platforms: iOS, Android, Web, Windows, macOS, and Linux.
- [x] MIDI input and output are required on all six launch platforms.
- [x] Built-in app audio is required on all six launch platforms.
- [x] The first vertical slice is interval practice, with allowed intervals, playback mode, and session length.
- [x] Melody, single-note identification, chord practice (including extended/random chords and inversions), and interval/chord quizzes are all required at launch after the first slice.
- [x] Launch language: Polish. Launch theme: one designed theme.
- [x] Persist settings and progress/history locally; do not import legacy data.
- [x] Use on-screen note input when MIDI is unavailable or denied.
- [ ] Decide the fallback if built-in audio cannot initialize, after reviewing #3.
