// Fortress D&D Manager - Game State Manager
// Sistema central de gestión de estado del juego

import { GameSaveData, Zone, Staff, Resources, Card, TradeRoute, MapLocation, Quest, Achievement, Enemy, Item } from '../types/game';

class GameStateManager {
  private static instance: GameStateManager;
  private gameData: GameSaveData;
  private saveKey = 'fortressDnDSave';
  private eventListeners: { [event: string]: Function[] } = {};

  private constructor() {
    this.gameData = this.getDefaultGameData();
    this.loadGame();
  }

  public static getInstance(): GameStateManager {
    if (!GameStateManager.instance) {
      GameStateManager.instance = new GameStateManager();
    }
    return GameStateManager.instance;
  }

  // ============================================================================
  // EVENT SYSTEM
  // ============================================================================

  public on(event: string, callback: Function): void {
    if (!this.eventListeners[event]) {
      this.eventListeners[event] = [];
    }
    this.eventListeners[event].push(callback);
  }

  public off(event: string, callback: Function): void {
    if (this.eventListeners[event]) {
      this.eventListeners[event] = this.eventListeners[event].filter(cb => cb !== callback);
    }
  }

  private emit(event: string, data?: any): void {
    if (this.eventListeners[event]) {
      this.eventListeners[event].forEach(callback => callback(data));
    }
  }

  // ============================================================================
  // GAME DATA MANAGEMENT
  // ============================================================================

  public getGameData(): GameSaveData {
    return { ...this.gameData };
  }

  public getFortress() {
    return { ...this.gameData.fortress };
  }

  public getResources(): Resources {
    return { ...this.gameData.resources };
  }

  public getZones(): Zone[] {
    return [...this.gameData.zones];
  }

  public getStaff(): Staff[] {
    return [...this.gameData.staff];
  }

  public getCombatDeck() {
    return { ...this.gameData.combatDeck };
  }

  public getTradeRoutes(): TradeRoute[] {
    return [...this.gameData.tradeRoutes];
  }

  public getMapLocations(): MapLocation[] {
    return [...this.gameData.mapLocations];
  }

  public getGameSettings() {
    return { ...this.gameData.gameSettings };
  }

  public updateGameSettings(settings: GameSaveData['gameSettings']): void {
    this.gameData.gameSettings = { ...settings };
    this.emit('settings:updated', { settings });
    this.saveGame();
  }

  // ============================================================================
  // FORTRESS MANAGEMENT
  // ============================================================================

  public upgradeFortress(): boolean {
    const currentLevel = this.gameData.fortress.level;
    const upgradeCost = this.calculateFortressUpgradeCost(currentLevel);
    
    if (this.canAfford(upgradeCost)) {
      this.spendResources(upgradeCost);
      this.gameData.fortress.level++;
      this.gameData.fortress.updated_at = Date.now();
      this.emit('fortress:upgraded', { newLevel: this.gameData.fortress.level });
      this.saveGame();
      return true;
    }
    return false;
  }

  private calculateFortressUpgradeCost(level: number): Resources['materials'] & { gold: number } {
    const baseCost = {
      gold: 500 * level,
      wood: 50 * level,
      stone: 75 * level,
      iron: 25 * level,
      herbs: 10 * level
    };
    return baseCost;
  }

  // ============================================================================
  // ZONE MANAGEMENT
  // ============================================================================

  public buildZone(zoneType: Zone['type']): boolean {
    const buildCost = this.getZoneBuildCost(zoneType);
    
    if (this.canAfford(buildCost)) {
      const newZone: Zone = {
        id: `zone_${Date.now()}`,
        name: this.getZoneDisplayName(zoneType),
        type: zoneType,
        level: 1,
        capacity: 10,
        currentOccupancy: 0,
        maxStaff: 3,
        efficiency: 1.0,
        buildCost: buildCost,
        upgradeCost: this.getZoneUpgradeCost(zoneType, 1),
        income: 0,
        description: this.getZoneDescription(zoneType),
        isBuilt: true,
        assignedStaff: [],
        production: this.getDefaultProduction(zoneType)
      };
      
      this.spendResources(buildCost);
      this.gameData.zones.push(newZone);
      this.emit('zone:built', { zone: newZone });
      this.saveGame();
      return true;
    }
    return false;
  }

