import { motion } from 'motion/react'
import { useEffect, useId, useRef, useState } from 'react'
import Icon, { chevronDownPath } from './Icon'
import Markdown from './Markdown'

// Markdown that shows only its first lines when it is long, with a button to read the rest. A
// short text is shown as it is, with no button. The text grows and shrinks smoothly.
export default function CollapsibleMarkdown({
  children,
  collapsedHeight = 128,
  className = '',
}: {
  children: string
  // How tall the text is while it is collapsed, in pixels.
  collapsedHeight?: number
  className?: string
}) {
  const [expanded, setExpanded] = useState(false)
  // How tall the whole text is.
  const [fullHeight, setFullHeight] = useState(0)
  const content = useRef<HTMLDivElement>(null)
  const id = useId()

  // The text can change its height (the window gets narrower, the font loads), so it is watched.
  useEffect(() => {
    const element = content.current
    if (!element) return
    const measure = () => setFullHeight(element.offsetHeight)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [children])

  // A text that is only a little taller than the collapsed height is not worth a button.
  const long = fullHeight > collapsedHeight + 24
  const collapsed = long && !expanded

  return (
    <div className={className}>
      <motion.div
        id={id}
        // Before it is measured, the text is shown whole.
        initial={false}
        animate={{ height: collapsed ? collapsedHeight : fullHeight || 'auto' }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="relative overflow-hidden"
      >
        <div ref={content}>
          <Markdown>{children}</Markdown>
        </div>
        {/* Fades the last line while the rest is hidden. */}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ opacity: collapsed ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-canvas to-transparent"
        />
      </motion.div>
      {long && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded(!expanded)}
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
