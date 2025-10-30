import { describe, it, expect } from 'vitest'
import { cn } from '@/lib/utils'
import { isZoneType, isStaffType, isCardType } from '@/types/game'

describe('Utils', () => {
  describe('cn (className utility)', () => {
    it('should merge class names correctly', () => {
      const result = cn('base-class', 'additional-class')
      expect(result).toContain('base-class')
      expect(result).toContain('additional-class')
    })

    it('should handle conditional classes', () => {
      const result = cn('base', { 'active': true, 'disabled': false })
      expect(result).toContain('active')
      expect(result).not.toContain('disabled')
    })

    it('should handle undefined and null values', () => {
      const result = cn('base', undefined, null, 'valid')
      expect(result).toContain('base')
      expect(result).toContain('valid')
    })
  })
})

describe('Type Guards', () => {
  describe('isZoneType', () => {
    it('should return true for valid zone types', () => {
      expect(isZoneType('alchemy')).toBe(true)
      expect(isZoneType('smithy')).toBe(true)
      expect(isZoneType('workshop')).toBe(true)
      expect(isZoneType('market')).toBe(true)
      expect(isZoneType('training')).toBe(true)
      expect(isZoneType('barracks')).toBe(true)
    })

    it('should return false for invalid zone types', () => {
      expect(isZoneType('invalid')).toBe(false)
      expect(isZoneType('factory')).toBe(false)
      expect(isZoneType('')).toBe(false)
    })
  })

  describe('isStaffType', () => {
    it('should return true for valid staff types', () => {
      expect(isStaffType('alchemist')).toBe(true)
      expect(isStaffType('blacksmith')).toBe(true)
      expect(isStaffType('craftsman')).toBe(true)
      expect(isStaffType('merchant')).toBe(true)
      expect(isStaffType('trainer')).toBe(true)
      expect(isStaffType('guard')).toBe(true)
    })

    it('should return false for invalid staff types', () => {
      expect(isStaffType('invalid')).toBe(false)
      expect(isStaffType('wizard')).toBe(false)
      expect(isStaffType('')).toBe(false)
    })
  })

  describe('isCardType', () => {
    it('should return true for valid card types', () => {
      expect(isCardType('attack')).toBe(true)
      expect(isCardType('defense')).toBe(true)
      expect(isCardType('skill')).toBe(true)
      expect(isCardType('time')).toBe(true)
    })

    it('should return false for invalid card types', () => {
      expect(isCardType('invalid')).toBe(false)
      expect(isCardType('magic')).toBe(false)
      expect(isCardType('')).toBe(false)
    })
  })
})
