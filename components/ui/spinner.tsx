"use client"

import { cn } from "@/lib/utils"

export interface SpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg" | "xl"
  variant?: "default" | "muted" | "white"
}

export function Spinner({
  size = "md",
  variant = "default",
  className,
  ...props
}: SpinnerProps) {
  const sizeClasses = {
    sm: "h-4 w-4 stroke-[2.5]",
    md: "h-6 w-6 stroke-[2]",
    lg: "h-8 w-8 stroke-[1.5]",
    xl: "h-12 w-12 stroke-[1.5]"
  }

  const variantClasses = {
    default: "text-zinc-900 dark:text-zinc-100",
    muted: "text-zinc-400 dark:text-zinc-500",
    white: "text-white"
  }

  return (
    <div
      role="status"
      aria-label="Loading"
      className={cn("flex items-center justify-center", className)}
      {...props}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("animate-spin", sizeClasses[size], variantClasses[variant])}
      >
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
      </svg>
      <span className="sr-only">Cargando...</span>
    </div>
  )
}
