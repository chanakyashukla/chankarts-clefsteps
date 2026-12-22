import { useCallback, useRef, useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Footer } from '@/components/navigation/Footer';
import { NavBar } from '@/components/navigation/NavBar';
import { audioService } from '@/services/audio';
import { About } from '@/pages/About';
import { AssessmentPage } from '@/pages/AssessmentPage';
import { ChooseClef } from '@/pages/ChooseClef';
import { Home } from '@/pages/Home';
import { LearningJourney } from '@/pages/LearningJourney';
import { NotationLab } from '@/pages/NotationLab';
import { ProgressSnapshot } from '@/pages/ProgressSnapshot';
import { ReportPage } from '@/pages/ReportPage';
import { Settings } from '@/pages/Settings';
import { Welcome } from '@/pages/Welcome';
import { AppProvider, useApp } from '@/state/AppContext';
import { useEffect } from 'react';

/** The welcome screen opens every visit; "Start Learning" enters the app. */

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function Shell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { settings } = useApp();
  // The welcome screen is the entry point of every visit: music begins with the
  // "Start Learning" click there, never before it.
  const [entered, setEntered] = useState(false);
  const intendedRef = useRef<string>('/');

  if (!entered && location.pathname && location.pathname !== '/welcome') {
    // Remember where the student was headed so Start Learning resumes it.
    intendedRef.current = `${location.pathname}${location.search ?? ''}` || '/';
  }

  const enterApp = useCallback(() => {
    setEntered(true);
    if (!settings.audio.muted) void audioService.play();
    navigate(intendedRef.current || '/');
  }, [navigate, settings.audio.muted]);

  const showWelcome = !entered || location.pathname === '/welcome';

  return (
    <>
      <ScrollToTop />
      {showWelcome ? (
        <Welcome onEnter={enterApp} />
      ) : (
        <>
          <NavBar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/clefs" element={<ChooseClef />} />
            <Route path="/journey/:clefId" element={<LearningJourney />} />
            <Route path="/assessment/:clefId/:level" element={<AssessmentPage />} />
            <Route path="/progress" element={<ProgressSnapshot />} />
            <Route path="/progress/:attemptId" element={<ProgressSnapshot />} />
            <Route path="/report/:attemptId" element={<ReportPage />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/about" element={<About />} />
            <Route path="/notation-lab" element={<NotationLab />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <Footer />
        </>
      )}
    </>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppProvider>
        <Shell />
      </AppProvider>
    </HashRouter>
  );
}
