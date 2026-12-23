import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Company } from '../types/company'

export const MAX_COMPARE = 3

interface CompareContextValue {
  items: Company[]
  isSelected: (id: string) => boolean
  toggleCompany: (company: Company) => void
  removeCompany: (id: string) => void
  clearAll: () => void
  isOpen: boolean
  setIsOpen: (open: boolean) => void
}

const CompareContext = createContext<CompareContextValue | null>(null)

export function CompareProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Company[]>([])
  const [isOpen, setIsOpen] = useState(false)

  function isSelected(id: string) {
    return items.some((c) => c.id === id)
  }

  function toggleCompany(company: Company) {
    setItems((prev) => {
      if (prev.some((c) => c.id === company.id)) {
        const next = prev.filter((c) => c.id !== company.id)
        if (next.length === 0) setIsOpen(false)
        return next
      }
      if (prev.length >= MAX_COMPARE) return prev
      return [...prev, company]
    })
  }

  function removeCompany(id: string) {
    setItems((prev) => {
      const next = prev.filter((c) => c.id !== id)
      if (next.length === 0) setIsOpen(false)
      return next
    })
  }

  function clearAll() {
    setItems([])
    setIsOpen(false)
  }

  return (
    <CompareContext.Provider
      value={{
        items,
        isSelected,
        toggleCompany,
        removeCompany,
        clearAll,
        isOpen,
        setIsOpen,
      }}
    >
      {children}
    </CompareContext.Provider>
  )
}

export function useCompare() {
  const ctx = useContext(CompareContext)
  if (!ctx) {
    throw new Error('useCompare must be used inside CompareProvider')
  }
  return ctx
}

/**
 * Returns true when at least two values in the row differ.
 */
export function hasRowDifference(values: string[]): boolean {
  if (values.length < 2) return false
  return new Set(values).size > 1
}
