import { useApp } from '@/state/AppContext';
import { THEMES } from './themes';

interface ThemePickerProps {
  /** Render compactly inside the Theme Settings page. */
  compact?: boolean;
}

export function ThemePicker({ compact = false }: ThemePickerProps) {
  const { settings, setThemeId } = useApp();

  return (
    <div className="theme-grid" role="radiogroup" aria-label="Choose a theme">
      {THEMES.map((theme) => {
        const active = settings.themeId === theme.id;
        return (
          <button
            key={theme.id}
            type="button"
            role="radio"
            aria-checked={active}
            className={active ? 'theme-card is-active' : 'theme-card'}
            onClick={() => setThemeId(theme.id)}
          >
            <div className="theme-preview" style={{ background: theme.preview.background }}>
              <span className="swatch-accent" style={{ background: theme.preview.accent }} />
              <span className="swatch-line" style={{ background: theme.preview.staff }} />
              <span
                className="swatch-line"
                style={{ background: theme.preview.staff, top: 24 }}
              />
              <span
                className="swatch-line"
                style={{ background: theme.preview.staff, top: 34 }}
              />
              <span className="swatch-note" style={{ background: theme.preview.text }} />
              <span className="swatch-bar" style={{ background: theme.preview.text, opacity: 0.45 }} />
            </div>
            <strong style={{ display: 'block', marginBottom: 4 }}>{theme.name}</strong>
            {!compact && (
              <span className="faint" style={{ display: 'block' }}>
                {theme.description}
              </span>
            )}
            {active && (
              <span className="chip chip-accent" style={{ marginTop: 10 }}>
                In use
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
