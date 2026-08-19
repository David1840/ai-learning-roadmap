import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { generateRoadmap } from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useRoadmap } from '../context/RoadmapContext.jsx'
import RoadmapLoading from '../components/RoadmapLoading'

const INITIAL = {
  education: '',
  currentSkills: '',
  goal: '',
  hoursPerDay: '',
  deadline: '',
}

export default function CreatePlan() {
  const [form, setForm] = useState(INITIAL)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { identity, logout } = useAuth()
  const { setRoadmap } = useRoadmap()
  const navigate = useNavigate()

  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    // Basic validation.
    if (!form.goal.trim()) {
      setError('Please describe your goal.')
      return
    }
    const hours = Number(form.hoursPerDay)
    if (!hours || hours <= 0) {
      setError('Hours per day must be a positive number.')
      return
    }

    setLoading(true)
    try {
      const payload = {
        education: form.education.trim(),
        currentSkills: form.currentSkills.trim(),
        goal: form.goal.trim(),
        hoursPerDay: hours,
        deadline: form.deadline.trim(),
      }
      const res = await generateRoadmap(payload)

      if (!res || res.success === false || !res.roadmap) {
        throw new Error(res?.message || 'Failed to generate a roadmap.')
      }

      setRoadmap({ roadmapId: res.roadmapId, roadmap: res.roadmap })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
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
            onClick={() => {
              logout()
              navigate('/login', { replace: true })
            }}
          >
            Log out
          </button>
        </div>
      </header>

      <main className="container">
        <div className="card">
          <h1>Create your learning plan</h1>
          <p className="subtitle">
            Tell us about yourself and your goal. We&apos;ll build a
            personalized, week-by-week roadmap.
          </p>

          {loading ? (
            <RoadmapLoading goal={form.goal} />
          ) : (
          <form onSubmit={handleSubmit} className="form">
            <label className="field">
              <span>Education</span>
              <input
                type="text"
                value={form.education}
                onChange={(e) => update('education', e.target.value)}
                placeholder="e.g. BSc Computer Science"
                disabled={loading}
              />
            </label>

            <label className="field">
              <span>Current skills</span>
              <input
                type="text"
                value={form.currentSkills}
                onChange={(e) => update('currentSkills', e.target.value)}
                placeholder="e.g. Basic Python, some SQL"
                disabled={loading}
              />
            </label>

            <label className="field">
              <span>Goal</span>
              <input
                type="text"
                value={form.goal}
                onChange={(e) => update('goal', e.target.value)}
                placeholder="e.g. Become a machine learning engineer"
                disabled={loading}
              />
            </label>

            <div className="field-row">
              <label className="field">
                <span>Hours per day</span>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={form.hoursPerDay}
                  onChange={(e) => update('hoursPerDay', e.target.value)}
                  placeholder="e.g. 3"
                  disabled={loading}
                />
              </label>

              <label className="field">
                <span>Deadline</span>
                <input
                  type="date"
                  value={form.deadline}
                  onChange={(e) => update('deadline', e.target.value)}
                  disabled={loading}
                />
              </label>
            </div>

            {error && <div className="error">{error}</div>}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              Generate roadmap
            </button>
          </form>
          )}
        </div>
      </main>
    </div>
  )
}
