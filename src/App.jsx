import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './layout/Layout.jsx'
import HomePage from './routes/HomePage.jsx'
import ArticlePage from './routes/ArticlePage.jsx'
import TestPage from './routes/TestPage.jsx'
import HistoryPage from './routes/HistoryPage.jsx'
import { TestProvider } from './context/TestContext.jsx'

function App() {
  return (
    <Routes>
      {/* Shared shell (nav + <Outlet/>) wraps every page */}
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />

        {/* Progress / results history */}
        <Route path="history" element={<HistoryPage />} />

        {/* Article = inline mode. e.g. /lesson/lesson-one */}
        <Route path="lesson/:lessonId" element={<ArticlePage />} />

        {/* Test = test mode. e.g. /lesson/lesson-one/test
            Provider is scoped to the test route — inline mode never needs it. */}
        <Route
          path="lesson/:lessonId/test"
          element={
            <TestProvider>
              <TestPage />
            </TestProvider>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App
