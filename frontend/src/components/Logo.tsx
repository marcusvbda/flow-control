import Icon, { layersShapes } from './Icon'

export default function Logo() {
  return (
    <div className="flex items-center gap-3 text-xl font-semibold">
      <Icon className="size-8 text-brand">{layersShapes}</Icon>
      <span>
        Flow<span className="text-brand">Control</span>
      </span>
    </div>
  )
}
