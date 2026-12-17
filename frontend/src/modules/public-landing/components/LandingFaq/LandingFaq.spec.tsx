import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles'
import { render, screen } from '@testing-library/react'
import { ThemeProvider as StyledComponentsThemeProvider } from 'styled-components'
import { describe, expect, it } from 'vitest'

import { TranslationsProvider } from 'libs/translations/components/TranslationsProvider/TranslationsProvider.component'
import { theme } from 'libs/ui-kit/theme/theme'

import { LandingFaq } from './LandingFaq.component'

const renderFaq = (partnersCount: number) =>
  render(
    <MuiThemeProvider theme={theme}>
      <StyledComponentsThemeProvider theme={theme}>
        <TranslationsProvider>
          <LandingFaq partnersCount={partnersCount} />
        </TranslationsProvider>
      </StyledComponentsThemeProvider>
    </MuiThemeProvider>
  )

describe('LandingFaq', () => {
  it('omits the partner sentence when no partner is configured', () => {
    renderFaq(0)

    screen.getByText(/does not independently verify or audit the figures\.$/)
    expect(screen.queryByText(/partner's own website/)).toBeNull()
  })

  it('shows the partner sentence when partners are configured', () => {
    renderFaq(1)

    screen.getByText(/audit the figures\. Data shown on a partner's own website is the partner's responsibility\.$/)
  })
})
