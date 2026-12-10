import type { ReactNode } from 'react'

// Layout of a screen: the top bar ("header") stays fixed at the top while the content scrolls
// under it. It is "sticky" inside the scroll area of the layout, so that the bar and the content
// always have the same width and alignment, whatever the scrollbar does.
export default function PageShell({
  header,
  children,
}: {
  header: ReactNode
  children: ReactNode
}) {
  return (
    <>
      <div className="sticky top-0 z-10 bg-canvas px-4 pt-8 pb-5 sm:px-6 lg:px-8">{header}</div>
      <div className="flex flex-col gap-6 px-4 pb-8 sm:px-6 lg:px-8">{children}</div>
    </>
  )
}
