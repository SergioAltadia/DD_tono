/**
 * Safe Storage Utilities with Validation
 *
 * Provides type-safe localStorage operations with Zod validation
 */

import { safeValidateGameSaveData, GameSaveDataSchema } from './validation'
import { handleStorageError, ErrorSeverity, ErrorCategory, errorHandler } from './errorHandler'
import type { GameSaveData } from '@/types/game'
import { z } from 'zod'

const GAME_SAVE_KEY = 'fortress_dnd_save'
const SETTINGS_KEY = 'fortress_dnd_settings'
const AUTO_SAVE_INTERVAL = 30000 // 30 seconds

/**
 * Safe localStorage wrapper with error handling
 */
class SafeStorage {
  /**
   * Get item from localStorage with validation
   */
  getItem<T>(key: string, schema?: z.ZodType<T>): T | null {
    try {
      const item = localStorage.getItem(key)
      if (!item) return null

      const parsed = JSON.parse(item)

      // Validate with schema if provided
      if (schema) {
        const result = schema.safeParse(parsed)
        if (!result.success) {
          errorHandler.logError(
            `Validation failed for key "${key}"`,
            ErrorSeverity.MEDIUM,
            ErrorCategory.VALIDATION,
            { errors: result.error.issues }
          )
          return null
        }
        return result.data
      }

      return parsed as T
    } catch (error) {
      handleStorageError(error as Error, 'read')
      return null
    }
  }

  /**
   * Set item in localStorage with validation
   */
  setItem<T>(key: string, value: T, schema?: z.ZodType<T>): boolean {
    try {
      // Validate before saving if schema provided
      if (schema) {
        const result = schema.safeParse(value)
        if (!result.success) {
          errorHandler.logError(
            `Validation failed for key "${key}" before saving`,
            ErrorSeverity.MEDIUM,
            ErrorCategory.VALIDATION,
            { errors: result.error.issues }
          )
          return false
        }
      }

      const serialized = JSON.stringify(value)
      localStorage.setItem(key, serialized)
      return true
    } catch (error) {
      handleStorageError(error as Error, 'write')
      return false
    }
  }

  /**
   * Remove item from localStorage
   */
  removeItem(key: string): boolean {
    try {
      localStorage.removeItem(key)
      return true
    } catch (error) {
      handleStorageError(error as Error, 'delete')
      return false
    }
  }

  /**
   * Clear all localStorage
   */
  clear(): boolean {
    try {
      localStorage.clear()
      return true
    } catch (error) {
      handleStorageError(error as Error, 'delete')
      return false
    }
  }

  /**
   * Check if localStorage is available
   */
  isAvailable(): boolean {
    try {
      const test = '__storage_test__'
      localStorage.setItem(test, test)
      localStorage.removeItem(test)
      return true
    } catch (error) {
      return false
    }
  }

  /**
   * Get storage usage info
   */
  getStorageInfo(): { used: number; available: boolean } {
    const available = this.isAvailable()
    let used = 0

    if (available) {
      try {
        const allKeys = Object.keys(localStorage)
        const allValues = allKeys.map(key => localStorage.getItem(key) || '')
        const totalSize = allValues.reduce((acc, val) => acc + val.length, 0)
        used = totalSize
      } catch (error) {
        console.warn('Failed to calculate storage usage:', error)
      }
    }

    return { used, available }
  }
}

export const safeStorage = new SafeStorage()

// ============================================================================
// GAME SAVE OPERATIONS
// ============================================================================

/**
 * Save game data to localStorage
 */
export function saveGameData(data: GameSaveData): boolean {
  // Update timestamp
  data.fortress.updated_at = Date.now()

  // Validate and save
  const success = safeStorage.setItem(GAME_SAVE_KEY, data, GameSaveDataSchema)

  if (success) {
    console.log('Game saved successfully at', new Date(data.fortress.updated_at).toLocaleTimeString())
  } else {
    console.error('Failed to save game data')
  }

  return success
}

/**
 * Load game data from localStorage
 */
export function loadGameData(): GameSaveData | null {
  const data = safeStorage.getItem<GameSaveData>(GAME_SAVE_KEY, GameSaveDataSchema)

  if (data) {
    console.log('Game loaded successfully, last saved:', new Date(data.fortress.updated_at).toLocaleString())
  }

  return data
}

/**
 * Export game data as JSON string
 */
