import * as React from "react"

import { cn } from "@/lib/utils"

interface TabsContextValue {
  value: string
  onValueChange: (nextValue: string) => void
  baseId: string
  orientation: "horizontal" | "vertical"
  variant: "default" | "line"
  setVariant: (variant: "default" | "line") => void
}

const TabsContext = React.createContext<TabsContextValue | null>(null)

function useTabsContext() {
  const ctx = React.useContext(TabsContext)
  if (!ctx) {
    throw new Error("Tabs components must be used within <Tabs>")
  }
  return ctx
}

function Tabs({
  className,
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  orientation = "horizontal",
  children,
  ...props
}: React.ComponentProps<"div"> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  orientation?: "horizontal" | "vertical"
}) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue)
  const [variant, setVariant] = React.useState<"default" | "line">("default")
  const baseId = React.useId()

  const value = controlledValue !== undefined ? controlledValue : uncontrolledValue
  const handleValueChange = React.useCallback(
    (next: string) => {
      if (controlledValue === undefined) {
        setUncontrolledValue(next)
      }
      onValueChange?.(next)
    },
    [controlledValue, onValueChange]
  )

  return (
    <TabsContext.Provider
      value={{
        value,
        onValueChange: handleValueChange,
        baseId,
        orientation,
        variant,
        setVariant,
      }}
    >
      <div
        data-slot="tabs"
        data-orientation={orientation}
        className={cn(
          "group/tabs flex gap-2",
          orientation === "horizontal" ? "flex-col" : "flex-row",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </TabsContext.Provider>
  )
}

const TABS_LIST_VARIANTS = {
  default: "bg-muted",
  line: "gap-1 bg-transparent",
} as const

function TabsList({
  className,
  variant = "default",
  onKeyDown,
  ...props
}: React.ComponentProps<"div"> & {
  variant?: "default" | "line"
}) {
  const { orientation, setVariant } = useTabsContext()

  React.useEffect(() => {
    setVariant(variant)
  }, [variant, setVariant])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented) return

    const prevKey = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp"
    const nextKey = orientation === "horizontal" ? "ArrowRight" : "ArrowDown"
    if (![prevKey, nextKey, "Home", "End"].includes(e.key)) return

    const tabs = Array.from(
      e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)')
    )
    if (tabs.length === 0) return

    const currentIndex = tabs.indexOf(document.activeElement as HTMLButtonElement)
    if (currentIndex === -1) return

    let nextIndex = currentIndex
    if (e.key === "Home") nextIndex = 0
    else if (e.key === "End") nextIndex = tabs.length - 1
    else if (e.key === prevKey) nextIndex = (currentIndex - 1 + tabs.length) % tabs.length
    else if (e.key === nextKey) nextIndex = (currentIndex + 1) % tabs.length

    e.preventDefault()
    const target = tabs[nextIndex]
    target.focus()
    target.click()
  }

  return (
    <div
      role="tablist"
      aria-orientation={orientation}
      data-slot="tabs-list"
      data-variant={variant}
      onKeyDown={handleKeyDown}
      className={cn(
        "group/tabs-list inline-flex w-fit items-center justify-center rounded-lg p-[3px] text-muted-foreground",
        orientation === "horizontal" ? "h-8" : "h-fit flex-col",
        variant === "line" && "rounded-none",
        TABS_LIST_VARIANTS[variant],
        className
      )}
      {...props}
    />
  )
}

function TabsTrigger({
  className,
  value: tabValue,
  onClick,
  ...props
}: React.ComponentProps<"button"> & {
  value: string
}) {
  const { value, onValueChange, baseId, orientation, variant } = useTabsContext()
  const isSelected = value === tabValue
  const tabId = `${baseId}-tab-${tabValue}`
  const panelId = `${baseId}-panel-${tabValue}`

  return (
    <button
      type="button"
      role="tab"
      id={tabId}
      aria-selected={isSelected}
      aria-controls={panelId}
      tabIndex={isSelected ? 0 : -1}
      data-slot="tabs-trigger"
      data-state={isSelected ? "active" : "inactive"}
      onClick={(e) => {
        onValueChange(tabValue)
        onClick?.(e)
      }}
      className={cn(
        "relative inline-flex h-[calc(100%-1px)] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 text-sm font-medium whitespace-nowrap text-foreground/60 transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring hover:text-foreground disabled:pointer-events-none disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        orientation === "vertical" && "w-full justify-start",
        isSelected &&
          (variant === "line"
            ? "bg-transparent text-foreground after:absolute after:inset-x-0 after:bottom-[-5px] after:h-0.5 after:bg-foreground"
            : "bg-background text-foreground shadow-sm dark:border-input dark:bg-input/30"),
        className
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  value: tabValue,
  ...props
}: React.ComponentProps<"div"> & {
  value: string
}) {
  const { value, baseId } = useTabsContext()
  const isSelected = value === tabValue
  const tabId = `${baseId}-tab-${tabValue}`
  const panelId = `${baseId}-panel-${tabValue}`

  return (
    <div
      role="tabpanel"
      id={panelId}
      aria-labelledby={tabId}
      hidden={!isSelected}
      data-slot="tabs-content"
      data-state={isSelected ? "active" : "inactive"}
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
