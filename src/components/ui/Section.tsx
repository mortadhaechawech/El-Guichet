import Box, { type BoxProps } from '@mui/material/Box';
import Container from '@mui/material/Container';
import type { ReactNode } from 'react';

/** A page section with the reference's vertical rhythm (80px / 120px). */
export function Section({
  children,
  neutral = false,
  compact = false,
  id,
  component = 'section',
  sx,
  containerSx,
  ...other
}: {
  children: ReactNode;
  neutral?: boolean;
  compact?: boolean;
  id?: string;
  containerSx?: BoxProps['sx'];
} & BoxProps) {
  return (
    <Box
      component={component}
      id={id}
      sx={[
        {
          py: compact ? { xs: 6, md: 8 } : { xs: 10, md: 15 },
          bgcolor: neutral ? 'background.neutral' : 'transparent',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      <Container sx={containerSx}>{children}</Container>
    </Box>
  );
}