export function exportGameData(): string | null {
  const data = loadGameData()
  if (!data) return null

  try {
    return JSON.stringify(data, null, 2)
  } catch (error) {
    handleStorageError(error as Error, 'read')
    return null
  }
}

/**
 * Import game data from JSON string
 */
export function importGameData(jsonString: string): boolean {
  try {
    const data = JSON.parse(jsonString)
    const validation = safeValidateGameSaveData(data)

    if (!validation.success) {
      errorHandler.logError(
        'Invalid game data format',
        ErrorSeverity.HIGH,
        ErrorCategory.VALIDATION,
        { errors: validation.error.issues }
      )
      return false
    }

    return saveGameData(validation.data)
  } catch (error) {
    handleStorageError(error as Error, 'write')
    return false
  }
}

/**
 * Check if save data exists
 */
export function hasSaveData(): boolean {
  return safeStorage.getItem(GAME_SAVE_KEY) !== null
}

/**
 * Delete save data
 */
export function deleteSaveData(): boolean {
  return safeStorage.removeItem(GAME_SAVE_KEY)
}

// ============================================================================
// AUTO-SAVE SYSTEM
// ============================================================================

class AutoSaveManager {
  private intervalId: number | null = null
  private saveCallback: (() => GameSaveData | null) | null = null
  private isEnabled = false

  /**
   * Start auto-save system
   */
  start(callback: () => GameSaveData | null): void {
    if (this.intervalId) {
      console.warn('Auto-save is already running')
      return
    }

    this.saveCallback = callback
    this.isEnabled = true

    this.intervalId = window.setInterval(() => {
      if (this.isEnabled && this.saveCallback) {
        const data = this.saveCallback()
        if (data) {
          saveGameData(data)
        }
      }
    }, AUTO_SAVE_INTERVAL)

    console.log(`Auto-save started (every ${AUTO_SAVE_INTERVAL / 1000}s)`)
  }

  /**
   * Stop auto-save system
   */
  stop(): void {
    if (this.intervalId) {
      window.clearInterval(this.intervalId)
      this.intervalId = null
      this.isEnabled = false
      console.log('Auto-save stopped')
    }
  }

  /**
   * Pause auto-save temporarily
   */
  pause(): void {
    this.isEnabled = false
    console.log('Auto-save paused')
  }

  /**
   * Resume auto-save
   */
  resume(): void {
    this.isEnabled = true
    console.log('Auto-save resumed')
  }

  /**
   * Trigger immediate save
   */
  saveNow(): boolean {
    if (this.saveCallback) {
      const data = this.saveCallback()
      if (data) {
        return saveGameData(data)
      }
    }
    return false
  }

  /**
   * Check if auto-save is running
   */
  isRunning(): boolean {
    return this.intervalId !== null && this.isEnabled
  }
}

export const autoSaveManager = new AutoSaveManager()

// ============================================================================
// SETTINGS OPERATIONS
// ============================================================================

export interface GameSettings {
  difficulty: 'easy' | 'normal' | 'hard'
  soundEnabled: boolean
  musicEnabled: boolean
  language: 'es' | 'en'
  theme: 'light' | 'dark'
  notifications: boolean
}

const GameSettingsSchema = z.object({
  difficulty: z.enum(['easy', 'normal', 'hard']),
  soundEnabled: z.boolean(),
  musicEnabled: z.boolean(),
  language: z.enum(['es', 'en']),
  theme: z.enum(['light', 'dark']),
  notifications: z.boolean(),
})

const defaultSettings: GameSettings = {
  difficulty: 'normal',
  soundEnabled: true,
  musicEnabled: true,
  language: 'es',
  theme: 'dark',
  notifications: true,
}

/**
 * Get game settings
 */
export function getSettings(): GameSettings {
  const settings = safeStorage.getItem<GameSettings>(SETTINGS_KEY, GameSettingsSchema)
  return settings || defaultSettings
}

/**
 * Update game settings
 */
export function updateSettings(settings: Partial<GameSettings>): boolean {
  const current = getSettings()
  const updated = { ...current, ...settings }
  return safeStorage.setItem(SETTINGS_KEY, updated, GameSettingsSchema)
}

/**
 * Reset settings to defaults
 */
export function resetSettings(): boolean {
  return safeStorage.setItem(SETTINGS_KEY, defaultSettings, GameSettingsSchema)
}
