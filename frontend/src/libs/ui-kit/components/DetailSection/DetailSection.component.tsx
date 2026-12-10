import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import type { DetailSectionRowProps } from './DetailSection.types'

export const DetailSectionRow = ({ label, value }: DetailSectionRowProps) => (
  <Box alignItems="baseline" display="flex" gap={2} justifyContent="space-between">
    <Typography color="text.secondary" flex="none" variant="body2">
      {label}
    </Typography>
    <Typography component="div" fontWeight={600} minWidth={0} textAlign="right" variant="body2" sx={{ overflowWrap: 'anywhere' }}>
      {value}
    </Typography>
  </Box>
)
