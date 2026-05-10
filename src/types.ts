export type Scenario = 'flood' | 'earthquake' | 'heatwave' | 'other'

export type Need = 'shelter' | 'food' | 'medical' | 'transport'

export type ResourceKind = 'shelter' | 'food' | 'hospital' | 'volunteer' | 'contact'

export interface Area {
  id: string
  label: string
  lat: number
  lng: number
}

export interface Resource {
  kind: ResourceKind
  name: string
  lat: number
  lng: number
  phone: string
  open: boolean
  capacity: string
  extras: string
  scenarios: Scenario[]
}

export interface ScoredResource extends Resource {
  km: number
  score: number
}

export interface MessageExtras {
  wheelchair: boolean
  pet: boolean
  senior: boolean
}
