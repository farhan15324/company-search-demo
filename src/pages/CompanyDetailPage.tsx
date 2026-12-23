import { Link, useParams } from 'react-router-dom'
import { getCompanyById } from '../lib/data'

export function CompanyDetailPage() {
  const { id } = useParams<{ id: string }>()
  const company = id ? getCompanyById(id) : undefined

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Link
        to="/"
        className="text-sm font-medium text-purple-700 hover:text-purple-900"
      >
        ← Back to search
      </Link>
      {company ? (
        <div className="mt-4 p-6 rounded-xl border border-slate-200 bg-white">
          <h1 className="text-2xl font-bold text-slate-900">{company.name}</h1>
          <p className="mt-1 text-sm font-mono text-slate-500">{company.cin}</p>
          <p className="mt-3 text-sm text-slate-600">
            Full company details and director boards will be built in Phase 3.
          </p>
        </div>
      ) : (
        <p className="mt-4 text-sm text-slate-600">Company not found.</p>
      )}
    </div>
  )
}
