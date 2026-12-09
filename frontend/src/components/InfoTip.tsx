import Icon from './Icon'

// Small "i" that shows an explanation on hover. It is not focusable, so it does not get in the way
// of the Tab key: connect the field it explains to "id" with aria-describedby, so that the
// explanation also reaches keyboard and screen reader users.
export default function InfoTip({ text, id }: { text: string; id: string }) {
  return (
    <span className="group relative inline-flex cursor-help text-muted transition hover:text-white">
      <Icon className="size-4">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 8h.01" />
      </Icon>
      <span
        id={id}
        role="tooltip"
        className="pointer-events-none invisible absolute bottom-full left-1/2 z-20 mb-2 w-56 -translate-x-1/2 rounded-md border border-line bg-canvas px-3 py-2 text-xs leading-relaxed font-normal text-white opacity-0 shadow-lg shadow-black/40 transition group-hover:visible group-hover:opacity-100"
      >
        {text}
      </span>
    </span>
  )
}
