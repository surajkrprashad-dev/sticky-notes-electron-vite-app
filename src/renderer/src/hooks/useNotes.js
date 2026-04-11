import { useEffect } from 'react'
import { useNotesStore } from './useNotesStore'

export const useNotes = (options = {}) => {
  const { autoLoad = true, noteId } = options
  const {
    notes,
    isLoading,
    loadNotes,
    addNote,
    updateNote,
    deleteNote,
    togglePin,
    syncNotes,
    refreshNotes,
    getNoteById,
    getNotesByIds,
    handleExternalUpdate
  } = useNotesStore()

  const specificNote = noteId ? getNoteById(noteId) : null

  // Auto-load notes on mount if enabled
  useEffect(() => {
    if (autoLoad) {
      loadNotes()
    }
  }, [autoLoad, loadNotes])

  // Listen for external updates
  useEffect(() => {
    if (window.electronAPI) {
      const handleNoteUpdated = (_event, updatedNote) => {
        handleExternalUpdate(updatedNote)
      }

      // Get the removal function from the event listener
      const removeListener = window.electronAPI.onNoteUpdated(handleNoteUpdated)

      // Return cleanup function that calls the removal function
      return () => {
        if (removeListener && typeof removeListener === 'function') {
          removeListener()
        }
      }
    }
  }, [handleExternalUpdate])

  return {
    notes,
    isLoading,
    specificNote,
    addNote,
    updateNote,
    deleteNote,
    togglePin,
    syncNotes,
    refreshNotes,
    loadNotes,
    getNoteById,
    getNotesByIds
  }
}

// import { useState, useEffect } from 'react'

// export const useNotes = () => {
//   const [notes, setNotes] = useState([])

//   useEffect(() => {
//     loadNotes()
//   }, [])

//   const loadNotes = async () => {
//     try {
//       if (window.electronAPI) {
//         const savedNotes = await window.electronAPI.getNotes()
//         setNotes(savedNotes || [])
//       }
//     } catch (error) {
//       console.error('Failed to load notes:', error)
//     }
//   }

//   const saveNotesToDB = async (newNotes) => {
//     try {
//       if (window.electronAPI) {
//         await window.electronAPI.saveNotes(newNotes)
//         // Don't update state here to prevent re-render
//         return true
//       }
//     } catch (error) {
//       console.error('Failed to save notes:', error)
//       return false
//     }
//   }

//   const addNote = async (noteData) => {
//     const newNote = {
//       id: Date.now().toString(),
//       title: noteData.title,
//       content: noteData.content,
//       pinnedTo: noteData.pinnedTo || '',
//       pinned: false,
//       createdAt: new Date().toISOString(),
//       updatedAt: new Date().toISOString(),
//       x: 100,
//       y: 100
//     }

//     const newNotes = [...notes, newNote]
//     const success = await saveNotesToDB(newNotes)

//     if (success) {
//       setNotes(newNotes) // Update state only after successful save
//     }

//     return newNote
//   }

//   const updateNote = async (id, noteData) => {
//     const newNotes = notes.map((note) =>
//       note.id === id ? { ...note, ...noteData, updatedAt: new Date().toISOString() } : note
//     )

//     const success = await saveNotesToDB(newNotes)

//     if (success) {
//       setNotes(newNotes) // Update state only after successful save
//     }
//   }

//   const deleteNote = async (id) => {
//     const newNotes = notes.filter((note) => note.id !== id)
//     const success = await saveNotesToDB(newNotes)

//     if (success) {
//       setNotes(newNotes) // Update state only after successful save

//       // Close floating window for the note
//       if (window.electronAPI) {
//         await window.electronAPI.closeNoteWindow(id)
//       }
//     }
//   }

//   const togglePin = async (id) => {
//     // Find the note and toggle its pinned status
//     const noteToUpdate = notes.find((note) => note.id === id)
//     if (!noteToUpdate) return

//     const updatedNote = { ...noteToUpdate, pinned: !noteToUpdate.pinned }

//     // Update the note in the database
//     const newNotes = notes.map((note) => (note.id === id ? updatedNote : note))

//     const success = await saveNotesToDB(newNotes)

//     if (success) {
//       // Update UI without causing a full re-render
//       setNotes(newNotes)

//       // Handle window creation/closure
//       if (window.electronAPI) {
//         if (updatedNote.pinned) {
//           await window.electronAPI.createNoteWindow(updatedNote)
//         } else {
//           await window.electronAPI.closeNoteWindow(id)
//         }
//       }
//     }
//   }

//   const syncNotes = async () => {
//     // This would sync with external services
//     console.log('Syncing notes...')
//     await loadNotes() // Reload notes after sync
//   }

//   return {
//     notes,
//     addNote,
//     updateNote,
//     deleteNote,
//     togglePin, // Add the togglePin function
//     syncNotes
//   }
// }
