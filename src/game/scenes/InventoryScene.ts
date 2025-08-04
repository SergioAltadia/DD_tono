// Fortress D&D Manager - Inventory Scene
// Sistema de gestión de inventario y equipamiento

import Phaser from 'phaser';
import GameStateManager from '../GameStateManager';
import { GAME_CONSTANTS } from '../GameConfig';
import { Item, Staff } from '../../types/game';

export default class InventoryScene extends Phaser.Scene {
  private gameStateManager!: GameStateManager;
  private uiElements: { [key: string]: Phaser.GameObjects.GameObject } = {};
  private inventoryItems: Phaser.GameObjects.Container[] = [];
  private equipmentSlots: Phaser.GameObjects.Container[] = [];
  private selectedItem: Item | null = null;
  private selectedStaff: Staff | null = null;
  private inventoryPanel!: Phaser.GameObjects.Container;
  private equipmentPanel!: Phaser.GameObjects.Container;
  private detailsPanel!: Phaser.GameObjects.Container;
  private currentFilter: 'all' | 'weapons' | 'armor' | 'consumables' | 'materials' = 'all';

  constructor() {
    super({ key: GAME_CONSTANTS.SCENES.INVENTORY });
  }

  preload(): void {
    this.createInventoryTextures();
  }

  create(): void {
    this.gameStateManager = GameStateManager.getInstance();
    
    this.createBackground();
    this.createHeader();
    this.createFilterButtons();
    this.createInventoryPanel();
    this.createEquipmentPanel();
    this.createDetailsPanel();
    this.createNavigationButtons();
    
    this.updateInventoryDisplay();
    this.updateEquipmentDisplay();
  }

