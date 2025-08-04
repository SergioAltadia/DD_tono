// Fortress D&D Manager - Fortress Scene
// Escena principal de la fortaleza con dashboard

import Phaser from 'phaser';
import GameStateManager from '../GameStateManager';
import { GAME_CONSTANTS, GameConfigUtils } from '../GameConfig';
import { Zone, Staff, Resources } from '../../types/game';

export default class FortressScene extends Phaser.Scene {
  private gameStateManager!: GameStateManager;
  private uiElements: { [key: string]: Phaser.GameObjects.GameObject } = {};
  private resourcesText: { [key: string]: Phaser.GameObjects.Text } = {};
  private fortressLevelText!: Phaser.GameObjects.Text;
  private zoneCards: Phaser.GameObjects.Container[] = [];
  private navigationButtons: Phaser.GameObjects.Container[] = [];

  constructor() {
    super({ key: GAME_CONSTANTS.SCENES.FORTRESS });
  }

  preload(): void {
    // Crear texturas simples para el prototipo
    this.createSimpleTextures();
  }

  create(): void {
    console.log('🏰 FortressScene: Iniciando create()');
    
    try {
      console.log('🏰 FortressScene: Obteniendo GameStateManager...');
      this.gameStateManager = GameStateManager.getInstance();
      console.log('✅ FortressScene: GameStateManager obtenido');
      
      // Configurar eventos
      console.log('🏰 FortressScene: Configurando eventos...');
      this.setupEventListeners();
      console.log('✅ FortressScene: Eventos configurados');
      
      // Crear interfaz de usuario
      console.log('🏰 FortressScene: Creando fondo...');
      this.createBackground();
      console.log('✅ FortressScene: Fondo creado');
      
      console.log('🏰 FortressScene: Creando header...');
      this.createHeader();
      console.log('✅ FortressScene: Header creado');
      
      console.log('🏰 FortressScene: Creando panel de recursos...');
      this.createResourcesPanel();
      console.log('✅ FortressScene: Panel de recursos creado');
      
      console.log('🏰 FortressScene: Creando información de fortaleza...');
      this.createFortressInfo();
      console.log('✅ FortressScene: Información de fortaleza creada');
      
      console.log('🏰 FortressScene: Creando grid de zonas...');
      this.createZonesGrid();
      console.log('✅ FortressScene: Grid de zonas creado');
      
      console.log('🏰 FortressScene: Creando menú de navegación...');
      this.createNavigationMenu();
      console.log('✅ FortressScene: Menú de navegación creado');
      
      console.log('🏰 FortressScene: Creando botones de acción...');
      this.createActionButtons();
      console.log('✅ FortressScene: Botones de acción creados');
      
      // Actualizar datos iniciales
      console.log('🏰 FortressScene: Actualizando UI...');
      this.updateUI();
      console.log('✅ FortressScene: UI actualizada');
      
      console.log('🎉 FortressScene: create() completado exitosamente');
    } catch (error) {
      console.error('❌ FortressScene: Error en create():', error);
      throw error;
    }
  }

  private createSimpleTextures(): void {
    // Crear texturas básicas para el prototipo
    const graphics = this.add.graphics();
    
    // Textura de botón
    graphics.fillStyle(GAME_CONSTANTS.COLORS.UI.BUTTON);
    graphics.fillRoundedRect(0, 0, 200, 50, 8);
    graphics.generateTexture('button', 200, 50);
    
    // Textura de panel
    graphics.clear();
    graphics.fillStyle(GAME_CONSTANTS.COLORS.UI.PANEL);
    graphics.lineStyle(2, GAME_CONSTANTS.COLORS.PRIMARY.GOLD);
    graphics.fillRoundedRect(0, 0, 300, 200, 12);
    graphics.strokeRoundedRect(0, 0, 300, 200, 12);
    graphics.generateTexture('panel', 300, 200);
    
    // Textura de zona
    graphics.clear();
    graphics.fillStyle(GAME_CONSTANTS.COLORS.UI.BUTTON);
    graphics.lineStyle(3, GAME_CONSTANTS.COLORS.PRIMARY.GOLD);
    graphics.fillRoundedRect(0, 0, GAME_CONSTANTS.ZONE_DIMENSIONS.WIDTH, GAME_CONSTANTS.ZONE_DIMENSIONS.HEIGHT, 10);
    graphics.strokeRoundedRect(0, 0, GAME_CONSTANTS.ZONE_DIMENSIONS.WIDTH, GAME_CONSTANTS.ZONE_DIMENSIONS.HEIGHT, 10);
    graphics.generateTexture('zone-card', GAME_CONSTANTS.ZONE_DIMENSIONS.WIDTH, GAME_CONSTANTS.ZONE_DIMENSIONS.HEIGHT);
    
    graphics.destroy();
  }

