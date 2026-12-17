import Box from '@mui/material/Box'
import { styled } from 'styled-components'

interface LogoContainerStyledProps {
  $isSidebarOpen: boolean
}

export const LogoContainerStyled = styled(Box)<LogoContainerStyledProps>`
  && {
    display: flex;
    width: 100%;
    padding: ${({ theme, $isSidebarOpen }) => ($isSidebarOpen ? theme.spacing(3, 4) : theme.spacing(3, 1))};
    align-items: center;
    justify-content: center;
    gap: ${({ theme }) => theme.spacing(0.5)};
  }
`

interface CollapsibleLabelStyledProps {
  $isVisible: boolean
  $gapSide: 'start' | 'end'
}

export const CollapsibleLabelStyled = styled.span<CollapsibleLabelStyledProps>`
  && {
    display: inline-block;
    max-width: ${({ $isVisible }) => ($isVisible ? '12rem' : '0')};
    ${({ $gapSide }) => ($gapSide === 'start' ? 'margin-inline-start' : 'margin-inline-end')}: ${({ theme, $isVisible }) => ($isVisible ? theme.spacing(1) : '0')};
    overflow: hidden;
    white-space: nowrap;
    opacity: ${({ $isVisible }) => ($isVisible ? 1 : 0)};
    transition:
      max-width 0.3s ease-in-out,
      margin 0.3s ease-in-out,
      opacity 0.3s ease-in-out;
  }
`

interface CollapsibleRowStyledProps {
  $isVisible: boolean
}

export const CollapsibleRowStyled = styled(Box)<CollapsibleRowStyledProps>`
  && {
    max-height: ${({ $isVisible }) => ($isVisible ? '2rem' : '0')};
    margin-top: ${({ theme, $isVisible }) => ($isVisible ? theme.spacing(0.5) : '0')};
    padding-inline: ${({ theme }) => theme.spacing(0.5)};
    overflow: hidden;
    opacity: ${({ $isVisible }) => ($isVisible ? 1 : 0)};
    visibility: ${({ $isVisible }) => ($isVisible ? 'visible' : 'hidden')};
    transition:
      max-height 0.3s ease-in-out,
      margin-top 0.3s ease-in-out,
      opacity 0.3s ease-in-out,
      visibility 0.3s;
  }
`

interface LogoStyledProps {
  $isSidebarOpen: boolean
}

export const LogoStyled = styled(Box)<LogoStyledProps>`
  && {
    display: flex;
    width: 4rem;
    align-items: center;
    justify-self: center;

    & svg {
      width: 100%;
    }
  }
`
