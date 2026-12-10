import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import Icon, { chevronDownPath } from './Icon'

// Content that shows only its beginning when it is long, with a button to read the rest. A short
// one is shown as it is, with no button. A long one appears already collapsed, and grows and
// shrinks smoothly when the button is used.
export default function Collapsible({
  children,
  collapsedHeight = 128,
  className = '',
  fadeClassName = 'from-canvas',
  scrollClassName = '',
}: {
  children: ReactNode
  // How tall the text is while it is collapsed, in pixels.
  collapsedHeight?: number
  className?: string
  // The color the last line fades into: the one behind the text.
  fadeClassName?: string
  // A maximum height for the whole text ("max-h-..."): what does not fit in it is scrolled.
  scrollClassName?: string
}) {
  const [expanded, setExpanded] = useState(false)
  // Nothing moves until the button is used: what happens before that is only the text settling.
  const [used, setUsed] = useState(false)
  // How tall the whole text is. Zero while it is not measured.
  const [fullHeight, setFullHeight] = useState(0)
  // How much of it is shown when expanded: less than all, with a maximum height.
  const [shownHeight, setShownHeight] = useState(0)
  const content = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const id = useId()

  function measure() {
    setFullHeight(content.current?.offsetHeight ?? 0)
    setShownHeight(scroller.current?.offsetHeight ?? 0)
  }

  // Measured before the screen is painted, so the whole text is never seen first.
  useLayoutEffect(measure, [children])

  // The text can change its height (the window gets narrower, the font loads), so it is watched.
  useEffect(() => {
    const observer = new ResizeObserver(measure)
    if (content.current) observer.observe(content.current)
    if (scroller.current) observer.observe(scroller.current)
    return () => observer.disconnect()
  }, [])

  // A text that is only a little taller than the collapsed height is not worth a button.
  const long = fullHeight > collapsedHeight + 24
  const collapsed = long && !expanded
  const scrolls = scrollClassName !== '' && !collapsed && fullHeight > shownHeight
  const motion = used ? 'duration-300 ease-in-out motion-reduce:transition-none' : 'transition-none'

  function toggle() {
    // Collapsed, it shows the beginning.
    if (expanded) scroller.current?.scrollTo({ top: 0 })
    setUsed(true)
    setExpanded(!expanded)
  }

  return (
    <div className={className}>
      <div
        id={id}
        // Until it is measured (inside a window that is still opening), it takes no more room
        // than a collapsed text.
        style={
          fullHeight === 0
            ? { maxHeight: collapsedHeight }
            : { height: collapsed ? collapsedHeight : shownHeight }
        }
        className={`relative overflow-hidden transition-[height] ${motion}`}
      >
        <div
          ref={scroller}
          // The keyboard can reach it, to scroll it.
          tabIndex={scrolls ? 0 : undefined}
          // It scrolls only with a maximum height: without one it must never show a scrollbar, which
          // would be a second one inside the window that the content is in.
          className={`rounded-sm focus-visible:outline-2 focus-visible:outline-brand ${scrollClassName} ${!scrollClassName ? '' : collapsed ? 'overflow-hidden' : 'overflow-y-auto overscroll-contain'}`}
        >
          <div ref={content}>{children}</div>
        </div>
        {/* Fades the last line while the rest is hidden. */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t to-transparent transition-opacity ${motion} ${collapsed ? 'opacity-100' : 'opacity-0'} ${fadeClassName}`}
        />
      </div>
      {long && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={toggle}
          className="mt-3 flex cursor-pointer items-center gap-1.5 rounded-md text-sm font-medium text-brand hover:underline focus-visible:outline-2 focus-visible:outline-brand"
        >
          {expanded ? 'Show less' : 'Show more'}
          <Icon
            className={`size-4 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}
          >
            <path d={chevronDownPath} />
          </Icon>
        </button>
      )}
    </div>
  )
}
