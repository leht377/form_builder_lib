import * as React from "react"

import { cn } from "@/lib/utils"

interface SwitchProps
  extends Omit<React.ComponentProps<"button">, "onChange" | "role"> {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  size?: "sm" | "default"
  "data-invalid"?: boolean
}

function Switch({
  className,
  size = "default",
  checked = false,
  onCheckedChange,
  onClick,
  disabled,
  ...props
}: SwitchProps) {
  const isInvalid = props["aria-invalid"] === true || props["data-invalid"] === true
  const isChecked = Boolean(checked)

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isChecked}
      aria-invalid={isInvalid || undefined}
      data-slot="switch"
      data-size={size}
      data-state={isChecked ? "checked" : "unchecked"}
      disabled={disabled}
      onClick={(e) => {
        onCheckedChange?.(!isChecked)
        onClick?.(e)
      }}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 cursor-pointer items-center rounded-full border border-transparent transition-all outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-[size=sm]:h-[14px] data-[size=sm]:w-[24px] dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        isChecked
          ? "bg-primary"
          : "bg-input dark:bg-input/80",
        className
      )}
      {...props}
    >
      <span
        data-slot="switch-thumb"
        aria-hidden="true"
        className={cn(
          "pointer-events-none block rounded-full bg-background ring-0 transition-transform group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3",
          isChecked
            ? "group-data-[size=default]/switch:translate-x-[calc(100%-2px)] group-data-[size=sm]/switch:translate-x-[calc(100%-2px)] dark:bg-primary-foreground"
            : "translate-x-0 dark:bg-foreground"
        )}
      />
    </button>
  )
}

export { Switch }
