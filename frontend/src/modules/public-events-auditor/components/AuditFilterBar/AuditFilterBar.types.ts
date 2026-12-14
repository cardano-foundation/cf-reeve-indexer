import type { Dayjs } from 'dayjs'

export interface AuditFilterValues extends Record<string, unknown> {
  dateFrom: Dayjs | null
  dateTo: Dayjs | null
}

export interface AuditFilterBarProps {
  onClear?: () => void
}
