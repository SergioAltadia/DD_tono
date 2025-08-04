// Fortress D&D Manager - Trade Scene
// Sistema de comercio y intercambio

import Phaser from 'phaser';
import GameStateManager from '../GameStateManager';
import { GAME_CONSTANTS } from '../GameConfig';
import { MapLocation, TradeRoute, Item } from '../../types/game';

export default class TradeScene extends Phaser.Scene {
  private gameStateManager!: GameStateManager;
  private selectedLocation: MapLocation | null = null;
  private uiElements: { [key: string]: Phaser.GameObjects.GameObject } = {};
  private tradeRouteCards: Phaser.GameObjects.Container[] = [];
  private marketItems: Phaser.GameObjects.Container[] = [];
  private playerInventoryItems: Phaser.GameObjects.Container[] = [];
  private tradePanel!: Phaser.GameObjects.Container;
  private marketPanel!: Phaser.GameObjects.Container;
  private currentMode: 'routes' | 'market' = 'routes';

  constructor() {
    super({ key: GAME_CONSTANTS.SCENES.TRADE });
  }

  init(data: { selectedLocation?: MapLocation } = {}): void {
    this.selectedLocation = data.selectedLocation || null;
    this.currentMode = this.selectedLocation ? 'market' : 'routes';
  }

  preload(): void {
    this.createTradeTextures();
  }

  create(): void {
    this.gameStateManager = GameStateManager.getInstance();
    
    this.createBackground();
    this.createHeader();
    this.createModeButtons();
    this.createTradeRoutesPanel();
    this.createMarketPanel();
    this.createNavigationButtons();
    
    if (this.currentMode === 'market') {
      this.showMarketPanel();
    } else {
      this.showTradeRoutesPanel();
    }
  }

  private createTradeTextures(): void {
    const graphics = this.add.graphics();
    
    // Textura de ruta comercial
    graphics.fillStyle(0x4a4a4a);
    graphics.lineStyle(2, 0xffd700);
    graphics.fillRoundedRect(0, 0, 300, 100, 8);
    graphics.strokeRoundedRect(0, 0, 300, 100, 8);
    graphics.generateTexture('trade-route-card', 300, 100);
    
    // Textura de item del mercado
    graphics.clear();
    graphics.fillStyle(0x2d5a2d);
    graphics.lineStyle(2, 0x90ee90);
    graphics.fillRoundedRect(0, 0, 150, 120, 8);
    graphics.strokeRoundedRect(0, 0, 150, 120, 8);
    graphics.generateTexture('market-item-card', 150, 120);
    
    // Textura de item del inventario
    graphics.clear();
    graphics.fillStyle(0x5a3f2a);
    graphics.lineStyle(2, 0xffd700);
    graphics.fillRoundedRect(0, 0, 150, 120, 8);
    graphics.strokeRoundedRect(0, 0, 150, 120, 8);
    graphics.generateTexture('inventory-item-card', 150, 120);
    
    // Textura de panel
    graphics.clear();
    graphics.fillStyle(0x2c1810);
    graphics.lineStyle(3, 0xffd700);
    graphics.fillRoundedRect(0, 0, 800, 500, 15);
    graphics.strokeRoundedRect(0, 0, 800, 500, 15);
    graphics.generateTexture('trade-panel', 800, 500);
    
    graphics.destroy();
  }

  private createBackground(): void {
    const bg = this.add.rectangle(
      this.cameras.main.centerX,
      this.cameras.main.centerY,
      this.cameras.main.width,
      this.cameras.main.height,
      0x1a1a1a
    );
    bg.setDepth(-10);
  }

