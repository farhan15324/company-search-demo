import rawCompanies from '../data/companies.json'
import type { Company, Director } from '../types/company'

export const COMPANIES: Company[] = rawCompanies as Company[]

export const STATE_ROC_CODES: Record<string, string> = {
  Maharashtra: 'MH',
  Karnataka: 'KA',
  Delhi: 'DL',
  Gujarat: 'GJ',
  'Tamil Nadu': 'TN',
  Telangana: 'TS',
  'West Bengal': 'WB',
  'Uttar Pradesh': 'UP',
  Rajasthan: 'RJ',
  Haryana: 'HR',
}

export const STATE_GST_CODES: Record<string, string> = {
  Maharashtra: '27',
  Karnataka: '29',
  Delhi: '07',
  Gujarat: '24',
  'Tamil Nadu': '33',
  Telangana: '36',
  'West Bengal': '19',
  'Uttar Pradesh': '09',
  Rajasthan: '08',
  Haryana: '06',
}

export function getCompanyById(id: string): Company | undefined {
  return COMPANIES.find((c) => c.id === id)
}

export function getCompanyByIdentifier(identifier: string): Company | undefined {
  const upper = identifier.trim().toUpperCase()
  return COMPANIES.find(
    (c) =>
      c.cin.toUpperCase() === upper ||
      c.pan.toUpperCase() === upper ||
      c.gstin.toUpperCase() === upper,
  )
}

export function getCompaniesByDirectorDin(din: string): {
  director: Director | undefined
  companies: Company[]
} {
  const cleanDin = din.trim()
  const companies = COMPANIES.filter((c) =>
    c.directors.some((d) => d.din === cleanDin),
  )
  const director = companies[0]?.directors.find((d) => d.din === cleanDin)
  return { director, companies }
}
