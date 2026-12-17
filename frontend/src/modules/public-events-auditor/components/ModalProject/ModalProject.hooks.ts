import { SyntheticEvent, useState } from 'react'

import { useModal } from 'features/common'
import type { ProjectAuditView } from 'libs/api-connectors/backend-connector-reeve/api/events/publicEventsApi.types.ts'

export const useExpandedSubProjects = (subProjectKeys: string[]) => {
  const [expandedKeys, setExpandedKeys] = useState<string[]>([])

  const isAllExpanded = subProjectKeys.length > 0 && subProjectKeys.every((key) => expandedKeys.includes(key))

  const isExpanded = (key: string) => expandedKeys.includes(key)

  const handleToggle = (key: string) => (_event: SyntheticEvent, isExpanded: boolean) =>
    setExpandedKeys((keys) => (isExpanded ? [...keys, key] : keys.filter((current) => current !== key)))

  const handleToggleAll = () => setExpandedKeys(isAllExpanded ? [] : subProjectKeys)

  return { isAllExpanded, isExpanded, handleToggle, handleToggleAll }
}

export const useModalProjectView = () => {
  const [selected, setSelected] = useState<{ project: ProjectAuditView; key: string } | null>(null)

  const { handleModalClose, handleModalOpen, isOpen } = useModal()

  const handleProjectViewOpen = (project: ProjectAuditView, key: string) => {
    setSelected({ project, key })
    handleModalOpen()
  }

  return {
    project: selected?.project ?? null,
    projectViewKey: selected?.key,
    handleProjectViewClose: handleModalClose,
    handleProjectViewOpen,
    isProjectViewOpen: isOpen
  }
}
