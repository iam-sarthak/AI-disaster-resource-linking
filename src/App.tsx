import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './layout/Layout'
import { HomePage } from './pages/HomePage'
import { MatcherPage } from './pages/MatcherPage'
import { McpPage } from './pages/McpPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="matcher" element={<MatcherPage />} />
        <Route path="mcp" element={<McpPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
