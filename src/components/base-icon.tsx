import {
  AlertTriangle,
  Calendar,
  CircleArrowDown,
  EllipsisVertical,
  FileQuestion,
  Folder,
  GripVertical,
  Hash,
  LayoutPanelTop,
  ListChecks,
  Loader,
  Lock,
  LockOpen,
  NotepadText,
  Settings,
  Trash2,
  type LucideProps
} from 'lucide-react'
import React from 'react'

const ICON_MAP = {
  AlertTriangle,
  Calendar,
  CircleArrowDown,
  EllipsisVertical,
  FileQuestion,
  Folder,
  GripVertical,
  Hash,
  LayoutPanelTop,
  ListChecks,
  Loader,
  Lock,
  LockOpen,
  NotepadText,
  Settings,
  Trash2
} as const

export type IconName = keyof typeof ICON_MAP

interface BaseIconProps extends Omit<LucideProps, 'ref'> {
  name: IconName
}

const BaseIcon = React.memo<BaseIconProps>(({ name, ...props }) => {
  const LucideIcon = ICON_MAP[name]

  if (!LucideIcon) {
    console.warn(`Icon "${name}" not found in BaseIcon map`)
    return null
  }

  return <LucideIcon {...props} />
})

BaseIcon.displayName = 'BaseIcon'

export default BaseIcon
