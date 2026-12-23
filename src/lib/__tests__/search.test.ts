import { describe, expect, it } from 'vitest'
import { COMPANIES, STATE_GST_CODES, STATE_ROC_CODES } from '../data'
import {
  getTextMatchRank,
  normalizeQuery,
  searchCompanies,
  searchCompaniesSync,
  searchDirectors,
  searchDirectorsSync,
} from '../search'

describe('Dataset integrity', () => {
  it('contains exactly 100 companies and LLPs', () => {
    expect(COMPANIES).toHaveLength(100)
  })

  it('has at least 30 names matching "reli" (case-insensitive)', () => {
    const reliMatches = COMPANIES.filter((c) =>
      c.name.toLowerCase().includes('reli'),
    )
    expect(reliMatches.length).toBeGreaterThanOrEqual(30)
  })

  it('includes Reliance Industries Limited and ANI Technologies Private Limited as Active', () => {
    const reliance = COMPANIES.find(
      (c) => c.name === 'Reliance Industries Limited',
    )
    const ani = COMPANIES.find(
      (c) => c.name === 'ANI Technologies Private Limited',
    )
    expect(reliance).toBeDefined()
    expect(reliance?.status).toBe('Active')
    expect(ani).toBeDefined()
    expect(ani?.status).toBe('Active')

    const bhavish = ani?.directors.find((d) => d.name === 'Bhavish Aggarwal')
    expect(bhavish).toBeDefined()
    expect(bhavish?.status).toBe('Approved')
    expect(bhavish?.din).toMatch(/^\d{8}$/)
  })

  it('has directors sitting on multiple boards', () => {
    const boardCounts = new Map<string, number>()
    for (const c of COMPANIES) {
      for (const d of c.directors) {
        boardCounts.set(d.din, (boardCounts.get(d.din) ?? 0) + 1)
      }
    }
    const multiBoard = [...boardCounts.values()].filter((count) => count > 1)
    expect(multiBoard.length).toBeGreaterThan(5)
  })

  it('validates CIN, LLPIN, PAN, GSTIN, state, and year consistency for all 100 entries', () => {
    for (const c of COMPANIES) {
      // PAN: 5 letters + 4 digits + 1 letter
      expect(c.pan).toMatch(/^[A-Z]{5}\d{4}[A-Z]$/)

      // GSTIN: 15 chars = 2-digit state code + PAN + 1 + Z + checksum
      expect(c.gstin).toHaveLength(15)
      expect(c.gstin.slice(0, 2)).toBe(STATE_GST_CODES[c.state])
      expect(c.gstin.slice(2, 12)).toBe(c.pan)

      const year = c.incorporationDate.slice(0, 4)
      if (c.type === 'LLP') {
        expect(c.cin).toMatch(/^[A-Z]{3}-\d{4}$/)
      } else {
        expect(c.cin).toHaveLength(21)
        expect(c.cin).toMatch(/^[LU]\d{5}[A-Z]{2}\d{4}(PTC|PLC|OPC)\d{6}$/)
        // State ROC code in CIN (chars 6..8) must match state
        expect(c.cin.slice(6, 8)).toBe(STATE_ROC_CODES[c.state])
        // Year in CIN (chars 8..12) must match incorporationDate year
        expect(c.cin.slice(8, 12)).toBe(year)
      }

      for (const d of c.directors) {
        expect(d.din).toMatch(/^\d{8}$/)
      }
    }
  })
})

