import type {
  CompanySearchResult,
  DirectorSearchResult,
} from '../types/company'

export type StatusFilter = 'all' | 'active' | 'inactive'
export type EntityCategoryFilter = 'all' | 'company' | 'llp'
export type CompanySortOption =
  | 'relevance'
  | 'name-asc'
  | 'name-desc'
  | 'date-desc'
  | 'date-asc'
  | 'capital-desc'
  | 'capital-asc'

export interface CompanyFilterOptions {
  status: StatusFilter
  within: string
  state: string
  entityCategory: EntityCategoryFilter
  sort: CompanySortOption
}

export const PAGE_SIZE = 25

export function filterAndSortCompanies(
  items: CompanySearchResult[],
  options: CompanyFilterOptions,
): CompanySearchResult[] {
  const within = options.within.trim().toLowerCase()

  const filtered = items.filter(({ company }) => {
    if (options.status === 'active' && company.status !== 'Active') {
      return false
    }
    if (options.status === 'inactive' && company.status === 'Active') {
      return false
    }
    if (options.state && options.state !== 'all' && company.state !== options.state) {
      return false
    }
    if (options.entityCategory === 'llp' && company.type !== 'LLP') {
      return false
    }
    if (options.entityCategory === 'company' && company.type === 'LLP') {
      return false
    }
    if (within) {
      const hay = `${company.name} ${company.cin} ${company.state} ${company.type}`.toLowerCase()
      if (!hay.includes(within)) return false
    }
    return true
  })

  const sorted = [...filtered]
  switch (options.sort) {
    case 'name-asc':
      sorted.sort((a, b) => a.company.name.localeCompare(b.company.name))
      break
    case 'name-desc':
      sorted.sort((a, b) => b.company.name.localeCompare(a.company.name))
      break
    case 'date-desc':
      sorted.sort((a, b) =>
        b.company.incorporationDate.localeCompare(a.company.incorporationDate),
      )
      break
    case 'date-asc':
      sorted.sort((a, b) =>
        a.company.incorporationDate.localeCompare(b.company.incorporationDate),
      )
      break
    case 'capital-desc':
      sorted.sort((a, b) => b.company.paidUpCapital - a.company.paidUpCapital)
      break
    case 'capital-asc':
      sorted.sort((a, b) => a.company.paidUpCapital - b.company.paidUpCapital)
      break
    case 'relevance':
    default:
      // Keep original search rank ordering
      break
  }

  return sorted
}

export function filterAndSortDirectors(
  items: DirectorSearchResult[],
  options: { status: StatusFilter; within: string; state: string },
): DirectorSearchResult[] {
  const within = options.within.trim().toLowerCase()

  return items.filter(({ director, companies }) => {
    if (options.status === 'active' && director.status !== 'Approved') {
      return false
    }
    if (options.status === 'inactive' && director.status === 'Approved') {
      return false
    }
    if (
      options.state &&
      options.state !== 'all' &&
      !companies.some((c) => c.state === options.state)
    ) {
      return false
    }
    if (within) {
      const companyNames = companies.map((c) => c.name).join(' ')
      const hay = `${director.name} ${director.din} ${companyNames}`.toLowerCase()
      if (!hay.includes(within)) return false
    }
    return true
  })
}

export function paginateItems<T>(
  items: T[],
  page: number,
  pageSize = PAGE_SIZE,
): {
  items: T[]
  currentPage: number
  totalPages: number
  totalItems: number
} {
  const totalItems = items.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const currentPage = Math.min(Math.max(1, page), totalPages)
  const start = (currentPage - 1) * pageSize
  return {
    items: items.slice(start, start + pageSize),
    currentPage,
    totalPages,
    totalItems,
  }
}
