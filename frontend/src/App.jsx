import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from './components/layout';
import { UnifiedDashboardPage } from './pages/UnifiedDashboardPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<UnifiedDashboardPage />} />
          <Route path="/commissioning" element={<UnifiedDashboardPage />} />
          <Route path="/report" element={<UnifiedDashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
