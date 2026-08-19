import { useState, useEffect } from 'react'
import './RoadmapLoading.css'

// Rotating status lines. These are purely visual and cycle on a timer — they
// are NOT tied to fake percentage progress. The animation loops until the real
// loading state flips to false and the parent unmounts this component.
const STATUSES = [
  'Analyzing your profile...',
  'Building your learning path...',
  'Organizing your skills...',
  'Scheduling your journey...',
  'Finalizing your roadmap...',
]

// Representative placeholder nodes (NOT the real generated roadmap). They
// communicate the shape of the journey: from YOU up to the user's goal.
const NODES = [
  { phase: 'START', title: 'You', hours: '' },
  { phase: 'FOUNDATION', title: 'Fundamentals', hours: '12 hrs' },
  { phase: 'SKILLS', title: 'Core Skills', hours: '18 hrs' },
  { phase: 'PROJECTS', title: 'Hands-on Projects', hours: '24 hrs' },
  { phase: 'ADVANCED', title: 'Advanced Topics', hours: '20 hrs' },
]

/**
 * RoadmapLoading — "AI Roadmap Construction"
 *
 * A premium, lightweight loading experience shown while the AI generates a
 * personalized roadmap. It visualizes an intelligent system constructing a
 * path from the student ("You") to their goal, with an ambient particle
 * network, a self-drawing connector, nodes appearing one-by-one, and week
 * markers for the scheduling stage.
 *
 * Implementation notes:
 * - Pure inline SVG + CSS keyframes (see RoadmapLoading.css). No animation
 *   libraries, no image assets — lightweight and easy to tweak.
 * - `goal` is optional; when provided (from the form/state) it's shown as the
 *   destination. Otherwise it falls back to a generic "Your Goal".
 * - Honors prefers-reduced-motion (handled in the CSS).
 *
 * @param {{ goal?: string }} props
 */
