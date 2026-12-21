import Box from '@mui/material/Box';
import type { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { WhatsAppCta } from './WhatsAppCta';
import { SkipLink } from './SkipLink';

/** Header + main + footer + the persistent WhatsApp call to action. */
export function MainLayout({ children }: { children: ReactNode }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      <SkipLink />
      <Header />
      <Box
        component="main"
        id="main"
        sx={{
          flexGrow: 1,
          // Room for the fixed WhatsApp bar on mobile.
          pb: { xs: 11, md: 0 },
        }}
      >
        {children}
      </Box>
      <Footer />
      <WhatsAppCta />
    </Box>
  );
}
