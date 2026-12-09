import { motion } from 'motion/react'

// Filled part of a progress bar: grows when it appears and slides when the value changes. The
// parent is the track and has to hide the overflow.
export default function ProgressFill({
  percent,
  className = 'bg-brand',
}: {
  percent: number
  className?: string
}) {
  return (
    <motion.div
      className={`h-full rounded-full ${className}`}
      initial={{ width: 0 }}
      animate={{ width: `${percent}%` }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    />
  )
}
