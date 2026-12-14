import { IdentityAttestationView, ReportEntity } from 'libs/api-connectors/backend-connector-reeve/api/reports/publicReportsApi.types'

export type AttestationKind = 'organisation' | 'auditor'

export interface SelectedAttestation {
  report: ReportEntity
  kind: AttestationKind
}

export interface ModalAttestationProps extends SelectedAttestation {
  onClose: () => void
}

export interface AttestationDetailsProps {
  identity: IdentityAttestationView
}
