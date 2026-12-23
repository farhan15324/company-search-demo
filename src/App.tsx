import { Route, Routes } from 'react-router-dom'
import { CompareTray } from './components/CompareTray'
import { Layout } from './components/Layout'
import { CompareProvider } from './context/CompareContext'
import { CompanyDetailPage } from './pages/CompanyDetailPage'
import { HomePage } from './pages/HomePage'
import { SearchResultsPage } from './pages/SearchResultsPage'

export default function App() {
  return (
    <CompareProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchResultsPage />} />
          <Route path="/company/:id" element={<CompanyDetailPage />} />
        </Routes>
        <CompareTray />
      </Layout>
    </CompareProvider>
  )
}
