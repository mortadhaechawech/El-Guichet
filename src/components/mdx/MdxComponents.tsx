import type { MDXComponents } from 'mdx/types';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Divider from '@mui/material/Divider';
import Alert from '@mui/material/Alert';
import { Paiements, SiPaiement } from './PaymentAware';

/**
 * Guide bodies are MDX; these map plain markdown to the theme's typography so
 * an article reads like the rest of the site without any per-article styling.
 */
export const mdxComponents: MDXComponents = {
  // Available in any guide: <Paiements /> prints the active methods,
  // <SiPaiement id="flouci">…</SiPaiement> hides a block when one is off.
  Paiements,
  SiPaiement,
  h1: (p) => <Typography variant="h3" component="h1" sx={{ mt: 6, mb: 2 }} {...p} />,
  h2: (p) => <Typography variant="h4" component="h2" sx={{ mt: 6, mb: 2 }} {...p} />,
  h3: (p) => <Typography variant="h5" component="h3" sx={{ mt: 4, mb: 1.5 }} {...p} />,
  p: (p) => <Typography variant="body1" sx={{ mb: 2.5, color: 'text.secondary' }} {...p} />,
  ul: (p) => (
    <Box
      component="ul"
      sx={{ pl: 0, mb: 3, listStyle: 'none', display: 'grid', gap: 1.25 }}
      {...p}
    />
  ),
  ol: (p) => <Box component="ol" sx={{ pl: 3, mb: 3, display: 'grid', gap: 1.25 }} {...p} />,
  li: (p) => (
    <Typography
      component="li"
      variant="body1"
      sx={{
        color: 'text.secondary',
        position: 'relative',
        pl: 3.5,
        '&::before': {
          content: '""',
          position: 'absolute',
          insetInlineStart: 6,
          top: '0.6em',
          width: 6,
          height: 6,
          borderRadius: '50%',
          bgcolor: 'primary.main',
        },
        'ol > &': { pl: 0, '&::before': { display: 'none' } },
      }}
      {...p}
    />
  ),
  // Always underlined, never colour alone: a link sitting inside a paragraph
  // has to stay recognisable to someone who cannot tell the two colours apart
  // (WCAG 1.4.1), which `underline: 'hover'` does not satisfy.
  a: (p) => <Link underline="always" sx={{ fontWeight: 600 }} {...p} />,
  strong: (p) => <Box component="strong" sx={{ color: 'text.primary', fontWeight: 700 }} {...p} />,
  hr: () => <Divider sx={{ my: 5 }} />,
  blockquote: (p) => (
    <Alert severity="info" icon={false} sx={{ my: 3, '& p:last-of-type': { mb: 0 } }} {...p} />
  ),
  code: (p) => (
    <Box
      component="code"
      sx={{
        px: 0.75,
        py: 0.25,
        borderRadius: 0.75,
        bgcolor: 'action.hover',
        fontFamily: 'monospace',
        fontSize: '0.9em',
      }}
      {...p}
    />
  ),
};
