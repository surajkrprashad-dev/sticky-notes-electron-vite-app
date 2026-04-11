import React, { useState, useEffect } from 'react'

const NoteEditor = ({ note, onSave, onCancel }) => {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [pinnedTo, setPinnedTo] = useState('')

  useEffect(() => {
    if (note) {
      setTitle(note.title || '')
      setContent(note.content || '')
      setPinnedTo(note.pinnedTo || '')
    } else {
      setTitle('')
      setContent('')
      setPinnedTo('')
    }
  }, [note])

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({
      title,
      content,
      pinnedTo
    })
  }

  return (
    <div className="modal active">
      <div className="modal-content">
        <div className="modal-title">{note ? 'Edit Note' : 'Create New Note'}</div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="note-title">Title</label>
            <input
              type="text"
              id="note-title"
              placeholder="Note title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="note-content">Content</label>
            <textarea
              id="note-content"
              placeholder="Write your note here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows="5"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="note-app">Pin to Application (optional)</label>
            <select id="note-app" value={pinnedTo} onChange={(e) => setPinnedTo(e.target.value)}>
              <option value="">All Applications</option>
              <option value="chrome">Chrome</option>
              <option value="vscode">Visual Studio Code</option>
              <option value="terminal">Terminal</option>
              <option value="finder">Finder</option>
            </select>
          </div>
          <div className="modal-actions">
            <button type="button" className="secondary-btn" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="primary-btn">
              {note ? 'Update Note' : 'Save Note'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default NoteEditor
