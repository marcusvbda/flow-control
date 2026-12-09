import { useEffect, useState } from 'react'

// The value, but only after it stops changing for "delayMs". Use it for the text of a search:
// the field follows every key, and the list is only filtered when the typing pauses.
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}
