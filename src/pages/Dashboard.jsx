import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { updateProgress } from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useRoadmap } from '../context/RoadmapContext.jsx'
import { getCurrentWeek } from '../utils/week.js'

// Compute an overall completion percentage from the roadmap topics. Used as a
// fallback before the server returns a percentComplete, and to stay in sync
// when the user marks topics complete.
function computePercent(roadmap) {
  const topics = (roadmap?.phases || []).flatMap((p) => p.topics || [])
  if (topics.length === 0) return 0
  const done = topics.filter((t) => t.completed).length
  return Math.round((done / topics.length) * 100)
}

// Sum the estimated hours across a phase's topics — the API doesn't provide a
// phase total, so we derive it here.
function phaseTotalHours(phase) {
  return (phase.topics || []).reduce(
    (sum, t) => sum + (Number(t.estimatedHours) || 0),
    0
  )
}

// Renders the topic's suggested approach. Older saved roadmaps may not have a
// `strategy` field, so bail out when it's missing or blank.
function TopicStrategy({ strategy }) {
  if (!strategy || !strategy.trim()) return null
  return (
    <div className="strategy">
      <span className="strategy-label">Strategy</span>
      <p className="strategy-text">{strategy}</p>
    </div>
  )
}

function ResourceLinks({ label, urls }) {
  if (!urls || urls.length === 0) return null
  return (
    <div className="resources">
      <span className="resources-label">{label}</span>
      <ul>
        {urls.map((url, i) => (
          <li key={`${url}-${i}`}>
            <a href={url} target="_blank" rel="noopener noreferrer">
              {url}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Dashboard() {
  const { identity, logout } = useAuth()
  const { roadmap, createdAt, updateRoadmap, clearRoadmap } = useRoadmap()
  const navigate = useNavigate()

  // Server-provided progress numbers. Seed from the roadmap; the update-progress
  // response keeps them fresh without a page reload.
  const [percentComplete, setPercentComplete] = useState(() =>
    computePercent(roadmap)
  )
  const [currentStreak, setCurrentStreak] = useState(
    () => roadmap?.currentStreak ?? 0
  )
  const [busyTopicId, setBusyTopicId] = useState(null)
  const [error, setError] = useState('')

  // Track which phases are expanded (accordion). Phases toggle independently.
  const [expanded, setExpanded] = useState(() => new Set())

  // Current week is still computed — now used only to highlight topics, not to
  // filter them.
  const currentWeek = useMemo(
    () => getCurrentWeek(createdAt || Date.now()),
    [createdAt]
  )

  // No roadmap in state — send the user to create one.
  if (!roadmap) {
    return (
      <div className="page">
        <main className="container">
          <div className="card empty">
            <h1>No roadmap yet</h1>
            <p className="subtitle">
              You haven&apos;t generated a plan yet. Let&apos;s create one.
            </p>
            <button
              className="btn btn-primary"
              onClick={() => navigate('/create-plan')}
            >
              Create a plan
            </button>
          </div>
        </main>
      </div>
    )
  }

  const phases = roadmap.phases || []

  function togglePhase(phaseId) {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(phaseId)) next.delete(phaseId)
      else next.add(phaseId)
      return next
    })
  }

  async function handleMarkComplete(topic) {
    if (!topic || topic.completed || busyTopicId) return
    setError('')
    setBusyTopicId(topic.topicId)

    try {
      const res = await updateProgress({
        Email: identity,
        TopicId: topic.topicId,
      })

      if (res && res.success === false) {
        throw new Error('The server could not update your progress.')
      }

      // Mark the topic complete in local state.
      updateRoadmap((rm) => ({
        ...rm,
        phases: (rm.phases || []).map((phase) => ({
          ...phase,
          topics: (phase.topics || []).map((t) =>
            t.topicId === topic.topicId ? { ...t, completed: true } : t
          ),
        })),
      }))

      // Prefer server-provided numbers; fall back to a local recompute that
      // accounts for the topic we just marked complete.
      if (typeof res?.percentComplete === 'number') {
        setPercentComplete(res.percentComplete)
      } else {
        setPercentComplete(
          computePercent({
            ...roadmap,
            phases: (roadmap.phases || []).map((phase) => ({
              ...phase,
              topics: (phase.topics || []).map((t) =>
                t.topicId === topic.topicId ? { ...t, completed: true } : t
              ),
            })),
          })
        )
      }
      if (typeof res?.currentStreak === 'number') {
        setCurrentStreak(res.currentStreak)
      }
    } catch (err) {
      setError(err.message || 'Failed to mark complete. Please try again.')
    } finally {
      setBusyTopicId(null)
    }
  }

  return (
    <div className="page">
      <header className="topbar">
        <span className="brand-sm">AI Learning Roadmap</span>
        <div className="topbar-right">
          <span className="identity">{identity}</span>
          <button
            type="button"
            className="link"
            onClick={() => navigate('/create-plan')}
          >
            New plan
          </button>
          <button
            type="button"
            className="link"
            onClick={() => {
              clearRoadmap()
              logout()
              navigate('/login', { replace: true })
            }}
          >
            Log out
          </button>
        </div>
      </header>

      <main className="container">
        {/* Summary header — stays fixed regardless of expanded phases */}
        <section className="summary card">
          <h1 className="goal">{roadmap.goal}</h1>
          <div className="stats">
            <div className="stat">
              <span className="stat-value">{percentComplete}%</span>
              <span className="stat-label">Complete</span>
            </div>
            <div className="stat">
              <span className="stat-value">{roadmap.totalMonths}</span>
              <span className="stat-label">Total months</span>
            </div>
            <div className="stat">
              <span className="stat-value">
                {roadmap.estimatedCompletionDate}
              </span>
              <span className="stat-label">Est. completion</span>
            </div>
            <div className="stat">
              <span className="stat-value">🔥 {currentStreak}</span>
              <span className="stat-label">Day streak</span>
            </div>
          </div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${percentComplete}%` }}
            />
          </div>
        </section>

        {error && <div className="error banner">{error}</div>}

        {/* Full roadmap overview — every phase as a collapsible card */}
        {phases.map((phase) => {
          const isOpen = expanded.has(phase.phaseId)
          const topics = phase.topics || []
          const totalHours = phaseTotalHours(phase)
          const doneCount = topics.filter((t) => t.completed).length

          return (
            <section
              key={phase.phaseId}
              className={`phase card ${isOpen ? 'is-open' : ''}`}
            >
              <button
                type="button"
                className="phase-toggle"
                aria-expanded={isOpen}
                onClick={() => togglePhase(phase.phaseId)}
              >
                <div className="phase-toggle-main">
                  <div className="phase-head">
                    <h2>{phase.phaseTitle}</h2>
                    <span className="chevron">{isOpen ? '▾' : '▸'}</span>
                  </div>
                  {phase.whyThisOrder && (
                    <p className="why">{phase.whyThisOrder}</p>
                  )}
                  <div className="phase-meta-row">
                    <span className="phase-meta">
                      {phase.durationWeeks} weeks
                    </span>
                    <span className="phase-meta">{totalHours}h total</span>
                    <span className="phase-meta">
                      {doneCount}/{topics.length} done
                    </span>
                  </div>
                </div>
              </button>

              {isOpen && (
                <ul className="topics">
                  {topics.map((topic) => {
                    const isCurrentWeek = topic.scheduledWeek === currentWeek
                    return (
                      <li
                        key={topic.topicId}
                        className={`topic ${topic.completed ? 'is-done' : ''} ${
                          isCurrentWeek ? 'is-current-week' : ''
                        }`}
                      >
                        <div className="topic-head">
                          <h3>{topic.topicTitle}</h3>
                          <span className="topic-hours">
                            {topic.estimatedHours}h
                          </span>
                        </div>

                        <div className="topic-tags">
                          {typeof topic.scheduledWeek === 'number' && (
                            <span
                              className={`week-badge ${
                                isCurrentWeek ? 'is-now' : ''
                              }`}
                            >
                              Week {topic.scheduledWeek}
                              {isCurrentWeek ? ' • this week' : ''}
                            </span>
                          )}
                        </div>

                        <TopicStrategy strategy={topic.strategy} />

                        <ResourceLinks
                          label="Free"
                          urls={topic.resources?.free}
                        />
                        <ResourceLinks
                          label="Paid"
                          urls={topic.resources?.paid}
                        />

                        <button
                          className="btn btn-complete"
                          disabled={
                            topic.completed || busyTopicId === topic.topicId
                          }
                          onClick={() => handleMarkComplete(topic)}
                        >
                          {topic.completed
                            ? '✓ Completed'
                            : busyTopicId === topic.topicId
                              ? 'Saving…'
                              : 'Mark complete'}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          )
        })}
      </main>
    </div>
  )
}
