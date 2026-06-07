import { createContext, useContext } from 'react'

/**
 * Progress store (non-component module)
 * -------------------------------------
 * localStorage-backed persistence for completed test attempts, plus the
 * `useProgress` hook with derived selectors. Kept separate from the provider
 * component so React Fast Refresh stays happy.
 *
 * Stored shape (under STORAGE_KEY):
 *   { version: 1, attempts: [Attempt, ...] }
 *
 * Attempt:
 *   { id, lessonId, lessonTitle, earnedScore, maxScore, percentScore,
 *     correctCount, total, timestamp }
 */

export const STORAGE_KEY = 'promptcraft.progress.v1'
const VERSION = 1

export const ProgressContext = createContext(null)

/** Safely read the persisted attempts array. Never throws. */
export function loadAttempts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!parsed || !Array.isArray(parsed.attempts)) return []
    return parsed.attempts
  } catch {
    // Corrupt JSON, disabled storage, privacy mode, etc. — degrade gracefully.
    return []
  }
}

/** Safely persist the attempts array. Returns true on success. */
export function saveAttempts(attempts) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: VERSION, attempts }),
    )
    return true
  } catch {
    return false
  }
}

/**
 * useProgress — primary hook for reading/writing attempt history.
 * Adds derived selectors (best score per lesson, attempt counts).
 */
export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) {
    throw new Error('useProgress must be used within a <ProgressProvider>')
  }

  const { attempts, saveResult, clearHistory } = ctx

  /** Best (highest percent) attempt for a lesson, or null. */
  function bestFor(lessonId) {
    const forLesson = attempts.filter((a) => a.lessonId === lessonId)
    if (forLesson.length === 0) return null
    return forLesson.reduce((best, a) =>
      a.percentScore > best.percentScore ? a : best,
    )
  }

  /** Number of recorded attempts for a lesson. */
  function attemptCountFor(lessonId) {
    return attempts.filter((a) => a.lessonId === lessonId).length
  }

  // Most recent first, for display.
  const recentAttempts = [...attempts].sort(
    (a, b) => b.timestamp - a.timestamp,
  )

  return {
    attempts,
    recentAttempts,
    saveResult,
    clearHistory,
    bestFor,
    attemptCountFor,
    hasHistory: attempts.length > 0,
  }
}
