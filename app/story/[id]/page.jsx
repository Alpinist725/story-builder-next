'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Library, Sparkles, Printer, Clock, ChevronLeft } from 'lucide-react'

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

function TabBar({ onWizard, onLibrary }) {
  return (
    <div className="md-tabs">
      <button className="md-tab" onClick={onWizard}>Create Story</button>
      <button className="md-tab active" onClick={onLibrary}>My Library</button>
    </div>
  )
}

export default function StoryPage({ params }) {
  const router = useRouter()
  const [story, setStory] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const userId = getUserId()
        const res  = await fetch(`/api/stories?userId=${userId}`)
        const data = await res.json()
        if (data.success) {
          // params.id can be a number stored as string, compare loosely
          const found = data.stories.find(s => String(s.id) === String(params.id))
          setStory(found || null)
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [params.id])

  if (loading) {
    return (
      <div>
        <Topbar onAction={() => router.push('/library')} actionLabel="Library" />
        <div className="page-full" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="md-spinner" style={{ borderTopColor: '#0061a4', border: '3px solid #dce9f8', borderTopColor: '#0061a4' }} />
        </div>
      </div>
    )
  }

  if (!story) {
    return (
      <div>
        <Topbar onAction={() => router.push('/library')} actionLabel="Library" />
        <div className="page-full" style={{ textAlign: 'center', color: '#79747e', paddingTop: 60 }}>
          <div style={{ fontSize: '3em', marginBottom: 12 }}>📭</div>
          Story not found.
          <br />
          <button className="btn-filled" style={{ marginTop: 16 }} onClick={() => router.push('/library')}>
            Back to Library
          </button>
        </div>
      </div>
    )
  }

  const theme = getTheme(story.theme)

  return (
    <div>
      <Topbar onAction={() => router.push('/library')} actionLabel="Library" />
      <TabBar
        onWizard={() => router.push('/')}
        onLibrary={() => router.push('/library')}
      />
      <div className="page-full">
        <button className="btn-outlined" style={{ marginBottom: 16 }} onClick={() => router.push('/library')}>
          <ChevronLeft size={15} /> Back
        </button>
        <div className="story-display">
          <div className="story-display-header">
            <div className="story-display-title">{story.character_name}'s Story</div>
            <div className="story-display-meta">
              <span className="meta-chip">{theme.emoji} {story.theme}</span>
              <span className="meta-chip">🏞️ {story.setting}</span>
              <span className="meta-chip"><Clock size={11} /> {new Date(story.created_at).toLocaleDateString()}</span>
            </div>
          </div>
          <div className="story-body">
            {story.story.split('\n\n').map((p, i) => (
              <p key={i} className="story-paragraph">{p}</p>
            ))}
          </div>
          <div className="story-actions">
            <button className="story-action-btn print"   onClick={() => window.print()}><Printer size={15} /> Print</button>
            <button className="story-action-btn library" onClick={() => router.push('/library')}><Library size={15} /> Library</button>
            <button className="story-action-btn new"     onClick={() => router.push('/')}><Sparkles size={15} /> New Story</button>
          </div>
        </div>
      </div>
    </div>
  )
}
