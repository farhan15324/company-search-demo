import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { HighlightMatch } from '../lib/highlight'
import {
  normalizeQuery,
  searchCompanies,
  searchDirectors,
} from '../lib/search'
import type {
  CompanySearchResult,
  DirectorSearchResult,
  SearchType,
} from '../types/company'

interface SearchBoxProps {
  query: string
  searchType: SearchType
  onQueryChange: (next: string) => void
  onSearchTypeChange: (next: SearchType) => void
  onSubmitSearch: (query: string, type: SearchType) => void
  autoFocus?: boolean
  dropdownInline?: boolean
  onNavigate?: () => void
}

const MAX_DROPDOWN_ITEMS = 5
const DEBOUNCE_MS = 200

export function SearchBox({
  query,
  searchType,
  onQueryChange,
  onSearchTypeChange,
  onSubmitSearch,
  autoFocus = false,
  dropdownInline = false,
  onNavigate,
}: SearchBoxProps) {
  const navigate = useNavigate()
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const requestIdRef = useRef(0)
  const listboxId = useId()

  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [companyResults, setCompanyResults] = useState<CompanySearchResult[]>(
    [],
  )
  const [directorResults, setDirectorResults] = useState<
    DirectorSearchResult[]
  >([])
  const [totalResults, setTotalResults] = useState(0)
  const [exactMatch, setExactMatch] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const normalized = normalizeQuery(query)
  const showMinCharHint = query.trim().length > 0 && normalized.length < 2

  const visibleCompanies = companyResults.slice(0, MAX_DROPDOWN_ITEMS)
  const visibleDirectors = directorResults.slice(0, MAX_DROPDOWN_ITEMS)
  const visibleCount =
    searchType === 'companies'
      ? visibleCompanies.length
      : visibleDirectors.length

  // Close on click outside
  useEffect(() => {
    function handleMouseDown(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false)
        setActiveIndex(-1)
      }
    }
    document.addEventListener('mousedown', handleMouseDown)
    return () => document.removeEventListener('mousedown', handleMouseDown)
  }, [])

  // Debounced async search with stale-response guard
  useEffect(() => {
    if (normalized.length < 2) {
      requestIdRef.current += 1
      setIsLoading(false)
      setCompanyResults([])
      setDirectorResults([])
      setTotalResults(0)
      setExactMatch(false)
      setActiveIndex(-1)
      return
    }

    const currentRequestId = ++requestIdRef.current
    setIsLoading(true)
    setActiveIndex(-1)

    const timer = window.setTimeout(async () => {
      try {
        if (searchType === 'companies') {
          const res = await searchCompanies(normalized)
          if (currentRequestId !== requestIdRef.current) return
          setCompanyResults(res.results)
          setDirectorResults([])
          setTotalResults(res.total)
          setExactMatch(res.exactIdentifierMatch)
        } else {
          const res = await searchDirectors(normalized)
          if (currentRequestId !== requestIdRef.current) return
          setDirectorResults(res.results)
          setCompanyResults([])
          setTotalResults(res.total)
          setExactMatch(res.exactIdentifierMatch)
        }
      } finally {
        if (currentRequestId === requestIdRef.current) {
          setIsLoading(false)
        }
      }
    }, DEBOUNCE_MS)

    return () => window.clearTimeout(timer)
  }, [normalized, searchType])

  function handleFullSearch() {
    if (normalized.length < 2) return
    setIsOpen(false)
    setActiveIndex(-1)
    onNavigate?.()
    onSubmitSearch(normalized, searchType)
  }

  function openCompany(id: string) {
    setIsOpen(false)
    setActiveIndex(-1)
    onNavigate?.()
    onSubmitSearch(normalized, searchType)
    navigate(`/company/${id}`)
  }

  function openDirectorResult(res: DirectorSearchResult) {
    setIsOpen(false)
    setActiveIndex(-1)
    onNavigate?.()
    const targetCompany = res.companies[0]
    if (targetCompany) {
      navigate(
        `/company/${targetCompany.id}?director=${encodeURIComponent(res.director.din)}`,
      )
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      setIsOpen(false)
      setActiveIndex(-1)
      return
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (!isOpen && normalized.length >= 2) {
        setIsOpen(true)
      }
      if (visibleCount > 0) {
        setActiveIndex((prev) => (prev + 1) % visibleCount)
      }
      return
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (!isOpen && normalized.length >= 2) {
        setIsOpen(true)
      }
      if (visibleCount > 0) {
        setActiveIndex((prev) => (prev <= 0 ? visibleCount - 1 : prev - 1))
      }
      return
    }

    if (e.key === 'Enter') {
      e.preventDefault()
      if (isOpen && activeIndex >= 0 && activeIndex < visibleCount) {
        if (searchType === 'companies') {
          openCompany(visibleCompanies[activeIndex].company.id)
        } else {
          openDirectorResult(visibleDirectors[activeIndex])
        }
      } else {
        handleFullSearch()
      }
    }
  }

  function handleSwitchOppositeMode() {
    const nextType: SearchType =
      searchType === 'companies' ? 'directors' : 'companies'
    onSearchTypeChange(nextType)
    setIsOpen(true)
    inputRef.current?.focus()
  }

  const showDropdown = isOpen && normalized.length >= 2
  const activeOptionId =
    showDropdown && activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined

  const placeholder =
    searchType === 'companies'
      ? 'Search by company name, CIN, LLPIN, PAN or GSTIN'
      : 'Search by director name or DIN'

  return (
    <div ref={containerRef} className="w-full relative">
      {/* Radio Toggle */}
      <div
        className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 mb-4"
        role="radiogroup"
        aria-label="Search type"
      >
        <label className="inline-flex items-center gap-2.5 cursor-pointer select-none min-h-[44px] sm:min-h-0">
          <input
            type="radio"
            name="searchType"
            value="companies"
            checked={searchType === 'companies'}
            onChange={() => {
              onSearchTypeChange('companies')
              setActiveIndex(-1)
            }}
            className="h-4 w-4 accent-purple-700 cursor-pointer"
          />
          <span
            className={`text-sm font-semibold ${
              searchType === 'companies' ? 'text-purple-800' : 'text-slate-600'
            }`}
          >
            Companies
          </span>
        </label>

        <label className="inline-flex items-center gap-2.5 cursor-pointer select-none min-h-[44px] sm:min-h-0">
          <input
            type="radio"
            name="searchType"
            value="directors"
            checked={searchType === 'directors'}
            onChange={() => {
              onSearchTypeChange('directors')
              setActiveIndex(-1)
            }}
            className="h-4 w-4 accent-purple-700 cursor-pointer"
          />
          <span
            className={`text-sm font-semibold ${
              searchType === 'directors' ? 'text-purple-800' : 'text-slate-600'
            }`}
          >
            Directors
          </span>
        </label>
      </div>

      {/* Input + Clear + Search Button */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-xl border-2 border-purple-200 bg-white p-1.5 focus-within:border-purple-600 transition-colors shadow-sm">
        <div className="relative flex-1 flex items-center">
          <svg
            aria-hidden="true"
            className="w-5 h-5 text-slate-400 ml-3 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z"
            />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            autoFocus={autoFocus}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              onQueryChange(e.target.value)
              setIsOpen(true)
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            role="combobox"
            aria-expanded={showDropdown}
            aria-controls={listboxId}
            aria-activedescendant={activeOptionId}
            aria-autocomplete="list"
            aria-label={placeholder}
            className="w-full py-2.5 px-3 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onQueryChange('')
                setIsOpen(false)
                setActiveIndex(-1)
                inputRef.current?.focus()
              }}
              aria-label="Clear search"
              className="mr-1 min-w-[44px] min-h-[44px] sm:min-w-[32px] sm:min-h-[32px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              ×
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleFullSearch}
          disabled={normalized.length < 2}
          className="min-h-[44px] px-6 py-2.5 rounded-lg bg-purple-700 text-white text-sm font-semibold hover:bg-purple-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
        >
          Search
        </button>
      </div>

      {/* Minimum 2 characters hint */}
      {showMinCharHint && (
        <p className="mt-2 text-xs text-amber-700 font-medium" role="status">
          Enter at least 2 characters to search.
        </p>
      )}

      {/* Dropdown */}
      {showDropdown && (
        <div
          id={listboxId}
          role="listbox"
          className={
            dropdownInline
              ? 'mt-3 rounded-xl border border-purple-100 bg-white shadow-sm overflow-hidden'
              : 'absolute left-0 right-0 mt-2 rounded-xl border border-purple-100 bg-white shadow-xl z-50 overflow-hidden'
          }
        >
          {isLoading ? (
            <div className="flex items-center gap-3 px-4 py-5 text-sm text-slate-600">
              <span
                aria-hidden="true"
                className="h-4 w-4 rounded-full border-2 border-purple-200 border-t-purple-700 animate-spin"
              />
              <span>Searching…</span>
            </div>
          ) : exactMatch && searchType === 'companies' && visibleCompanies[0] ? (
            <div className="p-2">
              <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                EXACT {visibleCompanies[0].matchedBy.toUpperCase()} MATCH
              </div>
              <button
                id={`${listboxId}-opt-0`}
                role="option"
                aria-selected={activeIndex === 0}
                type="button"
                onClick={() => openCompany(visibleCompanies[0].company.id)}
                className={`w-full text-left px-3 py-3 rounded-lg flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                  activeIndex === 0 ? 'bg-purple-50' : 'hover:bg-purple-50/60'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 truncate">
                    {visibleCompanies[0].company.name}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          visibleCompanies[0].company.status === 'Active'
                            ? 'bg-emerald-500'
                            : 'bg-rose-500'
                        }`}
                      />
                      {visibleCompanies[0].company.status}
                    </span>
                    <span className="font-mono">
                      {visibleCompanies[0].company.cin}
                    </span>
                    <span>{visibleCompanies[0].company.state}</span>
                  </div>
                </div>
                <span className="shrink-0 text-sm font-semibold text-purple-700">
                  Go to company ↗
                </span>
              </button>
            </div>
          ) : totalResults === 0 ? (
            <div className="px-4 py-5 text-sm">
              <p className="font-medium text-slate-800">
                No {searchType} found for "{normalized}".
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Check the spelling, try fewer words, or enter a full CIN, LLPIN,
                PAN, or GSTIN.
              </p>
              <button
                type="button"
                onClick={handleSwitchOppositeMode}
                className="mt-3 text-xs font-semibold text-purple-700 hover:text-purple-900 cursor-pointer"
              >
                {searchType === 'companies'
                  ? 'Search directors instead →'
                  : 'Search companies instead →'}
              </button>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-100">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {searchType === 'companies' ? 'COMPANIES' : 'DIRECTORS'}
                </span>
                <button
                  type="button"
                  onClick={handleFullSearch}
                  className="text-xs font-semibold text-purple-700 hover:text-purple-900 cursor-pointer"
                >
                  See all {totalResults} →
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {searchType === 'companies'
                  ? visibleCompanies.map((item, idx) => (
                      <button
                        key={item.company.id}
                        id={`${listboxId}-opt-${idx}`}
                        role="option"
                        aria-selected={activeIndex === idx}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => openCompany(item.company.id)}
                        className={`w-full text-left px-4 py-3 cursor-pointer transition-colors ${
                          activeIndex === idx ? 'bg-purple-50' : 'hover:bg-purple-50/50'
                        }`}
                      >
                        <div className="text-sm font-medium text-slate-900 truncate">
                          <HighlightMatch
                            text={item.company.name}
                            query={normalized}
                          />
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                item.company.status === 'Active'
                                  ? 'bg-emerald-500'
                                  : 'bg-rose-500'
                              }`}
                            />
                            {item.company.status}
                          </span>
                          <span className="font-mono">{item.company.cin}</span>
                          <span>
                            {item.company.incorporationDate.slice(0, 4)}
                          </span>
                          <span>{item.company.state}</span>
                        </div>
                      </button>
                    ))
                  : visibleDirectors.map((item, idx) => (
                      <button
                        key={item.director.din}
                        id={`${listboxId}-opt-${idx}`}
                        role="option"
                        aria-selected={activeIndex === idx}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => openDirectorResult(item)}
                        className={`w-full text-left px-4 py-3 cursor-pointer transition-colors ${
                          activeIndex === idx ? 'bg-purple-50' : 'hover:bg-purple-50/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-slate-900 truncate">
                            <HighlightMatch
                              text={item.director.name}
                              query={normalized}
                            />
                          </span>
                          <span
                            className={`shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                              item.director.status === 'Approved'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {item.director.status}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                          <span className="font-mono">
                            DIN: {item.director.din}
                          </span>
                          <span className="truncate">
                            {item.companies[0]?.name}
                            {item.companies.length > 1
                              ? ` +${item.companies.length - 1} more`
                              : ''}
                          </span>
                        </div>
                      </button>
                    ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
