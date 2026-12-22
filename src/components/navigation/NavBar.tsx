import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ClefStepsMark } from '@/components/common/ClefStepsMark';
import { audioService } from '@/services/audio';
import { useApp } from '@/state/AppContext';
import { useAudioState } from '@/hooks/useAudioState';
import { getLevels } from '@/data/levels/levels';
import { recommendedLevel } from '@/utils/progress';

function MusicIcon({ muted }: { muted: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M9 18V5l10-2v13" />
      <circle cx="6.5" cy="18" r="2.5" fill="currentColor" stroke="none" />
      <circle cx="16.5" cy="16" r="2.5" fill="currentColor" stroke="none" />
      {muted && <line x1="3.5" y1="2.5" x2="20.5" y2="21.5" />}
    </svg>
  );
}

export function NavBar() {
  const { settings, attempts, setAudioPref } = useApp();
  const audio = useAudioState();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const musicOn = !settings.audio.muted;
  const toggleMusic = () => {
    const muted = musicOn;
    setAudioPref({ muted });
    audioService.setMuted(muted);
    if (muted) audioService.pause();
    else void audioService.play();
  };

  const clefId = settings.lastClefId;
  const journeyHref = clefId ? `/journey/${clefId}` : '/clefs';
  const assessmentHref = clefId
    ? `/assessment/${clefId}/${recommendedLevel(attempts, clefId, getLevels(clefId)).level}`
    : '/clefs';

  const links: Array<{ to: string; label: string; end?: boolean }> = [
    { to: '/', label: 'Home', end: true },
    { to: '/clefs', label: 'Choose Your Clef' },
    { to: journeyHref, label: 'Learning Journey' },
    { to: assessmentHref, label: 'Assessment' },
    { to: '/progress', label: 'Progress Snapshot' },
    { to: '/settings', label: 'Theme Settings' },
    { to: '/about', label: 'About' },
  ];

  return (
    <header className="site-header">
      <div className="container">
        <nav className="nav-bar" aria-label="Main navigation">
          <Link to="/" className="brand" aria-label="ClefSteps — home">
            <ClefStepsMark size={38} />
            <span>
              <span className="brand-name">ClefSteps</span>
              <br />
              <span className="brand-sub">Sight Reading Practice</span>
            </span>
          </Link>

          <button
            type="button"
            className="nav-icon-btn"
            aria-pressed={!musicOn ? undefined : true}
            aria-label={musicOn ? 'Turn background music off' : 'Turn background music on'}
            title={musicOn ? `Music on — ${audio.currentTrackTitle ?? 'ClefSteps score'}` : 'Music off'}
            onClick={toggleMusic}
          >
            <MusicIcon muted={!musicOn} />
          </button>

          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="main-nav-links"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? 'Close' : 'Menu'}
          </button>

          <div id="main-nav-links" className={open ? 'nav-links is-open' : 'nav-links'}>
            {links.map((link) => (
              <NavLink
                key={link.label}
                to={link.to}
                end={link.end}
                className={({ isActive }) => (isActive ? 'nav-link is-active' : 'nav-link')}
              >
                {link.label}
              </NavLink>
            ))}
            <a className="nav-link nav-link-external" href="https://chankarts.com/">
              Back to ChankArts
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
