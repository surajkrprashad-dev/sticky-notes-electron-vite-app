import React, { useEffect, useState } from 'react'
import { useNotes } from './hooks/useNotes'

const StickyNote = ({ note: initialNote }) => {
  const { updateNote, deleteNote } = useNotes()
  const [note, setNote] = useState(initialNote)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [showHideOptions, setShowHideOptions] = useState(false)

  useEffect(() => {
    setNote(initialNote)
    setTitle(initialNote.title)
    setContent(initialNote.content)
  }, [initialNote])

  // Listen for updates from main window
  useEffect(() => {
    if (window.electronAPI) {
      const handleNoteUpdated = (_event, updatedNote) => {
        if (updatedNote.id === note.id) {
          setNote(updatedNote)
          // Exit edit mode if we receive an update
          setIsEditing(false)
        }
      }

      const handleRefreshRequest = () => {
        window.electronAPI.requestNoteRefresh(note.id)
      }

      // Get removal functions
      const removeNoteUpdated = window.electronAPI.onNoteUpdated(handleNoteUpdated)
      const removeRefreshRequest = window.electronAPI.onRefreshNoteRequest(handleRefreshRequest)

      return () => {
        // Clean up listeners
        if (removeNoteUpdated && typeof removeNoteUpdated === 'function') {
          removeNoteUpdated()
        }
        if (removeRefreshRequest && typeof removeRefreshRequest === 'function') {
          removeRefreshRequest()
        }
      }
    }
  }, [note.id])

  const handleSave = async () => {
    try {
      // Update the note via the store
      await updateNote(note.id, { title, content })

      // Exit edit mode
      setIsEditing(false)
    } catch (error) {
      console.error('Failed to save note:', error)
    }
  }

  const handleRefresh = async () => {
    if (window.electronAPI && note?.id) {
      setIsRefreshing(true)
      try {
        const notes = await window.electronAPI.getNotes()
        const updatedNote = notes.find((n) => n.id === note.id)
        if (updatedNote) {
          setNote(updatedNote)
        }
      } catch (error) {
        console.error('Failed to refresh note:', error)
      } finally {
        setIsRefreshing(false)
      }
    }
  }

  const handleEdit = () => {
    // Enter edit mode
    setIsEditing(true)
    setTitle(note.title)
    setContent(note.content)
  }

  const handleCancel = () => {
    // Reset edit values and exit edit mode
    setTitle(note.title)
    setContent(note.content)
    setIsEditing(false)
  }

  const handleDelete = async () => {
    await deleteNote(note.id)
  }

  const closeWindow = async () => {
    if (window.electronAPI) {
      await window.electronAPI.closeNoteWindow(note.id)
    }
  }
  //////////////////////////////////////////////////////////////////////
  const handleCloseClick = () => {
    // instead of closing immediately
    setShowHideOptions(true)
  }

  const handleHideDuration = async (minutes) => {
    setShowHideOptions(false)

    if (window.electronAPI && note?.id) {
      // hide the note window via IPC
      await window.electronAPI.hideNoteWindow(note.id, minutes)
    }
  }
  ///////////////////////////////////////////////////////////////////////
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now - date)
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays} days ago`

    return date.toLocaleDateString()
  }

  return (
    <div className="note">
      <div className="note-header">
        <div className="note-drag-handle" id="drag-handle">
          {isEditing ? (
            <input
              className="note-title-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          ) : (
            <div className="note-title">{note.title}</div>
          )}
        </div>
        <div className="note-actions">
          {isEditing ? (
            <>
              <button className="note-action" onClick={handleSave} title="Save">
                💾
              </button>
              <button className="note-action" onClick={handleCancel} title="Cancel">
                ❌
              </button>
            </>
          ) : (
            <>
              <button
                className="note-action"
                onClick={handleRefresh}
                disabled={isRefreshing}
                title="Refresh"
              >
                {isRefreshing ? '🔄' : '↻'}
              </button>
              <button className="note-action" onClick={handleEdit} title="Edit">
                ✏️
              </button>
              <button className="note-action" onClick={handleDelete} title="Delete">
                🗑️
              </button>
              <button className="note-action" onClick={handleCloseClick} title="Close">
                ❌
              </button>
              {showHideOptions && (
                <div className="hide-duration-popup">
                  <p>Hide note for:</p>
                  <button onClick={() => handleHideDuration(1)}>1 min</button>
                  <button onClick={() => handleHideDuration(10)}>10 min</button>
                  <button onClick={() => handleHideDuration(60)}>1 hr</button>
                  <button onClick={() => setShowHideOptions(false)}>Cancel</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      {isEditing ? (
        <textarea
          className="note-content-editable"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      ) : (
        <textarea className="note-content" value={note.content} readOnly />
      )}
      <div className="note-footer">
        <div className="pinned-to">
          <span>📌</span>
          <span>{note.pinnedTo || 'All Apps'}</span>
        </div>
        <div className="note-date">{formatDate(note.updatedAt)}</div>
      </div>
    </div>
  )
}

export default StickyNote
