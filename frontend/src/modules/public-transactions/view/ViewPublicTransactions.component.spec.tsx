import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles'
import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider as StyledComponentsThemeProvider } from 'styled-components'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { TranslationsProvider } from 'libs/translations/components/TranslationsProvider/TranslationsProvider.component'
import { theme } from 'libs/ui-kit/theme/theme'

const { useGetPublicTransactionsModelMock } = vi.hoisted(() => ({ useGetPublicTransactionsModelMock: vi.fn() }))

vi.mock('libs/models/transactions-model/GetPublicTransactions/GetPublicTransactionsModel.service.ts', () => ({
  useGetPublicTransactionsModel: useGetPublicTransactionsModelMock
}))

vi.mock('libs/layout-kit/layout-public/hooks/useLayoutPublicContext.ts', () => ({
  useLayoutPublicContext: () => ({
    organisations: [],
    selectedOrganisation: 'org-1',
    setSelectedOrganisation: vi.fn(),
    isDrawerOpen: false,
    handleDrawerClose: vi.fn()
  })
}))

vi.mock('libs/layout-kit/layout-public/hooks/useSelectedOrganisationName.ts', () => ({
  useSelectedOrganisationName: () => 'Organisation'
}))

vi.mock('modules/public-transactions/components/SearchFilters/SearchFilters.hooks.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof import('modules/public-transactions/components/SearchFilters/SearchFilters.hooks.ts')>()),
  useSearchFiltersOptions: () => ({})
}))

vi.mock('libs/layout-kit/layout-public/LayoutPublic.component.tsx', () => {
  const Wrapper = ({ children }: { children?: ReactNode }) => <div>{children}</div>
  const Details = ({ title }: { title: string; description: string }) => <h1>{title}</h1>
  const Header = Object.assign(Wrapper, { Details })
  const Drawer = Object.assign(({ children }: { children?: ReactNode }) => <div>{children}</div>, { Header: () => null, Content: Wrapper, Footer: Wrapper })

  return { LayoutPublic: { Header, Main: Wrapper, Drawer } }
})

vi.mock('libs/layout-kit/layout-public/components/LegalDisclosureAttribution/LegalDisclosureAttribution.component.tsx', () => ({
  LegalDisclosureAttribution: () => <div>publisher notice</div>
}))

vi.mock('libs/ui-kit/components/LegalDisclosureButton/LegalDisclosureButton.component.tsx', () => ({
  LegalDisclosureButton: () => null
}))

vi.mock('modules/public-transactions/components/TransactionsOverview/TransactionsOverview.component.tsx', () => ({
  TransactionsOverview: () => <div>overview strip</div>
}))

vi.mock('modules/public-transactions/components/TransactionsAbout/TransactionsAbout.component.tsx', () => ({
  TransactionsAbout: () => null
}))

vi.mock('modules/public-transactions/components/SearchedTransactions/SearchedTransactions.component.tsx', () => ({
  SearchedTransactions: () => <div>transactions table</div>
}))

vi.mock('modules/public-transactions/components/SearchFilters/SearchFilters.component.tsx', () => ({
  SearchFilters: () => null
}))

const { ViewPublicTransactions } = await import('modules/public-transactions/view/ViewPublicTransactions.component')

const setViewportWidth = (width: number) => {
  window.matchMedia = vi.fn((query: string) => {
    const maxWidth = /max-width:\s*([\d.]+)px/.exec(query)
    const minWidth = /min-width:\s*([\d.]+)px/.exec(query)

    return {
      matches: (!maxWidth || width <= Number(maxWidth[1])) && (!minWidth || width >= Number(minWidth[1])),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn()
    }
  })
}

const renderView = () =>
  render(
    <MemoryRouter>
      <MuiThemeProvider theme={theme}>
        <StyledComponentsThemeProvider theme={theme}>
          <TranslationsProvider>
            <ViewPublicTransactions />
          </TranslationsProvider>
        </StyledComponentsThemeProvider>
      </MuiThemeProvider>
    </MemoryRouter>
  )

describe('ViewPublicTransactions', () => {
  beforeEach(() => {
    useGetPublicTransactionsModelMock.mockReset()
    useGetPublicTransactionsModelMock.mockReturnValue({ transactions: { transactions: [{}] }, isTransactionsFetching: false })
  })

  it('renders the small screen fallback at 1279px without sending the list query', () => {
    setViewportWidth(1279)

    renderView()

    screen.getByText('The transaction explorer is designed for larger screens.')
    screen.getByRole('button', { name: 'Copy link' })
    screen.getByText('publisher notice')
    screen.getByText('overview strip')
    expect(screen.queryByText('transactions table')).toBeNull()
    expect(useGetPublicTransactionsModelMock.mock.calls.every(([, , isEnabled]) => isEnabled === false)).toBe(true)
  })

  it('renders the full page at 1280px and sends the list query', () => {
    setViewportWidth(1280)

    renderView()

    screen.getByText('transactions table')
    expect(screen.queryByText('The transaction explorer is designed for larger screens.')).toBeNull()
    expect(useGetPublicTransactionsModelMock.mock.calls.every(([, , isEnabled]) => isEnabled === true)).toBe(true)
  })
})
