// src/lib/utils.js
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

// Junta classes e resolve conflitos do Tailwind (ex: "p-2 p-4" -> "p-4")
export function cn(...inputs) {
  return twMerge(clsx(...inputs))
}
