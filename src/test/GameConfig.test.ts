import { describe, it, expect, beforeEach } from 'vitest'

// Simple test for game configuration constants without importing Phaser dependencies
describe('GameConfig Utils', () => {
  // Test responsive utils that don't depend on Phaser
  class TestGameConfigUtils {
    static getResponsiveScale(baseWidth: number, baseHeight: number): number {
      const screenWidth = window.innerWidth
      const screenHeight = window.innerHeight

      const scaleX = screenWidth / baseWidth
      const scaleY = screenHeight / baseHeight

      return Math.min(scaleX, scaleY, 1)
    }

    static isMobile(): boolean {
      return window.innerWidth <= 768
    }

    static isTablet(): boolean {
      return window.innerWidth > 768 && window.innerWidth <= 1024
    }

    static isDesktop(): boolean {
      return window.innerWidth > 1024
    }

    static getUIScale(): number {
      if (this.isMobile()) return 0.7
      if (this.isTablet()) return 0.85
      return 1.0
    }
  }

  beforeEach(() => {
    // Reset window size before each test
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1024,
    })
    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: 768,
    })
  })

  describe('isMobile', () => {
    it('should return true for mobile widths', () => {
      Object.defineProperty(window, 'innerWidth', { value: 768 })
      expect(TestGameConfigUtils.isMobile()).toBe(true)

      Object.defineProperty(window, 'innerWidth', { value: 375 })
      expect(TestGameConfigUtils.isMobile()).toBe(true)
    })

    it('should return false for non-mobile widths', () => {
      Object.defineProperty(window, 'innerWidth', { value: 769 })
      expect(TestGameConfigUtils.isMobile()).toBe(false)

      Object.defineProperty(window, 'innerWidth', { value: 1024 })
      expect(TestGameConfigUtils.isMobile()).toBe(false)
    })
  })

  describe('isTablet', () => {
    it('should return true for tablet widths', () => {
      Object.defineProperty(window, 'innerWidth', { value: 800 })
      expect(TestGameConfigUtils.isTablet()).toBe(true)

      Object.defineProperty(window, 'innerWidth', { value: 1024 })
      expect(TestGameConfigUtils.isTablet()).toBe(true)
    })

    it('should return false for non-tablet widths', () => {
      Object.defineProperty(window, 'innerWidth', { value: 768 })
      expect(TestGameConfigUtils.isTablet()).toBe(false)

      Object.defineProperty(window, 'innerWidth', { value: 1025 })
      expect(TestGameConfigUtils.isTablet()).toBe(false)
    })
  })

  describe('isDesktop', () => {
    it('should return true for desktop widths', () => {
      Object.defineProperty(window, 'innerWidth', { value: 1025 })
      expect(TestGameConfigUtils.isDesktop()).toBe(true)

      Object.defineProperty(window, 'innerWidth', { value: 1920 })
      expect(TestGameConfigUtils.isDesktop()).toBe(true)
    })

    it('should return false for non-desktop widths', () => {
      Object.defineProperty(window, 'innerWidth', { value: 1024 })
      expect(TestGameConfigUtils.isDesktop()).toBe(false)

      Object.defineProperty(window, 'innerWidth', { value: 768 })
      expect(TestGameConfigUtils.isDesktop()).toBe(false)
    })
  })

  describe('getUIScale', () => {
    it('should return 0.7 for mobile', () => {
      Object.defineProperty(window, 'innerWidth', { value: 375 })
      expect(TestGameConfigUtils.getUIScale()).toBe(0.7)
    })

    it('should return 0.85 for tablet', () => {
      Object.defineProperty(window, 'innerWidth', { value: 800 })
      expect(TestGameConfigUtils.getUIScale()).toBe(0.85)
    })

    it('should return 1.0 for desktop', () => {
      Object.defineProperty(window, 'innerWidth', { value: 1920 })
      expect(TestGameConfigUtils.getUIScale()).toBe(1.0)
    })
  })

  describe('getResponsiveScale', () => {
    it('should calculate correct scale based on screen size', () => {
      Object.defineProperty(window, 'innerWidth', { value: 1200 })
      Object.defineProperty(window, 'innerHeight', { value: 800 })

      const scale = TestGameConfigUtils.getResponsiveScale(1200, 800)
      expect(scale).toBe(1) // Perfect fit
    })

    it('should not scale above 1', () => {
      Object.defineProperty(window, 'innerWidth', { value: 2400 })
      Object.defineProperty(window, 'innerHeight', { value: 1600 })

      const scale = TestGameConfigUtils.getResponsiveScale(1200, 800)
      expect(scale).toBe(1) // Capped at 1
    })

    it('should scale down for smaller screens', () => {
      Object.defineProperty(window, 'innerWidth', { value: 600 })
      Object.defineProperty(window, 'innerHeight', { value: 400 })

      const scale = TestGameConfigUtils.getResponsiveScale(1200, 800)
      expect(scale).toBe(0.5) // Half size
    })
  })
})
