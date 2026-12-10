import { useTheme } from '@mui/material'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import { ArrowRight2 } from 'iconsax-react'
import { useState } from 'react'

import { useTranslations } from 'libs/translations/hooks/useTranslations.ts'
import { ButtonSecondary } from 'libs/ui-kit/components/ButtonSecondary/ButtonSecondary.component.tsx'
import { useCardListLoadMore } from 'libs/ui-kit/components/CardList/CardList.hooks.ts'
import { CardActionStyled, CardDetailStyled, CardListStyled } from 'libs/ui-kit/components/CardList/CardList.styles.tsx'
import { UtilisationBar } from 'modules/public-events-auditor/components/UtilisationBar/UtilisationBar.component.tsx'
import { formatAuditAmount } from 'modules/public-events-auditor/utils/format.ts'
import { projectKey } from 'modules/public-events-auditor/utils/projectKey.ts'

import { PROJECT_LIST_PAGE_SIZE } from './ProjectList.consts'
import type { ProjectListProps } from './ProjectList.types'

export const ProjectList = ({ projects, isFetching, onOpen, onViewEvents }: ProjectListProps) => {
  const { t } = useTranslations()
  const theme = useTheme()

  const [visibleCount, setVisibleCount] = useState(PROJECT_LIST_PAGE_SIZE)

  const visibleProjects = projects.slice(0, visibleCount)

  const { listRef, loadMoreRef, handleLoadMore } = useCardListLoadMore(visibleProjects.length, isFetching, () =>
    setVisibleCount((count) => count + PROJECT_LIST_PAGE_SIZE)
  )

  return (
    <Box display="flex" flexDirection="column" gap={2}>
      <CardListStyled ref={listRef} aria-busy={isFetching} component="ul">
        {visibleProjects.map((project, index) => {
          const key = projectKey(project, index)
          const title = project.projectTitle || project.projectId || t({ id: 'auditUnattributed' })
          const childrenCount = project.subProjects.length
            ? t({ id: 'auditSubprojectsCount' }, { count: project.subProjects.length })
            : t({ id: 'auditMilestonesCount' }, { count: project.milestones.length })

          return (
            <CardDetailStyled key={key} component="li">
              <Box alignItems="center" display="flex" gap={2} justifyContent="space-between">
                <CardActionStyled aria-haspopup="dialog" onClick={() => onOpen(project, key)}>
                  <Typography component="span" variant="subtitle2" sx={{ overflowWrap: 'anywhere' }}>
                    {title}
                  </Typography>
                </CardActionStyled>
                <ArrowRight2 aria-hidden color={theme.palette.text.secondary} size={16} style={{ flex: 'none' }} />
              </Box>
              <Divider />
              <Box display="flex" flexDirection="column">
                <Typography color="text.secondary" variant="body2">
                  {t({ id: 'auditFunding' })}
                </Typography>
                <Typography fontWeight={600} variant="body2">
                  {formatAuditAmount(project.allocatedAmount, project.currency)}
                </Typography>
              </Box>
              <Box display="flex" flexDirection="column">
                <Typography color="text.secondary" variant="body2">
                  {t({ id: 'auditSpent' })}
                </Typography>
                <Typography fontWeight={600} variant="body2">
                  {formatAuditAmount(project.spentAmount, project.currency)}
                </Typography>
                <UtilisationBar allocated={project.allocatedAmount} spent={project.spentAmount} />
              </Box>
              <Box alignItems="center" display="flex" gap={2} justifyContent="space-between">
                <Typography color="text.secondary" variant="body2">
                  {childrenCount}
                </Typography>
                <ButtonSecondary
                  aria-label={t({ id: 'auditViewEventsOf' }, { name: title })}
                  onClick={() => onViewEvents(project)}
                  sx={{ position: 'relative', zIndex: 1, flex: 'none' }}
                >
                  {t({ id: 'auditViewEvents' })}
                </ButtonSecondary>
              </Box>
            </CardDetailStyled>
          )
        })}
      </CardListStyled>
      <Box alignItems="center" display="flex" flexDirection="column" gap={1}>
        <Typography color="text.secondary" role="status" variant="body2">
          {t({ id: 'auditProjectsLoadedCount' }, { count: visibleProjects.length, total: projects.length })}
        </Typography>
        {visibleProjects.length < projects.length && (
          <ButtonSecondary ref={loadMoreRef} onClick={handleLoadMore} fullWidth>
            {t({ id: 'loadMore' })}
          </ButtonSecondary>
        )}
      </Box>
    </Box>
  )
}
