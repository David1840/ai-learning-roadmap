import { createContext, useContext, useState, useCallback } from 'react'

// Holds the generated roadmap + roadmapId in memory and mirrors it to
// localStorage so a refresh on the dashboard doesn't lose the plan.

const STORAGE_KEY = 'roadmap.data'
const RoadmapContext = createContext(null)

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function RoadmapProvider({ children }) {
  const [state, setState] = useState(loadInitial)

  const persist = useCallback((next) => {
    if (next) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
    setState(next)
  }, [])

  // Store the full generate-roadmap response fields we care about, plus a
  // createdAt timestamp used for current-week computation.
  const setRoadmap = useCallback(
    ({ roadmapId, roadmap }) => {
      persist({
        roadmapId,
        roadmap,
        createdAt: new Date().toISOString(),
      })
    },
    [persist]
  )

  // Update the in-memory roadmap (e.g. after marking a topic complete).
  const updateRoadmap = useCallback(
    (updater) => {
      setState((prev) => {
        if (!prev) return prev
        const next = { ...prev, roadmap: updater(prev.roadmap) }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        return next
      })
    },
    []
  )

  const clearRoadmap = useCallback(() => persist(null), [persist])

  return (
    <RoadmapContext.Provider
      value={{
        roadmapId: state?.roadmapId ?? null,
        roadmap: state?.roadmap ?? null,
        createdAt: state?.createdAt ?? null,
        setRoadmap,
        updateRoadmap,
        clearRoadmap,
      }}
    >
      {children}
    </RoadmapContext.Provider>
  )
}

export function useRoadmap() {
  const ctx = useContext(RoadmapContext)
  if (!ctx) throw new Error('useRoadmap must be used within a RoadmapProvider')
  return ctx
}
