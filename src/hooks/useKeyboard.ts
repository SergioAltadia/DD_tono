/**
 * Keyboard Navigation Hook
 *
 * Provides keyboard shortcuts and navigation utilities
 */

import { useEffect, useCallback, useRef } from 'react'

export interface KeyboardShortcut {
  key: string
  ctrl?: boolean
  shift?: boolean
  alt?: boolean
  callback: (event: KeyboardEvent) => void
  description?: string
}

/**
 * Hook for keyboard shortcuts
 */
export function useKeyboardShortcuts(shortcuts: KeyboardShortcut[], enabled = true) {
  const shortcutsRef = useRef(shortcuts)

  useEffect(() => {
    shortcutsRef.current = shortcuts
  }, [shortcuts])

  useEffect(() => {
    if (!enabled) return

    const handleKeyDown = (event: KeyboardEvent) => {
      const matchingShortcut = shortcutsRef.current.find(shortcut => {
        const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase()
        const ctrlMatch = shortcut.ctrl ? event.ctrlKey || event.metaKey : true
        const shiftMatch = shortcut.shift ? event.shiftKey : true
        const altMatch = shortcut.alt ? event.altKey : true

        return keyMatch && ctrlMatch && shiftMatch && altMatch
      })

      if (matchingShortcut) {
        event.preventDefault()
        matchingShortcut.callback(event)
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [enabled])
}

/**
 * Hook for arrow key navigation
 */
export function useArrowNavigation(
  onUp?: () => void,
  onDown?: () => void,
  onLeft?: () => void,
  onRight?: () => void,
  enabled = true
) {
  useEffect(() => {
    if (!enabled) return

    const handleKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case 'ArrowUp':
          event.preventDefault()
          onUp?.()
          break
        case 'ArrowDown':
          event.preventDefault()
          onDown?.()
          break
        case 'ArrowLeft':
          event.preventDefault()
          onLeft?.()
          break
        case 'ArrowRight':
          event.preventDefault()
          onRight?.()
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onUp, onDown, onLeft, onRight, enabled])
}

/**
 * Hook for escape key handling
 */
export function useEscapeKey(callback: () => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        callback()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [callback, enabled])
}

/**
 * Hook for Enter key handling
 */
export function useEnterKey(callback: () => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        callback()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [callback, enabled])
}

/**
 * Hook for tab trap (accessibility)
 * Keeps focus within a container
 */
export function useTrapFocus(containerRef: React.RefObject<HTMLElement>, enabled = true) {
  useEffect(() => {
    if (!enabled || !containerRef.current) return

    const container = containerRef.current
    const focusableElements = container.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )

    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return

      if (event.shiftKey) {
        // Shift + Tab
        if (document.activeElement === firstElement) {
          event.preventDefault()
          lastElement?.focus()
        }
      } else {
        // Tab
        if (document.activeElement === lastElement) {
          event.preventDefault()
          firstElement?.focus()
        }
      }
    }

    container.addEventListener('keydown', handleKeyDown)

    // Focus first element on mount
    firstElement?.focus()

    return () => {
      container.removeEventListener('keydown', handleKeyDown)
    }
  }, [containerRef, enabled])
}

/**
 * Game-specific keyboard shortcuts
 */
export const GAME_SHORTCUTS = {
  SAVE: { key: 's', ctrl: true, description: 'Save game' },
  PAUSE: { key: 'p', description: 'Pause game' },
  INVENTORY: { key: 'i', description: 'Open inventory' },
  MAP: { key: 'm', description: 'Open map' },
  ZONES: { key: 'z', description: 'Open zones' },
  STAFF: { key: 'h', description: 'Open staff (Hire)' },
  TRADE: { key: 't', description: 'Open trade' },
  SETTINGS: { key: 'Escape', description: 'Open settings/Back' },
  HELP: { key: '?', shift: true, description: 'Show help' },
} as const

/**
 * Hook for game keyboard shortcuts
 */
export function useGameShortcuts(handlers: {
  onSave?: () => void
  onPause?: () => void
  onInventory?: () => void
  onMap?: () => void
  onZones?: () => void
  onStaff?: () => void
  onTrade?: () => void
  onSettings?: () => void
  onHelp?: () => void
}) {
  const shortcuts: KeyboardShortcut[] = [
    handlers.onSave && { ...GAME_SHORTCUTS.SAVE, callback: handlers.onSave },
    handlers.onPause && { ...GAME_SHORTCUTS.PAUSE, callback: handlers.onPause },
    handlers.onInventory && { ...GAME_SHORTCUTS.INVENTORY, callback: handlers.onInventory },
    handlers.onMap && { ...GAME_SHORTCUTS.MAP, callback: handlers.onMap },
    handlers.onZones && { ...GAME_SHORTCUTS.ZONES, callback: handlers.onZones },
    handlers.onStaff && { ...GAME_SHORTCUTS.STAFF, callback: handlers.onStaff },
    handlers.onTrade && { ...GAME_SHORTCUTS.TRADE, callback: handlers.onTrade },
    handlers.onSettings && { ...GAME_SHORTCUTS.SETTINGS, callback: handlers.onSettings },
    handlers.onHelp && { ...GAME_SHORTCUTS.HELP, callback: handlers.onHelp },
  ].filter(Boolean) as KeyboardShortcut[]

  useKeyboardShortcuts(shortcuts)
}

/**
 * Get keyboard shortcut text for display
 */
export function getShortcutText(shortcut: { key: string; ctrl?: boolean; shift?: boolean; alt?: boolean }): string {
  const parts: string[] = []

  if (shortcut.ctrl) parts.push('Ctrl')
  if (shortcut.alt) parts.push('Alt')
  if (shortcut.shift) parts.push('Shift')
  parts.push(shortcut.key.toUpperCase())

  return parts.join(' + ')
}
