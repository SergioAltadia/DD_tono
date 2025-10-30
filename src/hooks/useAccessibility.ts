/**
 * Accessibility Utilities Hook
 *
 * Provides utilities for improving accessibility
 */

import { useEffect, useState, useCallback, useRef } from 'react'

/**
 * Hook for screen reader announcements
 */
export function useScreenReader() {
  const announcerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    // Create announcer element if it doesn't exist
    if (!announcerRef.current) {
      const announcer = document.createElement('div')
      announcer.setAttribute('role', 'status')
      announcer.setAttribute('aria-live', 'polite')
      announcer.setAttribute('aria-atomic', 'true')
      announcer.className = 'sr-only'
      announcer.style.position = 'absolute'
      announcer.style.left = '-10000px'
      announcer.style.width = '1px'
      announcer.style.height = '1px'
      announcer.style.overflow = 'hidden'
      document.body.appendChild(announcer)
      announcerRef.current = announcer
    }

    return () => {
      if (announcerRef.current) {
        document.body.removeChild(announcerRef.current)
        announcerRef.current = null
      }
    }
  }, [])

  const announce = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    if (announcerRef.current) {
      announcerRef.current.setAttribute('aria-live', priority)
      announcerRef.current.textContent = message

      // Clear after announcement
      setTimeout(() => {
        if (announcerRef.current) {
          announcerRef.current.textContent = ''
        }
      }, 1000)
    }
  }, [])

  return { announce }
}

/**
 * Hook for focus management
 */
export function useFocusManagement() {
  const previousFocusRef = useRef<HTMLElement | null>(null)

  const saveFocus = useCallback(() => {
    previousFocusRef.current = document.activeElement as HTMLElement
  }, [])

  const restoreFocus = useCallback(() => {
    if (previousFocusRef.current) {
      previousFocusRef.current.focus()
      previousFocusRef.current = null
    }
  }, [])

  const focusElement = useCallback((element: HTMLElement | null) => {
    if (element) {
      element.focus()
    }
  }, [])

  return { saveFocus, restoreFocus, focusElement }
}

/**
 * Hook for detecting reduced motion preference
 */
export function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    const handleChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches)
    }

    mediaQuery.addEventListener('change', handleChange)

    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }, [])

  return reducedMotion
}

/**
 * Hook for detecting color scheme preference
 */
export function useColorScheme() {
  const [scheme, setScheme] = useState<'light' | 'dark'>(
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  )

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    const handleChange = (event: MediaQueryListEvent) => {
      setScheme(event.matches ? 'dark' : 'light')
    }

    mediaQuery.addEventListener('change', handleChange)

    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }, [])

  return scheme
}

/**
 * Hook for skip links
 */
export function useSkipLink(targetId: string) {
  const skipToContent = useCallback(() => {
    const target = document.getElementById(targetId)
    if (target) {
      target.focus()
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }, [targetId])

  return { skipToContent }
}

/**
 * Generate unique IDs for accessibility
 */
let idCounter = 0

export function useUniqueId(prefix = 'id') {
  const [id] = useState(() => {
    idCounter += 1
    return `${prefix}-${idCounter}`
  })

  return id
}

/**
 * Hook for accessible modals
 */
export function useAccessibleModal(isOpen: boolean) {
  const { saveFocus, restoreFocus } = useFocusManagement()
  const { announce } = useScreenReader()

  useEffect(() => {
    if (isOpen) {
      saveFocus()
      announce('Modal opened')

      // Prevent body scroll
      document.body.style.overflow = 'hidden'

      return () => {
        document.body.style.overflow = ''
        restoreFocus()
        announce('Modal closed')
      }
    }
  }, [isOpen, saveFocus, restoreFocus, announce])
}

/**
 * ARIA label utilities
 */
export const AriaLabels = {
  button: {
    close: 'Close',
    menu: 'Open menu',
    back: 'Go back',
    next: 'Next',
    previous: 'Previous',
    save: 'Save game',
    load: 'Load game',
    settings: 'Open settings',
  },
  game: {
    fortress: 'View fortress',
    zones: 'Manage zones',
    staff: 'Manage staff',
    inventory: 'View inventory',
    map: 'View world map',
    trade: 'Access trade routes',
    combat: 'Enter combat',
  },
  status: {
    gold: 'Gold amount',
    materials: 'Materials available',
    health: 'Health points',
    mana: 'Mana points',
    level: 'Current level',
  },
} as const

/**
 * Generate ARIA attributes for game elements
 */
export function getGameElementAria(
  type: 'button' | 'card' | 'zone' | 'staff' | 'resource',
  label: string,
  state?: {
    selected?: boolean
    disabled?: boolean
    expanded?: boolean
    level?: number
    value?: number
  }
) {
  const aria: Record<string, string | boolean | number> = {
    'aria-label': label,
  }

  if (state?.selected !== undefined) {
    aria['aria-selected'] = state.selected
  }

  if (state?.disabled !== undefined) {
    aria['aria-disabled'] = state.disabled
  }

  if (state?.expanded !== undefined) {
    aria['aria-expanded'] = state.expanded
  }

  if (state?.level !== undefined) {
    aria['aria-label'] = `${label}, Level ${state.level}`
  }

  if (state?.value !== undefined) {
    aria['aria-valuenow'] = state.value
  }

  return aria
}

/**
 * Hook for keyboard focus visible
 */
export function useFocusVisible() {
  const [isFocusVisible, setIsFocusVisible] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab') {
        setIsFocusVisible(true)
      }
    }

    const handleMouseDown = () => {
      setIsFocusVisible(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('mousedown', handleMouseDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('mousedown', handleMouseDown)
    }
  }, [])

  return isFocusVisible
}
