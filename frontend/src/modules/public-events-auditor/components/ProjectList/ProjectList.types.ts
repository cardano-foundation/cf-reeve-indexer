import type { ProjectAuditView } from 'libs/api-connectors/backend-connector-reeve/api/events/publicEventsApi.types.ts'

export interface ProjectListProps {
  projects: ProjectAuditView[]
  isFetching: boolean
  onOpen: (project: ProjectAuditView, key: string) => void
  onViewEvents: (project: ProjectAuditView) => void
}
