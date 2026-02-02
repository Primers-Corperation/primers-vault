import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { VaultProvider, useVault } from './context/VaultContext';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';

function AppContent() {
  const { isUnlocked, isLoading } = useVault();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0f1115] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
          <span className="text-gray-500 text-sm font-mono">Initializing Cryptography...</span>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={isUnlocked ? <Navigate to="/vault" replace /> : <Auth />} />
      <Route path="/vault" element={isUnlocked ? <Dashboard /> : <Navigate to="/" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

import ErrorBoundary from './components/ErrorBoundary';

export default function App() {
  return (
    <VaultProvider>
      <ErrorBoundary>
        <Router>
          <AppContent />
        </Router>
      </ErrorBoundary>
    </VaultProvider>
  );
}
