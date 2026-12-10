import { useTheme } from '@mui/material'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { Dayjs } from 'dayjs'
import { Form, FormikProvider } from 'formik'
import { FilterRemove } from 'iconsax-react'
import { ReactNode, useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'

import { publicProjectsIllustration } from 'assets/images'
import { ButtonPrimary } from 'features/common'
import { useMediaQueries } from 'hooks'
import type { ProjectAuditView } from 'libs/api-connectors/backend-connector-reeve/api/events/publicEventsApi.types.ts'
import { LegalDisclosureAttribution } from 'libs/layout-kit/layout-public/components/LegalDisclosureAttribution/LegalDisclosureAttribution.component.tsx'
import { useLayoutPublicContext } from 'libs/layout-kit/layout-public/hooks/useLayoutPublicContext.ts'
import { useSelectedOrganisationName } from 'libs/layout-kit/layout-public/hooks/useSelectedOrganisationName.ts'
import { LayoutPublic } from 'libs/layout-kit/layout-public/LayoutPublic.component.tsx'
import { useTranslations } from 'libs/translations/hooks/useTranslations.ts'
import { ButtonSecondary } from 'libs/ui-kit/components/ButtonSecondary/ButtonSecondary.component.tsx'
import { Chip } from 'libs/ui-kit/components/Chip/Chip.component.tsx'
import { EmptyStatePage } from 'libs/ui-kit/components/EmptyStatePage/EmptyStatePage.component'
import { LegalDisclosureButton } from 'libs/ui-kit/components/LegalDisclosureButton/LegalDisclosureButton.component.tsx'
import { LoaderCentered } from 'libs/ui-kit/components/LoaderCentered/LoaderCentered.component.tsx'
import { AuditFilterBar } from 'modules/public-events-auditor/components/AuditFilterBar/AuditFilterBar.component.tsx'
import { AuditToolbar } from 'modules/public-events-auditor/components/AuditToolbar/AuditToolbar.component.tsx'
import { ModalProject } from 'modules/public-events-auditor/components/ModalProject/ModalProject.component.tsx'
import { useModalProjectView } from 'modules/public-events-auditor/components/ModalProject/ModalProject.hooks.ts'
import { ProjectBreakdownProjects } from 'modules/public-events-auditor/components/ProjectBreakdownProjects/ProjectBreakdownProjects.component.tsx'
import { ProjectList } from 'modules/public-events-auditor/components/ProjectList/ProjectList.component.tsx'
import { useFundingAudit } from 'modules/public-events-auditor/hooks/useFundingAudit.ts'
import { useFundingAuditFilters } from 'modules/public-events-auditor/hooks/useFundingAuditFilters.ts'
import { formatAuditDate } from 'modules/public-events-auditor/utils/format.ts'
import { projectKey } from 'modules/public-events-auditor/utils/projectKey.ts'
import { getOrgPath } from 'routes'

import { ProjectCardsGrid } from '../components/ProjectCardsGrid/ProjectCardsGrid.component'

const Section = ({
  title,
  titleAction,
  description,
  action,
  children
}: {
  title: string
  titleAction?: ReactNode
  description?: string
  action?: ReactNode
  children: ReactNode
}) => {
  const theme = useTheme()

  return (
    <Box display="flex" flexDirection="column" flex={1} minHeight={0} gap={2}>
      <Box display="flex" flexDirection="column" gap={0.5}>
        <Box display="flex" alignItems="center" justifyContent="space-between" gap={2}>
          <Box display="flex" alignItems="center" gap={2}>
            <Typography color={theme.palette.text.primary} variant="h3">
              {title}
            </Typography>
            {titleAction}
          </Box>
          {action}
        </Box>
        {description && (
          <Typography color={theme.palette.text.secondary} variant="body2">
            {description}
          </Typography>
        )}
      </Box>
      {children}
    </Box>
  )
}

export const ViewFundingAudit = () => {
  const { t } = useTranslations()
  const theme = useTheme()
  const navigate = useNavigate()
  const { organisationId: orgIdFromPath } = useParams<{ organisationId: string }>()
  const [searchParams] = useSearchParams()
  const { organisations, selectedOrganisation, setSelectedOrganisation, isDrawerOpen, handleDrawerClose } = useLayoutPublicContext()
  const { isTablet } = useMediaQueries()

  const { combinedFilters, filters, quickFilters, handleClearFilters, hasFiltersSelected, isApplyDisabled, isClearDisabled } = useFundingAuditFilters()
  const [selectedProjectKeys, setSelectedProjectKeys] = useState<string[]>([])
  const { project: selectedProject, projectViewKey, handleProjectViewClose, handleProjectViewOpen, isProjectViewOpen } = useModalProjectView()

  useEffect(() => {
    if (!isTablet && isDrawerOpen) handleDrawerClose()
  }, [isTablet, isDrawerOpen, handleDrawerClose])

  useEffect(() => {
    if (!isTablet && isProjectViewOpen) handleProjectViewClose()
  }, [isTablet, isProjectViewOpen, handleProjectViewClose])

  useEffect(() => {
    const orgId = orgIdFromPath || searchParams.get('organisation_id')
    if (orgId && organisations?.length > 0) {
      const organisationExists = organisations.some((o: { id: string }) => o.id === orgId)
      if (organisationExists) {
        setSelectedOrganisation(orgId)
      }
    }
  }, [orgIdFromPath, searchParams, organisations, setSelectedOrganisation])

  useEffect(() => {
    handleClearFilters()
    setSelectedProjectKeys([])
  }, [selectedOrganisation])

  const effectiveOrganisation = selectedOrganisation || orgIdFromPath || ''
  const organisationName = useSelectedOrganisationName()

  const toApiDate = (value: Dayjs | null) => (value?.isValid() ? value.format('YYYY-MM-DD') : undefined)

  const apiDateFrom = toApiDate(combinedFilters.dateFrom)
  const apiDateTo = toApiDate(combinedFilters.dateTo)

  const { audit, isFetching, hasOrganisation } = useFundingAudit(effectiveOrganisation, apiDateFrom, apiDateTo)

  const isEmptyResult = Boolean(audit && audit.fundingCount === 0 && audit.spendingCount === 0 && audit.refundCount === 0)
  const showFilters = hasOrganisation && audit && (!isEmptyResult || hasFiltersSelected)

  const handleViewEvents = (project: ProjectAuditView) => navigate(`${getOrgPath('projects/events', effectiveOrganisation)}?projectId=${project.projectId}`)
  const handleViewAllEvents = () => navigate(getOrgPath('projects/events', effectiveOrganisation))

  const renderBody = () => {
    if (!hasOrganisation) {
      return (
        <EmptyStatePage
          asset={<Box alt={t({ id: 'auditNoOrganisationMessage' })} component="img" maxWidth="47.5rem" src={publicProjectsIllustration} width="100%" />}
          hint={t({ id: 'auditNoOrganisationHint' })}
          message={t({ id: 'auditNoOrganisationMessage' })}
        />
      )
    }

    if (isFetching && !audit) {
      return (
        <Box alignItems="center" display="flex" height="100%" justifyContent="center" minHeight="20rem">
          <LoaderCentered size={40} />
        </Box>
      )
    }

    if (!audit || isEmptyResult) {
      return hasFiltersSelected ? (
        <EmptyStatePage
          asset={<FilterRemove color={theme.palette.action.disabled} size={56} variant="Outline" />}
          hint={t({ id: 'noResultsHint' })}
          message={t({ id: 'noResultsMessage' })}
        />
      ) : (
        <EmptyStatePage
          asset={<Box alt={t({ id: 'auditNoDataMessage' })} component="img" maxWidth="47.5rem" src={publicProjectsIllustration} width="100%" />}
          hint={t({ id: 'auditNoDataHint' }, { organisation: organisationName })}
          message={t({ id: 'auditNoDataMessage' })}
        />
      )
    }

    const projects = audit.projects

    if (isTablet) {
      return (
        <ProjectList
          key={`${effectiveOrganisation}-${apiDateFrom}-${apiDateTo}`}
          projects={projects}
          isFetching={isFetching}
          onOpen={handleProjectViewOpen}
          onViewEvents={handleViewEvents}
        />
      )
    }

    const keyedProjects = projects.map((project, index) => ({ project, key: projectKey(project, index) }))
    const activeKeys = selectedProjectKeys.filter((key) => keyedProjects.some((entry) => entry.key === key))
    const visibleProjects = activeKeys.length === 0 ? projects : keyedProjects.filter((entry) => activeKeys.includes(entry.key)).map((entry) => entry.project)

    return (
      <Section
        title={t({ id: 'auditProjectBreakdownTitle' })}
        titleAction={
          activeKeys.length > 0 && (
            <Link component="button" type="button" underline="hover" onClick={() => setSelectedProjectKeys([])} sx={{ color: '#408AD8', fontWeight: 600 }}>
              {t({ id: 'clearAll' })}
            </Link>
          )
        }
        action={
          <Link component="button" type="button" underline="hover" onClick={handleViewAllEvents} sx={{ color: '#408AD8', fontWeight: 600 }}>
            {t({ id: 'auditViewAllEvents' })}
          </Link>
        }
      >
        <Box display="flex" flexDirection="column" flex={1} minHeight={0} gap={4}>
          <ProjectCardsGrid projects={projects} selectedKeys={activeKeys} onSelectKeys={setSelectedProjectKeys} organisationId={effectiveOrganisation} />
          <ProjectBreakdownProjects projects={visibleProjects} forceExpandedIds={activeKeys} />
        </Box>
      </Section>
    )
  }

  return (
    <>
      <LayoutPublic.Header>
        <Box flex="1 1 auto" minWidth={0}>
          <LayoutPublic.Header.Details description={t({ id: 'auditViewDescription' })} title={t({ id: 'auditViewTitle' })} />
        </Box>
        <LegalDisclosureButton />
      </LayoutPublic.Header>
      <LayoutPublic.Main flexDirection="column" gap={isTablet ? 0 : 2}>
        {showFilters && !isTablet && <LegalDisclosureAttribution />}
        {showFilters && isTablet && (
          <AuditToolbar hasFiltersSelected={hasFiltersSelected} lastEventDate={audit?.lastEventDate} onViewAllEvents={handleViewAllEvents} />
        )}
        {showFilters && !isTablet && (
          <Box display="flex" alignItems="flex-start" flexWrap="wrap-reverse" gap={1.5}>
            <FormikProvider value={quickFilters}>
              <AuditFilterBar onClear={handleClearFilters} />
            </FormikProvider>
            {audit?.lastEventDate && (
              <Box
                sx={{
                  display: 'flex',
                  flexBasis: { xs: '100%', md: 'auto' },
                  justifyContent: { xs: 'flex-start', md: 'flex-end' },
                  marginLeft: { xs: 0, md: 'auto' },
                  alignSelf: 'flex-end',
                  alignItems: 'center',
                  height: '2.5rem'
                }}
              >
                <Chip color="info" label={t({ id: 'auditLastUpdated' }, { date: formatAuditDate(audit.lastEventDate) })} />
              </Box>
            )}
          </Box>
        )}
        {renderBody()}
      </LayoutPublic.Main>
      <LayoutPublic.Drawer open={isDrawerOpen}>
        <LayoutPublic.Drawer.Header title={t({ id: 'filters' })} onClose={handleDrawerClose} />
        <LayoutPublic.Drawer.Content>
          <FormikProvider value={filters}>
            <Form id="public-projects-filters" noValidate>
              <AuditFilterBar />
            </Form>
          </FormikProvider>
        </LayoutPublic.Drawer.Content>
        <LayoutPublic.Drawer.Footer>
          <Grid container size="grow" spacing={2}>
            <Grid size="grow">
              <ButtonSecondary type="button" onClick={handleClearFilters} disabled={isClearDisabled} fullWidth>
                {t({ id: 'clearAll' })}
              </ButtonSecondary>
            </Grid>
            <Grid size="grow">
              <ButtonPrimary form="public-projects-filters" type="submit" disabled={isApplyDisabled} fullWidth>
                {t({ id: 'applyFilters' })}
              </ButtonPrimary>
            </Grid>
          </Grid>
        </LayoutPublic.Drawer.Footer>
      </LayoutPublic.Drawer>
      {selectedProject && (
        <ModalProject
          key={projectViewKey}
          project={selectedProject}
          isOpen={isProjectViewOpen}
          onClose={handleProjectViewClose}
          onViewEvents={() => handleViewEvents(selectedProject)}
        />
      )}
    </>
  )
}