  public upgradeZone(zoneId: string): boolean {
    const zone = this.gameData.zones.find(z => z.id === zoneId);
    if (!zone) return false;

    const upgradeCost = this.getZoneUpgradeCost(zone.type, zone.level);
    
    if (this.canAfford(upgradeCost)) {
      this.spendResources(upgradeCost);
      zone.level++;
      zone.efficiency += 0.2;
      this.updateZoneProduction(zone);
      this.emit('zone:upgraded', { zone });
      this.saveGame();
      return true;
    }
    return false;
  }

  private getZoneBuildCost(zoneType: Zone['type']): Resources['materials'] & { gold: number } {
    const costs = {
      alchemy: { gold: 200, wood: 30, stone: 20, iron: 10, herbs: 15 },
      smithy: { gold: 300, wood: 20, stone: 40, iron: 30, herbs: 0 },
      workshop: { gold: 250, wood: 40, stone: 15, iron: 20, herbs: 5 },
      market: { gold: 400, wood: 50, stone: 30, iron: 10, herbs: 0 },
      training: { gold: 350, wood: 25, stone: 35, iron: 15, herbs: 0 },
      barracks: { gold: 500, wood: 30, stone: 50, iron: 25, herbs: 0 }
    };
    return costs[zoneType];
  }

  private getZoneUpgradeCost(zoneType: Zone['type'], currentLevel: number): Resources['materials'] & { gold: number } {
    const baseCost = this.getZoneBuildCost(zoneType);
    const multiplier = currentLevel * 1.5;
    
    return {
      gold: Math.floor(baseCost.gold * multiplier),
      wood: Math.floor(baseCost.wood * multiplier),
      stone: Math.floor(baseCost.stone * multiplier),
      iron: Math.floor(baseCost.iron * multiplier),
      herbs: Math.floor(baseCost.herbs * multiplier)
    };
  }

  private getDefaultProduction(zoneType: Zone['type']) {
    const productions = {
      alchemy: {
        potions_per_hour: 2,
        resource_cost: { herbs: 1, gold: 5 }
      },
      smithy: {
        weapons_per_hour: 1,
        resource_cost: { iron: 2, gold: 10 }
      },
      workshop: {
        items_per_hour: 3,
        resource_cost: { wood: 2, iron: 1, gold: 8 }
      },
      market: {
        gold_per_hour: 50,
        resource_cost: { gold: 0 }
      },
      training: {
        training_capacity: 5,
        resource_cost: { gold: 20 }
      },
      barracks: {
        defense_bonus: 10,
        resource_cost: { gold: 15 }
      }
    };
    return productions[zoneType];
  }

  private updateZoneProduction(zone: Zone): void {
    const baseProduction = this.getDefaultProduction(zone.type);
    const efficiency = zone.efficiency;
    
    // Aplicar eficiencia a la producción
    Object.keys(baseProduction).forEach(key => {
      if (key !== 'resource_cost' && typeof baseProduction[key as keyof typeof baseProduction] === 'number') {
        (zone.production as any)[key] = Math.floor((baseProduction as any)[key] * efficiency);
      }
    });
  }

  // ============================================================================
  // STAFF MANAGEMENT
  // ============================================================================

  public hireStaff(staff: Staff): boolean {
    if (this.gameData.resources.gold >= staff.cost) {
      this.gameData.resources.gold -= staff.cost;
      this.gameData.staff.push(staff);
      this.emit('staff:hired', { staff });
      this.saveGame();
      return true;
    }
    return false;
  }

  public assignStaffToZone(staffId: string, zoneId: string): boolean {
    const staff = this.gameData.staff.find(s => s.id === staffId);
    const zone = this.gameData.zones.find(z => z.id === zoneId);
    
    if (!staff || !zone) return false;
    
    // Verificar compatibilidad de tipo
    if (!this.isStaffCompatibleWithZone(staff.type, zone.type)) return false;
    
    // Remover de zona anterior si estaba asignado
    if (staff.assignedZone) {
      this.removeStaffFromZone(staffId);
    }
    
    staff.assignedZone = zoneId;
    zone.assignedStaff.push(staff.id);
    this.updateZoneEfficiency(zone);
    this.emit('staff:assigned', { staff, zone });
    this.saveGame();
    return true;
  }

  public removeStaffFromZone(staffId: string): boolean {
    const staff = this.gameData.staff.find(s => s.id === staffId);
    if (!staff || !staff.assignedZone) return false;
    
    const zone = this.gameData.zones.find(z => z.id === staff.assignedZone);
    if (zone) {
      zone.assignedStaff = zone.assignedStaff.filter(s => s !== staffId);
      this.updateZoneEfficiency(zone);
    }
    
    staff.assignedZone = undefined;
    this.emit('staff:unassigned', { staff, zone });
    this.saveGame();
    return true;
  }

