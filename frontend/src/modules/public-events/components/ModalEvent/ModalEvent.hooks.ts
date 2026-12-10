import { useState } from 'react'

import { useModal } from 'features/common'
import type { EventView } from 'libs/api-connectors/backend-connector-reeve/api/events/publicEventsApi.types.ts'

export const useModalEventView = () => {
  const [event, setEvent] = useState<EventView | null>(null)

  const { handleModalClose, handleModalOpen, isOpen } = useModal()

  const handleEventViewOpen = (event: EventView) => {
    setEvent(event)
    handleModalOpen()
  }

  return { event, handleEventViewClose: handleModalClose, handleEventViewOpen, isEventViewOpen: isOpen }
}
