import * as React from "react"
import { XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface SheetContextValue {
  open: boolean
  onOpenChange: (open: boolean) => void
  titleId: string
  descriptionId: string
}

const SheetContext = React.createContext<SheetContextValue | null>(null)

function useSheetContext() {
  const ctx = React.useContext(SheetContext)
  if (!ctx) {
    throw new Error("Sheet components must be used within <Sheet>")
  }
  return ctx
}

function Sheet({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: React.ReactNode
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const baseId = React.useId()

  const open = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen
  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) {
        setUncontrolledOpen(next)
      }
      onOpenChange?.(next)
    },
    [controlledOpen, onOpenChange]
  )

  return (
    <SheetContext.Provider
      value={{
        open,
        onOpenChange: handleOpenChange,
        titleId: `${baseId}-title`,
        descriptionId: `${baseId}-description`,
      }}
    >
      {children}
    </SheetContext.Provider>
  )
}

function SheetTrigger({ onClick, ...props }: React.ComponentProps<"button">) {
  const { onOpenChange } = useSheetContext()
  return (
    <button
      type="button"
      data-slot="sheet-trigger"
      onClick={(e) => {
        onOpenChange(true)
        onClick?.(e)
      }}
      {...props}
    />
  )
}

function SheetClose({ onClick, ...props }: React.ComponentProps<"button">) {
  const { onOpenChange } = useSheetContext()
  return (
    <button
      type="button"
      data-slot="sheet-close"
      onClick={(e) => {
        onOpenChange(false)
        onClick?.(e)
      }}
      {...props}
    />
  )
}

const SHEET_SIDE_CLASSES = {
  right:
    "inset-y-0 right-0 left-auto h-dvh max-h-dvh w-3/4 border-l sm:max-w-sm open:animate-[sdi-form-build-slide-in-right_200ms_ease-out]",
  left: "inset-y-0 left-0 right-auto h-dvh max-h-dvh w-3/4 border-r sm:max-w-sm open:animate-[sdi-form-build-slide-in-left_200ms_ease-out]",
  top: "inset-x-0 top-0 bottom-auto h-auto w-full max-w-none border-b open:animate-[sdi-form-build-slide-in-top_200ms_ease-out]",
  bottom:
    "inset-x-0 bottom-0 top-auto h-auto w-full max-w-none border-t open:animate-[sdi-form-build-slide-in-bottom_200ms_ease-out]",
} as const

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  onCancel,
  ...props
}: Omit<React.ComponentProps<"dialog">, "open"> & {
  side?: "top" | "right" | "bottom" | "left"
  showCloseButton?: boolean
}) {
  const { open, onOpenChange, titleId, descriptionId } = useSheetContext()
  const dialogRef = React.useRef<HTMLDialogElement>(null)
  const pressedOutsideRef = React.useRef(false)

  React.useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  if (!open) return null

  const isPointerOutside = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current
    if (!dialog) return false
    const rect = dialog.getBoundingClientRect()
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    )
  }

  return (
    <dialog
      ref={dialogRef}
      data-slot="sheet-content"
      data-side={side}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(e) => {
        e.preventDefault()
        onCancel?.(e)
        onOpenChange(false)
      }}
      onPointerDown={(e) => {
        pressedOutsideRef.current = isPointerOutside(e)
      }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && isPointerOutside(e)) {
          onOpenChange(false)
        }
        pressedOutsideRef.current = false
      }}
      className={cn(
        "sdi-form-builder-root fixed z-50 m-0 flex flex-col gap-4 bg-background bg-clip-padding p-0 text-sm text-foreground shadow-lg outline-none backdrop:bg-black/20 backdrop:backdrop-blur-xs",
        SHEET_SIDE_CLASSES[side],
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <Button
          type="button"
          variant="ghost"
          className="absolute top-3 right-3"
          size="icon-sm"
          aria-label="Cerrar"
          onClick={() => onOpenChange(false)}
        >
          <XIcon />
          <span className="sr-only">Close</span>
        </Button>
      )}
    </dialog>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-0.5 p-4", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: React.ComponentProps<"h2">) {
  const { titleId } = useSheetContext()
  return (
    <h2
      id={titleId}
      data-slot="sheet-title"
      className={cn("text-base font-medium text-foreground", className)}
      {...props}
    />
  )
}

function SheetDescription({ className, ...props }: React.ComponentProps<"p">) {
  const { descriptionId } = useSheetContext()
  return (
    <p
      id={descriptionId}
      data-slot="sheet-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
