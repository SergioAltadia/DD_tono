// Fortress D&D Manager - Game Types
// Interfaces basadas en la documentación de arquitectura técnica

// ============================================================================
// CORE GAME INTERFACES
// ============================================================================

// Fortress State Management
export interface FortressState {
  level: number;
  zones: Zone[];
  resources: Resources;
  staff: Staff[];
  reputation: number;
}

// Zone Management
export interface Zone {
  id: string;
  name: string;
  type: 'alchemy' | 'smithy' | 'workshop' | 'market' | 'training' | 'barracks';
  level: number;
  capacity: number;
  currentOccupancy: number;
  maxStaff: number;
  efficiency: number;
  buildCost: Resources['materials'] & { gold: number };
  upgradeCost: Resources['materials'] & { gold: number };
  income: number;
  description: string;
  isBuilt: boolean;
  assignedStaff: string[];
  production: ResourceProduction;
}

export interface ResourceProduction {
  potions_per_hour?: number;
  weapons_per_hour?: number;
  items_per_hour?: number;
  gold_per_hour?: number;
  training_capacity?: number;
  defense_bonus?: number;
  resource_cost: {
    wood?: number;
    stone?: number;
    iron?: number;
    herbs?: number;
    gold?: number;
  };
}

// Combat System
export interface CombatState {
  playerHealth: number;
  enemyHealth: number;
  playerDeck: Card[];
  playerHand: Card[];
  playerGraveyard: Card[];
  enemyDeck: Card[];
  timeModifier: number;
  turn: 'player' | 'enemy';
  playerMana?: number;
  enemyMana?: number;
  enemy?: Enemy;
  player?: any;
  isPlayerTurn?: boolean;
  combatEnded?: boolean;
  winner?: 'player' | 'enemy';
}

// Card System
export interface Card {
  id: string;
  name: string;
  type: 'attack' | 'defense' | 'skill' | 'time' | 'healing' | 'spell';
  cost: number;
  damage?: number;
  armorGain?: number;
  healing?: number;
  description: string;
  effect?: CardEffect;
}

export interface CardEffect {
  type: 'draw_cards' | 'heal' | 'damage_over_time' | 'stun' | 'boost_attack' | 'boost_defense' | 'time_manipulation' | 'damage' | 'healing' | 'mana';
  duration?: number;
  target?: 'self' | 'enemy' | 'all';
  value?: number;
}

// Resource Management
export interface Resources {
  gold: number;
  materials: {
    wood: number;
    stone: number;
    iron: number;
    herbs: number;
  };
  items: Item[];
}

export interface Item {
  id: string;
  name: string;
  type: 'weapon' | 'armor' | 'consumable' | 'material' | 'tool' | 'quest';
  quantity: number;
  value: number;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  description: string;
  effects?: ItemEffect[];
}

export interface ItemEffect {
  type: 'heal' | 'boost_production' | 'boost_combat' | 'boost_trade';
  value: number;
  duration?: number;
}

// Staff Management
export interface Staff {
  id: string;
  name: string;
  type: 'alchemist' | 'blacksmith' | 'craftsman' | 'merchant' | 'trainer' | 'guard';
  level: number;
  efficiency: number;
  cost: number;
  salary: number;
  assignedZone?: string;
  experience?: number;
  skills?: StaffSkill[];
}

export interface StaffSkill {
  name: string;
  level: number;
  bonus: number;
}

// Trade System
export interface TradeRoute {
  id: string;
  destination: string;
  distance: number;
  reputation: number;
  availableResources: TradeResource[];
  relationshipLevel: number;
  isActive?: boolean;
  toLocationId?: string;
  fromLocationId?: string;
  tradedResources?: string[];
}

export interface TradeResource {
  type: string;
  buyPrice: number;
  sellPrice: number;
  quantity?: number;
  demand?: 'low' | 'medium' | 'high';
}

// Map Locations
export interface MapLocation {
  id: string;
  name: string;
  type: 'city' | 'faction' | 'dungeon' | 'resource' | 'fortress';
  x: number;
  y: number;
  coordinates: { x: number; y: number };
  discovered: boolean;
  tradeRoutes: TradeRoute[];
  availableResources?: TradeResource[];
  population?: number;
  isExplorable?: boolean;
  description?: string;
  requirements?: LocationRequirement[];
}

export interface LocationRequirement {
  type: 'level' | 'reputation' | 'resource' | 'quest';
  value: number | string;
}

