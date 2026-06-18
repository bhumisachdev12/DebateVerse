import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * cn — className utility
 *
 * Combines clsx (conditional classes) with tailwind-merge (deduplication).
 * This is the standard pattern used by shadcn/ui and most modern Next.js apps.
 *
 * Usage:
 *   cn("px-4 py-2", isActive && "bg-accent", className)
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
