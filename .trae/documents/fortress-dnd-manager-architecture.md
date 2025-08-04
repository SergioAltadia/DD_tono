# Fortress D\&D Manager: El Asedio del Mazo - Documento de Arquitectura Técnica

## 1. Architecture design

```mermaid
graph TD
    A[User Browser/Mobile] --> B[Phaser Game Engine]
    B --> C[Game State Manager]
    B --> D[Scene Manager]
    B --> E[Asset Manager]
    C --> F[Local Storage]
    C --> G[Game Data Layer]
    
    subgraph "Frontend Game Layer"
        B
        C
        D
        E
    end
    
    subgraph "Data Persistence"
        F
        G
    end
```

## 2. Technology Description

* Frontend: JavaScript ES6+ + Phaser.js\@3.70 + Webpack\@5

* Styling: CSS3 + Responsive Design

* Build Tool: Webpack con configuración para web y mobile

* Deployment: Vercel (web) + Capacitor (mobile apps)

## 3. Route definitions

| Ruta       | Propósito                                                       |
| ---------- | --------------------------------------------------------------- |
| /fortress  | Página principal de la fortaleza con vista general y navegación |
| /zones     | Gestión de zonas de producción y construcción                   |
| /staff     | Contratación y asignación de personal                           |
| /map       | Mapa global para exploración y comercio                         |
| /trade     | Sistema de comercio e intercambio de recursos                   |
| /combat    | Arena de combate por cartas                                     |
| /inventory | Gestión de inventario, recursos y cartas                        |
| /settings  | Configuraciones del juego y perfil del jugador                  |

## 4. API definitions

### 4.1 Core Game APIs

**Game State Management**

```javascript
// Fortress State
interface FortressState {
  level: number;
  zones: Zone[];
  resources: Resources;
  staff: Staff[];
  reputation: number;
}

// Zone Management
interface Zone {
  id: string;
  type: 'alchemy' | 'smithy' | 'workshop' | 'market' | 'training' | 'barracks';
  level: number;
  efficiency: number;
  assignedStaff: Staff[];
  production: ResourceProduction;
}

// Combat System
interface CombatState {
  playerHealth: number;
  enemyHealth: number;
  playerDeck: Card[];
  playerHand: Card[];
  enemyDeck: Card[];
  timeModifier: number;
  turn: 'player' | 'enemy';
}

// Card System
interface Card {
  id: string;
  name: string;
  type: 'attack' | 'defense' | 'skill' | 'time';
  cost: number;
  attack?: number;
  defense?: number;
  effect?: CardEffect;
  description: string;
}
```

**Resource Management**

```javascript
// Resources
interface Resources {
  gold: number;
  materials: {
    wood: number;
    stone: number;
    iron: number;
    herbs: number;
  };
  items: Item[];
}

// Staff Management
interface Staff {
  id: string;
  name: string;
  type: 'alchemist' | 'blacksmith' | 'craftsman' | 'merchant' | 'trainer' | 'guard';
  level: number;
  efficiency: number;
  cost: number;
  assignedZone?: string;
}
```

**Trade System**

```javascript
// Trade Routes
interface TradeRoute {
  id: string;
  destination: string;
  distance: number;
  reputation: number;
  availableResources: TradeResource[];
  relationshipLevel: number;
}

// Map Locations
interface MapLocation {
  id: string;
  name: string;
  type: 'city' | 'faction' | 'dungeon' | 'resource';
  coordinates: { x: number; y: number };
  discovered: boolean;
  tradeRoutes: TradeRoute[];
}
```

## 5. Server architecture diagram

```mermaid
graph TD
    A[Phaser Game Client] --> B[Game State Controller]
    B --> C[Scene Management Service]
    B --> D[Combat Service]
    B --> E[Resource Service]
    B --> F[Trade Service]
    C --> G[Local Storage Manager]
    D --> G
    E --> G
    F --> G
    
    subgraph "Game Engine Layer"
        B
        C
        D
        E
        F
    end
    
    subgraph "Data Layer"
        G
    end
```

## 6. Data model

### 6.1 Data model definition

