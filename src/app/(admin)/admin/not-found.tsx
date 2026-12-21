import NextLink from 'next/link';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { Iconify } from '@/components/ui/Iconify';

/**
 * The admin's own not-found boundary.
 *
 * Without it this subtree falls back to the root 404, which renders the whole
 * public shell — header, footer and the analytics tag — inside the admin, and
 * leaves an inert copy of that payload in every admin page's HTML.
 */
export default function AdminNotFound() {
  return (
    <Card sx={{ p: { xs: 4, sm: 6 }, textAlign: 'center' }}>
      <Box aria-hidden sx={{ color: 'text.disabled', mb: 2 }}>
        <Iconify icon="search" size={40} />
      </Box>
      <Typography variant="h5" component="h1" sx={{ mb: 1 }}>
        Page introuvable dans l&apos;administration
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
        Cette adresse n&apos;existe pas. Utilisez le menu pour revenir à une section connue.
      </Typography>
      <Button
        component={NextLink}
        href="/admin/"
        variant="contained"
        startIcon={<Iconify icon="arrowLeft" size={18} />}
      >
        Retour au tableau de bord
      </Button>
    </Card>
  );
}