  private getStaffHireCost(staffType: Staff['type']): number {
    const costs = {
      alchemist: 150,
      blacksmith: 200,
      craftsman: 175,
      merchant: 250,
      trainer: 300,
      guard: 180
    };
    return costs[staffType];
  }

  private generateStaffName(staffType: Staff['type']): string {
    const names = {
      alchemist: ['Gandalf', 'Merlin', 'Elara', 'Zephyr', 'Morgana'],
      blacksmith: ['Thorin', 'Gimli', 'Bjorn', 'Ragnar', 'Helga'],
      craftsman: ['Leonardo', 'Arturo', 'Elena', 'Marco', 'Sofia'],
      merchant: ['Goldwin', 'Silvana', 'Ricardo', 'Valentina', 'Aurelio'],
      trainer: ['Aragorn', 'Legolas', 'Diana', 'Marcus', 'Athena'],
      guard: ['Boromir', 'Faramir', 'Cassandra', 'Maximus', 'Victoria']
    };
    
    const nameList = names[staffType];
    return nameList[Math.floor(Math.random() * nameList.length)];
  }

  private getBaseEfficiency(staffType: Staff['type']): number {
    const efficiencies = {
      alchemist: 1.2,
      blacksmith: 1.3,
      craftsman: 1.1,
      merchant: 1.4,
      trainer: 1.2,
      guard: 1.1
    };
    return efficiencies[staffType];
  }

  private isStaffCompatibleWithZone(staffType: Staff['type'], zoneType: Zone['type']): boolean {
    const compatibility = {
      alchemist: ['alchemy'],
      blacksmith: ['smithy'],
      craftsman: ['workshop'],
      merchant: ['market'],
      trainer: ['training'],
      guard: ['barracks']
    };
    return compatibility[staffType].includes(zoneType);
  }

  private updateZoneEfficiency(zone: Zone): void {
    let totalEfficiency = 1.0;
    zone.assignedStaff.forEach(staff => {
      const staffObj = this.gameData.staff.find(s => s.id === staff);
      if (staffObj) {
        totalEfficiency += (staffObj.efficiency - 1.0);
      }
    });
    zone.efficiency = Math.max(1.0, totalEfficiency);
    this.updateZoneProduction(zone);
  }

  public unassignStaff(staffId: string): boolean {
    const staff = this.gameData.staff.find(s => s.id === staffId);
    if (staff && staff.assignedZone) {
      const zone = this.gameData.zones.find(z => z.id === staff.assignedZone);
      if (zone) {
        zone.assignedStaff = zone.assignedStaff.filter(s => s !== staffId);
        zone.currentOccupancy = Math.max(0, zone.currentOccupancy - 1);
        this.updateZoneEfficiency(zone);
      }
      staff.assignedZone = undefined;
      this.emit('staff:unassigned', { staff });
      this.saveGame();
      return true;
    }
    return false;
  }

  public trainStaff(staffId: string, cost: number): boolean {
    const staff = this.gameData.staff.find(s => s.id === staffId);
    if (staff && this.gameData.resources.gold >= cost) {
      this.gameData.resources.gold -= cost;
      staff.experience += 50;
      if (staff.experience >= staff.level * 100) {
        staff.level++;
        staff.experience = 0;
        staff.efficiency = Math.min(2.0, staff.efficiency + 0.1);
      }
      this.emit('staff:trained', { staff });
      this.saveGame();
      return true;
    }
    return false;
  }

  public fireStaff(staffId: string): boolean {
    const staffIndex = this.gameData.staff.findIndex(s => s.id === staffId);
    if (staffIndex !== -1) {
      const staff = this.gameData.staff[staffIndex];
      if (staff.assignedZone) {
        this.removeStaffFromZone(staffId);
      }
      this.gameData.staff.splice(staffIndex, 1);
      this.emit('staff:fired', { staff });
      this.saveGame();
      return true;
    }
    return false;
  }

  private getZoneDisplayName(zoneType: Zone['type']): string {
    const names = {
      alchemy: 'Laboratorio de Alquimia',
      smithy: 'Herrería',
      workshop: 'Taller de Artesanía',
      market: 'Mercado',
      training: 'Campo de Entrenamiento',
      barracks: 'Cuartel'
    };
    return names[zoneType];
  }

