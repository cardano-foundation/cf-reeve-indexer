import { useFormik, useFormikContext } from 'formik'
import { useMemo } from 'react'

import { type AutocompleteOption } from 'features/mui/base'
import { useDatesRange, useMediaQueries } from 'hooks'
import { EventProjectEntity, GetEventTypesResponse200 } from 'libs/api-connectors/backend-connector-reeve/api/events/publicEventsApi.types'
import { useFormDateRangeFilterValidation } from 'libs/form-kit/validations/useFormDateRangeFilterValidation.ts'
import { useLayoutPublicContext } from 'libs/layout-kit/layout-public/hooks/useLayoutPublicContext'
import { useGetEventProjectsModel } from 'libs/models/events-model/GetEventProjects/GetEventProjectsModel.service'
import { useGetEventTypesModel } from 'libs/models/events-model/GetEventTypes/GetEventTypesModel.service'

import { DEFAULT_SEARCH_FILTERS_VALUES } from './SearchFilters.consts'
import { SearchFiltersValues } from './SearchFilters.types'

export const getAllEventTypeOptions = (eventTypes: GetEventTypesResponse200 | null | undefined): AutocompleteOption[] => {
  return eventTypes
    ? [...eventTypes].sort((current, next) => current.localeCompare(next)).map((option) => ({ label: option, value: option }))
    : []
}

export const getAllEventProjectOptions = (projects: EventProjectEntity[] | null | undefined): AutocompleteOption[] => {
  return projects
    ? [...projects]
        .filter((option) => Boolean(option) && Object.keys(option).length > 0)
        .sort((current, next) => current.projectId.localeCompare(next.projectId))
        .map(({ projectId, projectTitle }) => ({ label: projectTitle || projectId, value: projectId }))
    : []
}

export const useSearchFiltersOptions = () => {
  const { selectedOrganisation } = useLayoutPublicContext()
  const isOrganisationSelected = Boolean(selectedOrganisation)

  const { eventTypes, isEventTypesFetching } = useGetEventTypesModel({ parameters: { organisationId: selectedOrganisation } }, isOrganisationSelected)
  const { projects, isProjectsFetching } = useGetEventProjectsModel({ parameters: { organisationId: selectedOrganisation } }, isOrganisationSelected)

  const eventTypeOptions = getAllEventTypeOptions(eventTypes)
  const projectOptions = getAllEventProjectOptions(projects)

  const isOptionsLoading = !isOrganisationSelected || (isEventTypesFetching && !eventTypes) || (isProjectsFetching && !projects)

  return {
    eventTypeOptions,
    projectOptions,
    isOptionsLoading
  }
}

export const useSearchDrawerFiltersForm = (lockedProjectId?: string | null) => {
  const validationSchema = useFormDateRangeFilterValidation()
  const { handleDrawerClose } = useLayoutPublicContext()
  const { isTablet } = useMediaQueries()

  const initialValues = useMemo(
    () => ({ ...DEFAULT_SEARCH_FILTERS_VALUES, project: lockedProjectId ? [lockedProjectId] : DEFAULT_SEARCH_FILTERS_VALUES.project }),
    [lockedProjectId]
  )

  const filters = useFormik({
    initialValues,
    validationSchema,
    onSubmit: () => {
      if (isTablet) handleDrawerClose()
    },
    enableReinitialize: true,
    validateOnChange: true
  })

  return { filters }
}

export const useSearchFilters = () => {
  const { values } = useFormikContext<SearchFiltersValues>()

  const { eventTypeOptions, projectOptions, isOptionsLoading } = useSearchFiltersOptions()

  const { dateFromMaxDate, dateFromMinDate, dateToMaxDate, dateToMinDate } = useDatesRange()

  return {
    values,
    dateFromMaxDate,
    dateFromMinDate,
    dateToMaxDate,
    dateToMinDate,
    options: {
      eventTypeOptions,
      projectOptions,
      isOptionsLoading
    }
  }
}