  private createInventoryTextures(): void {
    const graphics = this.add.graphics();
    
    // Textura de slot de inventario
    graphics.fillStyle(0x3a3a3a);
    graphics.lineStyle(2, 0x8b7355);
    graphics.fillRoundedRect(0, 0, 80, 80, 8);
    graphics.strokeRoundedRect(0, 0, 80, 80, 8);
    graphics.generateTexture('inventory-slot', 80, 80);
    
    // Textura de slot de equipamiento
    graphics.clear();
    graphics.fillStyle(0x2d4a2d);
    graphics.lineStyle(2, 0x90ee90);
    graphics.fillRoundedRect(0, 0, 100, 100, 10);
    graphics.strokeRoundedRect(0, 0, 100, 100, 10);
    graphics.generateTexture('equipment-slot', 100, 100);
    
    // Textura de item seleccionado
    graphics.clear();
    graphics.fillStyle(0x4a4a2d);
    graphics.lineStyle(3, 0xffd700);
    graphics.fillRoundedRect(0, 0, 80, 80, 8);
    graphics.strokeRoundedRect(0, 0, 80, 80, 8);
    graphics.generateTexture('selected-slot', 80, 80);
    
    // Textura de panel
    graphics.clear();
    graphics.fillStyle(0x2c1810);
    graphics.lineStyle(3, 0xffd700);
    graphics.fillRoundedRect(0, 0, 400, 500, 15);
    graphics.strokeRoundedRect(0, 0, 400, 500, 15);
    graphics.generateTexture('inventory-panel', 400, 500);
    
    // Textura de panel de detalles
    graphics.clear();
    graphics.fillStyle(0x1a1a2e);
    graphics.lineStyle(3, 0x87ceeb);
    graphics.fillRoundedRect(0, 0, 300, 400, 15);
    graphics.strokeRoundedRect(0, 0, 300, 400, 15);
    graphics.generateTexture('details-panel', 300, 400);
    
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
      'Inventario y Equipamiento',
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

  private createFilterButtons(): void {
    const buttonY = 120;
    const buttonSpacing = 120;
    const startX = this.cameras.main.centerX - (buttonSpacing * 2);
    
    const filters = [
      { key: 'all', label: 'Todo' },
      { key: 'weapons', label: 'Armas' },
      { key: 'armor', label: 'Armadura' },
      { key: 'consumables', label: 'Consumibles' },
      { key: 'materials', label: 'Materiales' }
    ];
    
    filters.forEach((filter, index) => {
      const button = this.createButton(
        startX + index * buttonSpacing,
        buttonY,
        filter.label,
        () => this.setFilter(filter.key as any),
        { 
          width: 100, 
          height: 30, 
          fontSize: '12px',
          color: this.currentFilter === filter.key ? 0x228b22 : 0x5a3f2a
        }
      );
      
      this.uiElements[`filter_${filter.key}`] = button;
    });
  }

  private createInventoryPanel(): void {
    this.inventoryPanel = this.add.container(200, this.cameras.main.centerY + 20);
    
    const panelBg = this.add.image(0, 0, 'inventory-panel');
    
    // Título del panel
    const panelTitle = this.add.text(
      0,
      -220,
      'Inventario',
      {
        fontSize: '20px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    panelTitle.setOrigin(0.5, 0.5);
    
    this.inventoryPanel.add([panelBg, panelTitle]);
    this.inventoryPanel.setDepth(1);
  }

  private createEquipmentPanel(): void {
    this.equipmentPanel = this.add.container(650, this.cameras.main.centerY + 20);
    
    const panelBg = this.add.image(0, 0, 'inventory-panel');
    
    // Título del panel
    const panelTitle = this.add.text(
      0,
      -220,
      'Equipamiento',
      {
        fontSize: '20px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    panelTitle.setOrigin(0.5, 0.5);
    
    this.equipmentPanel.add([panelBg, panelTitle]);
    this.equipmentPanel.setDepth(1);
    
    this.createEquipmentSlots();
  }

  private createDetailsPanel(): void {
    this.detailsPanel = this.add.container(this.cameras.main.width - 170, this.cameras.main.centerY + 20);
    
    const panelBg = this.add.image(0, 0, 'details-panel');
    
    // Título del panel
    const panelTitle = this.add.text(
      0,
      -180,
      'Detalles',
      {
        fontSize: '18px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    panelTitle.setOrigin(0.5, 0.5);
    
    this.detailsPanel.add([panelBg, panelTitle]);
    this.detailsPanel.setDepth(1);
  }

  private createEquipmentSlots(): void {
    const slotPositions = [
      { x: 0, y: -150, type: 'weapon', label: 'Arma Principal' },
      { x: -80, y: -50, type: 'armor', label: 'Armadura' },
      { x: 80, y: -50, type: 'shield', label: 'Escudo' },
      { x: 0, y: 50, type: 'accessory', label: 'Accesorio' }
    ];
    
    slotPositions.forEach(slot => {
      const slotContainer = this.add.container(slot.x, slot.y);
      
      const slotBg = this.add.image(0, 0, 'equipment-slot');
      slotBg.setInteractive();
      slotBg.setData('slotType', slot.type);
      
      const slotLabel = this.add.text(
        0,
        60,
        slot.label,
        {
          fontSize: '10px',
          fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
          color: '#d4c4a8'
        }
      );
      slotLabel.setOrigin(0.5, 0.5);
      
      slotBg.on('pointerdown', () => {
        if (this.selectedItem && this.canEquipItem(this.selectedItem, slot.type)) {
          this.equipItem(this.selectedItem, slot.type);
        }
      });
      
      slotContainer.add([slotBg, slotLabel]);
      this.equipmentSlots.push(slotContainer);
      this.equipmentPanel.add(slotContainer);
    });
  }

  private updateInventoryDisplay(): void {
    // Limpiar items existentes
    this.inventoryItems.forEach(item => item.destroy());
    this.inventoryItems = [];
    
    const inventory = this.gameStateManager.getInventory();
    const filteredItems = this.filterItems(inventory);
    
    const startX = -150;
    const startY = -180;
    const spacing = 90;
    const cols = 4;
    
    filteredItems.forEach((item, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      const x = startX + col * spacing;
      const y = startY + row * spacing;
      
      const itemContainer = this.createInventoryItemSlot(item, x, y);
      this.inventoryItems.push(itemContainer);
      this.inventoryPanel.add(itemContainer);
    });
    
    if (filteredItems.length === 0) {
      const emptyText = this.add.text(
        0,
        0,
        'No hay items en esta categoría',
        {
          fontSize: '14px',
          fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
          color: '#d4c4a8',
          align: 'center'
        }
      );
      emptyText.setOrigin(0.5, 0.5);
      this.inventoryPanel.add(emptyText);
    }
  }

  private createInventoryItemSlot(item: Item, x: number, y: number): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    
    const slotTexture = this.selectedItem?.id === item.id ? 'selected-slot' : 'inventory-slot';
    const slotBg = this.add.image(0, 0, slotTexture);
    slotBg.setInteractive();
    
    // Icono del item (simplificado como texto)
    const itemIcon = this.add.text(
      0,
      -10,
      this.getItemIcon(item.type),
      {
        fontSize: '24px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: this.getRarityColor(item.rarity)
      }
    );
    itemIcon.setOrigin(0.5, 0.5);
    
    // Cantidad (si aplica)
    if (item.quantity && item.quantity > 1) {
      const quantityText = this.add.text(
        25,
        25,
        item.quantity.toString(),
        {
          fontSize: '12px',
          fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
          color: '#ffffff',
          backgroundColor: '#000000',
          padding: { x: 4, y: 2 }
        }
      );
      quantityText.setOrigin(0.5, 0.5);
      container.add(quantityText);
    }
    
    // Nombre del item (abreviado)
    const itemName = this.add.text(
      0,
      20,
      item.name.length > 8 ? item.name.substring(0, 8) + '...' : item.name,
      {
        fontSize: '8px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#d4c4a8'
      }
    );
    itemName.setOrigin(0.5, 0.5);
    
    slotBg.on('pointerdown', () => {
      this.selectItem(item);
    });
    
    container.add([slotBg, itemIcon, itemName]);
    
    return container;
  }

  private updateEquipmentDisplay(): void {
    // Actualizar slots de equipamiento con items equipados
    const equippedItems = this.gameStateManager.getEquippedItems();
    
    this.equipmentSlots.forEach(slotContainer => {
      const slotBg = slotContainer.list[0] as Phaser.GameObjects.Image;
      const slotType = slotBg.getData('slotType');
      
      // Limpiar item equipado anterior
      if (slotContainer.list.length > 2) {
        slotContainer.list.slice(2).forEach(obj => obj.destroy());
        slotContainer.list = slotContainer.list.slice(0, 2);
      }
      
      const equippedItem = equippedItems[slotType];
      if (equippedItem) {
        const itemIcon = this.add.text(
          0,
          -10,
          this.getItemIcon(equippedItem.type),
          {
            fontSize: '32px',
            fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
            color: this.getRarityColor(equippedItem.rarity)
          }
        );
        itemIcon.setOrigin(0.5, 0.5);
        
        const itemName = this.add.text(
          0,
          25,
          equippedItem.name.length > 10 ? equippedItem.name.substring(0, 10) + '...' : equippedItem.name,
          {
            fontSize: '8px',
            fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
            color: '#d4c4a8'
          }
        );
        itemName.setOrigin(0.5, 0.5);
        
        slotContainer.add([itemIcon, itemName]);
      }
    });
  }

  private selectItem(item: Item): void {
    this.selectedItem = item;
    this.updateInventoryDisplay();
    this.updateDetailsPanel();
  }

  private updateDetailsPanel(): void {
    // Limpiar detalles anteriores
    if (this.detailsPanel.list.length > 2) {
      this.detailsPanel.list.slice(2).forEach(obj => obj.destroy());
      this.detailsPanel.list = this.detailsPanel.list.slice(0, 2);
    }
    
    if (!this.selectedItem) {
      const noSelectionText = this.add.text(
        0,
        0,
        'Selecciona un item\npara ver sus detalles',
        {
          fontSize: '14px',
          fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
          color: '#d4c4a8',
          align: 'center'
        }
      );
      noSelectionText.setOrigin(0.5, 0.5);
      this.detailsPanel.add(noSelectionText);
      return;
    }
    
    const item = this.selectedItem;
    
    // Nombre del item
    const itemName = this.add.text(
      0,
      -140,
      item.name,
      {
        fontSize: '16px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: this.getRarityColor(item.rarity),
        fontStyle: 'bold',
        wordWrap: { width: 250 }
      }
    );
    itemName.setOrigin(0.5, 0.5);
    
    // Tipo y rareza
    const typeText = this.add.text(
      0,
      -110,
      `${this.getItemTypeDisplayName(item.type)} - ${this.getRarityDisplayName(item.rarity)}`,
      {
        fontSize: '12px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#d4c4a8'
      }
    );
    typeText.setOrigin(0.5, 0.5);
    
    // Descripción
    const description = this.add.text(
      0,
      -80,
      item.description,
      {
        fontSize: '11px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#f4e4bc',
        wordWrap: { width: 250 },
        align: 'center'
      }
    );
    description.setOrigin(0.5, 0.5);
    
    // Valor
    const valueText = this.add.text(
      0,
      -40,
      `Valor: ${item.value} oro`,
      {
        fontSize: '12px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#ffd700'
      }
    );
    valueText.setOrigin(0.5, 0.5);
    
    // Cantidad (si aplica)
    if (item.quantity && item.quantity > 1) {
      const quantityText = this.add.text(
        0,
        -20,
        `Cantidad: ${item.quantity}`,
        {
          fontSize: '12px',
          fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
          color: '#87ceeb'
        }
      );
      quantityText.setOrigin(0.5, 0.5);
      this.detailsPanel.add(quantityText);
    }
    
    // Botones de acción
    const actionY = 20;
    
    if (this.canEquipItem(item)) {
      const equipButton = this.createButton(
        0,
        actionY,
        'Equipar',
        () => this.equipItemAuto(item),
        { width: 120, height: 30, fontSize: '12px', color: 0x228b22 }
      );
      this.detailsPanel.add(equipButton);
    }
    
    if (item.type === 'consumable') {
      const useButton = this.createButton(
        0,
        actionY + 40,
        'Usar',
        () => this.useItem(item),
        { width: 120, height: 30, fontSize: '12px', color: 0x4169e1 }
      );
      this.detailsPanel.add(useButton);
    }
    
    const dropButton = this.createButton(
      0,
      actionY + 80,
      'Descartar',
      () => this.dropItem(item),
      { width: 120, height: 30, fontSize: '12px', color: 0x8b0000 }
    );
    
    this.detailsPanel.add([
      itemName,
      typeText,
      description,
      valueText,
      dropButton
    ]);
  }

  private setFilter(filter: typeof this.currentFilter): void {
    this.currentFilter = filter;
    
    // Actualizar botones de filtro
    const filters = ['all', 'weapons', 'armor', 'consumables', 'materials'];
    filters.forEach(f => {
      const button = this.uiElements[`filter_${f}`] as Phaser.GameObjects.Container;
      const rect = button.list[0] as Phaser.GameObjects.Rectangle;
      rect.setFillStyle(f === filter ? 0x228b22 : 0x5a3f2a);
    });
    
    this.updateInventoryDisplay();
  }

  private filterItems(items: Item[]): Item[] {
    if (this.currentFilter === 'all') return items;
    
    const filterMap = {
      weapons: ['weapon'],
      armor: ['armor'],
      consumables: ['consumable'],
      materials: ['material', 'tool']
    };
    
    const allowedTypes = filterMap[this.currentFilter] || [];
    return items.filter(item => allowedTypes.includes(item.type));
  }

  private canEquipItem(item: Item, slotType?: string): boolean {
    if (item.type === 'weapon') {
      return !slotType || slotType === 'weapon';
    }
    if (item.type === 'armor') {
      return !slotType || slotType === 'armor';
    }
    return false;
  }

  private equipItem(item: Item, slotType: string): void {
    this.gameStateManager.equipItem(item, slotType);
    this.updateEquipmentDisplay();
    this.showMessage(`¡${item.name} equipado!`);
  }

  private equipItemAuto(item: Item): void {
    let slotType = '';
    if (item.type === 'weapon') slotType = 'weapon';
    else if (item.type === 'armor') slotType = 'armor';
    
    if (slotType) {
      this.equipItem(item, slotType);
    }
  }

  private useItem(item: Item): void {
    if (item.type === 'consumable') {
      // Simular uso del item
      this.gameStateManager.removeItemFromInventory(item.id);
      this.showMessage(`¡Usaste ${item.name}!`);
      this.updateInventoryDisplay();
      this.selectedItem = null;
      this.updateDetailsPanel();
    }
  }

  private dropItem(item: Item): void {
    this.gameStateManager.removeItemFromInventory(item.id);
    this.showMessage(`${item.name} descartado.`);
    this.updateInventoryDisplay();
    this.selectedItem = null;
    this.updateDetailsPanel();
  }

  private getItemIcon(type: Item['type']): string {
    const icons = {
      weapon: '⚔️',
      armor: '🛡️',
      consumable: '🧪',
      material: '💎',
      tool: '🔨',
      quest: '📜'
    };
    return icons[type] || '❓';
  }

  private getRarityColor(rarity: Item['rarity']): string {
    const colors = {
      common: '#ffffff',
      uncommon: '#90ee90',
      rare: '#4169e1',
      epic: '#9932cc',
      legendary: '#ffd700'
    };
    return colors[rarity] || '#ffffff';
  }

  private getRarityDisplayName(rarity: Item['rarity']): string {
    const names = {
      common: 'Común',
      uncommon: 'Poco Común',
      rare: 'Raro',
      epic: 'Épico',
      legendary: 'Legendario'
    };
    return names[rarity] || rarity;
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

  private createNavigationButtons(): void {
    const backButton = this.createButton(
      100,
      this.cameras.main.height - 50,
      'Volver a Fortaleza',
      () => this.scene.start(GAME_CONSTANTS.SCENES.FORTRESS),
      { width: 180, height: 40, fontSize: '14px' }
    );
    
    const tradeButton = this.createButton(
      300,
      this.cameras.main.height - 50,
      'Comercio',
      () => this.scene.start(GAME_CONSTANTS.SCENES.TRADE),
      { width: 120, height: 40, fontSize: '14px' }
    );
    
    this.uiElements.backButton = backButton;
    this.uiElements.tradeButton = tradeButton;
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