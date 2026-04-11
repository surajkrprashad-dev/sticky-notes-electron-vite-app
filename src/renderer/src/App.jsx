import React, { useState, useEffect } from 'react'
import Note from './components/Note'
import NoteEditor from './components/NoteEditor'
import SyncStatus from './components/SyncStatus'
import { useNotes } from './hooks/useNotes'
// import './App.css'

function App() {
  const { notes, addNote, updateNote, deleteNote, togglePin, syncNotes } = useNotes()
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const [editingNote, setEditingNote] = useState(null)
  const [filter, setFilter] = useState('all')

  const handleEditNote = (note) => {
    setEditingNote(note)
    setIsEditorOpen(true)
  }

  const handleSaveNote = async (noteData) => {
    if (editingNote) {
      await updateNote(editingNote.id, noteData)
    } else {
      await addNote(noteData)
    }
    console.log(`App.jsx-noteData->${JSON.stringify(noteData)}`)
    setIsEditorOpen(false)
    setEditingNote(null)
  }

  const handleDeleteNote = async (id) => {
    await deleteNote(id)
  }

  const handleTogglePin = async (id) => {
    await togglePin(id)
  }

  const filteredNotes = filter === 'all' ? notes : notes.filter((note) => note.pinnedTo === filter)

  return (
    <div className="app-container">
      <header>
        <div className="logo">
          <div className="logo-icon">📝</div>
          <h1>Floating Sticky Notes</h1>
        </div>
        <SyncStatus onSync={syncNotes} />
        <div className="controls">
          <button className="secondary-btn">
            <span>⚙️</span> Settings
          </button>
          <button className="primary-btn" onClick={() => setIsEditorOpen(true)}>
            <span>+</span> Add Note
          </button>
        </div>
      </header>

      <div className="main-content">
        <div className="sidebar">
          <div className="sidebar-section">
            <div className="sidebar-title">
              <span>📌</span> Pinned To App
            </div>
            <div className="app-filter">
              <div
                className={`app-option ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                <div className="app-icon">A</div>
                <span>All Applications</span>
              </div>
              <div
                className={`app-option ${filter === 'chrome' ? 'active' : ''}`}
                onClick={() => setFilter('chrome')}
              >
                <div className="app-icon">C</div>
                <span>Chrome</span>
              </div>
              <div
                className={`app-option ${filter === 'vscode' ? 'active' : ''}`}
                onClick={() => setFilter('vscode')}
              >
                <div className="app-icon">V</div>
                <span>Visual Studio Code</span>
              </div>
              <div
                className={`app-option ${filter === 'terminal' ? 'active' : ''}`}
                onClick={() => setFilter('terminal')}
              >
                <div className="app-icon">T</div>
                <span>Terminal</span>
              </div>
            </div>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-title">
              <span>🔄</span> Sync Options
            </div>
            <div className="sync-options">
              <div className="sync-option">
                <div className="sync-option-icon drive-icon">G</div>
                <div>
                  <div className="sync-option-title">Google Drive</div>
                  <div className="sync-option-status">Connected</div>
                </div>
              </div>
              <div className="sync-option">
                <div className="sync-option-icon dropbox-icon">D</div>
                <div>
                  <div className="sync-option-title">Dropbox</div>
                  <div className="sync-option-status">Not connected</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="notes-grid">
          {filteredNotes.map((note) => (
            <Note
              key={note.id}
              note={note}
              onEdit={handleEditNote}
              onDelete={handleDeleteNote}
              onTogglePin={handleTogglePin}
            />
          ))}
        </div>
      </div>

      {isEditorOpen && (
        <NoteEditor
          note={editingNote}
          onSave={handleSaveNote}
          onCancel={() => {
            setIsEditorOpen(false)
            setEditingNote(null)
          }}
        />
      )}
    </div>
  )
}

export default App
