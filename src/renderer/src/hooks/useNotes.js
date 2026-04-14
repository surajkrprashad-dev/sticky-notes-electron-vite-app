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
