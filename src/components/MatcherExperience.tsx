import { type FormEvent, useRef, useState } from 'react'
import { AREAS, PIPELINE_STEPS, RESOURCES } from '../data/mockData'
import { type AiProvider, matchesToPayload, requestGeminiSummary } from '../lib/aiSummaryClient'
import { buildSummaryHtml, parseMessageExtras, scoreAllResources } from '../lib/matcher'
import type { Need, Scenario, ScoredResource } from '../types'
import './MatcherExperience.css'

const NEED_OPTIONS: { value: Need; label: string }[] = [
  { value: 'shelter', label: 'Shelter' },
  { value: 'food', label: 'Food / water' },
  { value: 'medical', label: 'Medical' },
  { value: 'transport', label: 'Transport' },
]

const SCENARIOS: { value: Scenario; label: string }[] = [
  { value: 'flood', label: 'Flood' },
  { value: 'earthquake', label: 'Earthquake' },
  { value: 'heatwave', label: 'Heatwave' },
  { value: 'other', label: 'Other / general' },
]

type SummaryState =
  | { status: 'idle' }
  | { status: 'loading'; provider: AiProvider }
  | { status: 'ai'; text: string; source: AiProvider; model?: string }
  | { status: 'template'; html: string }

function kindLabel(kind: ScoredResource['kind']): string {
  switch (kind) {
    case 'shelter':
      return 'Shelter'
    case 'food':
      return 'Food / water'
    case 'hospital':
      return 'Hospital'
    case 'volunteer':
      return 'Volunteer'
    default:
      return 'Emergency contact'
  }
}

