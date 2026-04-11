const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  createNoteWindow: (noteData) => ipcRenderer.invoke('create-note-window', noteData),
  closeNoteWindow: (noteId) => ipcRenderer.invoke('close-note-window', noteId),
  getNotes: () => ipcRenderer.invoke('get-notes'),
  saveNotes: (notes) => ipcRenderer.invoke('save-notes', notes),
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),
  minimizeNoteWindow: (noteId) => ipcRenderer.invoke('minimize-note-window', noteId),
  updateNotePosition: (noteId, position) =>
    ipcRenderer.invoke('update-note-position', noteId, position),
  broadcastNoteUpdate: (updatedNote) => ipcRenderer.invoke('broadcast-note-update', updatedNote),
  requestNoteRefresh: (noteId) => ipcRenderer.invoke('request-note-refresh', noteId),

  // NEW: Proper event handling with removal functions
  onNoteData: (callback) => {
    ipcRenderer.on('note-data', callback)
    return () => ipcRenderer.removeListener('note-data', callback)
  },
  onNoteUpdated: (callback) => {
    ipcRenderer.on('note-updated', callback)
    return () => ipcRenderer.removeListener('note-updated', callback)
  },
  onNoteUpdatedExternal: (callback) => {
    ipcRenderer.on('note-updated-external', callback)
    return () => ipcRenderer.removeListener('note-updated-external', callback)
  },
  onRefreshNoteRequest: (callback) => {
    ipcRenderer.on('refresh-note-request', callback)
    return () => ipcRenderer.removeListener('refresh-note-request', callback)
  },
  hideNoteWindow: (noteId, minutes) => ipcRenderer.invoke('hide-note-window', noteId, minutes)
})
