import type { ButtonHTMLAttributes } from 'react'

const variants = {
  primary: 'bg-brand font-semibold hover:brightness-110',
  secondary: 'border border-muted/50 font-medium hover:bg-surface',
}

export default function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants }) {
  return (
    <button
      type="button"
      className={`flex cursor-pointer items-center justify-center gap-3 rounded-lg px-8 py-3 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:brightness-100 ${variants[variant]} ${className}`}
      {...props}
    />
  )
}
