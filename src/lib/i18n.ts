/**
 * Internationalization (i18n) System
 *
 * Lightweight i18n solution for the game
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Language = 'es' | 'en'

export interface Translation {
  [key: string]: string | Translation
}

// ============================================================================
// TRANSLATION DATA
// ============================================================================

const translations: Record<Language, Translation> = {
  es: {
    common: {
      save: 'Guardar',
      load: 'Cargar',
      cancel: 'Cancelar',
      confirm: 'Confirmar',
      close: 'Cerrar',
      back: 'Volver',
      next: 'Siguiente',
      previous: 'Anterior',
      delete: 'Eliminar',
      edit: 'Editar',
      create: 'Crear',
      search: 'Buscar',
      loading: 'Cargando...',
      error: 'Error',
      success: 'Éxito',
      warning: 'Advertencia',
      info: 'Información',
    },
    game: {
      title: 'Fortress D&D Manager',
      subtitle: 'El Asedio del Mazo',
      newGame: 'Nueva Partida',
      continueGame: 'Continuar',
      settings: 'Configuración',
      quit: 'Salir',
    },
    fortress: {
      title: 'Fortaleza',
      level: 'Nivel',
      reputation: 'Reputación',
      upgrade: 'Mejorar',
      resources: 'Recursos',
    },
    resources: {
      gold: 'Oro',
      wood: 'Madera',
      stone: 'Piedra',
      iron: 'Hierro',
      herbs: 'Hierbas',
      food: 'Comida',
      population: 'Población',
    },
    zones: {
      title: 'Zonas',
      alchemy: 'Alquimia',
      smithy: 'Herrería',
      workshop: 'Taller',
      market: 'Mercado',
      training: 'Entrenamiento',
      barracks: 'Cuarteles',
      build: 'Construir',
      upgrade: 'Mejorar',
      assign: 'Asignar Personal',
      capacity: 'Capacidad',
      efficiency: 'Eficiencia',
    },
    staff: {
      title: 'Personal',
      hire: 'Contratar',
      dismiss: 'Despedir',
      alchemist: 'Alquimista',
      blacksmith: 'Herrero',
      craftsman: 'Artesano',
      merchant: 'Mercader',
      trainer: 'Entrenador',
      guard: 'Guardia',
      level: 'Nivel',
      experience: 'Experiencia',
      efficiency: 'Eficiencia',
      salary: 'Salario',
      cost: 'Coste',
    },
    combat: {
      title: 'Combate',
      health: 'Salud',
      mana: 'Maná',
      attack: 'Ataque',
      defense: 'Defensa',
      playCard: 'Jugar Carta',
      endTurn: 'Terminar Turno',
      victory: '¡Victoria!',
      defeat: 'Derrota',
      rewards: 'Recompensas',
    },
    cards: {
      attack: 'Ataque',
      defense: 'Defensa',
      skill: 'Habilidad',
      time: 'Tiempo',
      healing: 'Curación',
      spell: 'Hechizo',
      damage: 'Daño',
      armor: 'Armadura',
      cost: 'Coste',
    },
    map: {
      title: 'Mapa Mundial',
      explore: 'Explorar',
      travel: 'Viajar',
      discovered: 'Descubierto',
      undiscovered: 'Sin descubrir',
      city: 'Ciudad',
      faction: 'Facción',
      dungeon: 'Mazmorra',
      resource: 'Recurso',
    },
    trade: {
      title: 'Comercio',
      buy: 'Comprar',
      sell: 'Vender',
      price: 'Precio',
      quantity: 'Cantidad',
      demand: 'Demanda',
      route: 'Ruta Comercial',
      establish: 'Establecer Ruta',
    },
    inventory: {
      title: 'Inventario',
      items: 'Objetos',
      equipment: 'Equipamiento',
      consumables: 'Consumibles',
      materials: 'Materiales',
      use: 'Usar',
      equip: 'Equipar',
      drop: 'Soltar',
    },
    settings: {
      title: 'Configuración',
      language: 'Idioma',
      difficulty: 'Dificultad',
      sound: 'Sonido',
      music: 'Música',
      notifications: 'Notificaciones',
      graphics: 'Gráficos',
      controls: 'Controles',
      saveGame: 'Guardar Partida',
      loadGame: 'Cargar Partida',
      exportData: 'Exportar Datos',
      importData: 'Importar Datos',
      resetGame: 'Reiniciar Partida',
    },
    difficulty: {
      easy: 'Fácil',
      normal: 'Normal',
      hard: 'Difícil',
    },
    messages: {
      gameSaved: 'Partida guardada exitosamente',
      gameLoaded: 'Partida cargada exitosamente',
      errorSaving: 'Error al guardar la partida',
      errorLoading: 'Error al cargar la partida',
      notEnoughGold: 'No tienes suficiente oro',
      notEnoughResources: 'No tienes suficientes recursos',
      zoneBuilt: 'Zona construida exitosamente',
      staffHired: 'Personal contratado exitosamente',
      confirmDelete: '¿Estás seguro de que quieres eliminar esto?',
      confirmReset: '¿Estás seguro de que quieres reiniciar la partida?',
    },
  },
  en: {
    common: {
      save: 'Save',
      load: 'Load',
      cancel: 'Cancel',
      confirm: 'Confirm',
      close: 'Close',
      back: 'Back',
      next: 'Next',
      previous: 'Previous',
      delete: 'Delete',
      edit: 'Edit',
      create: 'Create',
      search: 'Search',
      loading: 'Loading...',
      error: 'Error',
      success: 'Success',
      warning: 'Warning',
      info: 'Information',
    },
    game: {
      title: 'Fortress D&D Manager',
      subtitle: 'The Deck Siege',
      newGame: 'New Game',
      continueGame: 'Continue',
      settings: 'Settings',
      quit: 'Quit',
    },
    fortress: {
      title: 'Fortress',
      level: 'Level',
      reputation: 'Reputation',
      upgrade: 'Upgrade',
      resources: 'Resources',
    },
    resources: {
      gold: 'Gold',
      wood: 'Wood',
      stone: 'Stone',
      iron: 'Iron',
      herbs: 'Herbs',
      food: 'Food',
      population: 'Population',
    },
    zones: {
      title: 'Zones',
      alchemy: 'Alchemy',
      smithy: 'Smithy',
      workshop: 'Workshop',
      market: 'Market',
      training: 'Training',
      barracks: 'Barracks',
      build: 'Build',
      upgrade: 'Upgrade',
      assign: 'Assign Staff',
      capacity: 'Capacity',
      efficiency: 'Efficiency',
    },
    staff: {
      title: 'Staff',
      hire: 'Hire',
      dismiss: 'Dismiss',
      alchemist: 'Alchemist',
      blacksmith: 'Blacksmith',
      craftsman: 'Craftsman',
      merchant: 'Merchant',
      trainer: 'Trainer',
      guard: 'Guard',
      level: 'Level',
      experience: 'Experience',
      efficiency: 'Efficiency',
      salary: 'Salary',
      cost: 'Cost',
    },
    combat: {
      title: 'Combat',
      health: 'Health',
      mana: 'Mana',
      attack: 'Attack',
      defense: 'Defense',
      playCard: 'Play Card',
      endTurn: 'End Turn',
      victory: 'Victory!',
      defeat: 'Defeat',
      rewards: 'Rewards',
    },
    cards: {
      attack: 'Attack',
      defense: 'Defense',
      skill: 'Skill',
      time: 'Time',
      healing: 'Healing',
      spell: 'Spell',
      damage: 'Damage',
      armor: 'Armor',
      cost: 'Cost',
    },
    map: {
      title: 'World Map',
      explore: 'Explore',
      travel: 'Travel',
      discovered: 'Discovered',
      undiscovered: 'Undiscovered',
      city: 'City',
      faction: 'Faction',
      dungeon: 'Dungeon',
      resource: 'Resource',
    },
    trade: {
      title: 'Trade',
      buy: 'Buy',
      sell: 'Sell',
      price: 'Price',
      quantity: 'Quantity',
      demand: 'Demand',
      route: 'Trade Route',
      establish: 'Establish Route',
    },
    inventory: {
      title: 'Inventory',
      items: 'Items',
      equipment: 'Equipment',
      consumables: 'Consumables',
      materials: 'Materials',
      use: 'Use',
      equip: 'Equip',
      drop: 'Drop',
    },
    settings: {
      title: 'Settings',
      language: 'Language',
      difficulty: 'Difficulty',
      sound: 'Sound',
      music: 'Music',
      notifications: 'Notifications',
      graphics: 'Graphics',
      controls: 'Controls',
      saveGame: 'Save Game',
      loadGame: 'Load Game',
      exportData: 'Export Data',
      importData: 'Import Data',
      resetGame: 'Reset Game',
    },
    difficulty: {
      easy: 'Easy',
      normal: 'Normal',
      hard: 'Hard',
    },
    messages: {
      gameSaved: 'Game saved successfully',
      gameLoaded: 'Game loaded successfully',
      errorSaving: 'Error saving game',
      errorLoading: 'Error loading game',
      notEnoughGold: 'Not enough gold',
      notEnoughResources: 'Not enough resources',
      zoneBuilt: 'Zone built successfully',
      staffHired: 'Staff hired successfully',
      confirmDelete: 'Are you sure you want to delete this?',
      confirmReset: 'Are you sure you want to reset the game?',
    },
  },
}

// ============================================================================
// I18N STORE
// ============================================================================

interface I18nState {
  language: Language
  setLanguage: (language: Language) => void
  t: (key: string, params?: Record<string, string | number>) => string
}

export const useI18n = create<I18nState>()(
  persist(
    (set, get) => ({
      language: 'es',

      setLanguage: (language: Language) => {
        set({ language })
      },

      t: (key: string, params?: Record<string, string | number>) => {
        const { language } = get()
        const keys = key.split('.')
        let value: any = translations[language]

        for (const k of keys) {
          if (value && typeof value === 'object') {
            value = value[k]
          } else {
            return key // Return key if translation not found
          }
        }

        if (typeof value !== 'string') {
          return key
        }

        // Replace parameters
        if (params) {
          return value.replace(/\{(\w+)\}/g, (match, param) => {
            return params[param]?.toString() || match
          })
        }

        return value
      },
    }),
    {
      name: 'fortress-language',
    }
  )
)

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get translation function
 */
