'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Library, Sparkles, Printer, Clock, ChevronLeft, ChevronRight } from 'lucide-react'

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

// ── Constants ──────────────────────────────────────────────────────────────
const THEMES = [
  { value: 'adventure', emoji: '🗺️', label: 'Adventure', bg: '#d1e4ff' },
  { value: 'friendship', emoji: '🤝', label: 'Friendship', bg: '#dde5f4' },
  { value: 'learning',   emoji: '📚', label: 'Learning',   bg: '#cce5ff' },
  { value: 'animals',    emoji: '🐾', label: 'Animals',    bg: '#d2f4ea' },
  { value: 'magic',      emoji: '✨', label: 'Magic',      bg: '#ead9ff' },
  { value: 'space',      emoji: '🚀', label: 'Space',      bg: '#cce3ff' },
]
const TRAITS = [
  { value: 'brave',    emoji: '⚡', label: 'Brave'    },
  { value: 'curious',  emoji: '💡', label: 'Curious'  },
  { value: 'kind',     emoji: '❤️', label: 'Kind'     },
  { value: 'funny',    emoji: '😄', label: 'Funny'    },
  { value: 'smart',    emoji: '🧠', label: 'Smart'    },
  { value: 'creative', emoji: '🎨', label: 'Creative' },
]
const AGES = [
  { value: 'toddler',      label: '👶 2–4 yrs' },
  { value: 'preschool',    label: '🧒 4–6 yrs' },
  { value: 'early_reader', label: '📖 6–8 yrs' },
]
const LENGTHS = [
  { value: 'short',  label: '📄 Short'  },
  { value: 'medium', label: '📃 Medium' },
  { value: 'long',   label: '📜 Long'   },
]

function getTheme(value) {
  return THEMES.find(th => th.value === value) || THEMES[0]
}