  private getZoneDescription(zoneType: Zone['type']): string {
    const descriptions = {
      alchemy: 'Produce pociones y procesa hierbas mágicas',
      smithy: 'Forja armas y armaduras de alta calidad',
      workshop: 'Crea herramientas y objetos útiles',
      market: 'Genera ingresos a través del comercio',
      training: 'Entrena y mejora las habilidades del personal',
      barracks: 'Proporciona defensa y seguridad a la fortaleza'
    };
    return descriptions[zoneType];
  }

  // ============================================================================
  // RESOURCE MANAGEMENT
  // ============================================================================

  public addResources(resources: Partial<Resources['materials']> & { gold?: number }): void {
    if (resources.gold) this.gameData.resources.gold += resources.gold;
    if (resources.wood) this.gameData.resources.materials.wood += resources.wood;
    if (resources.stone) this.gameData.resources.materials.stone += resources.stone;
    if (resources.iron) this.gameData.resources.materials.iron += resources.iron;
    if (resources.herbs) this.gameData.resources.materials.herbs += resources.herbs;
    
    this.emit('resources:added', resources);
    this.saveGame();
  }

  public spendResources(cost: Partial<Resources['materials']> & { gold?: number }): boolean {
    if (!this.canAfford(cost)) return false;
    
    if (cost.gold) this.gameData.resources.gold -= cost.gold;
    if (cost.wood) this.gameData.resources.materials.wood -= cost.wood;
    if (cost.stone) this.gameData.resources.materials.stone -= cost.stone;
    if (cost.iron) this.gameData.resources.materials.iron -= cost.iron;
    if (cost.herbs) this.gameData.resources.materials.herbs -= cost.herbs;
    
    this.emit('resources:spent', cost);
    this.saveGame();
    return true;
  }

  public canAfford(cost: Partial<Resources['materials']> & { gold?: number }): boolean {
    const resources = this.gameData.resources;
    
    if (cost.gold && resources.gold < cost.gold) return false;
    if (cost.wood && resources.materials.wood < cost.wood) return false;
    if (cost.stone && resources.materials.stone < cost.stone) return false;
    if (cost.iron && resources.materials.iron < cost.iron) return false;
    if (cost.herbs && resources.materials.herbs < cost.herbs) return false;
    
    return true;
  }

  // ============================================================================
  // TRADE ROUTE MANAGEMENT
  // ============================================================================

  public establishTradeRoute(locationId: string, resources: string[]): boolean {
    const location = this.gameData.mapLocations.find(loc => loc.id === locationId);
    if (!location) return false;

    const newRoute: TradeRoute = {
      id: `route_${Date.now()}`,
      destination: location.name,
      distance: Math.sqrt(location.x * location.x + location.y * location.y) / 10,
      reputation: 50,
      availableResources: resources.map(resource => ({
        type: resource,
        buyPrice: 10,
        sellPrice: 8,
        quantity: 100,
        demand: 'medium' as const
      })),
      relationshipLevel: 1,
      isActive: true,
      toLocationId: locationId,
      fromLocationId: 'fortress_001',
      tradedResources: resources
    };

    this.gameData.tradeRoutes.push(newRoute);
    this.emit('tradeRouteEstablished', newRoute);
    return true;
  }

  // ============================================================================
  // INVENTORY MANAGEMENT
  // ============================================================================

  public addItemToInventory(item: Item): void {
    const existingItem = this.gameData.resources.items.find(i => i.id === item.id);
    if (existingItem) {
      existingItem.quantity += item.quantity;
    } else {
      this.gameData.resources.items.push({ ...item });
    }
    this.emit('inventory:item_added', { item });
    this.saveGame();
  }

  public removeItemFromInventory(itemId: string, quantity: number = 1): boolean {
    const itemIndex = this.gameData.resources.items.findIndex(i => i.id === itemId);
    if (itemIndex === -1) return false;
    
    const item = this.gameData.resources.items[itemIndex];
    if (item.quantity <= quantity) {
      this.gameData.resources.items.splice(itemIndex, 1);
    } else {
      item.quantity -= quantity;
    }
    
    this.emit('inventory:item_removed', { itemId, quantity });
    this.saveGame();
    return true;
  }

  public getInventory(): Item[] {
    return this.gameData.resources.items;
  }

