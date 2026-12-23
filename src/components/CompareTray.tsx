import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  hasRowDifference,
  MAX_COMPARE,
  useCompare,
} from '../context/CompareContext'
import { formatDate, formatInrCapital } from '../lib/format'
import type { Company } from '../types/company'

interface CompareRow {
  label: string
  getValue: (c: Company) => string
}

const COMPARE_ROWS: CompareRow[] = [
  { label: 'Status', getValue: (c) => c.status },
  { label: 'Type', getValue: (c) => c.type },
  { label: 'CIN / LLPIN', getValue: (c) => c.cin },
  { label: 'PAN', getValue: (c) => c.pan },
  { label: 'GSTIN', getValue: (c) => c.gstin },
  { label: 'State', getValue: (c) => c.state },
  { label: 'Incorporated', getValue: (c) => formatDate(c.incorporationDate) },
  { label: 'Paid-up Capital', getValue: (c) => formatInrCapital(c.paidUpCapital) },
  {
    label: 'Directors',
    getValue: (c) => c.directors.map((d) => d.name).join(', '),
  },
]

export function CompareTray() {
  const { items, removeCompany, clearAll, isOpen, setIsOpen } = useCompare()

  useEffect(() => {
    if (!isOpen) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, setIsOpen])

  if (items.length === 0) return null

  return (
    <>
      {/* Sticky bottom tray */}
      <div
        role="region"
        aria-label="Compare companies tray"
        className="fixed bottom-0 inset-x-0 z-40 border-t border-purple-200 bg-white/95 backdrop-blur shadow-2xl"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="text-xs font-bold text-purple-800 uppercase tracking-wider shrink-0">
              Compare ({items.length}/{MAX_COMPARE})
            </span>
            {items.map((company) => (
              <span
                key={company.id}
                className="inline-flex items-center gap-1 rounded-full bg-purple-50 border border-purple-200 text-purple-900 text-xs pl-3 pr-1 max-w-[200px]"
              >
                <span className="truncate font-medium py-1.5">
                  {company.name}
                </span>
                <button
                  type="button"
                  onClick={() => removeCompany(company.id)}
                  aria-label={`Remove ${company.name} from compare`}
                  className="min-w-[32px] min-h-[32px] rounded-full inline-flex items-center justify-center text-purple-500 hover:text-purple-900 hover:bg-purple-100 cursor-pointer shrink-0"
                >
                  ×
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={clearAll}
              className="min-h-[44px] px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="min-h-[44px] px-5 py-2 rounded-lg bg-purple-700 text-white text-xs font-semibold hover:bg-purple-800 cursor-pointer"
            >
              Compare now ({items.length})
            </button>
          </div>
        </div>
      </div>

      {/* Side-by-side comparison modal */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Side-by-side company comparison"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-white w-full max-w-5xl max-h-[90vh] sm:rounded-2xl rounded-t-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Company Comparison
                </h2>
                <p className="text-xs text-slate-500">
                  Differing values are highlighted. Scroll sideways on small
                  screens.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={clearAll}
                  className="min-h-[44px] px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Clear all
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close comparison"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 text-xl font-bold cursor-pointer"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto">
              <table className="w-full border-collapse text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th
                      scope="col"
                      className="sticky left-0 z-20 bg-slate-50 px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500 min-w-[130px] border-r border-slate-200"
                    >
                      Field
                    </th>
                    {items.map((company) => (
                      <th
                        key={company.id}
                        scope="col"
                        className="px-4 py-3 min-w-[200px] align-top"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/company/${company.id}`}
                            onClick={() => setIsOpen(false)}
                            className="font-bold text-purple-800 hover:underline leading-snug"
                          >
                            {company.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeCompany(company.id)}
                            aria-label={`Remove ${company.name}`}
                            className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200 cursor-pointer shrink-0"
                          >
                            ×
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {COMPARE_ROWS.map((row) => {
                    const values = items.map(row.getValue)
                    const differs = hasRowDifference(values)
                    return (
                      <tr
                        key={row.label}
                        className={differs ? 'bg-amber-50/70' : 'bg-white'}
                      >
                        <th
                          scope="row"
                          className={`sticky left-0 z-10 px-4 py-3 font-semibold text-xs text-slate-700 border-r border-slate-200 ${
                            differs ? 'bg-amber-50' : 'bg-white'
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span>{row.label}</span>
                            {differs && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-200/80 text-amber-900">
                                Differs
                              </span>
                            )}
                          </div>
                        </th>
                        {items.map((company, idx) => (
                          <td
                            key={company.id}
                            className={`px-4 py-3 text-xs sm:text-sm text-slate-800 align-top ${
                              row.label.includes('CIN') ||
                              row.label === 'PAN' ||
                              row.label === 'GSTIN'
                                ? 'font-mono'
                                : ''
                            }`}
                          >
                            {values[idx]}
                          </td>
                        ))}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
