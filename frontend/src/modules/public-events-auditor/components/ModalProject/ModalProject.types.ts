import type { MilestoneAuditView, ProjectAuditView } from 'libs/api-connectors/backend-connector-reeve/api/events/publicEventsApi.types.ts'

export interface ModalProjectProps {
  project: ProjectAuditView
  isOpen: boolean
  onClose: () => void
  onViewEvents: () => void
}

export interface ProjectMilestonesProps {
  milestones: MilestoneAuditView[]
  currency: string | null
}