  public getEquippedItems(): { [key: string]: Item } {
    // Retornar items equipados (por ahora vacío)
    return {};
  }

  public equipItem(item: Item, slotType: string): boolean {
    // Implementación básica de equipar item
    this.emit('itemEquipped', { item, slotType });
    return true;
  }

  public addCardToDeck(card: Card): void {
    this.gameData.combatDeck.cards.push(card);
    this.emit('cardAdded', card);
  }

  // ============================================================================
  // SAVE/LOAD SYSTEM
  // ============================================================================

  public saveGame(): void {
    this.gameData.fortress.updated_at = Date.now();
    localStorage.setItem(this.saveKey, JSON.stringify(this.gameData));
    this.emit('game:saved');
  }

  public loadGame(): boolean {
    try {
      const savedData = localStorage.getItem(this.saveKey);
      if (savedData) {
        this.gameData = { ...this.getDefaultGameData(), ...JSON.parse(savedData) };
        this.emit('game:loaded');
        return true;
      }
    } catch (error) {
      console.error('Error loading game:', error);
    }
    return false;
  }

  public resetGame(): void {
    this.gameData = this.getDefaultGameData();
    localStorage.removeItem(this.saveKey);
    this.emit('game:reset');
    this.saveGame();
  }

  public exportSave(): string {
    return JSON.stringify(this.gameData, null, 2);
  }

  public importSave(saveData: string): boolean {
    try {
      const data = JSON.parse(saveData);
      this.gameData = { ...this.getDefaultGameData(), ...data };
      this.saveGame();
      this.emit('game:imported');
      return true;
    } catch (error) {
      console.error('Error importing save:', error);
      return false;
    }
  }

  public resetToDefault(): void {
    this.resetGame();
  }

  public exportData(): string {
    return this.exportSave();
  }

  public importData(data: string): boolean {
    return this.importSave(data);
  }

  // ============================================================================
  // DEFAULT GAME DATA
  // ============================================================================

  private getDefaultGameData(): GameSaveData {
    return {
      fortress: {
        id: 'fortress_001',
        name: 'Fortaleza del Dragón',
        level: 1,
        reputation: 0,
        created_at: Date.now(),
        updated_at: Date.now()
      },
      zones: [],
      staff: [],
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
        cards: this.getDefaultCards(),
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
          toLocationId: 'loc_001',
          fromLocationId: 'fortress_001',
          tradedResources: ['Madera', 'Piedra', 'Hierro'],
          availableResources: [
            { type: 'gold', buyPrice: 1, sellPrice: 0.8 },
            { type: 'iron', buyPrice: 10, sellPrice: 8 },
            { type: 'wood', buyPrice: 5, sellPrice: 4 }
          ]
        }
      ],
      mapLocations: [
        {
          id: 'loc_001',
          name: 'Ciudad de Waterdeep',
          type: 'city',
          x: 200,
          y: 150,
          coordinates: { x: 200, y: 150 },
          discovered: true,
          tradeRoutes: []
        }
      ],
      gameSettings: {
        difficulty: 'normal',
        soundEnabled: true,
        musicEnabled: true,
        language: 'es'
      },
      gameProgress: {
        tutorialCompleted: false,
        currentQuests: [],
        completedQuests: [],
        achievements: []
      }
    };
  }

  private getDefaultCards(): Card[] {
    return [
      {
        id: 'card_001',
        name: 'Golpe de Espada',
        type: 'attack',
        cost: 2,
        damage: 3,
        description: 'Un ataque básico con espada'
      },
      {
        id: 'card_002',
        name: 'Escudo Protector',
        type: 'defense',
        cost: 1,
        damage: 0,
        armorGain: 4,
        description: 'Bloquea el próximo ataque'
      },
      {
        id: 'card_003',
        name: 'Acelerar Tiempo',
        type: 'time',
        cost: 3,
        effect: { type: 'draw_cards', value: 2 },
        description: 'Roba 2 cartas adicionales'
      },
      {
        id: 'card_004',
        name: 'Curación Menor',
        type: 'skill',
        cost: 2,
        effect: { type: 'heal', value: 5, target: 'self' },
        description: 'Restaura 5 puntos de vida'
      },
      {
        id: 'card_005',
        name: 'Ataque Feroz',
        type: 'attack',
        cost: 4,
        damage: 6,
        description: 'Un poderoso ataque que causa gran daño'
      }
    ];
  }
}

export default GameStateManager;