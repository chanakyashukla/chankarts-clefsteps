/**
 * ClefSteps product mark — an original staff-and-noteheads symbol:
 * three noteheads ascending across a staff, the "steps" of ClefSteps.
 * Used in the application header, favicon and report cards.
 * (The ChankArts Digital Labs logo is reserved for the welcome screen.)
 */

interface ClefStepsMarkProps {
  size?: number;
  className?: string;
  /** Badge colour (defaults to the theme accent). */
  badgeFill?: string;
  /** Staff/notehead colour (defaults to the theme's contrast ink). */
  glyphFill?: string;
  title?: string;
}

export function ClefStepsMark({
  size = 36,
  className,
  badgeFill = 'var(--accent)',
  glyphFill = 'var(--accent-contrast)',
  title = 'ClefSteps',
}: ClefStepsMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={className}
      role="img"
      aria-label={title}
    >
      <rect x="1.5" y="1.5" width="45" height="45" rx="12" fill={badgeFill} />
      <g stroke={glyphFill} strokeWidth="1.7" strokeLinecap="round" opacity="0.5">
        <line x1="10" y1="16" x2="38" y2="16" />
        <line x1="10" y1="24" x2="38" y2="24" />
        <line x1="10" y1="32" x2="38" y2="32" />
      </g>
      <g fill={glyphFill}>
        <ellipse cx="13" cy="32" rx="4.5" ry="3.4" transform="rotate(-20 13 32)" />
        <ellipse cx="24" cy="24" rx="4.5" ry="3.4" transform="rotate(-20 24 24)" />
        <ellipse cx="35" cy="16" rx="4.5" ry="3.4" transform="rotate(-20 35 16)" />
      </g>
    </svg>
  );
}
