import { useFormik } from 'formik'
import { noop } from 'lodash'

import { useMediaQueries } from 'hooks'
import { useFormDateRangeFilterValidation } from 'libs/form-kit/validations/useFormDateRangeFilterValidation.ts'
import { useLayoutPublicContext } from 'libs/layout-kit/layout-public/hooks/useLayoutPublicContext.ts'

import { DEFAULT_AUDIT_FILTERS_VALUES } from './AuditFilterBar.consts'
import type { AuditFilterValues } from './AuditFilterBar.types'

export const useAuditQuickFiltersForm = () => {
  const validationSchema = useFormDateRangeFilterValidation()

  const quickFilters = useFormik<AuditFilterValues>({
    initialValues: DEFAULT_AUDIT_FILTERS_VALUES,
    validationSchema,
    onSubmit: noop
  })

  return { quickFilters }
}

export const useAuditDrawerFiltersForm = () => {
  const validationSchema = useFormDateRangeFilterValidation()
  const { handleDrawerClose } = useLayoutPublicContext()
  const { isTablet } = useMediaQueries()

  const filters = useFormik<AuditFilterValues>({
    initialValues: DEFAULT_AUDIT_FILTERS_VALUES,
    validationSchema,
    onSubmit: () => {
      if (isTablet) handleDrawerClose()
    },
    enableReinitialize: true,
    validateOnChange: true
  })

  return { filters }
}
