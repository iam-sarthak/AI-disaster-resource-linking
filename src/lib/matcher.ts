import type { MessageExtras, Need, Resource, Scenario, ScoredResource } from '../types'

const NEED_MAP: Record<Need, Resource['kind']> = {
  shelter: 'shelter',
  food: 'food',
  medical: 'hospital',
  transport: 'volunteer',
}

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function parseMessageExtras(text: string): MessageExtras {
  const t = text.toLowerCase()
  return {
    wheelchair: /wheelchair|accessible|ramp/i.test(t),
    pet: /pet|dog|cat/i.test(t),
    senior: /elder|senior|parent/i.test(t),
  }
}

function scoreResource(
  res: Resource,
  userLat: number,
  userLng: number,
  needs: Need[],
  scenario: Scenario,
  extras: MessageExtras,
): { km: number; score: number } {
  const km = haversineKm(userLat, userLng, res.lat, res.lng)
  const distScore = 100 / (1 + km)
  const scenarioOk = res.scenarios.includes(scenario) ? 18 : 0
  let needMatch = 0
  for (const n of needs) {
    if (NEED_MAP[n] === res.kind) needMatch += 35
  }
  if (needs.includes('transport') && res.kind === 'volunteer') needMatch += 25
  if (res.kind === 'contact') needMatch += 12
  let bonus = 0
  if (extras.wheelchair && /wheelchair|ramp/i.test(res.extras)) bonus += 12
  if (extras.pet && /pet/i.test(res.extras)) bonus += 12
  if (extras.senior && res.kind === 'shelter') bonus += 6
  return { km, score: distScore + scenarioOk + needMatch + bonus }
}

export function scoreAllResources(
  resources: Resource[],
  userLat: number,
  userLng: number,
  needs: Need[],
  scenario: Scenario,
  extras: MessageExtras,
): ScoredResource[] {
  return resources
    .map((res) => {
      const { km, score } = scoreResource(res, userLat, userLng, needs, scenario, extras)
      return { ...res, km, score }
    })
    .sort((a, b) => b.score - a.score)
}

export function matchResources(
  resources: Resource[],
  userLat: number,
  userLng: number,
  needs: Need[],
  scenario: Scenario,
  extras: MessageExtras,
  limit = 8,
): ScoredResource[] {
  return scoreAllResources(resources, userLat, userLng, needs, scenario, extras).slice(0, limit)
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export interface SummaryInput {
  areaLabel: string
  scenario: Scenario
  needs: Need[]
  top: ScoredResource[]
  contacts: ScoredResource[]
  extras: MessageExtras
}

/** Returns HTML-safe snippet for trusted template strings only (area from our list; needs validated). */
export function buildSummaryHtml(input: SummaryInput): string {
  const { areaLabel, scenario, needs, top, contacts, extras } = input
  const scenarioLabel =
    { flood: 'flooding', earthquake: 'seismic activity', heatwave: 'extreme heat', other: 'this emergency' }[
      scenario
    ] ?? scenario
  const needPhrase =
    needs.length === 0
      ? 'general assistance'
      : needs
          .map((n) =>
            (
              {
                shelter: 'shelter',
                food: 'food and water',
                medical: 'medical care',
                transport: 'transport',
              } as const
            )[n],
          )
          .join(', ')

  const shelter = top.find((r) => r.kind === 'shelter')
  const food = top.find((r) => r.kind === 'food')
  const hospital = top.find((r) => r.kind === 'hospital')
  const vol = top.find((r) => r.kind === 'volunteer')

  const parts: string[] = []
  parts.push(
    `For <strong>${escapeHtml(areaLabel)}</strong> during <strong>${escapeHtml(
      scenarioLabel,
    )}</strong>, your stated needs (<em>${escapeHtml(needPhrase)}</em>) were matched against open shelters, kitchens, hospitals, volunteers, and official contacts.`,
  )
  if (extras.wheelchair || extras.pet || extras.senior) {
    const hints = [extras.wheelchair ? 'wheelchair/access' : null, extras.pet ? 'pets' : null, extras.senior ? 'seniors' : null]
      .filter(Boolean)
      .join(', ')
    parts.push(`Accessibility hints were applied: ${escapeHtml(hints)}.`)
  }
  const picks: string[] = []
  if (shelter)
    picks.push(
      `nearest suitable shelter <strong>${escapeHtml(shelter.name)}</strong> (~${shelter.km.toFixed(1)} km)`,
    )
  if (food) picks.push(`food/water at <strong>${escapeHtml(food.name)}</strong>`)
  if (hospital && needs.includes('medical'))
    picks.push(`medical triage at <strong>${escapeHtml(hospital.name)}</strong>`)
  if (vol && needs.includes('transport')) picks.push('a volunteer contact for transport in your zone')
  if (picks.length) parts.push(`Top picks include ${picks.join('; ')}.`)
  if (contacts.length) {
    parts.push(
      `Official lines: <strong>${escapeHtml(contacts.map((c) => c.phone).join(' · '))}</strong>.`,
    )
  }
  parts.push(
    `<span style="opacity:0.85">Demo only — verify all addresses and hours with authorities before travel.</span>`,
  )
  return parts.join(' ')
}
