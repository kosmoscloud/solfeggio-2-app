export {};

declare global {
  var solfeggioMidi:
    | {
        listDevices: () => Promise<{ inputs: string[]; outputs: string[] }>;
        playNote: (outputName: string) => Promise<void>;
        startListening: (inputName: string) => Promise<void>;
        stopListening: () => Promise<void>;
        onNote: (callback: (note: number) => void) => () => void;
      }
    | undefined;
}
