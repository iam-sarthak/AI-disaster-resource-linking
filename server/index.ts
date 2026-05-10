/**
 * Local API for Gemini — keeps GEMINI_API_KEY off the client.
 * Run via `npm run dev` (starts Vite + this server). For production, deploy this
 * behind HTTPS or use a serverless function with the same JSON contract.
 */
import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { GoogleGenerativeAI } from '@google/generative-ai'

const PORT = Number(process.env.PORT) || 8787
const MODEL = process.env.GEMINI_MODEL ?? 'gemini-2.0-flash'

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

const app = express()
app.use(cors({ origin: true }))
app.use(express.json({ limit: '512kb' }))

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, geminiConfigured: Boolean(process.env.GEMINI_API_KEY) })
})

app.post('/api/ai-summary', async (req, res) => {
  const key = process.env.GEMINI_API_KEY
  if (!key) {
    res.status(503).json({ code: 'NO_KEY', error: 'GEMINI_API_KEY is not set on the server' })
    return
  }

  const body = req.body as Body
  if (!body?.matches || !Array.isArray(body.matches)) {
    res.status(400).json({ code: 'BAD_REQUEST', error: 'matches array required' })
    return
  }

  try {
    const genAI = new GoogleGenerativeAI(key)
    const model = genAI.getGenerativeModel({ model: MODEL })
    const prompt = buildPrompt(body)
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.35,
        maxOutputTokens: 1200,
      },
    })
    const summary = result.response.text().trim()
    if (!summary) {
      res.status(500).json({ code: 'EMPTY', error: 'Model returned empty text' })
      return
    }
    res.json({ summary, source: 'gemini', model: MODEL })
  } catch (err) {
    console.error('[gemini]', err)
    res.status(500).json({
      code: 'GEMINI_ERROR',
      error: err instanceof Error ? err.message : 'Gemini request failed',
    })
  }
})

app.listen(PORT, () => {
  console.log(`[api] listening on http://127.0.0.1:${PORT}`)
})
