import React from 'react'
import {
  Controller,
  type Control,
  type ControllerRenderProps,
  type FieldPath,
  type FieldValues
} from 'react-hook-form'
import { Input } from './input'
import { Textarea } from './textarea'
import { Switch } from './switch'
import { Field, FieldDescription, FieldError, FieldLabel } from './field'
import { Checkbox } from './checkbox'
import { FileInput } from './file-input'
import MultiSelect, { type MultiValue, type StylesConfig } from 'react-select'

export type InputType =
  | 'text'
  | 'text-area'
  | 'switch'
  | 'checkbox'
  | 'select'
  | 'datetime-local'
  | 'date'
  | 'number'
  | 'file'

export type OptionType = {
  value: string | number
  label: string
}

export const ReactSelectCustomStyles: StylesConfig = {
  control: (base, state) => ({
    ...base,
    backgroundColor: 'var(--sdi-form-build-background, #ffffff)',
    borderColor: state.isFocused
      ? 'var(--sdi-form-build-ring, #2f53eb)'
      : 'var(--sdi-form-build-input, #D1D5DB)',
    borderWidth: '1px',
    borderStyle: 'solid',
    boxShadow: state.isFocused
      ? '0 0 0 2px color-mix(in oklab, var(--sdi-form-build-ring, #2f53eb) 25%, transparent)'
      : '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    '&:hover': {
      borderColor: state.isFocused
        ? 'var(--sdi-form-build-ring, #2f53eb)'
        : 'var(--sdi-form-build-input, #D1D5DB)'
    },
    borderRadius: 'var(--sdi-form-build-radius, 0.5rem)',
    minHeight: '2rem',
    padding: '0 0.25rem',
    cursor: 'pointer',
    fontSize: '0.875rem'
  }),
  valueContainer: (base) => ({
    ...base,
    padding: '0 0.5rem'
  }),
  input: (base) => ({
    ...base,
    color: 'var(--sdi-form-build-foreground, #111827)'
  }),
  placeholder: (base) => ({
    ...base,
    color: 'var(--sdi-form-build-muted-foreground, #9CA3AF)'
  }),
  singleValue: (base, state) => ({
    ...base,
    color: state.isDisabled
      ? 'var(--sdi-form-build-muted-foreground, #9CA3AF)'
      : 'var(--sdi-form-build-foreground, #111827)'
  }),
  multiValue: (base) => ({
    ...base,
    backgroundColor: 'var(--sdi-form-build-muted, #E5E7EB)',
    borderRadius: '0.375rem',
    padding: '0 0.25rem'
  }),
  multiValueLabel: (base) => ({
    ...base,
    color: 'var(--sdi-form-build-foreground, #111827)'
  }),
  multiValueRemove: (base) => ({
    ...base,
    color: 'var(--sdi-form-build-muted-foreground, #6B7280)',
    '&:hover': {
      backgroundColor: 'var(--sdi-form-build-accent, #D1D5DB)',
      color: 'var(--sdi-form-build-foreground, #111827)'
    }
  }),
  dropdownIndicator: (base) => ({
    ...base,
    color: 'var(--sdi-form-build-muted-foreground, #9CA3AF)'
  }),
  indicatorSeparator: () => ({
    display: 'none'
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: 'var(--sdi-form-build-popover, #ffffff)',
    color: 'var(--sdi-form-build-popover-foreground, #111827)',
    borderRadius: 'var(--sdi-form-build-radius, 0.5rem)',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'var(--sdi-form-build-border, #E5E7EB)',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    padding: 4,
    zIndex: 60
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? 'var(--sdi-form-build-accent, #E5E7EB)'
      : state.isFocused
        ? 'var(--sdi-form-build-muted, #F3F4F6)'
        : 'transparent',
    '&:hover': {
      backgroundColor: 'var(--sdi-form-build-muted, rgba(209, 213, 219, 0.5))'
    },
    gap: 0,
    borderRadius: 6,
    color: 'var(--sdi-form-build-popover-foreground, #111827)',
    padding: '0.5rem 0.75rem',
    cursor: 'pointer',
    fontSize: '0.875rem'
  })
}

interface Props<T extends FieldValues> {
  name: FieldPath<T>
  control: Control<T>
  label?: string
  isRequired?: boolean
  placeholder?: string
  description?: string
  type: InputType
  className?: string
  isMultiSelect?: boolean
  isSelectClearable?: boolean
  options?: OptionType[]
  step?: string | number
  disabled?: boolean
  readOnly?: boolean
  min?: number | string
  max?: number | string
  isLoading?: boolean
  multiple?: boolean
  accept?: string
  ref?: React.Ref<any>
  editorClassName?: string
  height?: number
  width?: number
  valid?: boolean
  formatThousands?: boolean
}

type FormFieldInputRenderProps<T extends FieldValues> = {
  type: InputType
  placeholder?: string
  field: ControllerRenderProps<T, FieldPath<T>>
  label?: string
  isRequired?: boolean
  disabled?: boolean
  readOnly?: boolean
  isMultiSelect?: boolean
  multiple?: boolean
  accept?: string
  isSelectClearable?: boolean
  options?: OptionType[]
  step?: string | number
  min?: number | string
  max?: number | string
  isLoading?: boolean
  ref?: React.Ref<any>
  editorClassName?: string
  height?: number
  width?: number
  invalid?: boolean
  formatThousands?: boolean
}

