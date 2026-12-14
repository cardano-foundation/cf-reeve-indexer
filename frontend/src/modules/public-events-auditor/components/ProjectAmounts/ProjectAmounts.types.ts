export interface ProjectAmountsProps {
  allocated: number
  refunded: number
  spent: number
  currency: string | null
  hasUtilisation?: boolean
}
