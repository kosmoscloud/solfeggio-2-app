# Solfeggio 2 migration scope

**Status:** Proposal for product-owner verification. Treat platform support and MVP boundaries below as provisional until confirmed.

## Migration approach

Replace the legacy web UI rather than porting it page by page. Preserve confirmed music-learning behavior, but reimplement it behind a platform-independent exercise model and the new UI. Build one complete interval exercise first; use it to validate the design, audio/input services, and session lifecycle before expanding the catalog.

## Feature inventory and proposed sequence

| Area | Current app behavior | Proposed treatment |
| --- | --- | --- |
| App shell and navigation | Menu and exercise screens built around browser layout and legacy React contexts | Redesign for phone, tablet, and desktop; do not port the old page structure |
| Interval practice | Generated interval prompts, configurable intervals/range/scale, keyboard answers, replay and hints | First vertical slice; confirm exact settings and hint behavior |
| Melody practice | Free, ascending, and descending melodies with configurable length and range | Follow-up exercise family |
| Single-note identification | Identify a generated note after distractor notes | Follow-up exercise family; retain only if confirmed in MVP scope |
| Chord practice | Triads, sevenths, extended/random chords, inversions, and chord-specific options | Follow-up family; prioritize the chord types and inversions confirmed for release |
| Quiz exercises | Interval, triad, seventh, and inversion quiz variants | Follow-up after the shared exercise and answer model is proven |
| On-screen note input | Legacy piano keyboard used for note entry | Redesign as a first-class input for supported exercises |
| External MIDI | Legacy browser MIDI path; target app has browser and Tauri desktop MIDI prototypes | Include only on platforms verified in the feasibility work; decide whether MIDI parity is a release requirement |
| Audio playback | Legacy browser audio generator and soundfont playback | Required for audio-based exercises; select an implementation that works on the agreed target platforms |
| Settings | Note range, scale, exercise options, melody length, playback options, instruments, language, and visual theme | Keep only settings needed by confirmed release scope; define defaults and persistence |
| Results and progress | Correct/total counters for notes and examples | Provide session results first; persistent history/progress is a separate product decision |

## Proposed first-slice acceptance scenarios

1. A learner can open the exercise catalog and start interval practice.
2. The app generates and plays an interval using the configured range and allowed intervals.
3. The learner can answer using the on-screen input; MIDI input is available only where the platform matrix confirms it.
4. The app evaluates the answer, gives clear feedback, and allows replay or progression.
5. The learner can change the slice's supported settings and see session results.
6. Audio, input, and permission failures are explicit and do not leave the exercise in a false success state.

## Platform scope to confirm

The target repository describes iOS, Android, web, Windows, macOS, and Linux targets. This is a target list, not a claim that every audio/MIDI capability is implemented or verified. Use the results of [issue #3](https://github.com/kosmoscloud/solfeggio-2-app/issues/3) to fill in actual support and fallbacks before finalizing commitments.

## Data and preference migration

The inspected legacy UI stores a selected stylesheet in browser `localStorage`; most exercise settings are held in React state. No account or persistent learning-history model was identified in the inspected app code. Do not promise migration of preferences or progress unless the product owner confirms a requirement and the source of truth is established.

## Decisions for owner verification

- [ ] Confirm the first release's required platforms and whether external MIDI is required on each.
- [ ] Confirm whether the proposed interval exercise is the first vertical slice and which settings it includes.
- [ ] Select which later exercise families and chord variants are in the initial release.
- [ ] Confirm languages/themes required at launch.
- [ ] Decide whether settings, session history, or learning progress must persist or migrate.
- [ ] Confirm expected fallbacks when a platform lacks MIDI or a required audio capability.
