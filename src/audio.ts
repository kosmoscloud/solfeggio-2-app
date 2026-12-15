import { NativeModules, Platform } from 'react-native';

let audioContext: AudioContext | null = null;
const activeOscillators = new Set<OscillatorNode>();

type AndroidAudioModule = {
  playNote(
    noteNumber: number,
    durationMs: number,
    velocity: number,
  ): Promise<void>;
  stopAudio(): Promise<void>;
};

function isAndroidAudioModule(value: unknown): value is AndroidAudioModule {
  return (
    typeof value === 'object' &&
    value !== null &&
    'playNote' in value &&
    typeof value.playNote === 'function' &&
    'stopAudio' in value &&
    typeof value.stopAudio === 'function'
  );
}

function getAndroidAudioModule(): AndroidAudioModule {
  const module: unknown = NativeModules.SolfeggioAudio;
  if (!isAndroidAudioModule(module)) {
    throw new Error(
      'Built-in audio is not available in this Android build. Reinstall the latest build and try again.',
    );
  }
  return module;
}

function getAudioContext(): AudioContext {
  if (
    typeof window === 'undefined' ||
    typeof window.AudioContext !== 'function'
  ) {
    throw new Error('Built-in audio is not supported in this environment.');
  }

  if (!audioContext || audioContext.state === 'closed') {
    audioContext = new window.AudioContext();
  }

  return audioContext;
}

export async function playNote(
  noteNumber: number,
  durationMs: number,
  velocity = 0.8,
): Promise<void> {
  if (!Number.isInteger(noteNumber) || noteNumber < 0 || noteNumber > 127) {
    throw new RangeError('MIDI note number must be an integer from 0 to 127.');
  }
  if (
    !Number.isFinite(durationMs) ||
    durationMs <= 0 ||
    durationMs > MAX_DURATION_MS
  ) {
    throw new RangeError(
      'Note duration must be between 0 and 30000 milliseconds.',
    );
  }
  if (!Number.isFinite(velocity) || velocity < 0 || velocity > 1) {
    throw new RangeError('Note velocity must be a number from 0 to 1.');
  }

  if (Platform.OS === 'android') {
    await getAndroidAudioModule().playNote(noteNumber, durationMs, velocity);
    return;
  }
  if (Platform.OS !== 'web') {
    throw new Error('Built-in audio is not implemented on this platform.');
  }

  const context = getAudioContext();
  if (context.state !== 'running') {
    await context.resume();
  }
  if (context.state !== 'running') {
    throw new Error(
      'Built-in audio could not be started. Check the audio device and try again.',
    );
  }

  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const startTime = context.currentTime;
  const endTime = startTime + durationMs / 1000;
  const fadeIn = Math.min(0.01, durationMs / 3000);
  const fadeOut = Math.min(0.04, durationMs / 3000);
  const sustainEnd = Math.max(startTime + fadeIn, endTime - fadeOut);

  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(
    440 * 2 ** ((noteNumber - 69) / 12),
    startTime,
  );
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(velocity, startTime + fadeIn);
  gain.gain.setValueAtTime(velocity, sustainEnd);
  gain.gain.linearRampToValueAtTime(0, endTime);
  oscillator.connect(gain);
  gain.connect(context.destination);

  activeOscillators.add(oscillator);
  oscillator.onended = () => {
    activeOscillators.delete(oscillator);
    oscillator.disconnect();
    gain.disconnect();
  };
  oscillator.start(startTime);
  oscillator.stop(endTime);
}

export async function stopAudio(): Promise<void> {
  if (Platform.OS === 'android') {
    await getAndroidAudioModule().stopAudio();
    return;
  }

  for (const oscillator of activeOscillators) {
    oscillator.stop();
  }
  activeOscillators.clear();
}

const MAX_DURATION_MS = 30000;
