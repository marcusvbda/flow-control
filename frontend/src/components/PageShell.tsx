import { useEffect, useRef, useState, type ReactNode } from 'react'

// Layout of a screen: the top bar ("header") stays fixed at the top while the content scrolls
// under it. It is "sticky" inside the scroll area of the layout, so that the bar and the content
// always have the same width and alignment, whatever the scrollbar does.
// At the top of the screen the bar is not there as a band: the page's light runs on, one
// background from the sidebar to the edge. Only once something scrolls under it does it frost,
// so that what passes beneath blurs away instead of mixing with the title.
export default function PageShell({
  header,
  children,
}: {
  header: ReactNode
  children: ReactNode
}) {
  const top = useRef<HTMLDivElement>(null)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const mark = top.current
    if (!mark) return
    // The mark sits above the bar: once it leaves the scroll area, the content is under the bar.
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting))
    observer.observe(mark)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <div ref={top} aria-hidden="true" className="h-px" />
      <div
        className={`sticky top-0 z-10 -mt-px border-b px-4 pt-8 pb-5 [[data-mac-desktop]_&]:pt-16 sm:px-6 lg:px-8 ${
          scrolled ? 'border-line bg-canvas/60 backdrop-blur-xl' : 'border-transparent'
        }`}
      >
        {header}
      </div>
      {/* pt: room for the glow of a glass control on the first row, which the bar would cut. */}
      <div className="flex flex-col gap-6 px-4 pt-1 pb-8 sm:px-6 lg:px-8">{children}</div>
    </>
  )
}