  private createHeader(): void {
    const title = this.add.text(
      this.cameras.main.centerX,
      50,
      this.selectedLocation ? `Mercado de ${this.selectedLocation.name}` : 'Centro de Comercio',
      {
        fontSize: '32px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    title.setOrigin(0.5, 0.5);
    title.setDepth(1);
    
    // Mostrar recursos del jugador
    const resources = this.gameStateManager.getResources();
    const resourcesText = this.add.text(
      this.cameras.main.centerX,
      80,
      `Oro: ${resources.gold} | Madera: ${resources.materials.wood} | Piedra: ${resources.materials.stone} | Hierro: ${resources.materials.iron}`,
      {
        fontSize: '16px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#d4c4a8'
      }
    );
    resourcesText.setOrigin(0.5, 0.5);
    resourcesText.setDepth(1);
    
    this.uiElements.title = title;
    this.uiElements.resourcesText = resourcesText;
  }

  private createModeButtons(): void {
    const buttonY = 120;
    const buttonSpacing = 200;
    const startX = this.cameras.main.centerX - buttonSpacing / 2;
    
    const routesButton = this.createButton(
      startX,
      buttonY,
      'Rutas Comerciales',
      () => this.switchMode('routes'),
      { 
        width: 180, 
        height: 40, 
        fontSize: '14px',
        color: this.currentMode === 'routes' ? 0x228b22 : 0x5a3f2a
      }
    );
    
    const marketButton = this.createButton(
      startX + buttonSpacing,
      buttonY,
      'Mercado',
      () => this.switchMode('market'),
      { 
        width: 180, 
        height: 40, 
        fontSize: '14px',
        color: this.currentMode === 'market' ? 0x228b22 : 0x5a3f2a
      }
    );
    
    this.uiElements.routesButton = routesButton;
    this.uiElements.marketButton = marketButton;
  }

  private createTradeRoutesPanel(): void {
    this.tradePanel = this.add.container(this.cameras.main.centerX, this.cameras.main.centerY + 50);
    
    const panelBg = this.add.image(0, 0, 'trade-panel');
    
    // Título del panel
    const panelTitle = this.add.text(
      0,
      -220,
      'Rutas Comerciales Activas',
      {
        fontSize: '20px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    panelTitle.setOrigin(0.5, 0.5);
    
    this.tradePanel.add([panelBg, panelTitle]);
    this.tradePanel.setDepth(1);
    
    this.updateTradeRoutesList();
  }

  private createMarketPanel(): void {
    this.marketPanel = this.add.container(this.cameras.main.centerX, this.cameras.main.centerY + 50);
    
    const panelBg = this.add.image(0, 0, 'trade-panel');
    
    // Título del panel
    const panelTitle = this.add.text(
      0,
      -220,
      'Mercado Local',
      {
        fontSize: '20px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    panelTitle.setOrigin(0.5, 0.5);
    
    // Sección de compra
    const buyTitle = this.add.text(
      -200,
      -180,
      'Comprar',
      {
        fontSize: '16px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#90ee90',
        fontStyle: 'bold'
      }
    );
    buyTitle.setOrigin(0.5, 0.5);
    
    // Sección de venta
    const sellTitle = this.add.text(
      200,
      -180,
      'Vender',
      {
        fontSize: '16px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#ff6b35',
        fontStyle: 'bold'
      }
    );
    sellTitle.setOrigin(0.5, 0.5);
    
    this.marketPanel.add([panelBg, panelTitle, buyTitle, sellTitle]);
    this.marketPanel.setVisible(false);
    this.marketPanel.setDepth(1);
  }

  private updateTradeRoutesList(): void {
    // Limpiar rutas existentes
    this.tradeRouteCards.forEach(card => card.destroy());
    this.tradeRouteCards = [];
    
    const tradeRoutes = this.gameStateManager.getTradeRoutes();
    const startY = -150;
    const spacing = 120;
    
    tradeRoutes.forEach((route, index) => {
      const y = startY + index * spacing;
      const routeCard = this.createTradeRouteCard(route, 0, y);
      this.tradeRouteCards.push(routeCard);
      this.tradePanel.add(routeCard);
    });
    
    if (tradeRoutes.length === 0) {
      const noRoutesText = this.add.text(
        0,
        0,
        'No hay rutas comerciales activas.\nVisita el mapa para establecer nuevas rutas.',
        {
          fontSize: '16px',
          fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
          color: '#d4c4a8',
          align: 'center'
        }
      );
      noRoutesText.setOrigin(0.5, 0.5);
      this.tradePanel.add(noRoutesText);
    }
  }

  private createTradeRouteCard(route: TradeRoute, x: number, y: number): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    
    const cardBg = this.add.image(0, 0, 'trade-route-card');
    
    // Obtener información de las ubicaciones
    const fromLocation = this.gameStateManager.getMapLocations().find(l => l.id === route.fromLocationId);
    const toLocation = this.gameStateManager.getMapLocations().find(l => l.id === route.toLocationId);
    
    // Nombre de la ruta
    const routeName = this.add.text(
      0,
      -30,
      `${fromLocation?.name || 'Fortaleza'} → ${toLocation?.name || 'Desconocido'}`,
      {
        fontSize: '14px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    routeName.setOrigin(0.5, 0.5);
    
    // Estado de la ruta
    const status = route.isActive ? 'Activa' : 'Inactiva';
    const statusColor = route.isActive ? '#90ee90' : '#ff6b35';
    const statusText = this.add.text(
      -100,
      0,
      `Estado: ${status}`,
      {
        fontSize: '12px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: statusColor
      }
    );
    statusText.setOrigin(0, 0.5);
    
    // Recursos comerciados
    const resourcesText = this.add.text(
      -100,
      20,
      `Recursos: ${route.tradedResources.join(', ')}`,
      {
        fontSize: '11px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#d4c4a8'
      }
    );
    resourcesText.setOrigin(0, 0.5);
    
    // Botones de acción
    const actionButton = this.createButton(
      100,
      0,
      route.isActive ? 'Comerciar' : 'Activar',
      () => route.isActive ? this.executeTrade(route) : this.activateRoute(route),
      { width: 80, height: 30, fontSize: '11px' }
    );
    
    container.add([cardBg, routeName, statusText, resourcesText, actionButton]);
    
    return container;
  }

  private updateMarketItems(): void {
    // Limpiar items existentes
    this.marketItems.forEach(item => item.destroy());
    this.marketItems = [];
    
    this.playerInventoryItems.forEach(item => item.destroy());
    this.playerInventoryItems = [];
    
    // Generar items del mercado
    const marketItems = this.generateMarketItems();
    const startX = -300;
    const startY = -120;
    const spacing = 160;
    const cols = 2;
    
    marketItems.forEach((item, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      const x = startX + col * spacing;
      const y = startY + row * 140;
      
      const itemCard = this.createMarketItemCard(item, x, y, 'buy');
      this.marketItems.push(itemCard);
      this.marketPanel.add(itemCard);
    });
    
    // Mostrar inventario del jugador para vender
    const playerItems = this.gameStateManager.getInventory();
    const sellStartX = 100;
    
    playerItems.forEach((item, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      const x = sellStartX + col * spacing;
      const y = startY + row * 140;
      
      const itemCard = this.createMarketItemCard(item, x, y, 'sell');
      this.playerInventoryItems.push(itemCard);
      this.marketPanel.add(itemCard);
    });
  }

  private createMarketItemCard(
    item: Item, 
    x: number, 
    y: number, 
    mode: 'buy' | 'sell'
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    
    const cardTexture = mode === 'buy' ? 'market-item-card' : 'inventory-item-card';
    const cardBg = this.add.image(0, 0, cardTexture);
    cardBg.setInteractive();
    
    // Nombre del item
    const itemName = this.add.text(
      0,
      -40,
      item.name,
      {
        fontSize: '12px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold',
        wordWrap: { width: 130 }
      }
    );
    itemName.setOrigin(0.5, 0.5);
    
    // Tipo del item
    const itemType = this.add.text(
      0,
      -20,
      this.getItemTypeDisplayName(item.type),
      {
        fontSize: '10px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#d4c4a8'
      }
    );
    itemType.setOrigin(0.5, 0.5);
    
    // Precio
    const price = mode === 'buy' ? item.value : Math.floor(item.value * 0.7);
    const priceText = this.add.text(
      0,
      0,
      `${price} oro`,
      {
        fontSize: '12px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#ffd700',
        fontStyle: 'bold'
      }
    );
    priceText.setOrigin(0.5, 0.5);
    
    // Cantidad (si aplica)
    if (item.quantity && item.quantity > 1) {
      const quantityText = this.add.text(
        0,
        20,
        `Cantidad: ${item.quantity}`,
        {
          fontSize: '10px',
          fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
          color: '#87ceeb'
        }
      );
      quantityText.setOrigin(0.5, 0.5);
      container.add(quantityText);
    }
    
    // Botón de acción
    const actionText = mode === 'buy' ? 'Comprar' : 'Vender';
    const actionButton = this.add.text(
      0,
      40,
      actionText,
      {
        fontSize: '10px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#ffffff',
        backgroundColor: mode === 'buy' ? '#228b22' : '#8b0000',
        padding: { x: 8, y: 4 }
      }
    );
    actionButton.setOrigin(0.5, 0.5);
    actionButton.setInteractive();
    actionButton.on('pointerdown', () => {
      if (mode === 'buy') {
        this.buyItem(item, price);
      } else {
        this.sellItem(item, price);
      }
    });
    
    container.add([cardBg, itemName, itemType, priceText, actionButton]);
    
    return container;
  }

  private switchMode(mode: 'routes' | 'market'): void {
    this.currentMode = mode;
    
    // Actualizar botones
    const routesButton = this.uiElements.routesButton as Phaser.GameObjects.Container;
    const marketButton = this.uiElements.marketButton as Phaser.GameObjects.Container;
    
    const routesRect = routesButton.list[0] as Phaser.GameObjects.Rectangle;
    const marketRect = marketButton.list[0] as Phaser.GameObjects.Rectangle;
    
    routesRect.setFillStyle(mode === 'routes' ? 0x228b22 : 0x5a3f2a);
    marketRect.setFillStyle(mode === 'market' ? 0x228b22 : 0x5a3f2a);
    
    if (mode === 'routes') {
      this.showTradeRoutesPanel();
    } else {
      this.showMarketPanel();
    }
  }

  private showTradeRoutesPanel(): void {
    this.tradePanel.setVisible(true);
    this.marketPanel.setVisible(false);
    this.updateTradeRoutesList();
  }

  private showMarketPanel(): void {
    this.tradePanel.setVisible(false);
    this.marketPanel.setVisible(true);
    this.updateMarketItems();
  }

  private executeTrade(route: TradeRoute): void {
    // Simular comercio automático
    const profit = Math.floor(Math.random() * 50) + 25;
    this.gameStateManager.addResources({ gold: profit });
    
    // Posibilidad de obtener recursos
    if (Math.random() < 0.3) {
      const resourceType = route.tradedResources[Math.floor(Math.random() * route.tradedResources.length)];
      const amount = Math.floor(Math.random() * 10) + 5;
      
      if (resourceType === 'Madera') {
        this.gameStateManager.addResources({ wood: amount });
      } else if (resourceType === 'Piedra') {
        this.gameStateManager.addResources({ stone: amount });
      }
      
      this.showMessage(`¡Comercio exitoso! Ganaste ${profit} oro y ${amount} ${resourceType}.`);
    } else {
      this.showMessage(`¡Comercio exitoso! Ganaste ${profit} oro.`);
    }
    
    this.updateResourcesDisplay();
  }

  private activateRoute(route: TradeRoute): void {
    const activationCost = 50;
    const resources = this.gameStateManager.getResources();
    
    if (resources.gold >= activationCost) {
      this.gameStateManager.spendResources({ gold: activationCost });
      route.isActive = true;
      
      this.showMessage('¡Ruta comercial activada!');
      this.updateTradeRoutesList();
      this.updateResourcesDisplay();
    } else {
      this.showMessage(`Necesitas ${activationCost} oro para activar esta ruta.`);
    }
  }

  private buyItem(item: Item, price: number): void {
    const resources = this.gameStateManager.getResources();
    
    if (resources.gold >= price) {
      this.gameStateManager.spendResources({ gold: price });
      this.gameStateManager.addItemToInventory(item);
      
      this.showMessage(`¡Compraste ${item.name}!`);
      this.updateResourcesDisplay();
      this.updateMarketItems();
    } else {
      this.showMessage(`No tienes suficiente oro para comprar ${item.name}.`);
    }
  }

  private sellItem(item: Item, price: number): void {
    this.gameStateManager.removeItemFromInventory(item.id);
    this.gameStateManager.addResources({ gold: price });
    
    this.showMessage(`¡Vendiste ${item.name} por ${price} oro!`);
    this.updateResourcesDisplay();
    this.updateMarketItems();
  }

  private updateResourcesDisplay(): void {
    const resources = this.gameStateManager.getResources();
    const resourcesText = this.uiElements.resourcesText as Phaser.GameObjects.Text;
    
    resourcesText.setText(
      `Oro: ${resources.gold} | Madera: ${resources.materials.wood} | Piedra: ${resources.materials.stone} | Hierro: ${resources.materials.iron}`
    );
  }

  private generateMarketItems(): Item[] {
    return [
      {
        id: 'market_sword',
        name: 'Espada de Hierro',
        type: 'weapon',
        value: 150,
        rarity: 'common',
        description: 'Una espada bien forjada',
        quantity: 1
      },
      {
        id: 'market_potion',
        name: 'Poción de Curación',
        type: 'consumable',
        value: 50,
        rarity: 'common',
        description: 'Restaura salud',
        quantity: 3
      },
      {
        id: 'market_armor',
        name: 'Armadura de Cuero',
        type: 'armor',
        value: 200,
        rarity: 'common',
        description: 'Protección básica',
        quantity: 1
      },
      {
        id: 'market_gem',
        name: 'Gema Mágica',
        type: 'material',
        value: 300,
        rarity: 'rare',
        description: 'Gema con propiedades mágicas',
        quantity: 1
      }
    ];
  }

  private createNavigationButtons(): void {
    const backButton = this.createButton(
      100,
      this.cameras.main.height - 50,
      'Volver a Fortaleza',
      () => this.scene.start(GAME_CONSTANTS.SCENES.FORTRESS),
      { width: 180, height: 40, fontSize: '14px' }
    );
    
    const mapButton = this.createButton(
      300,
      this.cameras.main.height - 50,
      'Ver Mapa',
      () => this.scene.start(GAME_CONSTANTS.SCENES.MAP),
      { width: 120, height: 40, fontSize: '14px' }
    );
    
    const inventoryButton = this.createButton(
      450,
      this.cameras.main.height - 50,
      'Inventario',
      () => this.scene.start(GAME_CONSTANTS.SCENES.INVENTORY),
      { width: 120, height: 40, fontSize: '14px' }
    );
    
    this.uiElements.backButton = backButton;
    this.uiElements.mapButton = mapButton;
    this.uiElements.inventoryButton = inventoryButton;
  }

  private createButton(
    x: number,
    y: number,
    text: string,
    callback: () => void,
    options: { width?: number; height?: number; fontSize?: string; color?: number } = {}
  ): Phaser.GameObjects.Container {
    const { width = 200, height = 50, fontSize = '16px', color = 0x5a3f2a } = options;
    
    const container = this.add.container(x, y);
    
    const button = this.add.rectangle(0, 0, width, height, color);
    button.setStrokeStyle(2, 0xffd700);
    button.setInteractive();
    
    const buttonText = this.add.text(
      0,
      0,
      text,
      {
        fontSize,
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#f4e4bc',
        wordWrap: { width: width - 20 }
      }
    );
    buttonText.setOrigin(0.5, 0.5);
    
    button.on('pointerover', () => {
      const newColor = color + 0x111111;
      button.setFillStyle(newColor);
    });
    button.on('pointerout', () => button.setFillStyle(color));
    button.on('pointerdown', callback);
    
    container.add([button, buttonText]);
    container.setDepth(10);
    
    return container;
  }

  private getItemTypeDisplayName(type: Item['type']): string {
    const names = {
      weapon: 'Arma',
      armor: 'Armadura',
      consumable: 'Consumible',
      material: 'Material',
      tool: 'Herramienta',
      quest: 'Misión'
    };
    return names[type] || type;
  }

  private showMessage(text: string): void {
    const message = this.add.text(
      this.cameras.main.centerX,
      100,
      text,
      {
        fontSize: '16px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#f4e4bc',
        backgroundColor: '#2c1810',
        padding: { x: 20, y: 10 }
      }
    );
    message.setOrigin(0.5, 0.5);
    message.setDepth(100);
    
    this.tweens.add({
      targets: message,
      alpha: 0,
      duration: 2000,
      delay: 1500,
      onComplete: () => message.destroy()
    });
  }
}