import Box, { BoxProps as BoxPropsMUI } from '@mui/material/Box'
import { styled } from 'styled-components'

export const DetailSectionStyled = styled(Box)<BoxPropsMUI>`
  && {
    background: ${({ theme }) => theme.palette.background.default};
    border: 1px solid ${({ theme }) => theme.palette.divider};
    border-radius: ${({ theme }) => Number(theme.shape.borderRadius) * 2}px;
    box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.1);
  }
`

export const DetailSectionHeaderStyled = styled(Box)<BoxPropsMUI>`
  && {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${({ theme }) => theme.spacing(2)};
    height: 3rem;
    padding: ${({ theme }) => theme.spacing(0.25, 2)};
    background: ${({ theme }) => theme.palette.background.paper};
    border-bottom: 1px solid ${({ theme }) => theme.palette.divider};
    color: ${({ theme }) => theme.palette.text.secondary};
    font-weight: 600;
  }
`
