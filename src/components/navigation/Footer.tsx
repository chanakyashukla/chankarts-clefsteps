import { Link } from 'react-router-dom';
import { ClefStepsMark } from '@/components/common/ClefStepsMark';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-brand">
          <ClefStepsMark size={30} />
          <div>
            <strong className="footer-product">ClefSteps</strong>
            <span className="footer-category">Sight Reading Practice</span>
          </div>
        </div>
        <p className="footer-tagline">One clef at a time. One note at a time.</p>
        <p className="faint">
          © 2026 Chanakya Shukla · A ChankArts product · <a href="https://chankarts.com/">Back to ChankArts</a> ·{' '}
          <Link to="/about">About</Link> · <Link to="/settings">Theme Settings</Link> ·{' '}
          <Link to="/progress">My Progress</Link>
        </p>
      </div>
    </footer>
  );
}
