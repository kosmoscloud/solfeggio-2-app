import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, Platform } from 'react-native';
import { WebMidi } from 'webmidi';

type MidiDevices = {
  inputs: string[];
  outputs: string[];
};

function App() {
  const [devices, setDevices] = useState<MidiDevices>({
    inputs: [],
    outputs: [],
  });
  const [status, setStatus] = useState('MIDI is not connected.');
  const [error, setError] = useState('');
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => () => cleanupRef.current?.(), []);

  const connectMidi = async () => {
    setError('');
    setStatus('Connecting to MIDI...');
    cleanupRef.current?.();
    cleanupRef.current = null;

    try {
      if (Platform.OS !== 'web') {
        setStatus('MIDI spike is available on desktop and web.');
        return;
      }

      if (globalThis.solfeggioMidi) {
        const bridge = globalThis.solfeggioMidi;
        const nextDevices = await bridge.listDevices();
        setDevices(nextDevices);
        const unsubscribe = bridge.onNote(note => {
          setStatus(`Received MIDI note ${note}.`);
        });
        cleanupRef.current = () => {
          unsubscribe();
          bridge.stopListening().catch(reason => {
            console.error('Unable to stop the MIDI input.', reason);
          });
        };
        if (nextDevices.inputs.length > 0) {
          await bridge.startListening(nextDevices.inputs[0]);
        }
        setStatus(
          nextDevices.inputs.length || nextDevices.outputs.length
            ? 'Desktop MIDI is ready.'
            : 'No MIDI devices found.',
        );
        return;
      }

      await WebMidi.enable();
      const inputs = WebMidi.inputs;
      const outputs = WebMidi.outputs;
      setDevices({
        inputs: inputs.map(input => input.name),
        outputs: outputs.map(output => output.name),
      });
      inputs.forEach(input => {
        input.addListener('noteon', event => {
          setStatus(`Received MIDI note ${event.note.number}.`);
        });
      });
      cleanupRef.current = () => {
        inputs.forEach(input => input.removeListener('noteon'));
      };
      setStatus(
        inputs.length || outputs.length
          ? 'Browser MIDI is ready.'
          : 'No MIDI devices found.',
      );
    } catch (reason) {
      setStatus('Unable to access MIDI.');
      setError(reason instanceof Error ? reason.message : String(reason));
    }
  };

  const playTestNote = async (outputName: string) => {
    setError('');
    try {
      if (globalThis.solfeggioMidi) {
        await globalThis.solfeggioMidi.playNote(outputName);
      } else {
        const output = WebMidi.outputs.find(
          device => device.name === outputName,
        );
        if (!output) {
          throw new Error(
            `MIDI output "${outputName}" is no longer available.`,
          );
        }
        output.playNote(60, { duration: 500 });
      }
      setStatus(`Sent a test note to ${outputName}.`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Solfeggio 2</Text>
        <Text style={styles.subtitle}>Cross-platform compatibility spike</Text>
        <Text style={styles.platform}>Running on {Platform.OS}</Text>
        <Text style={styles.message}>{status}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={connectMidi}
          style={styles.button}
        >
          <Text style={styles.buttonText}>Connect MIDI</Text>
        </Pressable>
        {devices.inputs.map(input => (
          <Text key={`in-${input}`} style={styles.device}>
            Input: {input}
          </Text>
        ))}
        {devices.outputs.map(output => (
          <Pressable
            accessibilityRole="button"
            key={`out-${output}`}
            onPress={() => playTestNote(output)}
            style={styles.outputButton}
          >
            <Text style={styles.buttonText}>Play test note on {output}</Text>
          </Pressable>
        ))}
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f4f1eb',
    flex: 1,
  },
  content: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    color: '#20252b',
    fontSize: 32,
    fontWeight: '700',
  },
  subtitle: {
    color: '#59636e',
    fontSize: 16,
    marginTop: 8,
  },
  platform: {
    color: '#59636e',
    marginTop: 32,
  },
  message: {
    color: '#20252b',
    marginTop: 16,
  },
  device: {
    color: '#20252b',
    marginTop: 12,
  },
  button: {
    backgroundColor: '#304d6d',
    borderRadius: 8,
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  outputButton: {
    backgroundColor: '#536b55',
    borderRadius: 8,
    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  error: {
    color: '#a12525',
    marginTop: 16,
  },
});

export default App;