// ── Small shared components ────────────────────────────────────────────────
function Topbar({ onLibrary, libraryLabel }) {
  return (
    <div className="topbar">
      <span style={{ fontSize: '1.4em' }}>📖</span>
      <span className="topbar-title">Story Builder</span>
      <button className="topbar-lib-btn" onClick={onLibrary}>
        <Library size={14} /> {libraryLabel}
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

function Stepper({ step }) {
  const labels = ['Character', 'Theme', 'Details']
  return (
    <div className="stepper">
      {labels.map((label, i) => {
        const n = i + 1
        const done   = step > n
        const active = step === n
        return (
          <span key={n} style={{ display: 'flex', alignItems: 'center' }}>
            <span className="step-node">
              <span className={`step-circle${done ? ' done' : active ? ' active' : ''}`}>{done ? '✓' : n}</span>
              <span className={`step-text${active ? ' active' : ''}`}>{label}</span>
            </span>
            {i < 2 && <span className={`step-line${done ? ' done' : ''}`} />}
          </span>
        )
      })}
    </div>
  )
}

// ── Main App ───────────────────────────────────────────────────────────────
export default function Home() {
  const router = useRouter()
  const [step,    setStep]    = useState(1)
  const [story,   setStory]   = useState('')
  const [loading, setLoading] = useState(false)
  const [stories, setStories] = useState([])
  const [userId,  setUserId]  = useState(null)
  const [form, setForm] = useState({
    character_name: '',
    age_group:       'preschool',
    character_trait: 'brave',
    theme:           'adventure',
    setting:         '',
    story_length:    'medium',
  })

  useEffect(() => {
    const id = getUserId()
    setUserId(id)
    fetchStories(id)
  }, [])

  async function fetchStories(uid) {
    const id = uid || userId
    if (!id) return
    try {
      const res  = await fetch(`/api/stories?userId=${id}`)
      const data = await res.json()
      if (data.success) setStories(data.stories)
    } catch (e) { console.error(e) }
  }

  function setField(key, value) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  function resetWizard() {
    setStep(1)
    setStory('')
    setForm({ character_name: '', age_group: 'preschool', character_trait: 'brave', theme: 'adventure', setting: '', story_length: 'medium' })
  }

  async function generateStory() {
    setLoading(true)
    try {
      const res  = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, userId }),
      })
      const data = await res.json()
      if (data.success) {
        setStory(data.story)
        await fetchStories()
        setStep(4)
      } else {
        alert('Error: ' + (data.error || 'Unknown'))
      }
    } catch (e) {
      alert('Something went wrong: ' + e.message)
    } finally {
      setLoading(false)
    }
  }

  const currentTheme = getTheme(form.theme)

  return (
    <div>
      <Topbar
        onLibrary={() => router.push('/library')}
        libraryLabel={`Library (${stories.length})`}
      />
      <TabBar
        activeTab="wizard"
        onWizard={resetWizard}
        onLibrary={() => router.push('/library')}
      />

      <div className="page-full">
        <div className="panel-heading">Create a Story</div>
        <div className="panel-subheading">Build a personalized story for your child in 3 steps</div>
        <div className="wizard-layout">

          {/* LEFT — form */}
          <div className="wizard-left">

            {/* STEP 1 */}
            {step === 1 && (
              <div className="md-card md-card-elevated">
                <Stepper step={1} />
                <div className="divider" />

                <span className="sec-label">Character Name</span>
                <div className="md-field">
                  <input type="text" placeholder=" " value={form.character_name}
                    onChange={e => setField('character_name', e.target.value)} autoFocus />
                  <label>Enter a name...</label>
                </div>

                <span className="sec-label">Age Group</span>
                <div className="seg-group">
                  {AGES.map(a => (
                    <button key={a.value}
                      className={`seg-btn${form.age_group === a.value ? ' selected' : ''}`}
                      onClick={() => setField('age_group', a.value)}>
                      {a.label}
                    </button>
                  ))}
                </div>

                <span className="sec-label">Character Trait</span>
                <div className="trait-grid">
                  {TRAITS.map(tr => (
                    <button key={tr.value}
                      className={`trait-btn${form.character_trait === tr.value ? ' selected' : ''}`}
                      onClick={() => setField('character_trait', tr.value)}>
                      <span style={{ fontSize: '1.4em' }}>{tr.emoji}</span>
                      <span>{tr.label}</span>
                    </button>
                  ))}
                </div>

                <div className="btn-row">
                  <button className="btn-filled" disabled={!form.character_name.trim()} onClick={() => setStep(2)}>
                    Next Step <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div className="md-card md-card-elevated">
                <Stepper step={2} />
                <div className="divider" />

                <span className="sec-label">Choose a Theme</span>
                <div className="theme-grid">
                  {THEMES.map(th => (
                    <div key={th.value}
                      className={`theme-card${form.theme === th.value ? ' selected' : ''}`}
                      onClick={() => setField('theme', th.value)}>
                      <div className="theme-emoji">{th.emoji}</div>
                      <div className="theme-label">{th.label}</div>
                    </div>
                  ))}
                </div>

                <div className="btn-row">
                  <button className="btn-outlined" onClick={() => setStep(1)}><ChevronLeft size={15} /> Back</button>
                  <button className="btn-filled"   onClick={() => setStep(3)}>Next Step <ChevronRight size={15} /></button>
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <div className="md-card md-card-elevated">
                <Stepper step={3} />
                <div className="divider" />

                <span className="sec-label">Setting</span>
                <div className="md-field">
                  <input type="text" placeholder=" " value={form.setting}
                    onChange={e => setField('setting', e.target.value)} autoFocus />
                  <label>e.g. enchanted forest, space station...</label>
                </div>

                <span className="sec-label">Story Length</span>
                <div className="seg-group">
                  {LENGTHS.map(l => (
                    <button key={l.value}
                      className={`seg-btn${form.story_length === l.value ? ' selected' : ''}`}
                      onClick={() => setField('story_length', l.value)}>
                      {l.label}
                    </button>
                  ))}
                </div>

                <div className="story-preview-box">
                  <h3>Story Preview</h3>
                  <strong>{form.character_name}</strong>, a {form.character_trait} character,
                  will go on a {form.theme} adventure
                  {form.setting ? <> in the <strong>{form.setting}</strong></> : ''}.
                </div>

                <div className="btn-row">
                  <button className="btn-outlined" onClick={() => setStep(2)}><ChevronLeft size={15} /> Back</button>
                  <button className="btn-filled" disabled={loading || !form.setting.trim()} onClick={generateStory}>
                    {loading
                      ? <><div className="md-spinner" /> Generating...</>
                      : <><Sparkles size={15} /> Generate Story</>
                    }
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4 — result */}
            {step === 4 && story && (
              <div className="story-display">
                <div className="story-display-header">
                  <div className="story-display-title">{form.character_name}'s Story</div>
                  <div className="story-display-meta">
                    <span className="meta-chip">{currentTheme.emoji} {form.theme}</span>
                    <span className="meta-chip">🏞️ {form.setting}</span>
                    <span className="meta-chip">{form.story_length}</span>
                  </div>
                </div>
                <div className="story-body">
                  {story.split('\n\n').map((p, i) => (
                    <p key={i} className="story-paragraph">{p}</p>
                  ))}
                </div>
                <div className="story-actions">
                  <button className="story-action-btn print"   onClick={() => window.print()}><Printer size={15} /> Print</button>
                  <button className="story-action-btn new"     onClick={resetWizard}><Sparkles size={15} /> New Story</button>
                  <button className="story-action-btn library" onClick={() => router.push('/library')}><Library size={15} /> Library</button>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT — preview panel (only shown during steps 1–3) */}
          {step < 4 && (
            <div className="right-panel">
              <div className="md-card" style={{ marginBottom: 16 }}>
                <span className="sec-label">Story Preview</span>
                <div className="preview-hero" style={{ background: currentTheme.bg }}>
                  <span style={{ fontSize: '4em' }}>{currentTheme.emoji}</span>
                </div>
                <div style={{ marginTop: 16, fontSize: '0.95em', lineHeight: 1.7, color: '#1c1b1f' }}>
                  {form.character_name ? (
                    <span>
                      <strong>{form.character_name}</strong>, a {form.character_trait} character,
                      will go on a {form.theme} adventure
                      {form.setting ? <span> in the <strong>{form.setting}</strong></span> : ''}.
                    </span>
                  ) : (
                    <span style={{ color: '#79747e' }}>Fill in the form to see your story preview.</span>
                  )}
                </div>
                <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span className="story-badge">{currentTheme.emoji} {form.theme}</span>
                  <span className="story-badge">{form.age_group}</span>
                  <span className="story-badge">{form.story_length}</span>
                </div>
              </div>

              <div className="md-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span className="sec-label" style={{ marginBottom: 0 }}>Recent Stories</span>
                  <button className="btn-tonal" style={{ height: 32, padding: '0 14px', fontSize: '0.8em' }} onClick={() => router.push('/library')}>
                    <Library size={13} /> View All
                  </button>
                </div>
                {stories.length === 0 ? (
                  <p style={{ color: '#79747e', fontSize: '0.85em' }}>No stories yet.</p>
                ) : stories.slice(0, 4).map(s => {
                  const st = getTheme(s.theme)
                  return (
                    <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid #e0e7ef' }}>
                      <div style={{ width: 40, height: 40, borderRadius: 8, background: st.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4em', flexShrink: 0 }}>
                        {st.emoji}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 500, fontSize: '0.88em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {s.character_name}'s Story
                        </div>
                        <div style={{ fontSize: '0.75em', color: '#79747e' }}>
                          {new Date(s.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
