import React, { useState, useEffect } from 'react'

const SyncStatus = ({ onSync }) => {
  const [lastSynced, setLastSynced] = useState(null)
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncStatus, setSyncStatus] = useState('idle')

  useEffect(() => {
    loadLastSyncTime()
  }, [])

  const loadLastSyncTime = async () => {
    try {
      if (window.electronAPI) {
        const settings = await window.electronAPI.getSettings()
        if (settings.lastSynced) {
          setLastSynced(new Date(settings.lastSynced))
        }
      }
    } catch (error) {
      console.error('Failed to load sync time:', error)
    }
  }

  const saveLastSyncTime = async (time) => {
    try {
      if (window.electronAPI) {
        await window.electronAPI.saveSettings({ lastSynced: time.toISOString() })
      }
    } catch (error) {
      console.error('Failed to save sync time:', error)
    }
  }

  const handleSync = async () => {
    setIsSyncing(true)
    setSyncStatus('syncing')

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500))

      if (onSync) {
        await onSync()
      }

      const now = new Date()
      setLastSynced(now)
      await saveLastSyncTime(now)

      setSyncStatus('success')
      setTimeout(() => setSyncStatus('idle'), 2000)
    } catch (error) {
      console.error('Sync failed:', error)
      setSyncStatus('error')
      setTimeout(() => setSyncStatus('idle'), 2000)
    } finally {
      setIsSyncing(false)
    }
  }

  const formatLastSynced = () => {
    if (!lastSynced) return 'Never synced'

    const now = new Date()
    const diffMs = now - lastSynced
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins} min ago`
    if (diffHours < 24) return `${diffHours} hr ago`

    return lastSynced.toLocaleDateString()
  }

  const getStatusIcon = () => {
    switch (syncStatus) {
      case 'syncing':
        return '⏳'
      case 'success':
        return '✓'
      case 'error':
        return '❌'
      default:
        return lastSynced ? '✓' : '↻'
    }
  }

  const getStatusText = () => {
    switch (syncStatus) {
      case 'syncing':
        return 'Syncing...'
      case 'success':
        return 'Sync complete!'
      case 'error':
        return 'Sync failed'
      default:
        return lastSynced ? `Last synced: ${formatLastSynced()}` : 'Ready to sync'
    }
  }

  return (
    <div className="sync-status">
      <button
        className={`sync-btn ${isSyncing ? 'syncing' : ''}`}
        onClick={handleSync}
        disabled={isSyncing}
        title="Sync notes"
      >
        <span className="sync-icon">{getStatusIcon()}</span>
        <span className="sync-text">{getStatusText()}</span>
      </button>
    </div>
  )
}

export default SyncStatus
