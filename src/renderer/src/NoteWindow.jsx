import React, { useState, useEffect } from 'react'
import ReactDOM from 'react-dom/client'

const NoteWindow = () => {
  const [note, setNote] = useState(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')

  useEffect(() => {
    // Listen for note data from main process
    if (window.electronAPI) {
      window.electronAPI.onNoteData((event, data) => {
        setNote(data)
        setTitle(data.title || '')
        setContent(data.content || '')
      })
    }

    // Make the note window draggable
    const header = document.querySelector('.floating-note-header')
    if (header) {
      let isDragging = false
      let offset = [0, 0]

      header.addEventListener('mousedown', (e) => {
        isDragging = true
        offset = [e.target.offsetLeft - e.clientX, e.target.offsetTop - e.clientY]
      })

      document.addEventListener('mouseup', () => {
        isDragging = false
      })

      document.addEventListener('mousemove', (e) => {
        e.preventDefault()
        if (isDragging) {
          const currentWindow = require('electron').remote.getCurrentWindow()
          currentWindow.setPosition(e.clientX + offset[0], e.clientY + offset[1])
        }
      })
    }
  }, [])

  const handleClose = () => {
    if (window.electronAPI && note) {
      window.electronAPI.closeNoteWindow(note.id)
    }
  }

  if (!note) {
    return <div>Loading note...</div>
  }

  return (
    <div className="floating-note">
      <div className="floating-note-header">
        <div className="floating-note-title">{title}</div>
        <div className="floating-note-actions">
          <button className="floating-note-action" onClick={handleClose}>
            ✕
          </button>
        </div>
      </div>
      <textarea
        className="floating-note-content"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Write your note here..."
      />
      <div className="floating-note-footer">
        <div className="pinned-to">
          <span>📌</span>
          <span>{note.pinnedTo || 'All Apps'}</span>
        </div>
      </div>
    </div>
  )
}

export default NoteWindow
