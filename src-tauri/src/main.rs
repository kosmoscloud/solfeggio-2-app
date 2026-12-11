use midir::{Ignore, MidiInput, MidiInputConnection, MidiOutput};
use serde::Serialize;
use std::sync::Mutex;
use tauri::{Emitter, State};

#[derive(Default)]
struct MidiInputState(Mutex<Option<MidiInputConnection<()>>>);

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct MidiDevices {
    inputs: Vec<String>,
    outputs: Vec<String>,
}

#[tauri::command]
fn list_midi_devices() -> Result<MidiDevices, String> {
    let input = MidiInput::new("solfeggio-2").map_err(|error| error.to_string())?;
    let inputs = input
        .ports()
        .iter()
        .map(|port| input.port_name(port).map_err(|error| error.to_string()))
        .collect::<Result<Vec<_>, _>>()?;

    let output = MidiOutput::new("solfeggio-2").map_err(|error| error.to_string())?;
    let outputs = output
        .ports()
        .iter()
        .map(|port| output.port_name(port).map_err(|error| error.to_string()))
        .collect::<Result<Vec<_>, _>>()?;

    Ok(MidiDevices { inputs, outputs })
}

#[tauri::command]
fn play_test_note(output_name: String) -> Result<(), String> {
    let output = MidiOutput::new("solfeggio-2").map_err(|error| error.to_string())?;
    let port = output
        .ports()
        .into_iter()
        .find_map(|port| match output.port_name(&port) {
            Ok(name) if name == output_name => Some(Ok(port)),
            Ok(_) => None,
            Err(error) => Some(Err(error.to_string())),
        })
        .transpose()?
        .ok_or_else(|| format!("MIDI output \"{output_name}\" is no longer available."))?;

    let mut connection = output
        .connect(&port, "solfeggio-2")
        .map_err(|error| error.to_string())?;
    connection
        .send(&[0x90, 60, 100])
        .map_err(|error| error.to_string())?;
    std::thread::sleep(std::time::Duration::from_millis(500));
    connection
        .send(&[0x80, 60, 0])
        .map_err(|error| error.to_string())
}

#[tauri::command]
fn start_midi_listening(
    app: tauri::AppHandle,
    state: State<'_, MidiInputState>,
    input_name: String,
) -> Result<(), String> {
    let previous = state.0.lock().map_err(|error| error.to_string())?.take();
    drop(previous);

    let mut input = MidiInput::new("solfeggio-2").map_err(|error| error.to_string())?;
    input.ignore(Ignore::None);
    let mut selected_port = None;
    for port in input.ports() {
        if input.port_name(&port).map_err(|error| error.to_string())? == input_name {
            selected_port = Some(port);
            break;
        }
    }
    let port = selected_port
        .ok_or_else(|| format!("MIDI input \"{input_name}\" is no longer available."))?;

    let connection = input
        .connect(
            &port,
            "solfeggio-2",
            move |_timestamp, message, _| {
                if let [status, note, velocity, ..] = message {
                    if *status & 0xf0 == 0x90 && *velocity > 0 {
                        if let Err(error) = app.emit("midi-note", *note) {
                            eprintln!("Unable to send MIDI note event: {error}");
                        }
                    }
                }
            },
            (),
        )
        .map_err(|error| error.to_string())?;

    *state.0.lock().map_err(|error| error.to_string())? = Some(connection);
    Ok(())
}

#[tauri::command]
fn stop_midi_listening(state: State<'_, MidiInputState>) -> Result<(), String> {
    let connection = state.0.lock().map_err(|error| error.to_string())?.take();
    drop(connection);
    Ok(())
}

fn main() {
    tauri::Builder::default()
        .manage(MidiInputState::default())
        .invoke_handler(tauri::generate_handler![
            list_midi_devices,
            play_test_note,
            start_midi_listening,
            stop_midi_listening
        ])
        .run(tauri::generate_context!())
        .expect("error while running Solfeggio 2");
}
