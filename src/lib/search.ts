import { COMPANIES } from './data'
import type {
  Company,
  CompanySearchResult,
  Director,
  DirectorSearchResult,
  MatchRank,
  SearchResponse,
} from '../types/company'

export function normalizeQuery(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ')
}

/**
 * Ranks a case-insensitive text match:
 * 1 = prefix match
 * 2 = word-start match (after whitespace)
 * 3 = substring anywhere
 * null = no match
 */
export function getTextMatchRank(text: string, query: string): MatchRank | null {
  const lowerText = text.toLowerCase()
  const lowerQuery = query.toLowerCase()

  if (!lowerQuery) return null
  if (lowerText.startsWith(lowerQuery)) return 1

  const words = lowerText.split(/\s+/)
  for (let i = 1; i < words.length; i++) {
    if (words[i].startsWith(lowerQuery)) return 2
  }

  if (lowerText.includes(lowerQuery)) return 3
  return null
}

function getExactIdentifierMatchType(
  company: Company,
  upperQuery: string,
): 'cin' | 'llpin' | 'pan' | 'gstin' | null {
  if (company.cin.toUpperCase() === upperQuery) {
    return company.type === 'LLP' ? 'llpin' : 'cin'
  }
  if (company.pan.toUpperCase() === upperQuery) return 'pan'
  if (company.gstin.toUpperCase() === upperQuery) return 'gstin'
  return null
}

export function searchCompaniesSync(
  rawQuery: string,
): SearchResponse<CompanySearchResult> {
  const query = normalizeQuery(rawQuery)
  if (query.length < 2) {
    return { query, results: [], total: 0, exactIdentifierMatch: false }
  }

  const upperQuery = query.toUpperCase()

  // 1. Check exact identifier match first (CIN, LLPIN, PAN, GSTIN)
  for (const company of COMPANIES) {
    const matchedBy = getExactIdentifierMatchType(company, upperQuery)
    if (matchedBy) {
      return {
        query,
        results: [{ company, rank: 1, matchedBy }],
        total: 1,
        exactIdentifierMatch: true,
      }
    }
  }

  // 2. Partial name match ranked: prefix (1) -> word-start (2) -> anywhere (3)
  const matches: CompanySearchResult[] = []
  for (const company of COMPANIES) {
    const rank = getTextMatchRank(company.name, query)
    if (rank !== null) {
      matches.push({ company, rank, matchedBy: 'name' })
    }
  }

  matches.sort((a, b) => {
    if (a.rank !== b.rank) return a.rank - b.rank
    return a.company.name.localeCompare(b.company.name)
  })

  return {
    query,
    results: matches,
    total: matches.length,
    exactIdentifierMatch: false,
  }
}

export function searchDirectorsSync(
  rawQuery: string,
): SearchResponse<DirectorSearchResult> {
  const query = normalizeQuery(rawQuery)
  if (query.length < 2) {
    return { query, results: [], total: 0, exactIdentifierMatch: false }
  }

  // Group unique directors by DIN with their associated companies
  const directorMap = new Map<
    string,
    { director: Director; companies: Company[] }
  >()
  for (const company of COMPANIES) {
    for (const director of company.directors) {
      const existing = directorMap.get(director.din)
      if (existing) {
        existing.companies.push(company)
      } else {
        directorMap.set(director.din, { director, companies: [company] })
      }
    }
  }

  const matches: DirectorSearchResult[] = []
  for (const { director, companies } of directorMap.values()) {
    if (director.din === query) {
      matches.push({ director, companies, rank: 1, matchedBy: 'din' })
      continue
    }
    const rank = getTextMatchRank(director.name, query)
    if (rank !== null) {
      matches.push({ director, companies, rank, matchedBy: 'name' })
    }
  }

  matches.sort((a, b) => {
    if (a.rank !== b.rank) return a.rank - b.rank
    return a.director.name.localeCompare(b.director.name)
  })

  return {
    query,
    results: matches,
    total: matches.length,
    exactIdentifierMatch:
      matches.length === 1 && matches[0].matchedBy === 'din',
  }
}

function getDefaultDelayMs(): number {
  return 300 + Math.floor(Math.random() * 201) // 300–500 ms
}

export async function searchCompanies(
  rawQuery: string,
  options?: { delayMs?: number },
): Promise<SearchResponse<CompanySearchResult>> {
  const delay = options?.delayMs ?? getDefaultDelayMs()
  await new Promise((resolve) => setTimeout(resolve, delay))
  return searchCompaniesSync(rawQuery)
}

export async function searchDirectors(
  rawQuery: string,
  options?: { delayMs?: number },
): Promise<SearchResponse<DirectorSearchResult>> {
  const delay = options?.delayMs ?? getDefaultDelayMs()
  await new Promise((resolve) => setTimeout(resolve, delay))
  return searchDirectorsSync(rawQuery)
}