export function getTranslation(language: Language = 'es') {
  return (key: string, params?: Record<string, string | number>) => {
    const keys = key.split('.')
    let value: any = translations[language]

    for (const k of keys) {
      if (value && typeof value === 'object') {
        value = value[k]
      } else {
        return key
      }
    }

    if (typeof value !== 'string') {
      return key
    }

    if (params) {
      return value.replace(/\{(\w+)\}/g, (match, param) => {
        return params[param]?.toString() || match
      })
    }

    return value
  }
}

/**
 * Format number with locale
 */
export function formatNumber(value: number, language: Language = 'es'): string {
  return new Intl.NumberFormat(language === 'es' ? 'es-ES' : 'en-US').format(value)
}

/**
 * Format currency
 */
export function formatCurrency(value: number, language: Language = 'es'): string {
  const symbol = '🪙' // Gold coin emoji
  const formatted = formatNumber(value, language)
  return `${formatted} ${symbol}`
}

/**
 * Format date
 */
export function formatDate(date: Date | number, language: Language = 'es'): string {
  const d = typeof date === 'number' ? new Date(date) : date
  return new Intl.DateTimeFormat(language === 'es' ? 'es-ES' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

/**
 * Get available languages
 */
export function getAvailableLanguages(): Array<{ code: Language; name: string }> {
  return [
    { code: 'es', name: 'Español' },
    { code: 'en', name: 'English' },
  ]
}
