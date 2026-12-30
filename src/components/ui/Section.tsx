import type { ReactNode } from 'react';

/**
 * A page section with the reference's vertical rhythm (80px / 120px).
 *
 * Plain HTML, not MUI. Every MUI component carries its own `'use client'`, so
 * a section built from `Box` and `Container` was shipped to the browser and
 * hydrated even though it only draws a box with padding. The rhythm now lives
 * in `ds.css`, which costs no JavaScript at all.
 */
export function Section({
  children,
  neutral = false,
  compact = false,
  id,
  component: Tag = 'section',
  className,
}: {
  children: ReactNode;
  neutral?: boolean;
  compact?: boolean;
  id?: string;
  component?: 'section' | 'div';
  className?: string;
}) {
  const classes = [
    compact ? 'eg-section eg-section--compact' : 'eg-section',
    neutral ? 'eg-section--neutral' : '',
    className || '',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <Tag id={id} className={classes}>
      <div className="eg-container">{children}</div>
    </Tag>
  );
}
