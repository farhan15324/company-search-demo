import { useState } from 'react'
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
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>(() =>
    getRecentSearches(),
  )

  function handleSubmitSearch(q: string, type: SearchType) {
    const updated = addRecentSearch({ query: q, type })
    setRecentSearches(updated)
    navigate(`/search?q=${encodeURIComponent(q)}&type=${type}`)
  }

  function handleTryPill(pill: { label: string; type: SearchType }) {
    setSearchType(pill.type)
    setQuery(pill.label)
    const updated = addRecentSearch({ query: pill.label, type: pill.type })
    setRecentSearches(updated)
    navigate(`/search?q=${encodeURIComponent(pill.label)}&type=${pill.type}`)
  }

  function handleRecentClick(item: RecentSearch) {
    setSearchType(item.type)
    setQuery(item.query)
    navigate(`/search?q=${encodeURIComponent(item.query)}&type=${item.type}`)
  }

  function handleRemoveRecent(item: RecentSearch) {
    setRecentSearches(removeRecentSearch(item))
  }

  return (
    <div className="bg-gradient-to-b from-purple-700 via-purple-700 to-purple-800 text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-12 pb-20 sm:pt-16 sm:pb-24">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Search Indian Companies &amp; Directors
          </h1>
          <p className="mt-3 text-purple-100 text-sm sm:text-base">
            Look up {COMPANIES.length} sample companies &amp; LLPs by name,
            CIN, LLPIN, PAN, GSTIN, or director DIN.
          </p>
        </div>

        {/* Large centered search card */}
        <div className="bg-white text-slate-900 rounded-2xl shadow-2xl p-5 sm:p-7">
          <SearchBox
            query={query}
            searchType={searchType}
            onQueryChange={setQuery}
            onSearchTypeChange={setSearchType}
            onSubmitSearch={handleSubmitSearch}
          />

          {/* Try pills */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 mr-1">Try:</span>
            {TRY_PILLS.map((pill) => (
              <button
                key={pill.label}
                type="button"
                onClick={() => handleTryPill(pill)}
                className="text-xs font-medium px-3 py-1.5 rounded-full bg-purple-50 text-purple-700 hover:bg-purple-100 transition-colors cursor-pointer"
              >
                {pill.label}
              </button>
            ))}
          </div>

          {/* Recent searches */}
          {recentSearches.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 mr-1">
                Recent:
              </span>
              {recentSearches.map((item) => (
                <span
                  key={`${item.type}:${item.query}`}
                  className="inline-flex items-center gap-1 rounded-full bg-slate-100 text-slate-700 text-xs pl-3 pr-1.5 py-1"
                >
                  <button
                    type="button"
                    onClick={() => handleRecentClick(item)}
                    className="hover:text-purple-700 font-medium cursor-pointer"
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
                    className="h-4 w-4 rounded-full inline-flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200 cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* White lower band for clean contrast above footer */}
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