const FormFieldInputRender = <T extends FieldValues>({
  type,
  placeholder,
  field,
  label,
  isRequired,
  disabled,
  readOnly,
  isMultiSelect,
  isSelectClearable,
  options,
  step,
  min = 0,
  max,
  isLoading,
  multiple,
  accept,
  ref,
  invalid,
  formatThousands = false
}: FormFieldInputRenderProps<T>) => {
  switch (type) {
    case 'text':
    case 'datetime-local':
    case 'date':
      return (
        <Input
          placeholder={placeholder}
          {...field}
          ref={ref}
          min={min}
          max={max}
          disabled={disabled}
          readOnly={readOnly}
          type={type}
          step={step}
          data-invalid={invalid}
        />
      )

    case 'number': {
      const rawNumberValue =
        field.value === undefined || field.value === null ? '' : String(field.value)
      const numericOnlyValue = rawNumberValue.replace(/\D/g, '')
      const displayValue =
        formatThousands && numericOnlyValue
          ? Number(numericOnlyValue).toLocaleString('en-US')
          : numericOnlyValue

      return (
        <Input
          placeholder={placeholder}
          {...field}
          value={displayValue}
          onChange={(e) => {
            const nextNumericValue = e.target.value.replace(/\D/g, '')
            field.onChange(nextNumericValue)
          }}
          disabled={disabled}
          readOnly={readOnly}
          type='text'
          inputMode='numeric'
          pattern={formatThousands ? '[0-9,]*' : '[0-9]*'}
          step={step}
          data-invalid={invalid}
        />
      )
    }
    case 'text-area':
      return (
        <Textarea
          placeholder={placeholder}
          {...field}
          disabled={disabled}
          readOnly={readOnly}
          className='min-h-[100px]'
          data-invalid={invalid}
        />
      )
    case 'switch':
      return (
        <div className='flex gap-2 items-center'>
          <Switch
            checked={field.value}
            onCheckedChange={field.onChange}
            aria-readonly
            disabled={disabled || readOnly}
            data-invalid={invalid}
          />
          <FieldLabel>
            {label}
            {isRequired && <span className='text-destructive'> *</span>}
          </FieldLabel>
        </div>
      )
    case 'checkbox':
      return (
        <div className='flex gap-2 items-center'>
          <Checkbox
            checked={field.value}
            onCheckedChange={field.onChange}
            disabled={disabled || readOnly}
            data-invalid={invalid}
          />
          <FieldLabel>
            {label}
            {isRequired && <span className='text-destructive'> *</span>}
          </FieldLabel>
        </div>
      )
    case 'select':
      return (
        <MultiSelect
          isDisabled={disabled || readOnly || isLoading}
          defaultValue={field.value}
          value={
            isMultiSelect
              ? (options?.filter((option) => field.value?.includes(option.value)) ?? [])
              : (options?.find((c) => c.value === field.value) ?? null)
          }
          menuPlacement='auto'
          onChange={(item) => {
            if (isMultiSelect) {
              // Para multi-select, extraer array de valores
              const selectedValues =
                (item as MultiValue<OptionType>)?.map((option) => option.value) ?? []
              field.onChange(selectedValues)
            } else {
              // Para single select, extraer un solo valor
              field.onChange((item as OptionType)?.value)
            }
          }}
          options={options ?? []}
          isMulti={isMultiSelect}
          noOptionsMessage={() => <label>Sin resultados</label>}
          className='border-gray-400 focus:border-gray-400 '
          isSearchable
          styles={ReactSelectCustomStyles}
          isClearable={isSelectClearable}
          placeholder={placeholder}
        />
      )
    case 'file':
      return (
        <FileInput
          {...field}
          multiple={multiple}
          readOnly={readOnly}
          disabled={disabled}
          maxFiles={5}
          accept={accept}
          data-invalid={invalid}
        />
      )

    default:
      return null
  }
}

const FormFieldInput = <T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  description,
  type,
  className,
  isRequired,
  isMultiSelect,
  isSelectClearable,
  options,
  step,
  disabled,
  readOnly,
  isLoading,
  multiple,
  accept,
  max,
  min,
  ref,
  editorClassName,
  height,
  width,
  formatThousands = false
}: Props<T>) => {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field className={className} data-invalid={fieldState.invalid}>
          {label && !['switch', 'checkbox'].includes(type) && (
            <FieldLabel>
              {label}
              {isRequired && <span className='text-destructive'> *</span>}
            </FieldLabel>
          )}
          <FormFieldInputRender
            ref={ref}
            type={type}
            placeholder={placeholder}
            field={field}
            label={label}
            isRequired={isRequired}
            disabled={disabled}
            readOnly={readOnly}
            isMultiSelect={isMultiSelect}
            accept={accept}
            multiple={multiple}
            isLoading={isLoading}
            isSelectClearable={isSelectClearable}
            options={options}
            max={max}
            min={min}
            step={step}
            editorClassName={editorClassName}
            height={height}
            invalid={fieldState.invalid}
            width={width}
            formatThousands={formatThousands}
          />
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )
}

export default FormFieldInput
