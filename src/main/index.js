const { app, BrowserWindow, ipcMain, powerMonitor, Tray, Menu } = require('electron')
const path = require('path')
const { Low } = require('lowdb')
const { JSONFile } = require('lowdb/node')
const fs = require('fs')
const isDev = process.env.NODE_ENV === 'development'

let mainWindow
let noteWindows = new Map()
let tray = null

///////////////////////////////////////////////////////////////
const gotTheLock = app.requestSingleInstanceLock()

if (!gotTheLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.show()
      mainWindow.focus()
    }
  })
}

// ---------------- LOWDB SETUP ----------------
const dbFile = path.join(app.getPath('userData'), 'notes.json')
if (!fs.existsSync(dbFile)) {
  fs.writeFileSync(dbFile, JSON.stringify({ notes: [], settings: {} }))
}

const adapter = new JSONFile(dbFile)
const db = new Low(adapter, { notes: [], settings: {} })

async function loadDB() {
  await db.read()
  db.data ||= { notes: [], settings: {} }
  await db.write()
  return db.data
}

async function getNotes() {
  await db.read()
  return db.data.notes || []
}

async function saveNotes(notes) {
  await db.read()
  db.data.notes = notes
  await db.write()
  return true
}

async function getSettings() {
  await db.read()
  return db.data.settings || {}
}

async function saveSettings(settings) {
  await db.read()
  db.data.settings = { ...db.data.settings, ...settings }
  await db.write()
  return true
}

// ---------------- WINDOW CREATION ----------------
function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, '../preload/index.js')
    },
    icon: path.join(__dirname, '../resources/sticky_app.png'),
    show: false
  })

  const startUrl = isDev
    ? 'http://localhost:5173'
    : `file://${path.join(__dirname, '../renderer/index.html')}`

  mainWindow.loadURL(startUrl)

  if (isDev) mainWindow.webContents.openDevTools()

  // ---------------- MINIMIZE TO TRAY ----------------
  mainWindow.on('close', (event) => {
    if (!app.isQuiting) {
      event.preventDefault()
      mainWindow.hide()
    }
  })
}

function createNoteWindow(noteData) {
  const noteId = noteData.id || `note-${Date.now()}`
  const savedX = noteData.x || 100
  const savedY = noteData.y || 100

  const noteWindow = new BrowserWindow({
    width: 300,
    height: 250,
    x: savedX,
    y: savedY,
    frame: false,
    resizable: false,
    transparent: true,
    alwaysOnTop: true,
    autoHideMenuBar: true,
    skipTaskbar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, '../preload/index.js')
    }
  })

  const noteUrl = isDev
    ? `http://localhost:5173/note.html?id=${noteId}`
    : `file://${path.join(__dirname, '../renderer/note.html')}`

  noteWindow.loadURL(noteUrl)

  noteWindow.once('ready-to-show', () => {
    noteWindow.show()
    noteWindow.webContents.send('note-data', { ...noteData, id: noteId })
  })

  noteWindow.on('close', async () => {
    const position = noteWindow.getPosition()
    try {
      const notes = await getNotes()
      const updatedNotes = notes.map((note) =>
        note.id === noteId ? { ...note, x: position[0], y: position[1] } : note
      )
      await saveNotes(updatedNotes)
      if (mainWindow && !mainWindow.isDestroyed()) {
        const updatedNote = updatedNotes.find((note) => note.id === noteId)
        if (updatedNote) mainWindow.webContents.send('note-updated', updatedNote)
      }
    } catch (error) {
      console.error('Error saving note position on close:', error)
    }
  })

  noteWindow.on('closed', () => {
    noteWindows.delete(noteId)
  })

  noteWindows.set(noteId, noteWindow)
  return noteId
}