```mermaid
erDiagram
    FORTRESS ||--o{ ZONE : contains
    FORTRESS ||--o{ STAFF : employs
    FORTRESS ||--|| RESOURCES : manages
    ZONE ||--o{ STAFF : assigned_to
    FORTRESS ||--o{ TRADE_ROUTE : establishes
    FORTRESS ||--|| COMBAT_DECK : owns
    COMBAT_DECK ||--o{ CARD : contains
    STAFF ||--|| STAFF_TYPE : has_type
    ZONE ||--|| ZONE_TYPE : has_type
    
    FORTRESS {
        string id PK
        int level
        int reputation
        timestamp created_at
        timestamp updated_at
    }
    
    ZONE {
        string id PK
        string fortress_id FK
        string type
        int level
        float efficiency
        object production_config
    }
    
    STAFF {
        string id PK
        string fortress_id FK
        string assigned_zone_id FK
        string name
        string type
        int level
        float efficiency
        int hire_cost
    }
    
    RESOURCES {
        string fortress_id PK
        int gold
        int wood
        int stone
        int iron
        int herbs
        object items
    }
    
    TRADE_ROUTE {
        string id PK
        string fortress_id FK
        string destination
        int distance
        int reputation
        object available_resources
    }
    
    COMBAT_DECK {
        string fortress_id PK
        object cards
        object deck_configuration
    }
    
    CARD {
        string id PK
        string name
        string type
        int cost
        int attack
        int defense
        object effect
        string description
    }
```

### 6.2 Data Definition Language

**Local Storage Schema (JavaScript)**

```javascript
// Game Save Data Structure
const gameSaveSchema = {
  fortress: {
    id: 'fortress_001',
    level: 1,
    reputation: 0,
    created_at: Date.now(),
    updated_at: Date.now()
  },
  
  zones: [
    {
      id: 'zone_001',
      type: 'alchemy',
      level: 1,
      efficiency: 1.0,
      assignedStaff: [],
      production: {
        potions_per_hour: 2,
        resource_cost: { herbs: 1, gold: 5 }
      }
    }
  ],
  
  staff: [
    {
      id: 'staff_001',
      name: 'Gandalf el Alquimista',
      type: 'alchemist',
      level: 1,
      efficiency: 1.2,
      cost: 100,
      assignedZone: null
    }
  ],
  
  resources: {
    gold: 1000,
    materials: {
      wood: 50,
      stone: 30,
      iron: 20,
      herbs: 15
    },
    items: []
  },
  
  combatDeck: {
    cards: [
      {
        id: 'card_001',
        name: 'Golpe de Espada',
        type: 'attack',
        cost: 2,
        attack: 3,
        defense: 0,
        description: 'Un ataque básico con espada'
      },
      {
        id: 'card_002',
        name: 'Escudo Protector',
        type: 'defense',
        cost: 1,
        attack: 0,
        defense: 4,
        description: 'Bloquea el próximo ataque'
      },
      {
        id: 'card_003',
        name: 'Acelerar Tiempo',
        type: 'time',
        cost: 3,
        effect: { type: 'draw_cards', amount: 2 },
        description: 'Roba 2 cartas adicionales'
      }
    ],
    deckConfiguration: {
      maxCards: 30,
      handSize: 5
    }
  },
  
  tradeRoutes: [
    {
      id: 'route_001',
      destination: 'Ciudad de Waterdeep',
      distance: 100,
      reputation: 0,
      relationshipLevel: 1,
      availableResources: [
        { type: 'gold', buyPrice: 1, sellPrice: 0.8 },
        { type: 'iron', buyPrice: 10, sellPrice: 8 }
      ]
    }
  ],
  
  mapLocations: [
    {
      id: 'loc_001',
      name: 'Ciudad de Waterdeep',
      type: 'city',
      coordinates: { x: 200, y: 150 },
      discovered: true
    }
  ],
  
  gameSettings: {
    difficulty: 'normal',
    soundEnabled: true,
    musicEnabled: true,
    language: 'es'
  }
};

// Initialize default game state
function initializeGameState() {
  if (!localStorage.getItem('fortressDnDSave')) {
    localStorage.setItem('fortressDnDSave', JSON.stringify(gameSaveSchema));
  }
}

// Save game state
function saveGameState(gameState) {
  gameState.fortress.updated_at = Date.now();
  localStorage.setItem('fortressDnDSave', JSON.stringify(gameState));
}

// Load game state
function loadGameState
```

