import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 overflow-x-hidden">
      <header className="border-b border-purple-100 bg-white/95 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 font-bold text-lg text-purple-800 tracking-tight"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-purple-700 text-white text-sm font-extrabold">
              C
            </span>
            <span>CorpRegistry</span>
          </Link>
          <span className="text-xs font-medium text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full">
            India Corporate Directory
          </span>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-100 bg-slate-50 py-4 px-4 text-center text-xs text-slate-500">
        Demo project. All data is sample data.
      </footer>
    </div>
  )
}
