import * as React from "react"

import { cn } from "@/lib/utils"

interface DropdownMenuContextValue {
  open: boolean
  setOpen: (open: boolean) => void
  triggerRef: React.RefObject<HTMLElement | null>
  contentRef: React.RefObject<HTMLDivElement | null>
  menuId: string
  triggerId: string
}

const DropdownMenuContext = React.createContext<DropdownMenuContextValue | null>(null)

function useDropdownMenuContext() {
  const ctx = React.useContext(DropdownMenuContext)
  if (!ctx) {
    throw new Error("DropdownMenu components must be used within <DropdownMenu>")
  }
  return ctx
}

function DropdownMenu({
  open: controlledOpen,
  onOpenChange,
  children,
}: {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children?: React.ReactNode
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false)
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const baseId = React.useId()

  const open = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) {
        setUncontrolledOpen(next)
      }
      onOpenChange?.(next)
    },
    [controlledOpen, onOpenChange]
  )

  React.useEffect(() => {
    if (!open) return

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null
      if (!target) return
      if (
        contentRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return
      }
      setOpen(false)
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        setOpen(false)
        triggerRef.current?.focus()
      } else if (e.key === "Tab") {
        setOpen(false)
      }
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open, setOpen])

  return (
    <DropdownMenuContext.Provider
      value={{
        open,
        setOpen,
        triggerRef,
        contentRef,
        menuId: `${baseId}-menu`,
        triggerId: `${baseId}-trigger`,
      }}
    >
      <div className="relative inline-block">{children}</div>
    </DropdownMenuContext.Provider>
  )
}

function DropdownMenuTrigger({
  asChild = false,
  children,
  onClick,
  onKeyDown,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean
}) {
  const { open, setOpen, triggerRef, menuId, triggerId } = useDropdownMenuContext()

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(e)
    if (!e.defaultPrevented) {
      setOpen(!open)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented) return
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setOpen(true)
    }
  }

  if (asChild && React.isValidElement<Record<string, unknown>>(children)) {
    return React.cloneElement(children, {
      ref: triggerRef,
      id: triggerId,
      "aria-haspopup": "menu",
      "aria-expanded": open,
      "aria-controls": open ? menuId : undefined,
      "data-slot": "dropdown-menu-trigger",
      onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
        const childOnClick = children.props.onClick as
          | ((ev: React.MouseEvent<HTMLButtonElement>) => void)
          | undefined
        childOnClick?.(e)
        handleClick(e)
      },
      onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => {
        const childOnKeyDown = children.props.onKeyDown as
          | ((ev: React.KeyboardEvent<HTMLButtonElement>) => void)
          | undefined
        childOnKeyDown?.(e)
        handleKeyDown(e)
      },
    })
  }

  return (
    <button
      ref={triggerRef as React.RefObject<HTMLButtonElement>}
      type="button"
      id={triggerId}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={open ? menuId : undefined}
      data-slot="dropdown-menu-trigger"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {children}
    </button>
  )
}

function DropdownMenuContent({
  align = "start",
  sideOffset = 4,
  ...props
}: React.ComponentProps<"div"> & {
  align?: "start" | "center" | "end"
  sideOffset?: number
}) {
  const { open } = useDropdownMenuContext()
  if (!open) return null
  return <DropdownMenuContentOpen align={align} sideOffset={sideOffset} {...props} />
}

function DropdownMenuContentOpen({
  className,
  align = "start",
  sideOffset = 4,
  children,
  onKeyDown,
  ...props
}: React.ComponentProps<"div"> & {
  align?: "start" | "center" | "end"
  sideOffset?: number
}) {
  const { contentRef, triggerRef, menuId, triggerId } = useDropdownMenuContext()
  const [coords, setCoords] = React.useState<{ top: number; left: number } | null>(null)

  React.useLayoutEffect(() => {
    const updatePosition = () => {
      const trigger = triggerRef.current
      const menu = contentRef.current
      if (!trigger || !menu) return

      const tr = trigger.getBoundingClientRect()
      const mr = menu.getBoundingClientRect()
      const vw = window.innerWidth
      const vh = window.innerHeight
      const pad = 8

      let top = tr.bottom + sideOffset
      if (top + mr.height > vh - pad && tr.top - sideOffset - mr.height >= pad) {
        top = tr.top - sideOffset - mr.height
      }

      let left = tr.left
      if (align === "end") {
        left = tr.right - mr.width
      } else if (align === "center") {
        left = tr.left + tr.width / 2 - mr.width / 2
      }

      if (left + mr.width > vw - pad) {
        left = Math.max(pad, vw - mr.width - pad)
      }
      if (left < pad) {
        left = pad
      }

      setCoords({ top, left })
    }

    updatePosition()
    const firstItem = contentRef.current?.querySelector<HTMLElement>(
      '[role="menuitem"]:not([disabled])'
    )
    firstItem?.focus({ preventScroll: true })

    window.addEventListener("resize", updatePosition)
    window.addEventListener("scroll", updatePosition, true)
    return () => {
      window.removeEventListener("resize", updatePosition)
      window.removeEventListener("scroll", updatePosition, true)
    }
  }, [align, sideOffset, triggerRef, contentRef])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented) return
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return

    const items = Array.from(
      e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')
    )
    if (items.length === 0) return

    const current = items.indexOf(document.activeElement as HTMLButtonElement)
    let next = 0
    if (e.key === "Home") next = 0
    else if (e.key === "End") next = items.length - 1
    else if (e.key === "ArrowDown") next = current < 0 ? 0 : (current + 1) % items.length
    else if (e.key === "ArrowUp")
      next = current < 0 ? items.length - 1 : (current - 1 + items.length) % items.length

    e.preventDefault()
    items[next].focus({ preventScroll: true })
  }

  return (
    <div
      ref={contentRef}
      id={menuId}
      role="menu"
      aria-labelledby={triggerId}
      data-slot="dropdown-menu-content"
      onKeyDown={handleKeyDown}
      style={{
        position: "fixed",
        top: coords?.top ?? -9999,
        left: coords?.left ?? -9999,
        visibility: coords ? "visible" : "hidden",
      }}
      className={cn(
        "sdi-form-builder-root z-50 min-w-32 overflow-x-hidden overflow-y-auto rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 animate-[sdi-form-build-fade-in_100ms_ease-out]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  onClick,
  ...props
}: React.ComponentProps<"button"> & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  const { setOpen } = useDropdownMenuContext()

  return (
    <button
      type="button"
      role="menuitem"
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      onClick={(e) => {
        onClick?.(e)
        setOpen(false)
      }}
      className={cn(
        "group/dropdown-menu-item relative flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-left text-sm outline-hidden select-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground data-inset:pl-7 data-[variant=destructive]:text-destructive data-[variant=destructive]:hover:bg-destructive/10 data-[variant=destructive]:focus:bg-destructive/10 dark:data-[variant=destructive]:focus:bg-destructive/20 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-[variant=destructive]:*:[svg]:text-destructive",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<"hr">) {
  return (
    <hr
      data-slot="dropdown-menu-separator"
      className={cn("-mx-1 my-1 h-px border-0 bg-border", className)}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
}
