import { describe, expect, it } from 'vitest'
import { hasRowDifference } from '../../context/CompareContext'
import { getCompaniesByDirectorDin, getCompanyById } from '../data'
import {
  filterAndSortCompanies,
  PAGE_SIZE,
  paginateItems,
} from '../resultsFilter'
import { searchCompaniesSync } from '../search'

describe('Pagination and combined filters', () => {
  it('paginates "reli" results (25 per page) with no duplicates or missing items', () => {
    const all = searchCompaniesSync('reli').results
    expect(all.length).toBeGreaterThanOrEqual(30)

    const p1 = paginateItems(all, 1, PAGE_SIZE)
    const p2 = paginateItems(all, 2, PAGE_SIZE)

    expect(p1.items).toHaveLength(25)
    expect(p2.items).toHaveLength(all.length - 25)
    expect(p1.totalPages).toBe(2)

    const combinedIds = [...p1.items, ...p2.items].map((r) => r.company.id)
    expect(combinedIds).toHaveLength(all.length)
    expect(new Set(combinedIds).size).toBe(all.length)
  })

  it('combines status, within, state, entityCategory, and sort filters correctly', () => {
    const all = searchCompaniesSync('reli').results
    const filtered = filterAndSortCompanies(all, {
      status: 'active',
      within: 'reliance',
      state: 'Maharashtra',
      entityCategory: 'company',
      sort: 'capital-desc',
    })

    expect(filtered.length).toBeGreaterThan(0)
    for (const { company } of filtered) {
      expect(company.status).toBe('Active')
      expect(company.name.toLowerCase()).toContain('reliance')
      expect(company.state).toBe('Maharashtra')
      expect(company.type).not.toBe('LLP')
    }

    for (let i = 1; i < filtered.length; i++) {
      expect(filtered[i - 1].company.paidUpCapital).toBeGreaterThanOrEqual(
        filtered[i].company.paidUpCapital,
      )
    }
  })

  it('filters LLP vs Company cleanly', () => {
    const all = searchCompaniesSync('reli').results
    const llps = filterAndSortCompanies(all, {
      status: 'all',
      within: '',
      state: 'all',
      entityCategory: 'llp',
      sort: 'relevance',
    })
    expect(llps.length).toBeGreaterThan(0)
    expect(llps.every((r) => r.company.type === 'LLP')).toBe(true)
  })
})

describe('Detail page data lookups', () => {
  it('returns undefined for an unknown company id', () => {
    expect(getCompanyById('does-not-exist-999')).toBeUndefined()
  })

  it('returns all boards for a director DIN', () => {
    const { director, companies } = getCompaniesByDirectorDin('03287473')
    expect(director?.name).toBe('Bhavish Aggarwal')
    expect(companies.length).toBeGreaterThanOrEqual(2)
  })
})

describe('Compare diff helper', () => {
  it('detects differing values when >= 2 companies are compared', () => {
    expect(hasRowDifference(['Active'])).toBe(false)
    expect(hasRowDifference(['Active', 'Active'])).toBe(false)
    expect(hasRowDifference(['Active', 'Strike Off'])).toBe(true)
    expect(hasRowDifference(['Maharashtra', 'Maharashtra', 'Karnataka'])).toBe(
      true,
    )
  })
})
