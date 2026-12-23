import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { RequireAuth } from './components/layout/RequireAuth'
import { RequireAgent } from './components/layout/RequireAgent'
import { AgentDashboardPage } from './pages/AgentDashboardPage'
import { AgentPropertyPage } from './pages/AgentPropertyPage'
import { AgentInboxPage } from './pages/AgentInboxPage'
import { CalendarPage } from './pages/CalendarPage'
import { MarketInsightsPage } from './pages/MarketInsightsPage'
import { ProfilePage } from './pages/ProfilePage'
import { AboutPage } from './pages/AboutPage'
import { ComparePage } from './pages/ComparePage'
import { ContactPage } from './pages/ContactPage'
import { FavoritesPage } from './pages/FavoritesPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { MortgageCalculatorPage } from './pages/MortgageCalculatorPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PropertiesPage } from './pages/PropertiesPage'
import { PropertyDetailsPage } from './pages/PropertyDetailsPage'
import { RegisterPage } from './pages/RegisterPage'
import { SavedSearchesPage } from './pages/SavedSearchesPage'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/agent/dashboard" element={<RequireAgent><AgentDashboardPage /></RequireAgent>} />
        <Route path="/agent/properties" element={<RequireAgent><AgentDashboardPage /></RequireAgent>} />
        <Route path="/agent/properties/new" element={<RequireAgent><AgentPropertyPage /></RequireAgent>} />
        <Route path="/agent/properties/:id/edit" element={<RequireAgent><AgentPropertyPage /></RequireAgent>} />
        <Route path="/agent/calendar" element={<RequireAgent><CalendarPage /></RequireAgent>} />
        <Route path="/agent/inbox" element={<RequireAgent><AgentInboxPage /></RequireAgent>} />
        <Route path="/my-viewings" element={<RequireAuth><CalendarPage /></RequireAuth>} />
        <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
        <Route path="/market-insights" element={<MarketInsightsPage />} />

        {/* Platforma publică (Teodor) */}
        <Route path="/properties" element={<PropertiesPage />} />
        <Route path="/properties/:id" element={<PropertyDetailsPage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/mortgage-calculator" element={<MortgageCalculatorPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route
          path="/favorites"
          element={
            <RequireAuth>
              <FavoritesPage />
            </RequireAuth>
          }
        />
        <Route
          path="/saved-searches"
          element={
            <RequireAuth>
              <SavedSearchesPage />
            </RequireAuth>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
