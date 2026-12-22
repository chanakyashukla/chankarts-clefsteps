import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ClefStepsMark } from '@/components/common/ClefStepsMark';
import { useApp } from '@/state/AppContext';
import { getLevels } from '@/data/levels/levels';
import { recommendedLevel } from '@/utils/progress';

export function NavBar() {
  const { settings, attempts } = useApp();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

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
