import React from 'react'

const Note = ({ note, onEdit, onDelete, onTogglePin }) => {
  const handleFloat = async () => {
    if (onTogglePin) {
      await onTogglePin(note.id)
    }
  }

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
    <div className="note-card bg-pink-400 text-zinc-800 rounded-lg h-64 flex flex-col p-1 cursor-pointer">
      <div className="title-bar h-8 flex-shrink-0 flex items-center justify-between px-2 cursor-move">
        <div className="drag-handle text-zinc-500">⠿</div>
        <div className="note-actions">
          <button
            className={`note-action ${note.pinned ? 'pinned' : ''}`}
            onClick={handleFloat}
            title={note.pinned ? 'Unpin' : 'Pin'}
          >
            {note.pinned ? '📌' : '📄'}
          </button>
          <button className="note-action" onClick={() => onEdit(note)} title="Edit">
            ✏️
          </button>
          <button className="note-action" onClick={() => onDelete(note.id)} title="Delete">
            🗑️
          </button>
        </div>
      </div>
      <div className="content p-3 text-sm flex-grow overflow-y-auto">
        <h3 className="font-bold mb-2">{note.title}</h3>
        <p>{note.content}</p>
      </div>
    </div>
    // <div className="note">
    //   <div className="note-header">
    //     <div className="note-drag-handle" id="drag-handle">
    //       <div className="note-title">{note.title}</div>
    //     </div>
    //     <div className="note-actions">
    //       <button
    //         className={`note-action ${note.pinned ? 'pinned' : ''}`}
    //         onClick={handleFloat}
    //         title={note.pinned ? 'Unpin' : 'Pin'}
    //       >
    //         {note.pinned ? '📌' : '📄'}
    //       </button>
    //       <button className="note-action" onClick={() => onEdit(note)} title="Edit">
    //         ✏️
    //       </button>
    //       <button className="note-action" onClick={() => onDelete(note.id)} title="Delete">
    //         🗑️
    //       </button>
    //     </div>
    //   </div>
    //   <textarea className="note-content" value={note.content} readOnly />
    //   <div className="note-footer">
    //     <div className="pinned-to">
    //       <span>📌</span>
    //       <span>{note.pinnedTo || 'All Apps'}</span>
    //     </div>
    //     <div className="note-date">{formatDate(note.updatedAt)}</div>
    //   </div>
    // </div>
  )
}

export default Note
