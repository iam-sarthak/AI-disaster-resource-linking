import type { MessageExtras, Need, Scenario, ScoredResource } from '../types'

export type AiSummaryPayload = {
  areaLabel: string
  scenario: Scenario
  needs: Need[]
  userMessage: string
  extras: MessageExtras
  matches: Array<{
    kind: string
    name: string
    km: number
    phone: string
    capacity: string
    extras: string
    open: boolean
  }>
}

export type GeminiOkResponse = {
  summary: string
  source: 'gemini'
  model?: string
}

export async function requestGeminiSummary(payload: AiSummaryPayload): Promise<GeminiOkResponse | null> {
  try {
    const res = await fetch('/api/ai-summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (res.status === 503) return null
    if (!res.ok) return null
    const data = (await res.json()) as GeminiOkResponse
    if (!data.summary || typeof data.summary !== 'string') return null
    return data
  } catch {
    return null
  }
}

export function matchesToPayload(matches: ScoredResource[]): AiSummaryPayload['matches'] {
  return matches.map((r) => ({
    kind: r.kind,
    name: r.name,
    km: r.km,
    phone: r.phone,
    capacity: r.capacity,
    extras: r.extras,
    open: r.open,
  }))
}
