import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useNotesStore = create(
  persist(
    (set, get) => ({
      // State
      notes: [],
      isLoading: false,

      // Actions
      loadNotes: async () => {
        set({ isLoading: true })
        try {
          if (window.electronAPI) {
            const savedNotes = await window.electronAPI.getNotes()
            set({ notes: savedNotes || [], isLoading: false })
          }
        } catch (error) {
          console.error('Failed to load notes:', error)
          set({ isLoading: false })
        }
      },

      saveNotesToDB: async (newNotes) => {
        try {
          if (window.electronAPI) {
            await window.electronAPI.saveNotes(newNotes)

            // Broadcast changes to all windows
            newNotes.forEach((note) => {
              window.electronAPI.broadcastNoteUpdate(note)
            })

            return true
          }
          return false
        } catch (error) {
          console.error('Failed to save notes:', error)
          return false
        }
      },

      addNote: async (noteData) => {
        const newNote = {
          id: Date.now().toString(),
          title: noteData.title,
          content: noteData.content,
          pinnedTo: noteData.pinnedTo || '',
          pinned: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          x: noteData.x || 100, // Default position
          y: noteData.y || 100 // Default position
        }

        const { notes, saveNotesToDB } = get()
        const newNotes = [...notes, newNote]
        const success = await saveNotesToDB(newNotes)

        if (success) {
          set({ notes: newNotes })
        }

        return newNote
      },

      updateNote: async (id, noteData) => {
        console.log(`useNoteStore-noteData->${JSON.stringify(noteData)}`)
        const { notes, saveNotesToDB } = get()
        const updatedNote = {
          ...notes.find((note) => note.id === id),
          ...noteData,
          updatedAt: new Date().toISOString()
        }
        console.log(`useNoteStore-UpdatedNote->${JSON.stringify(updatedNote)}`)
        const newNotes = notes.map((note) => (note.id === id ? updatedNote : note))

        const success = await saveNotesToDB(newNotes)

        if (success) {
          set({ notes: newNotes })

          // Broadcast the specific update
          if (window.electronAPI) {
            window.electronAPI.broadcastNoteUpdate(updatedNote)
          }
        }
      },

      deleteNote: async (id) => {
        const { notes, saveNotesToDB } = get()
        const newNotes = notes.filter((note) => note.id !== id)
        const success = await saveNotesToDB(newNotes)

        if (success) {
          set({ notes: newNotes })

          if (window.electronAPI) {
            await window.electronAPI.closeNoteWindow(id)
            // Broadcast deletion (send null or special flag)
            window.electronAPI.broadcastNoteUpdate({ id, deleted: true })
          }
        }
      },

      togglePin: async (id) => {
        const { notes, saveNotesToDB } = get()
        const noteToUpdate = notes.find((note) => note.id === id)
        if (!noteToUpdate) return

        const updatedNote = { ...noteToUpdate, pinned: !noteToUpdate.pinned }
        const newNotes = notes.map((note) => (note.id === id ? updatedNote : note))

        const success = await saveNotesToDB(newNotes)

        if (success) {
          set({ notes: newNotes })

          if (window.electronAPI) {
            if (updatedNote.pinned) {
              await window.electronAPI.createNoteWindow(updatedNote)
            } else {
              await window.electronAPI.closeNoteWindow(id)
            }
          }
        }
      },

      // NEW: Get individual note by ID
      getNoteById: (id) => {
        const { notes } = get()
        return notes.find((note) => note.id === id)
      },

      // NEW: Get multiple notes by IDs
      getNotesByIds: (ids) => {
        const { notes } = get()
        return notes.filter((note) => ids.includes(note.id))
      },

      // NEW: Update note and broadcast changes
      updateNoteAndBroadcast: async (id, noteData) => {
        const { notes, saveNotesToDB, get } = get()
        const newNotes = notes.map((note) =>
          note.id === id ? { ...note, ...noteData, updatedAt: new Date().toISOString() } : note
        )

        const success = await saveNotesToDB(newNotes)

        if (success) {
          set({ notes: newNotes })

          // Broadcast update to all components and windows
          if (window.electronAPI && window.electronAPI.broadcastNoteUpdate) {
            window.electronAPI.broadcastNoteUpdate(
              id,
              newNotes.find((n) => n.id === id)
            )
          }
        }
      },

      // NEW: Handle external updates
      handleExternalUpdate: (updatedNote) => {
        const { notes } = get()

        if (updatedNote.deleted) {
          // Handle deletion
          const newNotes = notes.filter((note) => note.id !== updatedNote.id)
          set({ notes: newNotes })
        } else {
          // Handle update or creation
          const existingIndex = notes.findIndex((note) => note.id === updatedNote.id)
          let newNotes

          if (existingIndex >= 0) {
            newNotes = notes.map((note) => (note.id === updatedNote.id ? updatedNote : note))
          } else {
            newNotes = [...notes, updatedNote]
          }

          set({ notes: newNotes })
        }
      },

      syncNotes: async () => {
        const { loadNotes } = get()
        console.log('Syncing notes...')
        await loadNotes()
      },

      refreshNotes: async () => {
        const { loadNotes } = get()
        await loadNotes()
      }
    }),
    {
      name: 'notes-storage', // name for the persisted storage
      skipHydration: true // we'll handle hydration manually since we use electronAPI
    }
  )
)