// ---------------- TRAY SETUP ----------------
function setupTray() {
  tray = new Tray(path.join(__dirname, '../resources/sticky_app.png'))
  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show App',
      click: () => {
        if (mainWindow) {
          mainWindow.show()
          mainWindow.focus() // ← ensure window is brought to front
        }
      }
    },
    {
      label: 'Quit',
      click: () => {
        app.isQuiting = true
        app.quit()
      }
    }
  ])
  tray.setToolTip('MyElectronApp')
  tray.setContextMenu(contextMenu)

  // ✅ Single left-click toggles visibility
  tray.on('click', () => {
    if (!mainWindow) return
    if (mainWindow.isVisible()) {
      mainWindow.hide()
    } else {
      mainWindow.show()
      mainWindow.focus()
    }
  })
}

// ---------------- APP READY ----------------
app.whenReady().then(async () => {
  await loadDB()
  createMainWindow()
  setupTray()

  const savedNotes = await getNotes()
  // console.log(`savednotes--${JSON.stringify(savedNotes)}`)
  savedNotes.filter((n) => n.pinned).forEach((note) => createNoteWindow(note))

  powerMonitor.on('resume', () => restoreNoteWindows())
  powerMonitor.on('unlock-screen', () => restoreNoteWindows())

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow()
    else {
      mainWindow.show()
      mainWindow.focus()
    }
  })
})

// ---------------- APP QUIT ----------------
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin' && app.isQuiting) app.quit()
})

// ---------------- IPC HANDLERS ----------------
ipcMain.handle('create-note-window', (event, noteData) => createNoteWindow(noteData))
ipcMain.handle('close-note-window', (event, noteId) => {
  const noteWindow = noteWindows.get(noteId)
  if (noteWindow) noteWindow.close()
  return true
})
ipcMain.handle('get-notes', async () => await getNotes())
ipcMain.handle('save-notes', async (event, notes) => {
  await saveNotes(notes)
  return true
})
ipcMain.handle('get-settings', async () => await getSettings())
ipcMain.handle('save-settings', async (event, settings) => await saveSettings(settings))
ipcMain.handle('minimize-note-window', (event, noteId) => {
  const noteWindow = noteWindows.get(noteId)
  if (noteWindow) noteWindow.minimize()
  return true
})
ipcMain.handle('update-note-position', (event, noteId, position) => {
  const noteWindow = noteWindows.get(noteId)
  if (noteWindow) noteWindow.setPosition(position.x, position.y)
  return true
})
ipcMain.handle('broadcast-note-update', (event, updatedNote) => {
  if (mainWindow && !mainWindow.isDestroyed())
    mainWindow.webContents.send('note-updated', updatedNote)
  const noteWindow = noteWindows.get(updatedNote.id)
  if (noteWindow && !noteWindow.isDestroyed())
    noteWindow.webContents.send('note-updated', updatedNote)
  noteWindows.forEach((window, noteId) => {
    if (noteId !== updatedNote.id && !window.isDestroyed())
      window.webContents.send('note-updated-external', updatedNote)
  })
  return true
})
ipcMain.handle('request-note-refresh', (event, noteId) => {
  const noteWindow = noteWindows.get(noteId)
  if (noteWindow && !noteWindow.isDestroyed()) noteWindow.webContents.send('refresh-note-request')
  return true
})

// ---------------- HELPER FUNCTIONS ----------------
function restoreNoteWindows() {
  noteWindows.forEach((window) => {
    if (window && !window.isDestroyed()) window.webContents.send('refresh-note-request')
  })
}

////////////////////////////////////////
ipcMain.handle('hide-note-window', async (event, noteId, minutes) => {
  const noteWindow = noteWindows.get(noteId)
  if (noteWindow) {
    noteWindow.hide()

    // After the specified duration, show it again
    setTimeout(
      () => {
        if (!noteWindow.isDestroyed()) {
          noteWindow.show()
          noteWindow.focus()
        }
      },
      minutes * 60 * 1000
    ) // convert minutes to milliseconds
  }
  return true
})
