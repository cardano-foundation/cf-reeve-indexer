import { useTheme } from '@mui/material'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { GridColDef } from '@mui/x-data-grid'
import dayjs from 'dayjs'
import { ExportSquare } from 'iconsax-react'
import { useMemo, useRef, useState } from 'react'

import { useMediaQueries } from 'hooks'
import { GetPublicReportsResponse200, ReportEntity } from 'libs/api-connectors/backend-connector-reeve/api/reports/publicReportsApi.types'
import { PAGINATION_CONFIG, usePagination } from 'libs/hooks/usePagination'
import { useSorting } from 'libs/hooks/useSorting'
import { useSelectedOrganisationName } from 'libs/layout-kit/layout-public/hooks/useSelectedOrganisationName.ts'
import { useTranslations } from 'libs/translations/hooks/useTranslations.ts'
import { ButtonSecondary } from 'libs/ui-kit/components/ButtonSecondary/ButtonSecondary.component.tsx'
import { CellText } from 'libs/ui-kit/components/CellText/CellText.component.tsx'
import { DataGridContainer } from 'libs/ui-kit/components/DataGrid/DataGridContainer.component.tsx'
import { EXPLORER_TX_URL } from 'libs/ui-kit/components/LinkExplorer/LinkExplorer.consts.ts'
import { Tooltip } from 'libs/ui-kit/components/Tooltip/Tooltip.component.tsx'
import { ChipAccountingRegime } from 'modules/public-reports/components/ChipAccountingRegime/ChipAccountingRegime.component.tsx'
import { ModalAttestation } from 'modules/public-reports/components/ModalAttestation/ModalAttestation.component.tsx'
import type { SelectedAttestation } from 'modules/public-reports/components/ModalAttestation/ModalAttestation.types'
import { ReportAttestations } from 'modules/public-reports/components/ReportAttestations/ReportAttestations.component.tsx'
import { ReportCards } from 'modules/public-reports/components/ReportCards/ReportCards.component.tsx'
import { ReportsToolbar } from 'modules/public-reports/components/ReportsToolbar/ReportsToolbar.component'
import { useAttestationsLoading } from 'modules/public-reports/hooks/useAttestationKinds.ts'
import { formatCurrency } from 'modules/public-reports/utils/format.ts'
import { getReportPeriod } from 'modules/public-reports/utils/payload.ts'

interface TableReportsPublicProps {
  data: GetPublicReportsResponse200 | null
  pagination: ReturnType<typeof usePagination>
  sorting: ReturnType<typeof useSorting>
  onViewOpen: (report: ReportEntity) => void
  hasFiltersSelected: boolean
  isFetching: boolean
}

