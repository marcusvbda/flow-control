import type { ButtonHTMLAttributes } from 'react'

const variants = {
  primary: 'bg-brand font-semibold hover:brightness-110',
  secondary:
    'border border-muted/50 font-medium hover:border-brand hover:bg-brand/20 active:bg-brand/30',
  // Destructive actions: outlined to be offered, solid to be confirmed.
  dangerOutline:
    'border border-red-400/60 font-medium text-red-400 hover:bg-red-400/15 active:bg-red-400/25',
  danger: 'bg-red-500 font-semibold hover:brightness-110',
}

export default function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants }) {
  return (
    <button
      type="button"
      className={`flex cursor-pointer items-center justify-center gap-3 rounded-lg px-8 py-3 transition active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:brightness-100 ${variants[variant]} ${className}`}
      {...props}
    />
  )
}
