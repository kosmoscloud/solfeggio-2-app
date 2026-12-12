const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('solfeggioMidi', {
  listDevices: () => ipcRenderer.invoke('midi:list-devices'),
  playNote: outputName => ipcRenderer.invoke('midi:play-note', outputName),
  startListening: inputName =>
    ipcRenderer.invoke('midi:start-listening', inputName),
  stopListening: () => ipcRenderer.invoke('midi:stop-listening'),
  onNote: callback => {
    const listener = (_event, note) => callback(note);
    ipcRenderer.on('midi:note', listener);
    return () => ipcRenderer.removeListener('midi:note', listener);
  },
});
