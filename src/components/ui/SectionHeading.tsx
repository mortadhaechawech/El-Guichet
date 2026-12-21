import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Reveal } from './Motion';

/**
 * The reference's section header: an uppercase eyebrow in the primary colour,
 * a display title and an optional lead paragraph.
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
  action?: React.ReactNode;
}) {
  const centered = align === 'center';
  return (
    <Reveal
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', md: action ? 'row' : 'column' },
        alignItems: centered ? 'center' : { xs: 'flex-start', md: action ? 'flex-end' : 'flex-start' },
        justifyContent: 'space-between',
        gap: 3,
        mb: { xs: 5, md: 8 },
      }}
    >
      <Stack spacing={2} sx={{ textAlign: centered ? 'center' : 'start', maxWidth, mx: centered ? 'auto' : 0 }}>
        {eyebrow ? (
          <Typography variant="overline" sx={{ color: 'var(--eg-accent)' }}>
            {eyebrow}
          </Typography>
        ) : null}
        <Typography variant="h2" component="h2">
          {title}
        </Typography>
        {subtitle ? (
          <Typography variant="body1" sx={{ color: 'text.secondary' }}>
            {subtitle}
          </Typography>
        ) : null}
      </Stack>
      {action ? <Box sx={{ flexShrink: 0 }}>{action}</Box> : null}
    </Reveal>
  );
}
