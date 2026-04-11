const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  closeNoteWindow: (noteId) => ipcRenderer.invoke('close-note-window', noteId),
  minimizeNoteWindow: (noteId) => ipcRenderer.invoke('minimize-note-window', noteId),
  updateNotePosition: (noteId, position) =>
    ipcRenderer.invoke('update-note-position', noteId, position),
  updateNoteContent: (noteId, updates) =>
    ipcRenderer.invoke('update-note-content', noteId, updates),
  getNotes: () => ipcRenderer.invoke('get-notes'),
  saveNotes: (notes) => ipcRenderer.invoke('save-notes', notes),
  onNoteData: (callback) => ipcRenderer.on('note-data', callback),
  hideNoteWindow: (noteId, minutes) => ipcRenderer.invoke('hide-note-window', noteId, minutes)
})
