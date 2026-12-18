import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { DecoderProvider } from '@/context/DecoderContext';
import { AnalyzerPage } from '@/pages/AnalyzerPage';
import { AuthPage } from '@/pages/AuthPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { LandingPage } from '@/pages/LandingPage';
import { ResultsPage } from '@/pages/ResultsPage';
import { RoadmapPage } from '@/pages/RoadmapPage';

export function App() {
  return (
    <AuthProvider>
      <DecoderProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/analyze" element={<AnalyzerPage />} />
            <Route path="/results" element={<ResultsPage />} />
            <Route path="/roadmap" element={<RoadmapPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </DecoderProvider>
    </AuthProvider>
  );
}

export default App;
