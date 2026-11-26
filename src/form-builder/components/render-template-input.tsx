import React, { type JSX } from 'react'
import { ChevronDownIcon } from 'lucide-react'
import type { FormQuestionTypeInput } from '../types/form-builder.types'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

interface Props {
  type: FormQuestionTypeInput

  onClick?: React.MouseEventHandler<HTMLInputElement>
  placeholder?: string
  label: string
  description?: string
  required?: boolean
}

const InputSelect = ({ placeholder }: { placeholder: string }) => {
  return (
    <div
      role="combobox"
      aria-expanded="false"
      aria-disabled="true"
      className="flex h-8 w-full items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap text-muted-foreground select-none dark:bg-input/30"
    >
      <span className="truncate">{placeholder || 'Seleccionar...'}</span>
      <ChevronDownIcon className="pointer-events-none size-4 shrink-0 text-muted-foreground" />
    </div>
  )
}
const RenderTemplateInput = ({
  type,
  onClick,
  placeholder,
  label,
  description,
  required
}: Props) => {
  const renderInput: Record<FormQuestionTypeInput, JSX.Element> = {
    file: <Input type='file' placeholder={placeholder} readOnly onClick={onClick} />,
    number: <Input type='number' placeholder={placeholder} readOnly onClick={onClick} />,
    date: <Input type='date' placeholder={placeholder} readOnly onClick={onClick} />,
    text: <Input type='text' placeholder={placeholder} readOnly onClick={onClick} />,
    select: <InputSelect placeholder={placeholder ?? ''} />
  }

  return (
    <div>
      {label && (
        <Label className='my-2'>
          {label}{' '}
          <span className={cn(required ? 'block text-destructive text-xs font-medium' : 'hidden')}>
            (obligatorio)
          </span>
        </Label>
      )}
      {renderInput[type]}
      {description && <p className='text-sm my-1 text-muted-foreground'>{description}</p>}
    </div>
  )
}

export default RenderTemplateInput
