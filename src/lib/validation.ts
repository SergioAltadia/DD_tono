/**
 * Data Validation Schemas using Zod
 *
 * Validates game data to ensure type safety and data integrity
 */

import { z } from 'zod'
import type {
  Zone,
  Staff,
  Resources,
  Card,
  Item,
  TradeRoute,
  MapLocation,
  GameSaveData,
  Quest,
  Achievement,
  Enemy,
} from '@/types/game'

// ============================================================================
// RESOURCE SCHEMAS
// ============================================================================

export const ResourcesSchema = z.object({
  gold: z.number().nonnegative(),
  materials: z.object({
    wood: z.number().nonnegative(),
    stone: z.number().nonnegative(),
    iron: z.number().nonnegative(),
    herbs: z.number().nonnegative(),
  }),
  items: z.array(z.any()), // Will be refined later
}) as z.ZodType<Resources>

// ============================================================================
// ZONE SCHEMAS
// ============================================================================

export const ZoneTypeSchema = z.enum(['alchemy', 'smithy', 'workshop', 'market', 'training', 'barracks'])

export const ZoneSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  type: ZoneTypeSchema,
  level: z.number().int().positive(),
  capacity: z.number().int().nonnegative(),
  currentOccupancy: z.number().int().nonnegative(),
  maxStaff: z.number().int().positive(),
  efficiency: z.number().min(0).max(100),
  buildCost: z.any(),
  upgradeCost: z.any(),
  income: z.number().nonnegative(),
  description: z.string(),
  isBuilt: z.boolean(),
  assignedStaff: z.array(z.string()),
  production: z.any(),
}) as z.ZodType<Zone>

// ============================================================================
// STAFF SCHEMAS
// ============================================================================

export const StaffTypeSchema = z.enum(['alchemist', 'blacksmith', 'craftsman', 'merchant', 'trainer', 'guard'])

export const StaffSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  type: StaffTypeSchema,
  level: z.number().int().positive(),
  efficiency: z.number().min(0).max(100),
  cost: z.number().nonnegative(),
  salary: z.number().nonnegative(),
  assignedZone: z.string().optional(),
  experience: z.number().nonnegative().optional(),
  skills: z.array(z.object({
    name: z.string(),
    level: z.number().int().positive(),
    bonus: z.number(),
  })).optional(),
}) as z.ZodType<Staff>

// ============================================================================
// CARD SCHEMAS
// ============================================================================

export const CardTypeSchema = z.enum(['attack', 'defense', 'skill', 'time', 'healing', 'spell'])

export const CardSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  type: CardTypeSchema,
  cost: z.number().int().nonnegative(),
  damage: z.number().int().nonnegative().optional(),
  armorGain: z.number().int().nonnegative().optional(),
  healing: z.number().int().nonnegative().optional(),
  description: z.string(),
  effect: z.object({
    type: z.enum(['draw_cards', 'heal', 'damage_over_time', 'stun', 'boost_attack', 'boost_defense', 'time_manipulation', 'damage', 'healing', 'mana']),
    duration: z.number().int().nonnegative().optional(),
    target: z.enum(['self', 'enemy', 'all']).optional(),
    value: z.number().optional(),
  }).optional(),
}) as z.ZodType<Card>

// ============================================================================
// ITEM SCHEMAS
// ============================================================================

export const ItemTypeSchema = z.enum(['weapon', 'armor', 'consumable', 'material', 'tool', 'quest'])
export const RaritySchema = z.enum(['common', 'uncommon', 'rare', 'epic', 'legendary'])

export const ItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  type: ItemTypeSchema,
  quantity: z.number().int().nonnegative(),
  value: z.number().nonnegative(),
  rarity: RaritySchema,
  description: z.string(),
  effects: z.array(z.object({
    type: z.enum(['heal', 'boost_production', 'boost_combat', 'boost_trade']),
    value: z.number(),
    duration: z.number().int().positive().optional(),
  })).optional(),
}) as z.ZodType<Item>

// ============================================================================
// TRADE SCHEMAS
// ============================================================================

export const TradeResourceSchema = z.object({
  type: z.string(),
  buyPrice: z.number().nonnegative(),
  sellPrice: z.number().nonnegative(),
  quantity: z.number().int().nonnegative().optional(),
  demand: z.enum(['low', 'medium', 'high']).optional(),
})

export const TradeRouteSchema = z.object({
  id: z.string().min(1),
  destination: z.string().min(1),
  distance: z.number().nonnegative(),
  reputation: z.number(),
  availableResources: z.array(TradeResourceSchema),
  relationshipLevel: z.number().int().nonnegative(),
  isActive: z.boolean().optional(),
  toLocationId: z.string().optional(),
  fromLocationId: z.string().optional(),
  tradedResources: z.array(z.string()).optional(),
}) as z.ZodType<TradeRoute>

// ============================================================================
// MAP SCHEMAS
// ============================================================================

export const LocationTypeSchema = z.enum(['city', 'faction', 'dungeon', 'resource', 'fortress'])

export const MapLocationSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  type: LocationTypeSchema,
  x: z.number(),
  y: z.number(),
  coordinates: z.object({ x: z.number(), y: z.number() }),
  discovered: z.boolean(),
  tradeRoutes: z.array(TradeRouteSchema),
  availableResources: z.array(TradeResourceSchema).optional(),
  population: z.number().int().nonnegative().optional(),
  isExplorable: z.boolean().optional(),
  description: z.string().optional(),
  requirements: z.array(z.object({
    type: z.enum(['level', 'reputation', 'resource', 'quest']),
    value: z.union([z.number(), z.string()]).optional(),
  })).optional(),
}) as z.ZodType<MapLocation>

