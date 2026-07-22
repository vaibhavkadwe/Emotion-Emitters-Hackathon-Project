import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from './components/layout';
import { UnifiedDashboardPage } from './pages/UnifiedDashboardPage';
import { LandingPage } from './pages/LandingPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing page — no shell wrapper */}
        <Route path="/" element={<LandingPage />} />

        {/* App shell wraps all dashboard routes */}
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<UnifiedDashboardPage />} />
          <Route path="/commissioning" element={<UnifiedDashboardPage />} />
          <Route path="/report" element={<UnifiedDashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
