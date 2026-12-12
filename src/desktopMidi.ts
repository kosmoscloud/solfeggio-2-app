import { invoke, isTauri } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';

export function installDesktopMidiBridge() {
  if (!isTauri()) {
    return;
  }

  globalThis.solfeggioMidi = {
    listDevices: () =>
      invoke<{ inputs: string[]; outputs: string[] }>('list_midi_devices'),
    playNote: outputName => invoke<void>('play_test_note', { outputName }),
    startListening: inputName =>
      invoke<void>('start_midi_listening', { inputName }),
    stopListening: () => invoke<void>('stop_midi_listening'),
    onNote: callback => {
      let disposed = false;
      let unlisten: (() => void) | undefined;

      listen<number>('midi-note', event => callback(event.payload)).then(
        stopListening => {
          if (disposed) {
            stopListening();
          } else {
            unlisten = stopListening;
          }
        },
        reason => {
          console.error('Unable to subscribe to desktop MIDI events.', reason);
        },
      );

      return () => {
        disposed = true;
        unlisten?.();
      };
    },
  };
}
