import type { SearchType } from '../types/company'

export interface RecentSearch {
  query: string
  type: SearchType
}

const STORAGE_KEY = 'company_search_recent_v1'
const MAX_RECENT = 5

export function getRecentSearches(): RecentSearch[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(
        (item): item is RecentSearch =>
          typeof item?.query === 'string' &&
          (item?.type === 'companies' || item?.type === 'directors'),
      )
      .slice(0, MAX_RECENT)
  } catch {
    return []
  }
}

export function addRecentSearch(entry: RecentSearch): RecentSearch[] {
  const trimmed = entry.query.trim().replace(/\s+/g, ' ')
  if (trimmed.length < 2) return getRecentSearches()

  const existing = getRecentSearches().filter(
    (item) =>
      !(
        item.query.toLowerCase() === trimmed.toLowerCase() &&
        item.type === entry.type
      ),
  )
  const next = [{ query: trimmed, type: entry.type }, ...existing].slice(
    0,
    MAX_RECENT,
  )
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage quota errors
  }
  return next
}

export function removeRecentSearch(entry: RecentSearch): RecentSearch[] {
  const next = getRecentSearches().filter(
    (item) =>
      !(
        item.query.toLowerCase() === entry.query.toLowerCase() &&
        item.type === entry.type
      ),
  )
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage quota errors
  }
  return next
}
