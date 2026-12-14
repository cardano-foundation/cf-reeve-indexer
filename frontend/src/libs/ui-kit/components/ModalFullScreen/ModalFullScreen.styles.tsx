import { styled } from 'styled-components'

import { Modal } from 'features/common'

export const ModalFullScreenActionsStyled = styled(Modal.Actions)(
  ({ theme }) => `
  && {
    border-top: 1px solid ${theme.palette.divider};

    ${theme.breakpoints.down('sm')} {
      gap: ${theme.spacing(1)};
      margin-top: auto;
      padding: ${theme.spacing(2)};
      padding-bottom: calc(${theme.spacing(2)} + env(safe-area-inset-bottom, 0px));

      & > * {
        flex: 1 1 0;
        min-width: 0;
        margin: 0;
      }
    }
  }
`
)

export const ModalFullScreenContentStyled = styled(Modal.Content)(
  ({ theme }) => `
  &&& {
    ${theme.breakpoints.down('sm')} {
      padding-top: ${theme.spacing(1)};
    }
  }
`
)
