'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Library, Sparkles, Trash2 } from 'lucide-react'

// ── User ID ────────────────────────────────────────────────────────────────
function getUserId() {
  const KEY = 'sb-uid', EXP = 'sb-uid-exp'
  const id = localStorage.getItem(KEY)
  const exp = localStorage.getItem(EXP)
  if (id && exp && Date.now() < parseInt(exp)) return id
  const newId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
  localStorage.setItem(KEY, newId)
  localStorage.setItem(EXP, String(Date.now() + 365 * 24 * 60 * 60 * 1000))
  return newId
}

const THEMES = [
  { value: 'adventure', emoji: '🗺️', label: 'Adventure', bg: '#d1e4ff' },
  { value: 'friendship', emoji: '🤝', label: 'Friendship', bg: '#dde5f4' },
  { value: 'learning',   emoji: '📚', label: 'Learning',   bg: '#cce5ff' },
  { value: 'animals',    emoji: '🐾', label: 'Animals',    bg: '#d2f4ea' },
  { value: 'magic',      emoji: '✨', label: 'Magic',      bg: '#ead9ff' },
  { value: 'space',      emoji: '🚀', label: 'Space',      bg: '#cce3ff' },
]

function getTheme(value) {
  return THEMES.find(th => th.value === value) || THEMES[0]
}

function Topbar({ onAction, actionLabel }) {
  return (
    <div className="topbar">
      <span style={{ fontSize: '1.4em' }}>📖</span>
      <span className="topbar-title">Story Builder</span>
      <button className="topbar-lib-btn" onClick={onAction}>
        <Library size={14} /> {actionLabel}
      </button>
    </div>
  )
}

function TabBar({ activeTab, onWizard, onLibrary }) {
  return (
    <div className="md-tabs">
      <button className={`md-tab${activeTab === 'wizard' ? ' active' : ''}`} onClick={onWizard}>Create Story</button>
      <button className={`md-tab${activeTab === 'library' ? ' active' : ''}`} onClick={onLibrary}>My Library</button>
    </div>
  )
}

export default function LibraryPage() {
  const router = useRouter()
  const [stories, setStories] = useState([])
  const [userId, setUserId]   = useState(null)

  useEffect(() => {
    const id = getUserId()
    setUserId(id)
    fetchStories(id)
  }, [])

  async function fetchStories(uid) {
    if (!uid) return
    try {
      const res  = await fetch(`/api/stories?userId=${uid}`)
      const data = await res.json()
      if (data.success) setStories(data.stories)
    } catch (e) { console.error(e) }
  }

  async function clearAllStories() {
    if (!confirm('Delete all stories? This cannot be undone.')) return
    try {
      const res  = await fetch('/api/stories', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      })
      const data = await res.json()
      if (data.success) setStories([])
    } catch (e) { console.error(e) }
  }

  return (
    <div>
      <Topbar onAction={() => router.push('/')} actionLabel="← Back" />
      <TabBar
        activeTab="library"
        onWizard={() => router.push('/')}
        onLibrary={() => {}}
      />
      <div className="page-full">
        <div className="library-header">
          <div>
            <div className="library-title">My Story Library</div>
            <div className="library-subtitle">{stories.length} saved {stories.length === 1 ? 'story' : 'stories'}</div>
          </div>
          <div className="library-actions-row">
            <button className="btn-danger"  onClick={clearAllStories}><Trash2 size={13} /> Clear All</button>
            <button className="btn-filled"  onClick={() => router.push('/')}><Sparkles size={13} /> New Story</button>
          </div>
        </div>
        <div className="story-grid">
          {stories.length === 0 ? (
            <div className="no-stories">
              <div style={{ fontSize: '3em', marginBottom: 12 }}>📭</div>
              No stories yet. Create your first one!
            </div>
          ) : stories.map(s => {
            const th = getTheme(s.theme)
            return (
              <div key={s.id} className="story-card" onClick={() => router.push(`/story/${s.id}`)}>
                <div className="story-banner" style={{ background: th.bg }}>{th.emoji}</div>
                <div className="story-card-body">
                  <div className="story-card-title">{s.character_name}'s Story</div>
                  <div className="story-card-meta">{new Date(s.created_at).toLocaleDateString()} · {s.story_length || 'medium'}</div>
                  <div className="story-card-excerpt">{s.story.substring(0, 90)}...</div>
                  <div className="story-badge">{th.emoji} {s.theme}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
