import { useEffect, useState } from 'react'

// The height of the terminal dock at the bottom of the window, in px (0 without it). The dock
// writes it on the root element as --dock-height; what floats at the bottom stays above it.
export function useDockHeight() {
  const [height, setHeight] = useState(0)

  useEffect(() => {
    const root = document.documentElement
    const read = () => setHeight(parseFloat(root.style.getPropertyValue('--dock-height')) || 0)
    const watcher = new MutationObserver(read)
    watcher.observe(root, { attributes: true, attributeFilter: ['style'] })
    read()
    return () => watcher.disconnect()
  }, [])

  return height
}