// ============================================================================
// QUEST SCHEMAS
// ============================================================================

export const QuestSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  type: z.enum(['build', 'trade', 'combat', 'explore']),
  objectives: z.array(z.object({
    id: z.string().min(1),
    description: z.string(),
    type: z.enum(['build_zone', 'hire_staff', 'win_combat', 'trade_amount', 'reach_level']),
    target: z.union([z.string(), z.number()]).optional(),
    current: z.number(),
    required: z.number(),
    completed: z.boolean(),
  })),
  rewards: z.array(z.object({
    type: z.enum(['gold', 'resources', 'cards', 'items', 'reputation']),
    amount: z.number(),
    item: ItemSchema.optional(),
  })),
  status: z.enum(['active', 'completed', 'failed']),
  timeLimit: z.number().int().positive().optional(),
}) as z.ZodType<Quest>

// ============================================================================
// ACHIEVEMENT SCHEMAS
// ============================================================================

export const AchievementSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  icon: z.string(),
  unlocked: z.boolean(),
  unlockedAt: z.number().int().nonnegative().optional(),
  progress: z.number().nonnegative().optional(),
  maxProgress: z.number().positive().optional(),
}) as z.ZodType<Achievement>

// ============================================================================
// ENEMY SCHEMAS
// ============================================================================

export const EnemySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  level: z.number().int().positive(),
  health: z.number().nonnegative(),
  maxHealth: z.number().positive(),
  damage: z.number().nonnegative(),
  armor: z.number().nonnegative(),
  abilities: z.array(z.string()),
  deck: z.array(CardSchema),
  ai: z.object({
    difficulty: z.enum(['easy', 'medium', 'hard']),
    strategy: z.enum(['aggressive', 'defensive', 'balanced']),
    cardPlayProbability: z.number().min(0).max(1),
    preferredCardTypes: z.array(CardTypeSchema),
  }),
  rewards: z.array(z.object({
    type: z.enum(['gold', 'cards', 'items', 'reputation', 'experience']),
    amount: z.number(),
    item: ItemSchema.optional(),
    card: CardSchema.optional(),
    gold: z.number().optional(),
  })),
  description: z.string(),
}) as z.ZodType<Enemy>

// ============================================================================
// GAME SAVE DATA SCHEMA
// ============================================================================

export const GameSaveDataSchema = z.object({
  fortress: z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    level: z.number().int().positive(),
    reputation: z.number(),
    created_at: z.number().int().nonnegative(),
    updated_at: z.number().int().nonnegative(),
  }),
  zones: z.array(ZoneSchema),
  staff: z.array(StaffSchema),
  resources: ResourcesSchema,
  combatDeck: z.object({
    cards: z.array(CardSchema),
    deckConfiguration: z.object({
      maxCards: z.number().int().positive(),
      handSize: z.number().int().positive(),
    }),
  }),
  tradeRoutes: z.array(TradeRouteSchema),
  mapLocations: z.array(MapLocationSchema),
  gameSettings: z.object({
    difficulty: z.enum(['easy', 'normal', 'hard']),
    soundEnabled: z.boolean(),
    musicEnabled: z.boolean(),
    language: z.enum(['es', 'en']),
  }),
  gameProgress: z.object({
    tutorialCompleted: z.boolean(),
    currentQuests: z.array(QuestSchema),
    completedQuests: z.array(z.string()),
    achievements: z.array(AchievementSchema),
  }),
}) as z.ZodType<GameSaveData>

// ============================================================================
// VALIDATION FUNCTIONS
// ============================================================================

/**
 * Validates game save data
 * @throws {z.ZodError} if validation fails
 */
export function validateGameSaveData(data: unknown): GameSaveData {
  return GameSaveDataSchema.parse(data)
}

/**
 * Safely validates game save data
 * @returns {success: true, data: GameSaveData} | {success: false, error: z.ZodError}
 */
export function safeValidateGameSaveData(data: unknown) {
  return GameSaveDataSchema.safeParse(data)
}

/**
 * Validates a zone object
 */
export function validateZone(data: unknown): Zone {
  return ZoneSchema.parse(data)
}

/**
 * Validates a staff object
 */
export function validateStaff(data: unknown): Staff {
  return StaffSchema.parse(data)
}

/**
 * Validates a card object
 */
export function validateCard(data: unknown): Card {
  return CardSchema.parse(data)
}

/**
 * Validates resources object
 */
export function validateResources(data: unknown): Resources {
  return ResourcesSchema.parse(data)
}

/**
 * Partial validation - useful for updates
 */
// Note: For partial schemas, use z.partial() on the base schema definition

/**
 * Helper to create a validated zone with defaults
 */
export function createValidatedZone(partial: Partial<Zone>): Zone {
  const defaults: Partial<Zone> = {
    id: '',
    name: '',
    type: 'workshop',
    level: 1,
    capacity: 0,
    currentOccupancy: 0,
    maxStaff: 1,
    efficiency: 0,
    income: 0,
    description: '',
    isBuilt: false,
    assignedStaff: [],
  }

  return { ...defaults, ...partial } as Zone
}

/**
 * Helper to create a validated staff with defaults
 */
export function createValidatedStaff(partial: Partial<Staff>): Staff {
  const defaults: Staff = {
    id: '',
    name: '',
    type: 'craftsman',
    level: 1,
    efficiency: 50,
    cost: 0,
    salary: 0,
  }

  return StaffSchema.parse({ ...defaults, ...partial })
}