describe('Query normalization and text ranking', () => {
  it('normalizes extra spaces', () => {
    expect(normalizeQuery('   reli   industries   ')).toBe('reli industries')
  })

  it('ranks prefix (1) before word-start (2) before anywhere (3)', () => {
    expect(getTextMatchRank('Reliance Industries', 'reli')).toBe(1)
    expect(getTextMatchRank('Apex Reliant Freight', 'reli')).toBe(2)
    expect(getTextMatchRank('Aurelia Tech Solutions', 'reli')).toBe(3)
    expect(getTextMatchRank('Infosys Limited', 'reli')).toBeNull()
  })

  it('requires at least 2 characters', () => {
    expect(searchCompaniesSync('r').total).toBe(0)
    expect(searchCompaniesSync('  r  ').total).toBe(0)
    expect(searchDirectorsSync('b').total).toBe(0)
  })

  it('orders company search results by rank: prefix -> word-start -> anywhere', () => {
    const res = searchCompaniesSync('  reli ')
    expect(res.total).toBeGreaterThanOrEqual(30)
    expect(res.exactIdentifierMatch).toBe(false)

    const ranks = res.results.map((r) => r.rank)
    expect(ranks).toContain(1)
    expect(ranks).toContain(2)
    expect(ranks).toContain(3)

    // Verify monotonic non-decreasing rank order
    for (let i = 1; i < ranks.length; i++) {
      expect(ranks[i]).toBeGreaterThanOrEqual(ranks[i - 1])
    }
  })

  it('orders director search results by rank: prefix -> word-start -> anywhere', () => {
    // "al" -> "Aloknath Mishra" (1), "Ghazal Alagh" (2), "Sneha Kulkarni" / "Rohan Malhotra" (3)
    const res = searchDirectorsSync('al')
    const ranks = res.results.map((r) => r.rank)
    expect(ranks).toContain(1)
    expect(ranks).toContain(2)
    expect(ranks).toContain(3)
    for (let i = 1; i < ranks.length; i++) {
      expect(ranks[i]).toBeGreaterThanOrEqual(ranks[i - 1])
    }
  })
})

describe('Identifier exact-match rules', () => {
  const sampleCompany = COMPANIES.find((c) => c.type !== 'LLP')!
  const sampleLlp = COMPANIES.find((c) => c.type === 'LLP')!

  it('matches exact CIN, LLPIN, PAN, and GSTIN (case-insensitive)', () => {
    const cinRes = searchCompaniesSync(sampleCompany.cin.toLowerCase())
    expect(cinRes.exactIdentifierMatch).toBe(true)
    expect(cinRes.total).toBe(1)
    expect(cinRes.results[0].company.id).toBe(sampleCompany.id)
    expect(cinRes.results[0].matchedBy).toBe('cin')

    const llpRes = searchCompaniesSync(sampleLlp.cin.toLowerCase())
    expect(llpRes.exactIdentifierMatch).toBe(true)
    expect(llpRes.total).toBe(1)
    expect(llpRes.results[0].company.id).toBe(sampleLlp.id)
    expect(llpRes.results[0].matchedBy).toBe('llpin')

    const panRes = searchCompaniesSync(sampleCompany.pan.toLowerCase())
    expect(panRes.exactIdentifierMatch).toBe(true)
    expect(panRes.total).toBe(1)
    expect(panRes.results[0].matchedBy).toBe('pan')

    const gstRes = searchCompaniesSync(sampleCompany.gstin.toLowerCase())
    expect(gstRes.exactIdentifierMatch).toBe(true)
    expect(gstRes.total).toBe(1)
    expect(gstRes.results[0].matchedBy).toBe('gstin')
  })

  it('returns no match for partial CIN, LLPIN, PAN, or GSTIN', () => {
    expect(searchCompaniesSync(sampleCompany.cin.slice(0, 10)).total).toBe(0)
    expect(searchCompaniesSync(sampleLlp.cin.slice(0, 5)).total).toBe(0)
    expect(searchCompaniesSync(sampleCompany.pan.slice(0, 6)).total).toBe(0)
    expect(searchCompaniesSync(sampleCompany.gstin.slice(0, 8)).total).toBe(0)
  })

  it('matches exact 8-digit DIN in director search and rejects partial DIN', () => {
    const res = searchDirectorsSync('03287473')
    expect(res.total).toBe(1)
    expect(res.exactIdentifierMatch).toBe(true)
    expect(res.results[0].director.name).toBe('Bhavish Aggarwal')
    expect(res.results[0].companies.length).toBeGreaterThanOrEqual(2)

    expect(searchDirectorsSync('0328').total).toBe(0)
  })
})

describe('Async search API', () => {
  it('resolves asynchronously with default 300-500ms delay', async () => {
    const start = Date.now()
    const res = await searchCompanies('Reliance')
    const elapsed = Date.now() - start

    expect(elapsed).toBeGreaterThanOrEqual(280)
    expect(res.total).toBeGreaterThan(0)
    expect(res.results[0].rank).toBe(1)
    expect(
      res.results.some((r) => r.company.name === 'Reliance Industries Limited'),
    ).toBe(true)
  })

  it('resolves director search asynchronously', async () => {
    const res = await searchDirectors('Bhavish', { delayMs: 50 })
    expect(res.total).toBe(1)
    expect(res.results[0].director.name).toBe('Bhavish Aggarwal')
  })
})
