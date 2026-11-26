import * as React from 'react'
import {
  CircleCheckIcon,
  InfoIcon,
  OctagonXIcon,
  TriangleAlertIcon,
  XIcon
} from 'lucide-react'
import { cn } from '@/lib/utils'

type ToastVariant = 'success' | 'error' | 'info' | 'warning'

export interface ToastOptions {
  duration?: number
  description?: string
  closeButton?: boolean
}

interface ToastItem {
  id: string
  message: string
  description?: string
  variant: ToastVariant
  duration: number
  closeButton: boolean
}

const listeners = new Set<() => void>()
let toasts: ToastItem[] = []
let counter = 0

function emit() {
  listeners.forEach((listener) => listener())
}

function addToast(variant: ToastVariant, message: string, options?: ToastOptions): string {
  const id = `sdi-form-build-toast-${++counter}`
  const defaultDuration = variant === 'success' || variant === 'error' ? 5000 : 4000
  const item: ToastItem = {
    id,
    message,
    description: options?.description,
    variant,
    duration: options?.duration ?? defaultDuration,
    closeButton: options?.closeButton ?? true
  }
  toasts = [...toasts, item]
  emit()
  return id
}

function dismissToast(id: string) {
  const next = toasts.filter((t) => t.id !== id)
  if (next.length !== toasts.length) {
    toasts = next
    emit()
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  return toasts
}

const toast = {
  success: (message: string, options?: ToastOptions) => addToast('success', message, options),
  error: (message: string, options?: ToastOptions) => addToast('error', message, options),
  info: (message: string, options?: ToastOptions) => addToast('info', message, options),
  warning: (message: string, options?: ToastOptions) => addToast('warning', message, options),
  dismiss: (id?: string) => {
    if (id) dismissToast(id)
    else {
      toasts = []
      emit()
    }
  }
}

const TOAST_VARIANT_STYLES: Record<ToastVariant, string> = {
  success:
    'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100',
  error:
    'border-red-200 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-100',
  info: 'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-100',
  warning:
    'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100'
}

const TOAST_ICONS: Record<ToastVariant, React.ReactNode> = {
  success: <CircleCheckIcon className='size-4 shrink-0' aria-hidden='true' />,
  error: <OctagonXIcon className='size-4 shrink-0' aria-hidden='true' />,
  info: <InfoIcon className='size-4 shrink-0' aria-hidden='true' />,
  warning: <TriangleAlertIcon className='size-4 shrink-0' aria-hidden='true' />
}

function ToastCard({ item }: { item: ToastItem }) {
  const [paused, setPaused] = React.useState(false)

  React.useEffect(() => {
    if (paused || item.duration <= 0) return
    const timer = window.setTimeout(() => {
      dismissToast(item.id)
    }, item.duration)
    return () => window.clearTimeout(timer)
  }, [item.id, item.duration, paused])

  return (
    <div
      role='status'
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPaused(false)
        }
      }}
      className={cn(
        'pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-lg border p-3.5 text-sm shadow-lg transition-all animate-[sdi-form-build-fade-in_150ms_ease-out]',
        TOAST_VARIANT_STYLES[item.variant]
      )}
    >
      <span className='mt-0.5'>{TOAST_ICONS[item.variant]}</span>
      <div className='min-w-0 flex-1'>
        <p className='font-medium leading-snug'>{item.message}</p>
        {item.description && (
          <p className='mt-1 text-xs opacity-85 leading-snug'>{item.description}</p>
        )}
      </div>
      {item.closeButton && (
        <button
          type='button'
          aria-label='Cerrar notificación'
          onClick={() => dismissToast(item.id)}
          className='shrink-0 rounded p-0.5 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-current'
        >
          <XIcon className='size-3.5' aria-hidden='true' />
        </button>
      )}
    </div>
  )
}

function Toaster({ className }: { className?: string }) {
  const items = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  return (
    <div
      role='region'
      aria-label='Notificaciones'
      aria-live='polite'
      className={cn(
        'sdi-form-builder-root pointer-events-none fixed right-4 bottom-4 z-[60] flex w-full max-w-sm flex-col gap-2',
        className
      )}
    >
      {items.map((item) => (
        <ToastCard key={item.id} item={item} />
      ))}
    </div>
  )
}

export { toast, Toaster }
