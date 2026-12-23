export type EntityStatus = 'Active' | 'Strike Off'

export type EntityType =
  | 'Private Limited'
  | 'Public Limited'
  | 'One Person Company'
  | 'LLP'

export type DirectorStatus = 'Approved' | 'Disqualified'

export interface Director {
  name: string
  din: string // 8-digit string
  status: DirectorStatus
}

export interface Company {
  id: string
  name: string
  cin: string // 21-char CIN for companies, 8-char LLPIN (AAA-1234) for LLPs
  pan: string // 10-char PAN (AAAAA1234A)
  gstin: string // 15-char GSTIN (2-digit state + 10-char PAN + 1 + Z + 1)
  directors: Director[]
  status: EntityStatus
  type: EntityType
  state: string
  incorporationDate: string // YYYY-MM-DD
  paidUpCapital: number // INR
}

export type SearchType = 'companies' | 'directors'

export type MatchRank = 1 | 2 | 3 // 1: prefix, 2: word-start, 3: anywhere

export interface CompanySearchResult {
  company: Company
  rank: MatchRank
  matchedBy: 'name' | 'cin' | 'llpin' | 'pan' | 'gstin'
}

export interface DirectorSearchResult {
  director: Director
  companies: Company[]
  rank: MatchRank
  matchedBy: 'name' | 'din'
}

export interface SearchResponse<T> {
  query: string
  results: T[]
  total: number
  exactIdentifierMatch: boolean
}
