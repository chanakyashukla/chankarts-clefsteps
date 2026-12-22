import { useCallback, useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Footer } from '@/components/navigation/Footer';
import { NavBar } from '@/components/navigation/NavBar';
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
import { AppProvider } from '@/state/AppContext';
import { useEffect } from 'react';

/** Session-scoped: the welcome screen greets each new visit, then steps aside. */
const WELCOME_KEY = 'clefsteps:welcome-seen';

function readWelcomeSeen(): boolean {
  try {
    return window.sessionStorage.getItem(WELCOME_KEY) === '1';
  } catch {
    return true; // storage unavailable — skip the splash rather than trap the user
  }
}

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
  const [welcomeSeen, setWelcomeSeen] = useState<boolean>(readWelcomeSeen);

  const enterApp = useCallback(() => {
    try {
      window.sessionStorage.setItem(WELCOME_KEY, '1');
    } catch {
      /* ignore */
    }
    setWelcomeSeen(true);
    navigate('/');
  }, [navigate]);

  const showWelcome = !welcomeSeen || location.pathname === '/welcome';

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
