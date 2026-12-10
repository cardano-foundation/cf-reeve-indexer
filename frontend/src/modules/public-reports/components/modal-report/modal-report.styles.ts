import styled from 'styled-components'

import { Grid } from 'features/mui/base'

export const ContentStyled = styled(Grid)(
  ({ theme }) => `
  && {
    padding: ${theme.spacing(2)};
    background: ${theme.palette.background.default};
    border: 1px solid ${theme.palette.divider};
    border-radius: ${Number(theme.shape.borderRadius) * 2}px;

    ${theme.breakpoints.up('sm')} {
      padding: ${theme.spacing(3)};
    }
  }
`
)
