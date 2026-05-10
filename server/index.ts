/**
 * Local API for AI summary — keeps API keys off the client.
 * Supports Gemini (cloud) and Ollama (local). Gemini is used when GEMINI_API_KEY
 * is set; Ollama is used otherwise (set OLLAMA_MODEL, e.g. "gemma3:4b").
 * Run via `npm run dev` (starts Vite + this server).
 */
import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { GoogleGenerativeAI } from '@google/generative-ai'

const PORT = Number(process.env.PORT) || 8787
const GEMINI_MODEL = process.env.GEMINI_MODEL ?? 'gemini-2.0-flash'
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434'
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? 'gemma3:4b'

type MatchDTO = {
  kind: string
  name: string
  km: number
  phone: string
  capacity: string
  extras: string
  open: boolean
}

type Body = {
  areaLabel: string
  scenario: string
  needs: string[]
  userMessage: string
  extras: { wheelchair: boolean; pet: boolean; senior: boolean }
  matches: MatchDTO[]
  provider?: 'gemini' | 'ollama'
}

function buildPrompt(input: Body): string {
  const extrasNote = [
    input.extras.wheelchair ? 'User indicated wheelchair / accessibility needs.' : null,
    input.extras.pet ? 'User indicated pets.' : null,
    input.extras.senior ? 'User indicated seniors / elderly.' : null,
  ]
    .filter(Boolean)
    .join(' ')

  return `You help coordinate disaster relief. Write a concise, calm summary (3–6 short paragraphs max) for someone in an emergency.

Rules:
- Use ONLY the facilities and phone numbers listed in the JSON below. Do not invent places or contacts.
- Say clearly this is demo/sample data if anything sounds uncertain.
- Prioritize nearest realistic options and mention calling ahead when possible.
- Include a brief reminder to verify with official emergency lines when relevant.
- Tone: supportive, direct, no panic language.

Context:
- Area: ${input.areaLabel}
- Emergency type: ${input.scenario}
- Stated needs: ${input.needs.join(', ') || 'general'}
- User message (may be empty): ${input.userMessage.trim() || '(none)'}
${extrasNote ? `- Notes: ${extrasNote}` : ''}

Ranked matches (JSON):
${JSON.stringify(input.matches, null, 2)}
`.trim()
}

async function callOllama(prompt: string): Promise<string> {
  const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      messages: [{ role: 'user', content: prompt }],
      stream: false,
      options: { temperature: 0.35, num_predict: 1200 },
    }),
  })
  if (!response.ok) throw new Error(`Ollama returned HTTP ${response.status}`)
  const data = (await response.json()) as { message: { content: string } }
  return data.message.content.trim()
}

const app = express()
app.use(cors({ origin: true }))
app.use(express.json({ limit: '512kb' }))

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    ollamaModel: OLLAMA_MODEL,
    ollamaBaseUrl: OLLAMA_BASE_URL,
  })
})

async function handleGemini(res: express.Response, prompt: string) {
  const geminiKey = process.env.GEMINI_API_KEY
  if (!geminiKey) {
    res.status(503).json({ code: 'NO_KEY', error: 'GEMINI_API_KEY is not set on the server' })
    return
  }
  try {
    const genAI = new GoogleGenerativeAI(geminiKey)
    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL })
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.35, maxOutputTokens: 1200 },
    })
    const summary = result.response.text().trim()
    if (!summary) { res.status(500).json({ code: 'EMPTY', error: 'Model returned empty text' }); return }
    res.json({ summary, source: 'gemini', model: GEMINI_MODEL })
  } catch (err) {
    console.error('[gemini]', err)
    res.status(500).json({ code: 'GEMINI_ERROR', error: err instanceof Error ? err.message : 'Gemini request failed' })
  }
}

async function handleOllama(res: express.Response, prompt: string) {
  try {
    const summary = await callOllama(prompt)
    if (!summary) { res.status(500).json({ code: 'EMPTY', error: 'Model returned empty text' }); return }
    res.json({ summary, source: 'ollama', model: OLLAMA_MODEL })
  } catch (err) {
    console.error('[ollama]', err)
    res.status(503).json({
      code: 'OLLAMA_ERROR',
      error: `Ollama request failed — is it running at ${OLLAMA_BASE_URL} with model ${OLLAMA_MODEL}? (${err instanceof Error ? err.message : err})`,
    })
  }
}

app.post('/api/ai-summary', async (req, res) => {
  const body = req.body as Body
  if (!body?.matches || !Array.isArray(body.matches)) {
    res.status(400).json({ code: 'BAD_REQUEST', error: 'matches array required' })
    return
  }

  const prompt = buildPrompt(body)
  const provider = body.provider ?? (process.env.GEMINI_API_KEY ? 'gemini' : 'ollama')

  if (provider === 'ollama') {
    await handleOllama(res, prompt)
  } else {
    await handleGemini(res, prompt)
  }
})

app.listen(PORT, () => {
  console.log(`[api] listening on http://127.0.0.1:${PORT}`)
})
