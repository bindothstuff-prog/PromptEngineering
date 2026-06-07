import { useState, useCallback } from 'react'
import {
  ProgressContext,
  loadAttempts,
  saveAttempts,
} from './progressStore.js'

/**
 * ProgressProvider
 * ----------------
 * Holds completed test attempts and persists them to localStorage. Mounted
 * app-wide (above the router) so both the home page and the test results
 * screen can read/write history.
 */
export function ProgressProvider({ children }) {
  // Lazy init from storage on first mount.
  const [attempts, setAttempts] = useState(() => loadAttempts())

  // Record a finished test. `result` carries the aggregate scores; we stamp
  // an id + timestamp here (side-effecting values belong outside the reducer).
  const saveResult = useCallback((result) => {
    const attempt = {
      id:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `a-${Date.now()}-${Math.round(Math.random() * 1e6)}`,
      timestamp: Date.now(),
      lessonId: result.lessonId,
      lessonTitle: result.lessonTitle,
      earnedScore: result.earnedScore,
      maxScore: result.maxScore,
      percentScore: result.percentScore,
      correctCount: result.correctCount,
      total: result.total,
    }
    setAttempts((prev) => {
      const next = [...prev, attempt]
      saveAttempts(next)
      return next
    })
  }, [])

  const clearHistory = useCallback(() => {
    setAttempts(() => {
      saveAttempts([])
      return []
    })
  }, [])

  const value = { attempts, saveResult, clearHistory }

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  )
}