export const TableReportsPublic = ({ data, pagination, sorting, onViewOpen, hasFiltersSelected, isFetching }: TableReportsPublicProps) => {
  const { page, rowsPerPage, handlePagination } = pagination
  const { sortBy, sortOrder, handleSorting } = sorting

  const { t } = useTranslations()
  const organisationName = useSelectedOrganisationName()
  const { isTablet } = useMediaQueries()

  const theme = useTheme()

  const [selectedAttestation, setSelectedAttestation] = useState<SelectedAttestation | null>(null)

  const isAttestationsLoading = useAttestationsLoading(data?.reports ?? [])

  const rowCountRef = useRef(data?.total || 0)

  const rowCount = useMemo(() => {
    if (data?.total !== undefined) {
      rowCountRef.current = data.total
    }

    return rowCountRef.current
  }, [data?.total])

  const columns: GridColDef[] = [
    {
      field: 'subType',
      headerName: t({ id: 'report' }),
      valueFormatter: (value) => t({ id: value }),
      hideable: false,
      sortable: true,
      flex: 1,
      minWidth: 192
    },
    {
      field: 'period',
      headerName: t({ id: 'period' }),
      valueGetter: (_, row) => {
        const { intervalType, period, year } = row

        return getReportPeriod(intervalType, period, year)
      },
      hideable: false,
      sortable: true,
      flex: 1,
      minWidth: 192
    },
    {
      field: 'accountingRegime',
      headerName: t({ id: 'standard' }),
      renderCell: ({ row }) => <ChipAccountingRegime accountingRegime={row.accountingRegime} />,
      hideable: false,
      sortable: false,
      flex: 1,
      minWidth: 192
    },
    {
      field: 'currency',
      headerName: t({ id: 'currency' }),
      valueFormatter: (value) => formatCurrency(value),
      hideable: false,
      sortable: false,
      flex: 1,
      minWidth: 192
    },
    {
      field: 'attestations',
      headerName: t({ id: 'attestation' }),
      renderHeader: () => (
        <Tooltip title={t({ id: 'attestationsHeaderInfo' })}>
          <span className="MuiDataGrid-columnHeaderTitle">{t({ id: 'attestation' })}</span>
        </Tooltip>
      ),
      renderCell: ({ row }) => <ReportAttestations report={row} isLoading={isAttestationsLoading} onSelect={(kind) => setSelectedAttestation({ report: row, kind })} />,
      hideable: false,
      sortable: false,
      flex: 1,
      minWidth: 240
    },
    {
      field: 'txHash',
      headerName: t({ id: 'onChainRecord' }),
      renderCell: ({ value }) =>
        value ? (
          <Box alignItems="center" display="flex" gap={1}>
            <Tooltip title={value}>
              <Typography component="span" variant="body2">{`${value.slice(0, 4)}...${value.slice(-4)}`}</Typography>
            </Tooltip>
            <Tooltip title={t({ id: 'openInExplorer' })}>
              <Link display="flex" href={`${EXPLORER_TX_URL}${encodeURIComponent(value)}`} rel="noreferrer" target="_blank">
                <ExportSquare color={theme.palette.action.active} size={20} variant="Outline" />
              </Link>
            </Tooltip>
          </Box>
        ) : (
          <CellText value={value} />
        ),
      hideable: false,
      sortable: true,
      flex: 1,
      minWidth: 144
    },
    {
      field: 'blockTime',
      headerName: t({ id: 'published' }),
      valueFormatter: (value) => (value ? dayjs.unix(value).format('DD/MM/YYYY') : '-'),
      hideable: false,
      sortable: false,
      flex: 1,
      minWidth: 144
    },
    {
      field: 'actions',
      headerName: '',
      renderCell: ({ row }) => (
        <ButtonSecondary size="small" onClick={() => onViewOpen(row)}>
          {t({ id: 'view' })}
        </ButtonSecondary>
      ),
      hideable: false,
      sortable: false,
      resizable: false,
      width: 96
    }
  ]

  return (
    <>
      <Box
        sx={{ background: { xs: `linear-gradient(${theme.palette.background.paper} calc(100% - ${theme.spacing(1)}), transparent)`, smw: 'none' } }}
        mt={{ xs: -2, sm: -1, smw: 0 }}
        pb={{ xs: 2, smw: 0 }}
        position={{ xs: 'sticky', smw: 'static' }}
        pt={{ xs: 2, smw: 0 }}
        top={0}
        zIndex="appBar"
      >
        <DataGridContainer>
          <DataGridContainer.Toolbar>
            <ReportsToolbar />
          </DataGridContainer.Toolbar>
          {!isTablet && (
            <DataGridContainer.Table
              sx={{ '--DataGrid-overlayHeight': '20rem' }}
              autoHeight
              sortModel={[{ field: sortBy, sort: sortOrder }]}
              noRowsHint={t({ id: 'noPublicReportsHint' }, { organisation: organisationName })}
              noRowsMessage={t({ id: 'nothingHereMessage' })}
              paginationModel={{ page, pageSize: rowsPerPage }}
              paginationMode="server"
              sortingMode="server"
              rowCount={rowCount}
              columns={columns}
              rows={data?.reports ?? []}
              getRowId={(row) => `${row.organisationId}-${row.subType}-${row.intervalType}-${row.year}-${row.period}-${row.ver}-${row.txHash}`}
              onPaginationModelChange={(model) => {
                const { page, pageSize } = model

                handlePagination(page, pageSize)
              }}
              onSortModelChange={(model) => {
                const [current] = model

                handleSorting(current.field, current.sort)
              }}
              hasFiltersSelected={hasFiltersSelected}
              isLoading={isFetching}
              disableColumnMenu
            />
          )}
        </DataGridContainer>
      </Box>
      {isTablet && (
        <ReportCards
          data={data}
          hasFiltersSelected={hasFiltersSelected}
          isFetching={isFetching}
          isAttestationsLoading={isAttestationsLoading}
          onViewOpen={onViewOpen}
          onAttestationSelect={(report, kind) => setSelectedAttestation({ report, kind })}
          onLoadMore={() => handlePagination(0, rowsPerPage + PAGINATION_CONFIG.ROWS_PER_PAGE)}
        />
      )}
      {selectedAttestation && <ModalAttestation {...selectedAttestation} onClose={() => setSelectedAttestation(null)} />}
    </>
  )
}
