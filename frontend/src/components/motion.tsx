import { motion, type HTMLMotionProps, type Variants } from 'motion/react'

// Lists whose items come in one after the other. The list starts the animation and the items
// follow it (also the ones that appear later, such as when a search is cleared).
const list: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
}

const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
}

export function MotionList(props: HTMLMotionProps<'ul'>) {
  return <motion.ul variants={list} initial="hidden" animate="show" {...props} />
}

export function MotionItem(props: HTMLMotionProps<'li'>) {
  return <motion.li variants={item} {...props} />
}
