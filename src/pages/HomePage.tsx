import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SearchBox } from '../components/SearchBox'
import { COMPANIES } from '../lib/data'
import {
  addRecentSearch,
  getRecentSearches,
  removeRecentSearch,
  type RecentSearch,
} from '../lib/recentSearches'
import type { SearchType } from '../types/company'

const TRY_PILLS: { label: string; type: SearchType }[] = [
  { label: 'Reliance', type: 'companies' },
  { label: 'ANI Technologies', type: 'companies' },
  { label: 'Bhavish Aggarwal', type: 'directors' },
]

export function HomePage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [searchType, setSearchType] = useState<SearchType>('companies')
  const [mobileDialogOpen, setMobileDialogOpen] = useState(false)
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>(() =>
    getRecentSearches(),
  )

  useEffect(() => {
    if (!mobileDialogOpen) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMobileDialogOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileDialogOpen])

  function handleSubmitSearch(q: string, type: SearchType) {
    const updated = addRecentSearch({ query: q, type })
    setRecentSearches(updated)
    setMobileDialogOpen(false)
    navigate(`/search?q=${encodeURIComponent(q)}&type=${type}`)
  }

  function handleTryPill(pill: { label: string; type: SearchType }) {
    setSearchType(pill.type)
    setQuery(pill.label)
    const updated = addRecentSearch({ query: pill.label, type: pill.type })
    setRecentSearches(updated)
    setMobileDialogOpen(false)
    navigate(`/search?q=${encodeURIComponent(pill.label)}&type=${pill.type}`)
  }

  function handleRecentClick(item: RecentSearch) {
    setSearchType(item.type)
    setQuery(item.query)
    setMobileDialogOpen(false)
    navigate(`/search?q=${encodeURIComponent(item.query)}&type=${item.type}`)
  }

  function handleRemoveRecent(item: RecentSearch) {
    setRecentSearches(removeRecentSearch(item))
  }

  const pillsAndRecent = (
    <>
      <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 mr-1">Try:</span>
        {TRY_PILLS.map((pill) => (
          <button
            key={pill.label}
            type="button"
            onClick={() => handleTryPill(pill)}
            className="min-h-[44px] sm:min-h-0 text-xs font-medium px-3.5 py-2 sm:py-1.5 rounded-full bg-purple-50 text-purple-700 hover:bg-purple-100 transition-colors cursor-pointer"
          >
            {pill.label}
          </button>
        ))}
      </div>

      {recentSearches.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 mr-1">
            Recent:
          </span>
          {recentSearches.map((item) => (
            <span
              key={`${item.type}:${item.query}`}
              className="inline-flex items-center rounded-full bg-slate-100 text-slate-700 text-xs pl-3 pr-1"
            >
              <button
                type="button"
                onClick={() => handleRecentClick(item)}
                className="min-h-[44px] sm:min-h-0 py-1.5 hover:text-purple-700 font-medium cursor-pointer"
              >
                {item.query}
                <span className="ml-1 text-[10px] text-slate-400">
                  ({item.type === 'companies' ? 'Co' : 'Dir'})
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleRemoveRecent(item)}
                aria-label={`Remove ${item.query} from recent searches`}
                className="min-w-[44px] min-h-[44px] sm:min-w-[24px] sm:min-h-[24px] rounded-full inline-flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </>
  )

  return (
    <div className="bg-gradient-to-b from-purple-700 via-purple-700 to-purple-800 text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 pb-16 sm:pt-16 sm:pb-24">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Search Indian Companies &amp; Directors
          </h1>
          <p className="mt-3 text-purple-100 text-sm sm:text-base">
            Look up {COMPANIES.length} sample companies &amp; LLPs by name,
            CIN, LLPIN, PAN, GSTIN, or director DIN.
          </p>
        </div>

        {/* Large centered search card */}
        <div className="bg-white text-slate-900 rounded-2xl shadow-2xl p-4 sm:p-7">
          {/* Mobile trigger (< 640px): opens full-screen search dialog */}
          <div className="sm:hidden">
            <div className="flex flex-col gap-2 mb-3">
              <span className="text-xs font-semibold text-purple-800">
                Searching: {searchType === 'companies' ? 'Companies' : 'Directors'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMobileDialogOpen(true)}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl border-2 border-purple-200 bg-white text-left flex items-center gap-3 text-slate-500 text-sm shadow-xs cursor-pointer"
            >
              <svg
                aria-hidden="true"
                className="w-5 h-5 text-purple-700 shrink-0"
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
              <span className="truncate">
                {query
                  ? query
                  : searchType === 'companies'
                    ? 'Tap to search company, CIN, PAN, GSTIN...'
                    : 'Tap to search director name or DIN...'}
              </span>
            </button>
          </div>

          {/* Desktop inline SearchBox (>= 640px) */}
          <div className="hidden sm:block">
            <SearchBox
              query={query}
              searchType={searchType}
              onQueryChange={setQuery}
              onSearchTypeChange={setSearchType}
              onSubmitSearch={handleSubmitSearch}
            />
          </div>

          {pillsAndRecent}
        </div>
      </div>

      {/* Full-screen Mobile Search Dialog */}
      {mobileDialogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search companies and directors"
          className="fixed inset-0 z-50 bg-white text-slate-900 flex flex-col sm:hidden overflow-y-auto"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-purple-100 bg-white sticky top-0 z-10">
            <span className="text-sm font-bold text-purple-800">
              Search Registry
            </span>
            <button
              type="button"
              onClick={() => setMobileDialogOpen(false)}
              aria-label="Close search dialog"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 text-xl font-bold cursor-pointer"
            >
              ×
            </button>
          </div>

          <div className="p-4 flex-1">
            <SearchBox
              query={query}
              searchType={searchType}
              onQueryChange={setQuery}
              onSearchTypeChange={setSearchType}
              onSubmitSearch={handleSubmitSearch}
              autoFocus
              dropdownInline
              onNavigate={() => setMobileDialogOpen(false)}
            />
            {pillsAndRecent}
          </div>
        </div>
      )}

      {/* White lower band */}
      <div className="bg-white text-slate-700 py-10 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
          <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/60">
            <div className="text-lg font-bold text-purple-700">
              {COMPANIES.filter((c) => c.status === 'Active').length}
            </div>
            <div className="text-xs text-slate-500 mt-0.5">Active Entities</div>
          </div>
          <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/60">
            <div className="text-lg font-bold text-purple-700">
              {COMPANIES.filter((c) => c.type === 'LLP').length}
            </div>
            <div className="text-xs text-slate-500 mt-0.5">Sample LLPs</div>
          </div>
          <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/60">
            <div className="text-lg font-bold text-purple-700">
              Exact + Ranked
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              CIN, LLPIN, PAN, GSTIN &amp; Name
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
