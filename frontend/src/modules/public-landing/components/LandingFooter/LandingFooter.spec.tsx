import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles'
import { render, screen } from '@testing-library/react'
import { ThemeProvider as StyledComponentsThemeProvider } from 'styled-components'
import { describe, expect, it } from 'vitest'

import { TranslationsProvider } from 'libs/translations/components/TranslationsProvider/TranslationsProvider.component'
import { theme } from 'libs/ui-kit/theme/theme'

import { LandingFooter } from './LandingFooter.component'

const renderFooter = (partnersCount: number) =>
  render(
    <MuiThemeProvider theme={theme}>
      <StyledComponentsThemeProvider theme={theme}>
        <TranslationsProvider>
          <LandingFooter partnersCount={partnersCount} />
        </TranslationsProvider>
      </StyledComponentsThemeProvider>
    </MuiThemeProvider>
  )

describe('LandingFooter', () => {
  it('omits the partner sentence when no partner is configured', () => {
    renderFooter(0)

    screen.getByText('Data shown in the Indexer is published by third-party organizations.')
    expect(screen.queryByText(/Partner websites/)).toBeNull()
  })

  it('shows the partner sentence when partners are configured', () => {
    renderFooter(1)

    screen.getByText('Data shown in the Indexer is published by third-party organizations. Partner websites linked from this page are operated by those partners.')
  })
})
