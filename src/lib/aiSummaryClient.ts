import type { MessageExtras, Need, Scenario, ScoredResource } from '../types'

export type AiProvider = 'gemini' | 'ollama'

export type AiSummaryPayload = {
  areaLabel: string
  scenario: Scenario
  needs: Need[]
  userMessage: string
  extras: MessageExtras
  provider?: AiProvider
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

export type AiOkResponse = {
  summary: string
  source: 'gemini' | 'ollama'
  model?: string
}

/** @deprecated use AiOkResponse */
export type GeminiOkResponse = AiOkResponse

export async function requestGeminiSummary(payload: AiSummaryPayload): Promise<AiOkResponse | null> {
  try {
    const res = await fetch('/api/ai-summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (res.status === 503) return null
    if (!res.ok) return null
    const data = (await res.json()) as AiOkResponse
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
