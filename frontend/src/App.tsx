import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { ResumesPage } from './pages/ResumesPage';
import { JobsPage } from './pages/JobsPage';
import { MatchingPage } from './pages/MatchingPage';
import { FairnessPage } from './pages/FairnessPage';
import { AuditPage } from './pages/AuditPage';
import { MethodologyPage } from './pages/MethodologyPage';

const AppLayout: React.FC = () => {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-canvas">
      <Sidebar onSeedSuccess={() => setRefreshKey(prev => prev + 1)} />
      <main key={refreshKey} className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Standalone Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* Dashboard and Core Management App with Sidebar */}
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/resumes" element={<ResumesPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/matching" element={<MatchingPage />} />
          <Route path="/fairness" element={<FairnessPage />} />
          <Route path="/audit" element={<AuditPage />} />
          <Route path="/methodology" element={<MethodologyPage />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;
