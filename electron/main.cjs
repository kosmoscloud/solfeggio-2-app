const path = require('node:path');
const { app, BrowserWindow, ipcMain } = require('electron');
const { Input, Output } = require('@julusian/midi');

let mainWindow;
let midiInput;

function getPorts(Port) {
  const port = new Port();
  return Array.from({ length: port.getPortCount() }, (_, index) => ({
    index,
    name: port.getPortName(index),
  }));
}

function closeMidiInput() {
  if (midiInput) {
    midiInput.closePort();
    midiInput = undefined;
  }
}

ipcMain.handle('midi:list-devices', () => ({
  inputs: getPorts(Input).map(({ name }) => name),
  outputs: getPorts(Output).map(({ name }) => name),
}));

ipcMain.handle('midi:play-note', async (_event, outputName) => {
  if (typeof outputName !== 'string') {
    throw new TypeError('An output device name is required.');
  }

  const output = new Output();
  const port = getPorts(Output).find(({ name }) => name === outputName);
  if (!port) {
    throw new Error(`MIDI output "${outputName}" is no longer available.`);
  }

  output.openPort(port.index);
  try {
    output.sendMessage([0x90, 60, 100]);
    await new Promise(resolve => setTimeout(resolve, 500));
    output.sendMessage([0x80, 60, 0]);
  } finally {
    output.closePort();
  }
});

ipcMain.handle('midi:start-listening', (_event, inputName) => {
  if (typeof inputName !== 'string') {
    throw new TypeError('An input device name is required.');
  }

  closeMidiInput();
  const input = new Input();
  const port = getPorts(Input).find(({ name }) => name === inputName);
  if (!port) {
    throw new Error(`MIDI input "${inputName}" is no longer available.`);
  }

  input.ignoreTypes(false, false, false);
  input.on('message', (_deltaTime, message) => {
    if (message[0] >= 0x90 && message[0] < 0xa0 && message[2] > 0) {
      mainWindow?.webContents.send('midi:note', message[1]);
    }
  });
  input.openPort(port.index);
  midiInput = input;
});

ipcMain.handle('midi:stop-listening', closeMidiInput);

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 650,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.cjs'),
      sandbox: true,
    },
  });

  mainWindow.loadFile(path.join(__dirname, '../dist/web/index.html'));
  mainWindow.on('closed', () => {
    closeMidiInput();
    mainWindow = undefined;
  });
}

app.whenReady().then(createWindow);
app.on('before-quit', closeMidiInput);
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