  private createBackground(): void {
    // Fondo principal
    const bg = this.add.rectangle(
      this.cameras.main.centerX,
      this.cameras.main.centerY,
      this.cameras.main.width,
      this.cameras.main.height,
      GAME_CONSTANTS.COLORS.UI.BACKGROUND
    );
    bg.setDepth(-10);
  }

  private createHeader(): void {
    const headerHeight = 80;
    const headerY = headerHeight / 2;
    
    // Panel del header
    const headerPanel = this.add.rectangle(
      this.cameras.main.centerX,
      headerY,
      this.cameras.main.width,
      headerHeight,
      GAME_CONSTANTS.COLORS.UI.PANEL
    );
    headerPanel.setDepth(1);
    
    // Título del juego
    const title = this.add.text(
      50,
      headerY,
      'Fortress D&D Manager',
      {
        fontSize: '28px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    title.setOrigin(0, 0.5);
    title.setDepth(2);
    
    this.uiElements.header = headerPanel;
    this.uiElements.title = title;
  }

  private createResourcesPanel(): void {
    const panelWidth = 400;
    const panelHeight = 60;
    const panelX = this.cameras.main.width - panelWidth / 2 - 20;
    const panelY = 40;
    
    // Panel de recursos
    const resourcesPanel = this.add.rectangle(
      panelX,
      panelY,
      panelWidth,
      panelHeight,
      GAME_CONSTANTS.COLORS.UI.PANEL
    );
    resourcesPanel.setStrokeStyle(2, GAME_CONSTANTS.COLORS.PRIMARY.GOLD);
    resourcesPanel.setDepth(1);
    
    // Textos de recursos
    const resources = this.gameStateManager.getResources();
    const resourceTypes = ['gold', 'wood', 'stone', 'iron', 'herbs'];
    const startX = panelX - panelWidth / 2 + 20;
    const spacing = (panelWidth - 40) / resourceTypes.length;
    
    resourceTypes.forEach((type, index) => {
      const x = startX + index * spacing;
      const value = type === 'gold' ? resources.gold : resources.materials[type as keyof typeof resources.materials];
      
      const text = this.add.text(
        x,
        panelY,
        `${type.charAt(0).toUpperCase()}${type.slice(1)}: ${value}`,
        {
          fontSize: '12px',
          fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
          color: '#f4e4bc'
        }
      );
      text.setOrigin(0, 0.5);
      text.setDepth(2);
      
      this.resourcesText[type] = text;
    });
    
    this.uiElements.resourcesPanel = resourcesPanel;
  }

  private createFortressInfo(): void {
    const fortress = this.gameStateManager.getFortress();
    const infoY = 120;
    
    // Información de la fortaleza
    this.fortressLevelText = this.add.text(
      this.cameras.main.centerX,
      infoY,
      `Nivel de Fortaleza: ${fortress.level}`,
      {
        fontSize: '24px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    this.fortressLevelText.setOrigin(0.5, 0.5);
    this.fortressLevelText.setDepth(2);
    
    // Botón de mejora de fortaleza
    const upgradeButton = this.createButton(
      this.cameras.main.centerX,
      infoY + 40,
      'Mejorar Fortaleza',
      () => this.upgradeFortress()
    );
    
    this.uiElements.upgradeButton = upgradeButton;
  }

  private createZonesGrid(): void {
    const zones = this.gameStateManager.getZones();
    const gridStartY = 220;
    const cols = 3;
    const spacing = 220;
    const startX = (this.cameras.main.width - (cols - 1) * spacing) / 2;
    
    // Limpiar zonas existentes
    this.zoneCards.forEach(card => card.destroy());
    this.zoneCards = [];
    
    // Título de sección
    const zonesTitle = this.add.text(
      this.cameras.main.centerX,
      gridStartY - 30,
      'Zonas de la Fortaleza',
      {
        fontSize: '20px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    zonesTitle.setOrigin(0.5, 0.5);
    zonesTitle.setDepth(2);
    
    // Crear tarjetas de zonas
    zones.forEach((zone, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      const x = startX + col * spacing;
      const y = gridStartY + row * 200;
      
      const zoneCard = this.createZoneCard(zone, x, y);
      this.zoneCards.push(zoneCard);
    });
    
    // Botón para construir nueva zona
    if (zones.length < 6) {
      const newZoneIndex = zones.length;
      const row = Math.floor(newZoneIndex / cols);
      const col = newZoneIndex % cols;
      const x = startX + col * spacing;
      const y = gridStartY + row * 200;
      
      const newZoneCard = this.createNewZoneCard(x, y);
      this.zoneCards.push(newZoneCard);
    }
  }

  private createZoneCard(zone: Zone, x: number, y: number): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    
    // Fondo de la tarjeta
    const cardBg = this.add.image(0, 0, 'zone-card');
    cardBg.setInteractive();
    cardBg.on('pointerdown', () => this.openZoneDetails(zone));
    
    // Título de la zona
    const title = this.add.text(
      0,
      -60,
      this.getZoneDisplayName(zone.type),
      {
        fontSize: '16px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    title.setOrigin(0.5, 0.5);
    
    // Nivel de la zona
    const level = this.add.text(
      0,
      -30,
      `Nivel: ${zone.level}`,
      {
        fontSize: '14px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#d4c4a8'
      }
    );
    level.setOrigin(0.5, 0.5);
    
    // Eficiencia
    const efficiency = this.add.text(
      0,
      0,
      `Eficiencia: ${(zone.efficiency * 100).toFixed(0)}%`,
      {
        fontSize: '12px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#d4c4a8'
      }
    );
    efficiency.setOrigin(0.5, 0.5);
    
    // Personal asignado
    const staffCount = this.add.text(
      0,
      20,
      `Personal: ${zone.assignedStaff.length}`,
      {
        fontSize: '12px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#d4c4a8'
      }
    );
    staffCount.setOrigin(0.5, 0.5);
    
    // Botón de mejora
    const upgradeBtn = this.add.text(
      0,
      50,
      'Mejorar',
      {
        fontSize: '12px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#f4e4bc',
        backgroundColor: '#5a3f2a',
        padding: { x: 8, y: 4 }
      }
    );
    upgradeBtn.setOrigin(0.5, 0.5);
    upgradeBtn.setInteractive();
    upgradeBtn.on('pointerdown', () => this.upgradeZone(zone.id));
    
    container.add([cardBg, title, level, efficiency, staffCount, upgradeBtn]);
    container.setDepth(2);
    
    return container;
  }

  private createNewZoneCard(x: number, y: number): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    
    // Fondo de la tarjeta
    const cardBg = this.add.image(0, 0, 'zone-card');
    cardBg.setTint(0x666666);
    cardBg.setInteractive();
    cardBg.on('pointerdown', () => this.openBuildZoneMenu());
    
    // Icono de más
    const plusIcon = this.add.text(
      0,
      -20,
      '+',
      {
        fontSize: '48px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#f4e4bc'
      }
    );
    plusIcon.setOrigin(0.5, 0.5);
    
    // Texto
    const text = this.add.text(
      0,
      20,
      'Construir Zona',
      {
        fontSize: '14px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc'
      }
    );
    text.setOrigin(0.5, 0.5);
    
    container.add([cardBg, plusIcon, text]);
    container.setDepth(2);
    
    return container;
  }

  private createNavigationMenu(): void {
    const menuItems = [
      { text: 'Zonas', scene: GAME_CONSTANTS.SCENES.ZONES },
      { text: 'Personal', scene: GAME_CONSTANTS.SCENES.STAFF },
      { text: 'Mapa', scene: GAME_CONSTANTS.SCENES.MAP },
      { text: 'Comercio', scene: GAME_CONSTANTS.SCENES.TRADE },
      { text: 'Combate', scene: GAME_CONSTANTS.SCENES.COMBAT },
      { text: 'Inventario', scene: GAME_CONSTANTS.SCENES.INVENTORY }
    ];
    
    const menuY = this.cameras.main.height - 60;
    const spacing = this.cameras.main.width / (menuItems.length + 1);
    
    menuItems.forEach((item, index) => {
      const x = spacing * (index + 1);
      const button = this.createButton(
        x,
        menuY,
        item.text,
        () => this.scene.start(item.scene),
        { width: 120, height: 40, fontSize: '14px' }
      );
      this.navigationButtons.push(button);
    });
  }

  private createActionButtons(): void {
    // Botón de guardar
    const saveButton = this.createButton(
      this.cameras.main.width - 100,
      this.cameras.main.height - 120,
      'Guardar',
      () => this.saveGame(),
      { width: 80, height: 30, fontSize: '12px' }
    );
    
    this.uiElements.saveButton = saveButton;
  }

  private createButton(
    x: number,
    y: number,
    text: string,
    callback: () => void,
    options: { width?: number; height?: number; fontSize?: string } = {}
  ): Phaser.GameObjects.Container {
    const { width = 200, height = 50, fontSize = '16px' } = options;
    
    const container = this.add.container(x, y);
    
    const button = this.add.rectangle(0, 0, width, height, GAME_CONSTANTS.COLORS.UI.BUTTON);
    button.setStrokeStyle(2, GAME_CONSTANTS.COLORS.PRIMARY.GOLD);
    button.setInteractive();
    
    const buttonText = this.add.text(
      0,
      0,
      text,
      {
        fontSize,
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#f4e4bc'
      }
    );
    buttonText.setOrigin(0.5, 0.5);
    
    // Efectos hover
    button.on('pointerover', () => {
      button.setFillStyle(GAME_CONSTANTS.COLORS.UI.BUTTON_HOVER);
    });
    
    button.on('pointerout', () => {
      button.setFillStyle(GAME_CONSTANTS.COLORS.UI.BUTTON);
    });
    
    button.on('pointerdown', callback);
    
    container.add([button, buttonText]);
    container.setDepth(3);
    
    return container;
  }

  private setupEventListeners(): void {
    this.gameStateManager.on('fortress:upgraded', () => this.updateFortressInfo());
    this.gameStateManager.on('zone:built', () => this.updateZonesGrid());
    this.gameStateManager.on('zone:upgraded', () => this.updateZonesGrid());
    this.gameStateManager.on('resources:added', () => this.updateResourcesDisplay());
    this.gameStateManager.on('resources:spent', () => this.updateResourcesDisplay());
  }

  private updateUI(): void {
    this.updateResourcesDisplay();
    this.updateFortressInfo();
    this.updateZonesGrid();
  }

  private updateResourcesDisplay(): void {
    const resources = this.gameStateManager.getResources();
    
    if (this.resourcesText.gold) {
      this.resourcesText.gold.setText(`Oro: ${resources.gold}`);
    }
    
    Object.keys(resources.materials).forEach(type => {
      if (this.resourcesText[type]) {
        const value = resources.materials[type as keyof typeof resources.materials];
        this.resourcesText[type].setText(`${type.charAt(0).toUpperCase()}${type.slice(1)}: ${value}`);
      }
    });
  }

  private updateFortressInfo(): void {
    const fortress = this.gameStateManager.getFortress();
    if (this.fortressLevelText) {
      this.fortressLevelText.setText(`Nivel de Fortaleza: ${fortress.level}`);
    }
  }

  private updateZonesGrid(): void {
    this.createZonesGrid();
  }

  private getZoneDisplayName(zoneType: Zone['type']): string {
    const names = {
      alchemy: 'Alquimia',
      smithy: 'Herrería',
      workshop: 'Taller',
      market: 'Mercado',
      training: 'Entrenamiento',
      barracks: 'Cuartel'
    };
    return names[zoneType];
  }

  // Métodos de acción
  private upgradeFortress(): void {
    const success = this.gameStateManager.upgradeFortress();
    if (!success) {
      this.showMessage('No tienes suficientes recursos para mejorar la fortaleza');
    }
  }

  private upgradeZone(zoneId: string): void {
    const success = this.gameStateManager.upgradeZone(zoneId);
    if (!success) {
      this.showMessage('No tienes suficientes recursos para mejorar esta zona');
    }
  }

  private openZoneDetails(zone: Zone): void {
    // Cambiar a la escena de zonas con datos específicos
    this.scene.start(GAME_CONSTANTS.SCENES.ZONES, { selectedZone: zone });
  }

  private openBuildZoneMenu(): void {
    // Cambiar a la escena de zonas en modo construcción
    this.scene.start(GAME_CONSTANTS.SCENES.ZONES, { mode: 'build' });
  }

  private saveGame(): void {
    this.gameStateManager.saveGame();
    this.showMessage('Juego guardado exitosamente');
  }

  private showMessage(text: string): void {
    const message = this.add.text(
      this.cameras.main.centerX,
      this.cameras.main.centerY,
      text,
      {
        fontSize: '18px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#f4e4bc',
        backgroundColor: '#2c1810',
        padding: { x: 20, y: 10 }
      }
    );
    message.setOrigin(0.5, 0.5);
    message.setDepth(100);
    
    // Fade out después de 2 segundos
    this.tweens.add({
      targets: message,
      alpha: 0,
      duration: 2000,
      delay: 1000,
      onComplete: () => message.destroy()
    });
  }
}