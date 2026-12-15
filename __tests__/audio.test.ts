import { NativeModules, Platform } from 'react-native';
import { playNote, stopAudio } from '../src/audio';

test('plays a MIDI note through the Web Audio API and can stop it', async () => {
  Object.defineProperty(Platform, 'OS', {
    configurable: true,
    value: 'web',
  });
  const frequency = { setValueAtTime: jest.fn() };
  const oscillator = {
    frequency,
    connect: jest.fn(),
    start: jest.fn(),
    stop: jest.fn(),
    disconnect: jest.fn(),
    onended: null as (() => void) | null,
    type: 'sine',
  } as unknown as OscillatorNode;
  const gain = {
    gain: {
      setValueAtTime: jest.fn(),
      linearRampToValueAtTime: jest.fn(),
    },
    connect: jest.fn(),
    disconnect: jest.fn(),
  } as unknown as GainNode;
  const context = {
    state: 'running',
    currentTime: 3,
    destination: {},
    createOscillator: jest.fn(() => oscillator),
    createGain: jest.fn(() => gain),
  } as unknown as AudioContext;

  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      AudioContext: jest.fn(() => context),
    },
  });

  await playNote(69, 500, 0.5);

  expect(frequency.setValueAtTime).toHaveBeenCalledWith(440, 3);
  expect(oscillator.start).toHaveBeenCalledWith(3);
  expect(oscillator.stop).toHaveBeenCalledWith(3.5);
  expect(gain.gain.linearRampToValueAtTime).toHaveBeenCalledWith(0.5, 3.01);

  await stopAudio();
  expect(oscillator.stop).toHaveBeenLastCalledWith();
});

test('rejects invalid MIDI note numbers', async () => {
  await expect(playNote(128, 500)).rejects.toThrow(
    'MIDI note number must be an integer from 0 to 127.',
  );
});

test('rejects note durations above the supported playback limit', async () => {
  await expect(playNote(60, 30001)).rejects.toThrow(
    'Note duration must be between 0 and 30000 milliseconds.',
  );
});

test('uses the Android native audio module for playback and stopping', async () => {
  const nativeAudio = {
    playNote: jest.fn().mockResolvedValue(undefined),
    stopAudio: jest.fn().mockResolvedValue(undefined),
  };
  Object.defineProperty(Platform, 'OS', {
    configurable: true,
    value: 'android',
  });
  Object.defineProperty(NativeModules, 'SolfeggioAudio', {
    configurable: true,
    value: nativeAudio,
  });

  await playNote(60, 500, 0.8);
  await stopAudio();

  expect(nativeAudio.playNote).toHaveBeenCalledWith(60, 500, 0.8);
  expect(nativeAudio.stopAudio).toHaveBeenCalledTimes(1);
});
