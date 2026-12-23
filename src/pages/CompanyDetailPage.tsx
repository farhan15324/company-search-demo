import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { getCompaniesByDirectorDin, getCompanyById } from '../lib/data'
import { formatDate, formatInrCapital } from '../lib/format'

export function CompanyDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const company = id ? getCompanyById(id) : undefined
  const selectedDin = searchParams.get('director')

  if (!company) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="p-8 rounded-2xl border border-slate-200 bg-white text-center">
          <h1 className="text-2xl font-bold text-slate-900">
            Company not found
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            We couldn't find a company or LLP with ID "{id}".
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <Link
              to="/"
              className="min-h-[44px] inline-flex items-center px-5 py-2 rounded-lg bg-purple-700 text-white text-sm font-semibold hover:bg-purple-800"
            >
              Back to search
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const activeDirectorInfo = selectedDin
    ? getCompaniesByDirectorDin(selectedDin)
    : null

  function handleDirectorClick(din: string) {
    const next = new URLSearchParams(searchParams)
    if (selectedDin === din) {
      next.delete('director')
    } else {
      next.set('director', din)
    }
    setSearchParams(next)
  }

  const identifierLabel = company.type === 'LLP' ? 'LLPIN' : 'CIN'

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-4 text-xs font-semibold text-purple-700">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="hover:text-purple-900 cursor-pointer"
        >
          ← Back
        </button>
        <span className="text-slate-300">/</span>
        <Link to="/" className="hover:text-purple-900">
          Home
        </Link>
      </div>

      {/* Header Card */}
      <section className="mt-4 p-6 rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
              company.status === 'Active'
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-rose-50 text-rose-700'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                company.status === 'Active' ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
            />
            {company.status}
          </span>
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700">
            {company.type}
          </span>
        </div>

        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-slate-900">
          {company.name}
        </h1>
        <p className="mt-1 text-sm font-mono text-slate-500">
          {identifierLabel}: {company.cin}
        </p>

        {/* All Company Fields */}
        <dl className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-sm">
          <div>
            <dt className="text-xs text-slate-400 uppercase tracking-wider">
              {identifierLabel}
            </dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900 break-all">
              {company.cin}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400 uppercase tracking-wider">
              PAN
            </dt>
            <dd className="mt-1 font-mono font-semibold text-slate-900">
              {company.pan}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400 uppercase tracking-wider">
              GSTIN
            </dt>
            <dd className="mt-1 font-mono font-semibold text-slate-900">
              {company.gstin}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400 uppercase tracking-wider">
              State
            </dt>
            <dd className="mt-1 font-semibold text-slate-900">
              {company.state}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400 uppercase tracking-wider">
              Incorporation Date
            </dt>
            <dd className="mt-1 font-semibold text-slate-900">
              {formatDate(company.incorporationDate)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400 uppercase tracking-wider">
              Paid-up Capital
            </dt>
            <dd className="mt-1 font-semibold text-slate-900">
              {formatInrCapital(company.paidUpCapital)}
            </dd>
          </div>
        </dl>
      </section>

      {/* Directors Section */}
      <section className="mt-6 p-6 rounded-2xl border border-slate-200 bg-white shadow-xs">
        <h2 className="text-lg font-bold text-slate-900">
          Directors ({company.directors.length})
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Click any director to see all companies they sit on.
        </p>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {company.directors.map((director) => {
            const isSelected = selectedDin === director.din
            return (
              <button
                key={director.din}
                type="button"
                onClick={() => handleDirectorClick(director.din)}
                className={`min-h-[44px] text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-purple-600 bg-purple-50/70'
                    : 'border-slate-200 hover:border-purple-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">
                    {director.name}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      director.status === 'Approved'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {director.status}
                  </span>
                </div>
                <div className="mt-1 text-xs font-mono text-slate-500">
                  DIN: {director.din}
                </div>
              </button>
            )
          })}
        </div>

        {/* Selected Director's Companies */}
        {activeDirectorInfo?.director && (
          <div className="mt-6 p-5 rounded-xl bg-purple-50/60 border border-purple-200">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-purple-900">
                Boards of {activeDirectorInfo.director.name} (
                {activeDirectorInfo.companies.length})
              </h3>
              <button
                type="button"
                onClick={() => handleDirectorClick(activeDirectorInfo.director!.din)}
                className="text-xs font-semibold text-purple-700 hover:text-purple-900 cursor-pointer"
              >
                Close ×
              </button>
            </div>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeDirectorInfo.companies.map((c) => (
                <Link
                  key={c.id}
                  to={`/company/${c.id}?director=${encodeURIComponent(activeDirectorInfo.director!.din)}`}
                  className={`p-3 rounded-lg border text-sm transition-colors ${
                    c.id === company.id
                      ? 'border-purple-400 bg-white font-semibold text-purple-900'
                      : 'border-purple-100 bg-white hover:border-purple-300 text-slate-800'
                  }`}
                >
                  <div className="truncate font-medium">{c.name}</div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        c.status === 'Active' ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    />
                    <span>{c.status}</span>
                    <span>·</span>
                    <span>{c.state}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
