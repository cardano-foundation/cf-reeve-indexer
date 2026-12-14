import { useTheme } from '@mui/material'
import Accordion from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary from '@mui/material/AccordionSummary'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import { ArrowDown2, ArrowUp2 } from 'iconsax-react'
import { Fragment } from 'react'

import { Modal } from 'features/common'
import { useMediaQueries } from 'hooks'
import { useTranslations } from 'libs/translations/hooks/useTranslations.ts'
import { ButtonIcon } from 'libs/ui-kit/components/ButtonIcon/ButtonIcon.component.tsx'
import { ButtonSecondary } from 'libs/ui-kit/components/ButtonSecondary/ButtonSecondary.component.tsx'
import { DetailSectionHeaderStyled, DetailSectionStyled } from 'libs/ui-kit/components/DetailSection/DetailSection.styles.tsx'
import { ModalFullScreenActionsStyled, ModalFullScreenContentStyled } from 'libs/ui-kit/components/ModalFullScreen/ModalFullScreen.styles.tsx'
import { ProjectAmounts } from 'modules/public-events-auditor/components/ProjectAmounts/ProjectAmounts.component.tsx'

import { useExpandedSubProjects } from './ModalProject.hooks'
import type { ModalProjectProps, ProjectMilestonesProps } from './ModalProject.types'

const ProjectMilestones = ({ milestones, currency }: ProjectMilestonesProps) => {
  const { t } = useTranslations()

  return (
    <DetailSectionStyled overflow="hidden">
      <DetailSectionHeaderStyled>
        <Typography color="inherit" fontWeight="inherit" variant="body2">
          {t({ id: 'auditMilestonesWithCount' }, { count: milestones.length })}
        </Typography>
      </DetailSectionHeaderStyled>
      {milestones.map((milestone, index) => (
        <Fragment key={`${milestone.milestoneId ?? milestone.milestoneTitle ?? 'milestone'}-${index}`}>
          {index > 0 && <Divider />}
          <Box display="flex" flexDirection="column" gap={1} px={2} py={1.5}>
            <Box display="flex" flexDirection="column">
              <Typography variant="subtitle2" sx={{ overflowWrap: 'anywhere' }}>
                {milestone.milestoneTitle || milestone.milestoneId || '-'}
              </Typography>
              {milestone.proId && (
                <Typography color="text.secondary" variant="caption" sx={{ overflowWrap: 'anywhere' }}>
                  {t({ id: 'auditIdLabel' }, { id: milestone.proId })}
                </Typography>
              )}
            </Box>
            <ProjectAmounts
              allocated={milestone.allocatedAmount}
              refunded={milestone.refundedAmount}
              spent={milestone.spentAmount}
              currency={currency}
              hasUtilisation={false}
            />
          </Box>
        </Fragment>
      ))}
    </DetailSectionStyled>
  )
}

export const ModalProject = ({ project, isOpen, onClose, onViewEvents }: ModalProjectProps) => {
  const { t } = useTranslations()
  const theme = useTheme()
  const { isMobile } = useMediaQueries()

  const title = project.projectTitle || project.projectId || t({ id: 'auditUnattributed' })

  const subProjectKeys = project.subProjects.map((subProject, index) => `${subProject.subProjectId ?? subProject.subProjectTitle ?? 'subproject'}-${index}`)

  const { isAllExpanded, isExpanded, handleToggle, handleToggleAll } = useExpandedSubProjects(subProjectKeys)

  return (
    <Modal aria-labelledby="modal-project-title" fullScreen={isMobile} isOpen={isOpen} onClose={onClose}>
      <Modal.Header id="modal-project-title" backButtonLabel={isMobile ? t({ id: 'back' }) : undefined} hasCloseButton={!isMobile}>
        {t({ id: 'auditProjectDetails' })}
      </Modal.Header>
      <ModalFullScreenContentStyled>
        <Box display="flex" flexDirection="column" gap={3}>
          <DetailSectionStyled display="flex" flexDirection="column" gap={2} p={2}>
            <Box display="flex" flexDirection="column">
              <Typography variant="subtitle2" sx={{ overflowWrap: 'anywhere' }}>
                {title}
              </Typography>
              {project.proId && (
                <Typography color="text.secondary" variant="caption" sx={{ overflowWrap: 'anywhere' }}>
                  {t({ id: 'auditIdLabel' }, { id: project.proId })}
                </Typography>
              )}
            </Box>
            <ProjectAmounts allocated={project.allocatedAmount} refunded={project.refundedAmount} spent={project.spentAmount} currency={project.currency} />
          </DetailSectionStyled>
          {project.subProjects.length > 0 && (
            <DetailSectionStyled overflow="hidden">
              <DetailSectionHeaderStyled>
                <Typography color="inherit" fontWeight="inherit" variant="body2">
                  {t({ id: 'auditSubprojectsWithCount' }, { count: project.subProjects.length })}
                </Typography>
                <ButtonIcon aria-label={t({ id: isAllExpanded ? 'collapseAllRows' : 'expandAllRows' })} size="small" onClick={handleToggleAll} sx={{ mr: -1 }}>
                  {isAllExpanded ? (
                    <ArrowUp2 color={theme.palette.text.secondary} size={16} />
                  ) : (
                    <ArrowDown2 color={theme.palette.text.secondary} size={16} />
                  )}
                </ButtonIcon>
              </DetailSectionHeaderStyled>
              {project.subProjects.map((subProject, index) => (
                <Accordion
                  key={subProjectKeys[index]}
                  expanded={isExpanded(subProjectKeys[index])}
                  onChange={handleToggle(subProjectKeys[index])}
                  disableGutters
                  elevation={0}
                  square
                  slotProps={{ transition: { unmountOnExit: true } }}
                  sx={{ background: 'transparent' }}
                >
                  <AccordionSummary
                    expandIcon={<ArrowDown2 color={theme.palette.text.secondary} size={16} />}
                    sx={{ minHeight: 0, px: 2, '& .MuiAccordionSummary-content': { my: 1.5 } }}
                  >
                    <Typography flex={1} minWidth={0} pr={1} variant="subtitle2" sx={{ overflowWrap: 'anywhere' }}>
                      {subProject.subProjectTitle || subProject.subProjectId || t({ id: 'auditUnattributed' })}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ display: 'flex', flexDirection: 'column', gap: 2, px: 2, pt: 0, pb: 2 }}>
                    {subProject.proId && (
                      <Typography color="text.secondary" variant="caption" sx={{ overflowWrap: 'anywhere' }}>
                        {t({ id: 'auditIdLabel' }, { id: subProject.proId })}
                      </Typography>
                    )}
                    <ProjectAmounts
                      allocated={subProject.allocatedAmount}
                      refunded={subProject.refundedAmount}
                      spent={subProject.spentAmount}
                      currency={project.currency}
                    />
                    {subProject.milestones.length > 0 && <ProjectMilestones milestones={subProject.milestones} currency={project.currency} />}
                  </AccordionDetails>
                </Accordion>
              ))}
            </DetailSectionStyled>
          )}
          {project.subProjects.length === 0 && project.milestones.length > 0 && (
            <ProjectMilestones milestones={project.milestones} currency={project.currency} />
          )}
        </Box>
      </ModalFullScreenContentStyled>
      <ModalFullScreenActionsStyled>
        <ButtonSecondary onClick={onViewEvents}>{t({ id: 'auditViewEvents' })}</ButtonSecondary>
      </ModalFullScreenActionsStyled>
    </Modal>
  )
}
