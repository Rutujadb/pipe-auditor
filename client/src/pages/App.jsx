import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { Navbar } from '../components/Navbar.jsx';
import { Footer } from '../components/Footer.jsx';
import { UserGuideModal } from '../components/UserGuideModal.jsx';
import { DashboardPage } from './DashboardPage.jsx';
import { HistoryPage } from './HistoryPage.jsx';

export default function App() {
  const { user, loading, loginWithGitHub, logout, api } = useAuth();
  const [guideOpen, setGuideOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-b from-sf-background via-white to-sf-background flex flex-col">
      <Navbar
        user={user}
        loading={loading}
        onLogin={loginWithGitHub}
        onLogout={logout}
        onOpenGuide={() => setGuideOpen(true)}
      />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<DashboardPage api={api} user={user} />} />
          <Route path="/history" element={<HistoryPage api={api} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <UserGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}

