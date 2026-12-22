/**
 * Welcome screen — the product's front door and the ONLY place where the
 * ChankArts Digital Labs logo is shown. Everything past this screen uses the
 * ClefSteps identity (see components/navigation/NavBar.tsx).
 */

import { useEffect } from 'react';
import labsLogo from '@/assets/images/labs_512.png';

interface WelcomeProps {
  onEnter: () => void;
}

export function Welcome({ onEnter }: WelcomeProps) {
  useEffect(() => {
    document.title = 'ClefSteps · Sight Reading Practice';
  }, []);

  return (
    <main className="welcome">
      <div className="welcome-inner">
        <div className="welcome-labs">
          <img src={labsLogo} alt="ChankArts Digital Labs" className="welcome-logo" draggable={false} />
          <span className="welcome-labs-name">ChankArts Digital Labs</span>
        </div>

        <div className="welcome-rule" aria-hidden="true">
          <span className="welcome-rule-line" />
          <svg width="26" height="12" viewBox="0 0 26 12">
            <ellipse cx="13" cy="6" rx="5" ry="3.6" transform="rotate(-20 13 6)" fill="var(--accent)" />
          </svg>
          <span className="welcome-rule-line" />
        </div>

        <h1 className="welcome-product">ClefSteps</h1>
        <p className="welcome-category">Sight Reading Practice</p>
        <p className="welcome-tagline">One clef at a time. One note at a time.</p>

        <button type="button" className="btn btn-primary btn-lg welcome-start" onClick={onEnter}>
          Start Learning
        </button>

        <p className="welcome-foot">A ChankArts product · © 2026 Chanakya Shukla</p>
      </div>
    </main>
  );
}
