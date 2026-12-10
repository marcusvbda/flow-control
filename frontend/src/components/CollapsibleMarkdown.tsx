import type { ComponentProps } from 'react'
import Collapsible from './Collapsible'
import Markdown from './Markdown'

// Markdown that shows only its first lines when it is long, with a button to read the rest.
export default function CollapsibleMarkdown({
  children,
  ...props
}: Omit<ComponentProps<typeof Collapsible>, 'children'> & { children: string }) {
  return (
    <Collapsible {...props}>
      <Markdown>{children}</Markdown>
    </Collapsible>
  )
}
