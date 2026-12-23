export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-purple-700">
            Phase 1 Ready
          </h1>
          <p className="text-sm text-slate-600">
            Dataset, types, and async search engine initialized.
          </p>
        </div>
      </main>
      <footer className="py-4 text-center text-xs text-slate-500 border-t border-slate-100">
        Demo project. All data is sample data.
      </footer>
    </div>
  )
}
