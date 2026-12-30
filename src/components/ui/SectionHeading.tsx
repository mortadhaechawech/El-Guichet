import type { ReactNode } from 'react';

/**
 * The reference's section header: an uppercase eyebrow in the primary colour,
 * a display title and an optional lead paragraph.
 *
 * Plain HTML: it printed three lines of text and was hydrated for it. The
 * reveal is the `.eg-reveal` animation, which runs off the scroll timeline
 * rather than an observer, so it needs no JavaScript either.
 */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  maxWidth = 640,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'center' | 'start';
  maxWidth?: number;
  action?: ReactNode;
}) {
  const centered = align === 'center';
  const classes = [
    'eg-heading eg-reveal',
    centered ? 'eg-heading--center' : 'eg-heading--start',
    action && !centered ? 'eg-heading--row' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes}>
      <div className="eg-heading-text" style={{ maxWidth }}>
        {eyebrow ? (
          <span className="eg-overline" style={{ color: 'var(--eg-accent)' }}>
            {eyebrow}
          </span>
        ) : null}
        <h2 className="eg-h2">{title}</h2>
        {subtitle ? <p className="eg-body1 eg-dim">{subtitle}</p> : null}
      </div>
      {action ? <div style={{ flexShrink: 0 }}>{action}</div> : null}
    </div>
  );
}
