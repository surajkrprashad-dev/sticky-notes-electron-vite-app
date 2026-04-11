// useStickyNotes.js Hook for Sticky Note Window ----------------------------------------------

import { useState, useEffect } from 'react'

export const useNotes = () => {
  const saveNotesToDB = async (newNotes) => {
    try {
      if (window.electronAPI) {
        await window.electronAPI.saveNotes(newNotes)
        // Don't update state here to prevent re-render
        return true
      }
    } catch (error) {
      console.error('Failed to save notes:', error)
      return false
    }
  }

  const addNote = async (noteData) => {
    const newNote = {
      id: Date.now().toString(),
      title: noteData.title,
      content: noteData.content,
      pinnedTo: noteData.pinnedTo || '',
      pinned: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      x: 100,
      y: 100
    }

    const newNotes = [...notes, newNote]
    const success = await saveNotesToDB(newNotes)

    if (success) {
      setNotes(newNotes) // Update state only after successful save
    }

    return newNote
  }

  const updateNote = async (id, noteData) => {
    const newNotes = notes.map((note) =>
      note.id === id ? { ...note, ...noteData, updatedAt: new Date().toISOString() } : note
    )

    const success = await saveNotesToDB(newNotes)

    if (success) {
      setNotes(newNotes) // Update state only after successful save
    }
  }

  const deleteNote = async (id) => {
    const newNotes = notes.filter((note) => note.id !== id)
    const success = await saveNotesToDB(newNotes)

    if (success) {
      setNotes(newNotes) // Update state only after successful save

      // Close floating window for the note
      if (window.electronAPI) {
        await window.electronAPI.closeNoteWindow(id)
      }
    }
  }

  const togglePin = async (id) => {
    // Find the note and toggle its pinned status
    const noteToUpdate = notes.find((note) => note.id === id)
    if (!noteToUpdate) return

    const updatedNote = { ...noteToUpdate, pinned: !noteToUpdate.pinned }

    // Update the note in the database
    const newNotes = notes.map((note) => (note.id === id ? updatedNote : note))

    const success = await saveNotesToDB(newNotes)

    if (success) {
      // Update UI without causing a full re-render
      setNotes(newNotes)

      // Handle window creation/closure
      if (window.electronAPI) {
        if (updatedNote.pinned) {
          await window.electronAPI.createNoteWindow(updatedNote)
        } else {
          await window.electronAPI.closeNoteWindow(id)
        }
      }
    }
  }

  const syncNotes = async () => {
    // This would sync with external services
    console.log('Syncing notes...')
    await loadNotes() // Reload notes after sync
  }

  return {
    notes,
    addNote,
    updateNote,
    deleteNote,
    togglePin, // Add the togglePin function
    syncNotes
  }
}
