import { useEffect, useRef } from 'react'

export const useCardListLoadMore = (itemsCount: number, isFetching: boolean, onLoadMore: () => void) => {
  const listRef = useRef<HTMLUListElement>(null)
  const loadMoreRef = useRef<HTMLButtonElement>(null)
  const focusIndexRef = useRef<number | null>(null)

  useEffect(() => {
    if (isFetching || focusIndexRef.current === null) return

    const focusIndex = focusIndexRef.current
    focusIndexRef.current = null

    const isFocusOnLoadMore = document.activeElement === loadMoreRef.current || document.activeElement === document.body

    if (!isFocusOnLoadMore || itemsCount <= focusIndex) return

    listRef.current?.querySelectorAll<HTMLElement>('.MuiCardActionArea-root')[focusIndex]?.focus()
  }, [isFetching, itemsCount])

  const handleLoadMore = () => {
    focusIndexRef.current = itemsCount
    onLoadMore()
  }

  return { listRef, loadMoreRef, handleLoadMore }
}
