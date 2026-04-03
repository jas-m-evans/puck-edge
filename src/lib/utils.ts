import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Merge Tailwind class names safely. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Format a 'YYYY-MM-DD' string to a readable day label like "Mon Mar 30". */
export function formatDateLabel(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00') // noon UTC avoids timezone edge cases
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

/** Format a 'YYYY-MM-DD' string to short day label like "Mon", "Tue". */
export function formatDayShort(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00')
  return date.toLocaleDateString('en-US', { weekday: 'short' })
}

/** Return a date range label like "Mar 30 – Apr 5". */
export function formatWindowLabel(start: string, end: string): string {
  const s = new Date(start + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  const e = new Date(end + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  return `${s} – ${e}`
}

/** Get today's date as 'YYYY-MM-DD'. */
export function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

/** Add `n` days to a 'YYYY-MM-DD' string and return a new 'YYYY-MM-DD'. */
export function addDaysToISO(dateStr: string, n: number): string {
  const d = new Date(dateStr + 'T12:00:00')
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}

/** Generate an array of 'YYYY-MM-DD' strings from start to end (inclusive). */
export function dateRange(start: string, end: string): string[] {
  const dates: string[] = []
  let current = start
  while (current <= end) {
    dates.push(current)
    current = addDaysToISO(current, 1)
  }
  return dates
}

/** Round a number to a given number of decimal places. */
export function round(n: number, places = 2): number {
  return Math.round(n * 10 ** places) / 10 ** places
}
