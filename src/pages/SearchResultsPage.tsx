import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MAX_COMPARE, useCompare } from '../context/CompareContext'
import { COMPANIES } from '../lib/data'
import { formatDate, formatInrCapital } from '../lib/format'
import { HighlightMatch } from '../lib/highlight'
import { addRecentSearch } from '../lib/recentSearches'
import {
  filterAndSortCompanies,
  filterAndSortDirectors,
  PAGE_SIZE,
  paginateItems,
  type CompanySortOption,
  type EntityCategoryFilter,
  type StatusFilter,
} from '../lib/resultsFilter'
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

const ALL_STATES = Array.from(new Set(COMPANIES.map((c) => c.state))).sort()

export function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const {
    items: compareItems,
    isSelected: isCompareSelected,
    toggleCompany: toggleCompare,
  } = useCompare()

  const q = searchParams.get('q') ?? ''
  const type: SearchType =
    searchParams.get('type') === 'directors' ? 'directors' : 'companies'
  const status = (searchParams.get('status') as StatusFilter) || 'all'
  const within = searchParams.get('within') ?? ''
  const stateFilter = searchParams.get('state') ?? 'all'
  const entityCategory =
    (searchParams.get('entityType') as EntityCategoryFilter) || 'all'
  const sort = (searchParams.get('sort') as CompanySortOption) || 'relevance'
  const pageParam = Number(searchParams.get('page') ?? '1')
  const page = Number.isFinite(pageParam) && pageParam >= 1 ? pageParam : 1

  const [draftQuery, setDraftQuery] = useState(q)
  const [isLoading, setIsLoading] = useState(false)
  const [companyResults, setCompanyResults] = useState<CompanySearchResult[]>(
    [],
  )
  const [directorResults, setDirectorResults] = useState<
    DirectorSearchResult[]
  >([])
  const requestIdRef = useRef(0)

  // Keep draft input synced when URL changes (e.g. browser Back/Forward)
  useEffect(() => {
    setDraftQuery(q)
  }, [q])

  const normalizedQ = normalizeQuery(q)

  useEffect(() => {
    if (normalizedQ.length < 2) {
      requestIdRef.current += 1
      setIsLoading(false)
      setCompanyResults([])
      setDirectorResults([])
      return
    }

    const reqId = ++requestIdRef.current
    setIsLoading(true)

    Promise.all([
      searchCompanies(normalizedQ),
      searchDirectors(normalizedQ),
    ]).then(([compRes, dirRes]) => {
      if (reqId !== requestIdRef.current) return
      setCompanyResults(compRes.results)
      setDirectorResults(dirRes.results)
      setIsLoading(false)
    })
  }, [normalizedQ])

  function updateParams(
    updates: Record<string, string | null>,
    resetPage = true,
  ) {
    const next = new URLSearchParams(searchParams)
    for (const [key, val] of Object.entries(updates)) {
      if (val === null || val === '' || val === 'all' && key !== 'status') {
        next.delete(key)
      } else {
        next.set(key, val)
      }
    }
    if (resetPage) {
      next.set('page', '1')
    }
    setSearchParams(next)
  }

  function handleNewSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    const clean = normalizeQuery(draftQuery)
    if (clean.length < 2) return
    addRecentSearch({ query: clean, type })
    updateParams({ q: clean, status: 'all', within: null, state: null, entityType: null, sort: 'relevance' }, true)
  }

  function resetAllFilters() {
    updateParams(
      {
        status: null,
        within: null,
        state: null,
        entityType: null,
        sort: null,
      },
      true,
    )
  }

  const filteredCompanies = useMemo(
    () =>
      filterAndSortCompanies(companyResults, {
        status,
        within,
        state: stateFilter,
        entityCategory,
        sort,
      }),
    [companyResults, status, within, stateFilter, entityCategory, sort],
  )

  const filteredDirectors = useMemo(
    () =>
      filterAndSortDirectors(directorResults, {
        status,
        within,
        state: stateFilter,
      }),
    [directorResults, status, within, stateFilter],
  )

  const paginatedCompanies = useMemo(
    () => paginateItems(filteredCompanies, page, PAGE_SIZE),
    [filteredCompanies, page],
  )

  const paginatedDirectors = useMemo(
    () => paginateItems(filteredDirectors, page, PAGE_SIZE),
    [filteredDirectors, page],
  )

  const activePagination =
    type === 'companies' ? paginatedCompanies : paginatedDirectors

  const hasActiveFilters =
    status !== 'all' ||
    within.trim().length > 0 ||
    stateFilter !== 'all' ||
    entityCategory !== 'all' ||
    sort !== 'relevance'

  return (
    <div
      className={`max-w-6xl mx-auto px-4 sm:px-6 py-8 ${
        compareItems.length > 0 ? 'pb-32' : ''
      }`}
    >
      {/* Top breadcrumb & inline search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <Link
            to="/"
            className="text-xs font-semibold text-purple-700 hover:text-purple-900"
          >
            ← Back to home
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            {normalizedQ ? `Results for "${normalizedQ}"` : 'Search Registry'}
          </h1>
        </div>

        <form
          onSubmit={handleNewSearchSubmit}
          className="flex items-center gap-2 w-full md:w-96"
        >
          <input
            type="text"
            value={draftQuery}
            onChange={(e) => setDraftQuery(e.target.value)}
            placeholder="Search another company or director..."
            aria-label="Search query"
            className="flex-1 min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-purple-600"
          />
          <button
            type="submit"
            disabled={normalizeQuery(draftQuery).length < 2}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-purple-700 text-white text-sm font-semibold hover:bg-purple-800 disabled:opacity-50 cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {normalizedQ.length < 2 ? (
        <div className="mt-10 p-8 rounded-xl border border-slate-200 bg-slate-50 text-center">
          <p className="text-slate-700 font-medium">
            Enter at least 2 characters to search companies or directors.
          </p>
          <Link
            to="/"
            className="mt-3 inline-block text-sm font-semibold text-purple-700 hover:text-purple-900"
          >
            Go to search homepage →
          </Link>
        </div>
      ) : (
        <>
          {/* Tabs: Companies N / Directors N */}
          <div
            className="mt-6 flex items-center gap-2 border-b border-slate-200"
            role="tablist"
            aria-label="Result categories"
          >
            <button
              type="button"
              role="tab"
              aria-selected={type === 'companies'}
              onClick={() => updateParams({ type: 'companies' }, true)}
              className={`min-h-[44px] px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                type === 'companies'
                  ? 'border-purple-700 text-purple-800'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Companies{' '}
              <span className="ml-1.5 px-2 py-0.5 rounded-full text-xs bg-purple-50 text-purple-700">
                {companyResults.length}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={type === 'directors'}
              onClick={() => updateParams({ type: 'directors' }, true)}
              className={`min-h-[44px] px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                type === 'directors'
                  ? 'border-purple-700 text-purple-800'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Directors{' '}
              <span className="ml-1.5 px-2 py-0.5 rounded-full text-xs bg-purple-50 text-purple-700">
                {directorResults.length}
              </span>
            </button>
          </div>

          {/* Filter & Sort Bar */}
          <div className="mt-5 flex flex-col gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Status Chips */}
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'active', label: 'Active' },
                    { id: 'inactive', label: 'Not active' },
                  ] as const
                ).map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() =>
                      updateParams(
                        { status: chip.id === 'all' ? null : chip.id },
                        true,
                      )
                    }
                    className={`min-h-[44px] sm:min-h-[36px] px-4 sm:px-3.5 py-2 sm:py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      status === chip.id
                        ? 'bg-purple-700 text-white'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-purple-300'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-xs font-semibold text-purple-700 hover:text-purple-900 cursor-pointer"
                >
                  Reset filters
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                value={within}
                onChange={(e) =>
                  updateParams({ within: e.target.value || null }, true)
                }
                placeholder="Filter within results..."
                aria-label="Filter within results"
                className="min-h-[44px] px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:border-purple-600"
              />

              <select
                value={stateFilter}
                onChange={(e) =>
                  updateParams(
                    { state: e.target.value === 'all' ? null : e.target.value },
                    true,
                  )
                }
                aria-label="Filter by state"
                className="min-h-[44px] px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:border-purple-600"
              >
                <option value="all">All states</option>
                {ALL_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              {type === 'companies' && (
                <>
                  <select
                    value={entityCategory}
                    onChange={(e) =>
                      updateParams(
                        {
                          entityType:
                            e.target.value === 'all' ? null : e.target.value,
                        },
                        true,
                      )
                    }
                    aria-label="Filter by entity type"
                    className="min-h-[44px] px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:border-purple-600"
                  >
                    <option value="all">All types (Company &amp; LLP)</option>
                    <option value="company">Company</option>
                    <option value="llp">LLP</option>
                  </select>

                  <select
                    value={sort}
                    onChange={(e) =>
                      updateParams(
                        {
                          sort:
                            e.target.value === 'relevance'
                              ? null
                              : e.target.value,
                        },
                        true,
                      )
                    }
                    aria-label="Sort results"
                    className="min-h-[44px] px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:border-purple-600"
                  >
                    <option value="relevance">Sort: Relevance</option>
                    <option value="name-asc">Name (A–Z)</option>
                    <option value="name-desc">Name (Z–A)</option>
                    <option value="date-desc">Incorporation (Newest)</option>
                    <option value="date-asc">Incorporation (Oldest)</option>
                    <option value="capital-desc">Capital (High–Low)</option>
                    <option value="capital-asc">Capital (Low–High)</option>
                  </select>
                </>
              )}
            </div>
          </div>

          {/* Results Body */}
          {isLoading ? (
            <div className="mt-8 flex items-center justify-center gap-3 py-12 text-slate-600">
              <span className="h-5 w-5 rounded-full border-2 border-purple-200 border-t-purple-700 animate-spin" />
              <span>Loading results…</span>
            </div>
          ) : activePagination.totalItems === 0 ? (
            <div className="mt-8 p-10 rounded-xl border border-slate-200 bg-white text-center">
              <p className="text-base font-semibold text-slate-800">
                No matching {type} found.
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {hasActiveFilters
                  ? 'Try clearing some filters to see more results.'
                  : 'Try a different spelling or switch tabs.'}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-4 min-h-[44px] px-5 py-2 rounded-lg bg-purple-700 text-white text-sm font-semibold hover:bg-purple-800 cursor-pointer"
                >
                  Reset filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
                <span>
                  Showing {(activePagination.currentPage - 1) * PAGE_SIZE + 1}–
                  {Math.min(
                    activePagination.currentPage * PAGE_SIZE,
                    activePagination.totalItems,
                  )}{' '}
                  of {activePagination.totalItems} results
                </span>
                <span>
                  Page {activePagination.currentPage} of{' '}
                  {activePagination.totalPages}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4">
                {type === 'companies'
                  ? paginatedCompanies.items.map(({ company }) => (
                      <article
                        key={company.id}
                        className="p-5 rounded-xl border border-slate-200 bg-white hover:border-purple-300 transition-colors shadow-xs"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="min-w-0">
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                                company.status === 'Active'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  company.status === 'Active'
                                    ? 'bg-emerald-500'
                                    : 'bg-rose-500'
                                }`}
                              />
                              {company.status}
                            </span>
                            <h2 className="mt-2 text-lg font-bold text-slate-900">
                              <Link
                                to={`/company/${company.id}`}
                                className="hover:text-purple-700"
                              >
                                <HighlightMatch
                                  text={company.name}
                                  query={normalizedQ}
                                />
                              </Link>
                            </h2>
                            <p className="mt-0.5 text-xs font-mono text-slate-500">
                              {company.cin}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => toggleCompare(company)}
                              disabled={
                                !isCompareSelected(company.id) &&
                                compareItems.length >= MAX_COMPARE
                              }
                              className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                                isCompareSelected(company.id)
                                  ? 'bg-purple-700 text-white border-purple-700'
                                  : 'bg-white text-slate-700 border-slate-200 hover:border-purple-400'
                              }`}
                            >
                              {isCompareSelected(company.id)
                                ? 'Added to compare ✓'
                                : compareItems.length >= MAX_COMPARE
                                  ? 'Max 3 selected'
                                  : '+ Add to compare'}
                            </button>
                            <Link
                              to={`/company/${company.id}`}
                              className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-lg bg-purple-50 text-purple-700 text-sm font-semibold hover:bg-purple-100 transition-colors"
                            >
                              View company →
                            </Link>
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                          <div>
                            <div className="text-slate-400">Type</div>
                            <div className="font-medium text-slate-700 mt-0.5">
                              {company.type}
                            </div>
                          </div>
                          <div>
                            <div className="text-slate-400">State</div>
                            <div className="font-medium text-slate-700 mt-0.5">
                              {company.state}
                            </div>
                          </div>
                          <div>
                            <div className="text-slate-400">Incorporated</div>
                            <div className="font-medium text-slate-700 mt-0.5">
                              {formatDate(company.incorporationDate)}
                            </div>
                          </div>
                          <div>
                            <div className="text-slate-400">Paid-up Capital</div>
                            <div className="font-medium text-slate-700 mt-0.5">
                              {formatInrCapital(company.paidUpCapital)}
                            </div>
                          </div>
                        </div>
                      </article>
                    ))
                  : paginatedDirectors.items.map(({ director, companies }) => (
                      <article
                        key={director.din}
                        className="p-5 rounded-xl border border-slate-200 bg-white hover:border-purple-300 transition-colors shadow-xs"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div>
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                                director.status === 'Approved'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {director.status}
                            </span>
                            <h2 className="mt-2 text-lg font-bold text-slate-900">
                              <HighlightMatch
                                text={director.name}
                                query={normalizedQ}
                              />
                            </h2>
                            <p className="mt-0.5 text-xs font-mono text-slate-500">
                              DIN: {director.din} · {companies.length}{' '}
                              {companies.length === 1 ? 'company' : 'companies'}
                            </p>
                          </div>

                          {companies[0] && (
                            <Link
                              to={`/company/${companies[0].id}?director=${encodeURIComponent(director.din)}`}
                              className="shrink-0 inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-lg bg-purple-50 text-purple-700 text-sm font-semibold hover:bg-purple-100 transition-colors"
                            >
                              View boards →
                            </Link>
                          )}
                        </div>

                        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                          {companies.map((c) => (
                            <Link
                              key={c.id}
                              to={`/company/${c.id}?director=${encodeURIComponent(director.din)}`}
                              className="text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 hover:bg-purple-50 hover:text-purple-700 font-medium"
                            >
                              {c.name}
                            </Link>
                          ))}
                        </div>
                      </article>
                    ))}
              </div>

              {/* Pagination */}
              {activePagination.totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="mt-8 flex flex-wrap items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    disabled={activePagination.currentPage <= 1}
                    onClick={() =>
                      updateParams(
                        { page: String(activePagination.currentPage - 1) },
                        false,
                      )
                    }
                    className="min-h-[44px] px-4 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:border-purple-300 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>

                  {Array.from(
                    { length: activePagination.totalPages },
                    (_, i) => i + 1,
                  ).map((pNum) => (
                    <button
                      key={pNum}
                      type="button"
                      aria-current={
                        pNum === activePagination.currentPage
                          ? 'page'
                          : undefined
                      }
                      onClick={() => updateParams({ page: String(pNum) }, false)}
                      className={`min-w-[44px] min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold cursor-pointer ${
                        pNum === activePagination.currentPage
                          ? 'bg-purple-700 text-white'
                          : 'border border-slate-200 bg-white text-slate-700 hover:border-purple-300'
                      }`}
                    >
                      {pNum}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={
                      activePagination.currentPage >=
                      activePagination.totalPages
                    }
                    onClick={() =>
                      updateParams(
                        { page: String(activePagination.currentPage + 1) },
                        false,
                      )
                    }
                    className="min-h-[44px] px-4 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:border-purple-300 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}
