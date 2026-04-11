import React from 'react'
import ReactDOM from 'react-dom/client'
import { useEffect, useState } from 'react'
import './note.css'
import StickyNote from './StickyNote'

function NoteWrapper() {
  const [note, setNote] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadNoteData = async (noteId) => {
    try {
      setIsLoading(true)
      setError(null)

      if (window.electronAPI) {
        // Try to get fresh data from main process
        const notes = await window.electronAPI.getNotes()
        const currentNote = notes.find((n) => n.id === noteId)

        if (currentNote) {
          setNote(currentNote)
        } else {
          // Note was deleted, close this window
          await window.electronAPI.closeNoteWindow(noteId)
        }
      }
    } catch (err) {
      console.error('Failed to load note data:', err)
      setError('Failed to load note. Trying to reconnect...')
      // Retry after delay
      setTimeout(() => loadNoteData(noteId), 2000)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    let noteId = null
    let removeNoteData = null
    let removeNoteUpdated = null
    let removeRefreshRequest = null

    const initialize = async () => {
      if (window.electronAPI) {
        // Get note ID from URL
        const urlParams = new URLSearchParams(window.location.search)
        noteId = urlParams.get('id')

        // Initial note data
        removeNoteData = window.electronAPI.onNoteData((_event, noteData) => {
          setNote(noteData)
          setIsLoading(false)
          setError(null)
        })

        // Updates from main window
        removeNoteUpdated = window.electronAPI.onNoteUpdated((_event, updatedNote) => {
          if (updatedNote.id === noteId) {
            setNote(updatedNote)
            setError(null)
          }
        })

        // Refresh request (for sleep/resume)
        removeRefreshRequest = window.electronAPI.onRefreshNoteRequest(async () => {
          if (noteId) {
            await loadNoteData(noteId)
          }
        })

        // If no note data received within 5 seconds, try to load manually
        const timeout = setTimeout(() => {
          if (!note && noteId) {
            loadNoteData(noteId)
          }
        }, 5000)

        return () => {
          clearTimeout(timeout)
          if (removeNoteData && typeof removeNoteData === 'function') removeNoteData()
          if (removeNoteUpdated && typeof removeNoteUpdated === 'function') removeNoteUpdated()
          if (removeRefreshRequest && typeof removeRefreshRequest === 'function')
            removeRefreshRequest()
        }
      }
    }

    initialize()

    // Listen for visibility change (when waking from sleep)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && noteId) {
        // Page became visible again, refresh data
        loadNoteData(noteId)
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading note...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="error-container">
        <p>{error}</p>
        <button onClick={() => note && loadNoteData(note.id)}>Retry</button>
      </div>
    )
  }

  if (!note) {
    return (
      <div className="error-container">
        <p>Note not found</p>
      </div>
    )
  }

  return <StickyNote note={note} />
}

ReactDOM.createRoot(document.getElementById('note-root')).render(
  <React.StrictMode>
    <NoteWrapper />
  </React.StrictMode>
)
