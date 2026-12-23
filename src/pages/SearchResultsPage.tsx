import { Link, useSearchParams } from 'react-router-dom'

export function SearchResultsPage() {
  const [params] = useSearchParams()
  const q = params.get('q') ?? ''
  const type = params.get('type') === 'directors' ? 'directors' : 'companies'

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <Link
        to="/"
        className="text-sm font-medium text-purple-700 hover:text-purple-900"
      >
        ← Back to search
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">
        Results for "{q}"
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Search type: <span className="font-semibold">{type}</span>. Full results
        list, filters, and pagination will be implemented in Phase 3.
      </p>
    </div>
  )
}