// ============================================================================
// GAME SAVE DATA STRUCTURE
// ============================================================================

export interface GameSaveData {
  fortress: {
    id: string;
    name: string;
    level: number;
    reputation: number;
    created_at: number;
    updated_at: number;
  };
  zones: Zone[];
  staff: Staff[];
  resources: Resources;
  combatDeck: {
    cards: Card[];
    deckConfiguration: {
      maxCards: number;
      handSize: number;
    };
  };
  tradeRoutes: TradeRoute[];
  mapLocations: MapLocation[];
  gameSettings: {
    difficulty: 'easy' | 'normal' | 'hard';
    soundEnabled: boolean;
    musicEnabled: boolean;
    language: 'es' | 'en';
  };
  gameProgress: {
    tutorialCompleted: boolean;
    currentQuests: Quest[];
    completedQuests: string[];
    achievements: Achievement[];
  };
}

// ============================================================================
// ADDITIONAL GAME FEATURES
// ============================================================================

// Quest System
export interface Quest {
  id: string;
  title: string;
  description: string;
  type: 'build' | 'trade' | 'combat' | 'explore';
  objectives: QuestObjective[];
  rewards: QuestReward[];
  status: 'active' | 'completed' | 'failed';
  timeLimit?: number;
}

export interface QuestObjective {
  id: string;
  description: string;
  type: 'build_zone' | 'hire_staff' | 'win_combat' | 'trade_amount' | 'reach_level';
  target: string | number;
  current: number;
  required: number;
  completed: boolean;
}

export interface QuestReward {
  type: 'gold' | 'resources' | 'cards' | 'items' | 'reputation';
  amount: number;
  item?: Item;
}

// Achievement System
export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: number;
  progress?: number;
  maxProgress?: number;
}

// Enemy System
export interface Enemy {
  id: string;
  name: string;
  level: number;
  health: number;
  maxHealth: number;
  damage: number;
  armor: number;
  abilities: string[];
  deck: Card[];
  ai: EnemyAI;
  rewards: CombatReward[];
  description: string;
}

export interface EnemyAI {
  difficulty: 'easy' | 'medium' | 'hard';
  strategy: 'aggressive' | 'defensive' | 'balanced';
  cardPlayProbability: number;
  preferredCardTypes: Card['type'][];
}

export interface CombatReward {
  type: 'gold' | 'cards' | 'items' | 'reputation' | 'experience';
  amount: number;
  item?: Item;
  card?: Card;
  gold?: number;
}

export interface CombatAction {
  type: 'attack' | 'heal' | 'special';
  name: string;
  value: number;
}

// ============================================================================
// PHASER SCENE TYPES
// ============================================================================

export interface SceneData {
  [key: string]: any;
}

export interface GameScene extends Phaser.Scene {
  gameState?: GameSaveData;
}

// ============================================================================
// UI COMPONENT TYPES
// ============================================================================

export interface UIComponent {
  x: number;
  y: number;
  width: number;
  height: number;
  visible: boolean;
  interactive?: boolean;
}

export interface ButtonConfig extends UIComponent {
  text: string;
  style?: Phaser.Types.GameObjects.Text.TextStyle;
  callback?: () => void;
}

export interface CardDisplayConfig {
  x: number;
  y: number;
  scale?: number;
  interactive?: boolean;
  onPlay?: (card: Card) => void;
  onHover?: (card: Card) => void;
}

// ============================================================================
// GAME EVENTS
// ============================================================================

export interface GameEvent {
  type: string;
  data?: any;
  timestamp: number;
}

export interface GameEventHandlers {
  [eventType: string]: (data?: any) => void;
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

export type ZoneType = Zone['type'];
export type StaffType = Staff['type'];
export type CardType = Card['type'];
export type LocationType = MapLocation['type'];
export type Difficulty = GameSaveData['gameSettings']['difficulty'];
export type Language = GameSaveData['gameSettings']['language'];

// Type guards
export const isZoneType = (type: string): type is ZoneType => {
  return ['alchemy', 'smithy', 'workshop', 'market', 'training', 'barracks'].includes(type);
};

export const isStaffType = (type: string): type is StaffType => {
  return ['alchemist', 'blacksmith', 'craftsman', 'merchant', 'trainer', 'guard'].includes(type);
};

export const isCardType = (type: string): type is CardType => {
  return ['attack', 'defense', 'skill', 'time'].includes(type);
};