function delay(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

export function MatcherExperience() {
  const [areaId, setAreaId] = useState(AREAS[0].id)
  const [scenario, setScenario] = useState<Scenario>('flood')
  const [needs, setNeeds] = useState<Need[]>(['shelter', 'food'])
  const [message, setMessage] = useState('')
  const [provider, setProvider] = useState<AiProvider>('gemini')
  const [running, setRunning] = useState(false)
  const [pipelineActive, setPipelineActive] = useState(-1)
  const [pipelineVisible, setPipelineVisible] = useState(0)
  const [summaryState, setSummaryState] = useState<SummaryState>({ status: 'idle' })
  const [results, setResults] = useState<ScoredResource[]>([])
  const [showOutput, setShowOutput] = useState(false)
  const abortRef = useRef(false)

  const toggleNeed = (n: Need) => {
    setNeeds((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n]))
  }

  async function runSubmit(e: FormEvent) {
    e.preventDefault()
    if (needs.length === 0) {
      window.alert('Select at least one type of need (shelter, food, medical, or transport).')
      return
    }

    abortRef.current = false
    const area = AREAS.find((a) => a.id === areaId)!
    const extras = parseMessageExtras(message)

    setRunning(true)
    setShowOutput(false)
    setSummaryState({ status: 'idle' })
    setResults([])
    setPipelineVisible(0)
    setPipelineActive(-1)

    for (let i = 0; i < PIPELINE_STEPS.length; i++) {
      if (abortRef.current) break
      setPipelineVisible(i + 1)
      setPipelineActive(i)
      await delay(380)
    }

    if (abortRef.current) {
      setRunning(false)
      return
    }

    const allScored = scoreAllResources(RESOURCES, area.lat, area.lng, needs, scenario, extras)
    const matched = allScored.slice(0, 8)
    const contacts = allScored.filter((r) => r.kind === 'contact').slice(0, 2)

    setResults(matched)
    setShowOutput(true)
    setSummaryState({ status: 'loading', provider })
    setPipelineActive(-1)
    setRunning(false)

    const payload = {
      areaLabel: area.label,
      scenario,
      needs,
      userMessage: message,
      extras,
      provider,
      matches: matchesToPayload(matched),
    }

    const result = await requestGeminiSummary(payload)
    if (result) {
      setSummaryState({ status: 'ai', text: result.summary, source: result.source, model: result.model })
    } else {
      setSummaryState({
        status: 'template',
        html: buildSummaryHtml({
          areaLabel: area.label,
          scenario,
          needs,
          top: matched,
          contacts,
          extras,
        }),
      })
    }
  }

  return (
    <div className="matcher-grid">
      <div className="card matcher-card">
        <form onSubmit={runSubmit}>
          <label className="field-label" htmlFor="area">
            Your area (demo regions)
          </label>
          <select
            id="area"
            className="field-input"
            value={areaId}
            onChange={(e) => setAreaId(e.target.value)}
            required
          >
            {AREAS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>

          <label className="field-label" htmlFor="scenario">
            Emergency type
          </label>
          <select
            id="scenario"
            className="field-input"
            value={scenario}
            onChange={(e) => setScenario(e.target.value as Scenario)}
          >
            {SCENARIOS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          <span className="field-label">What do you need?</span>
          <div className="need-grid">
            {NEED_OPTIONS.map(({ value, label }) => (
              <label key={value} className={`need-chip ${needs.includes(value) ? 'checked' : ''}`}>
                <input
                  type="checkbox"
                  checked={needs.includes(value)}
                  onChange={() => toggleNeed(value)}
                />
                {label}
              </label>
            ))}
          </div>

          <label className="field-label" htmlFor="message">
            Describe your situation (optional)
          </label>
          <textarea
            id="message"
            className="field-input"
            placeholder="Example: Elderly parent, wheelchair — need shelter away from the river."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
          />

          <span className="field-label">AI provider</span>
          <div className="provider-toggle">
            {(['gemini', 'ollama'] as AiProvider[]).map((p) => (
              <label key={p} className={`provider-chip ${provider === p ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="provider"
                  value={p}
                  checked={provider === p}
                  onChange={() => setProvider(p)}
                />
                {p === 'gemini' ? 'Gemini (cloud)' : 'Ollama (local)'}
              </label>
            ))}
          </div>

          <button type="submit" className="btn-primary" disabled={running}>
            {running ? 'Matching…' : 'Find nearby resources'}
          </button>
          <p className="demo-note">
            {provider === 'gemini'
              ? <>Gemini requires <code>GEMINI_API_KEY</code> in <code>.env</code> and the dev server running.</>
              : <>Ollama requires <code>ollama pull gemma3:4b</code> and Ollama running locally.</>
            }
          </p>
        </form>
      </div>

      <div className="card matcher-card">
        <span className="field-label">Simulated MCP tool calls</span>
        <div className="pipeline" aria-live="polite">
          {PIPELINE_STEPS.slice(0, pipelineVisible).map((step, i) => {
            const isLast = i === pipelineVisible - 1
            const active = running && isLast && pipelineActive === i
            const cls = active ? 'active' : 'done'
            return (
              <div key={`${step}-${i}`} className={`pipeline-step ${cls}`}>
                → {step}
                {active ? ' …' : ' ✓'}
              </div>
            )
          })}
        </div>

        {showOutput && (
          <div className="matcher-output">
            <div className="ai-summary">
              <div className="ai-summary-head">
                <h3>
                  {summaryState.status === 'template' ? 'Summary (offline template)' : 'AI summary'}
                </h3>
                {summaryState.status === 'ai' && summaryState.model && (
                  <span className={`ai-badge ${summaryState.source}`}>
                    {summaryState.source === 'gemini' ? 'Gemini' : 'Ollama'} · {summaryState.model}
                  </span>
                )}
              </div>
              {summaryState.status === 'loading' && (
                <p className="summary-loading">
                  Calling {summaryState.provider === 'gemini' ? 'Gemini' : 'Ollama'} with your matches…
                </p>
              )}
              {summaryState.status === 'ai' && (
                <div className="ai-plain">{summaryState.text}</div>
              )}
              {summaryState.status === 'template' && (
                <p dangerouslySetInnerHTML={{ __html: summaryState.html }} />
              )}
            </div>
            <div className="results-block">
              <h3>Ranked matches (demo)</h3>
              {results.map((r) => (
                <article key={`${r.kind}-${r.name}-${r.phone}`} className="result-card">
                  <div className="result-head">
                    <div>
                      <span className={`kind-tag ${r.kind === 'contact' ? 'contact' : ''}`}>{kindLabel(r.kind)}</span>
                      <strong className="result-name">{r.name}</strong>
                    </div>
                    <span className="distance">{r.km.toFixed(1)} km</span>
                  </div>
                  <div className="result-meta">
                    <span>{r.phone}</span>
                    <span>{r.open ? 'Open' : 'Closed'}</span>
                    <span>{r.capacity}</span>
                  </div>
                  <p className="result-extras">{r.extras}</p>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