export default function RoadmapLoading({ goal }) {
  const [statusIndex, setStatusIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % STATUSES.length)
    }, 2200)
    return () => clearInterval(interval)
  }, [])

  const goalLabel = goal && goal.trim() ? goal.trim() : 'Your Goal'

  // Vertical layout coordinates for the SVG (viewBox 0 0 200 300).
  // Nodes are evenly spaced from bottom (You) to just below the goal at top.
  const cx = 100
  const nodeYs = [252, 208, 164, 120, 76] // 5 nodes bottom -> up
  const goalY = 30

  // Build a smooth-ish connector path through all node centers up to the goal.
  const pathPoints = [...nodeYs.map((y) => `${cx},${y}`), `${cx},${goalY}`]
  const pathD = 'M ' + pathPoints.join(' L ')

  return (
    <div className="roadmap-loading" role="status" aria-live="polite">
      <h2 className="rl-heading">Turning ambition into a plan...</h2>
      <p className="rl-sub">
        We&apos;re building a personalized path from where you are to where you
        want to go.
      </p>

      <div className="rl-status">
        <span className="rl-status-dot" aria-hidden="true" />
        <span className="rl-status-text" key={statusIndex}>
          {STATUSES[statusIndex]}
        </span>
      </div>

      <div className="rl-stage">
        <svg
          className="rl-svg"
          viewBox="0 0 200 300"
          role="img"
          aria-label="An AI constructing a personalized learning roadmap toward your goal"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="rl-line" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="var(--accent)" />
              <stop offset="100%" stopColor="var(--amber)" />
            </linearGradient>
            <radialGradient id="rl-goalg" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--amber)" />
              <stop offset="100%" stopColor="#c9852b" />
            </radialGradient>
            <filter id="rl-soft" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.2" />
            </filter>
          </defs>

          {/* ---------- Ambient AI particle network ---------- */}
          <g aria-hidden="true">
            {/* faint connecting lines */}
            <g stroke="var(--accent)" strokeWidth="0.5" opacity="0.18">
              <line x1="26" y1="60" x2="70" y2="110" />
              <line x1="170" y1="80" x2="128" y2="130" />
              <line x1="34" y1="200" x2="72" y2="170" />
              <line x1="168" y1="220" x2="130" y2="180" />
              <line x1="150" y1="40" x2="120" y2="90" />
            </g>
            {/* traveling data stream along one branch */}
            <line
              className="rl-datastream"
              x1="26"
              y1="60"
              x2="128"
              y2="130"
            />
            {/* floating particles */}
            <circle className="rl-particle" cx="26" cy="60" r="2.5" />
            <circle className="rl-particle" cx="170" cy="80" r="2" />
            <circle className="rl-particle" cx="34" cy="200" r="2.2" />
            <circle className="rl-particle" cx="168" cy="220" r="1.8" />
            <circle className="rl-particle" cx="150" cy="40" r="1.6" />
            <circle className="rl-particle" cx="40" cy="120" r="1.5" />
            <circle className="rl-particle" cx="160" cy="150" r="1.7" />
            <circle className="rl-particle" cx="30" cy="260" r="1.6" />
          </g>

          {/* ---------- Connector path (track + self-drawing glow) ---------- */}
          <path className="rl-path-track" d={pathD} />
          <path className="rl-path-glow" d={pathD} pathLength="100" />

          {/* ---------- Week markers (scheduling stage) ---------- */}
          <g aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <g key={i} className={`rl-week rl-week-${i}`}>
                <rect
                  x="150"
                  y={232 - i * 30}
                  width="26"
                  height="15"
                  rx="4"
                  fill="var(--card)"
                  stroke="var(--border)"
                />
                <text
                  x="163"
                  y={242 - i * 30}
                  textAnchor="middle"
                  fontSize="8"
                  fontWeight="700"
                  fill="var(--accent-2)"
                >
                  W{i + 1}
                </text>
              </g>
            ))}
          </g>

          {/* ---------- Goal node (top, brighter) ---------- */}
          <g>
            <circle
              className="rl-goal-halo"
              cx={cx}
              cy={goalY}
              r="16"
              fill="var(--amber)"
              opacity="0.4"
            />
            <circle cx={cx} cy={goalY} r="9" fill="url(#rl-goalg)" />
            <text
              x={cx}
              y={goalY + 3}
              textAnchor="middle"
              fontSize="9"
              fill="#fff"
            >
              🎯
            </text>
          </g>

          {/* ---------- Roadmap nodes (appear one-by-one) ---------- */}
          {NODES.map((node, i) => {
            const y = nodeYs[i]
            const isStart = i === 0
            return (
              <g key={node.phase} className={`rl-node rl-node-${i}`}>
                {/* node dot */}
                <circle
                  cx={cx}
                  cy={y}
                  r={isStart ? 7 : 6}
                  fill={isStart ? 'var(--accent)' : 'var(--card)'}
                  stroke="var(--accent)"
                  strokeWidth="2"
                />
                {/* label card to the side (alternating) */}
                <g
                  transform={`translate(${i % 2 === 0 ? cx + 14 : cx - 14 - 78}, ${y - 12})`}
                >
                  <rect
                    width="78"
                    height="24"
                    rx="6"
                    fill="var(--card)"
                    stroke="var(--border)"
                  />
                  <text x="6" y="9" fontSize="5.5" fontWeight="700" fill="var(--accent-2)">
                    {node.phase}
                  </text>
                  <text x="6" y="17" fontSize="6.5" fontWeight="600" fill="var(--text)">
                    {node.title}
                  </text>
                  {node.hours && (
                    <text x="72" y="17" textAnchor="end" fontSize="5.5" fill="var(--muted)">
                      {node.hours}
                    </text>
                  )}
                </g>
              </g>
            )
          })}

          {/* ---------- Goal label card ---------- */}
          <g transform={`translate(${cx - 39}, ${goalY + 18})`}>
            <text x="39" y="6" textAnchor="middle" fontSize="5.5" fontWeight="700" fill="var(--muted)">
              YOUR GOAL
            </text>
            <text x="39" y="15" textAnchor="middle" fontSize="8" fontWeight="800" fill="var(--text)">
              {goalLabel.length > 22 ? goalLabel.slice(0, 21) + '…' : goalLabel}
            </text>
          </g>
        </svg>
      </div>

      <p className="rl-motivation">
        Your goal is the destination. Your roadmap is the path.
      </p>
    </div>
  )
}
