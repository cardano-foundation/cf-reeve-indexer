import dayjs from 'dayjs'

import { formatNumber } from 'libs/utils/format.ts'

export const formatEventType = (type: string) => {
  const words = type.toLowerCase().replace(/_/g, ' ')

  return words.charAt(0).toUpperCase() + words.slice(1)
}

export const formatEventDate = (date: string | null) => (date ? dayjs(date, 'YYYY-MM-DD').format('DD/MM/YYYY') : null)

export const formatEventAmount = (amount: number | null, currency: string | null) =>
  amount || amount === 0 ? [formatNumber(amount), currency].filter(Boolean).join(' ') : null
