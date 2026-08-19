// Central API module — keep all webhook URLs here so they aren't hardcoded
// throughout the app. Two functions map to the two live n8n webhooks.

const BASE = 'https://david3707.app.n8n.cloud/webhook'

const ENDPOINTS = {
  generateRoadmap: `${BASE}/generate-roadmap`,
  updateProgress: `${BASE}/update-progress`,
}

async function postJSON(url, payload) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(
      `Request failed (${res.status})${text ? `: ${text}` : ''}`
    )
  }

  // Webhooks return JSON; guard against empty/non-JSON bodies just in case.
  const text = await res.text()
  try {
    return text ? JSON.parse(text) : {}
  } catch {
    throw new Error('Received an invalid response from the server.')
  }
}

/**
 * Generate a personalized roadmap.
 * @param {{education:string,currentSkills:string,goal:string,hoursPerDay:number,deadline:string}} payload
 */
export function generateRoadmap(payload) {
  return postJSON(ENDPOINTS.generateRoadmap, payload)
}

/**
 * Mark a topic complete / update progress.
 * @param {{Email:string,TopicId:string}} payload
 */
export function updateProgress(payload) {
  return postJSON(ENDPOINTS.updateProgress, payload)
}
