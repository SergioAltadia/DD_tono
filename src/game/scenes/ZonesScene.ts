// Fortress D&D Manager - Zones Management Scene
// Gestión de zonas de la fortaleza

import Phaser from 'phaser';
import GameStateManager from '../GameStateManager';
import { GAME_CONSTANTS } from '../GameConfig';
import { Zone, ZoneType, Staff } from '../../types/game';

export default class ZonesScene extends Phaser.Scene {
  private gameStateManager!: GameStateManager;
  private selectedZone: Zone | null = null;
  private mode: 'view' | 'build' = 'view';
  private uiElements: { [key: string]: Phaser.GameObjects.GameObject } = {};
  private zoneCards: Phaser.GameObjects.Container[] = [];
  private detailPanel!: Phaser.GameObjects.Container;
  private buildPanel!: Phaser.GameObjects.Container;

  constructor() {
    super({ key: GAME_CONSTANTS.SCENES.ZONES });
  }

  init(data: { selectedZone?: Zone; mode?: 'view' | 'build' } = {}): void {
    this.selectedZone = data.selectedZone || null;
    this.mode = data.mode || 'view';
  }

  preload(): void {
    this.createZoneTextures();
  }

  create(): void {
    this.gameStateManager = GameStateManager.getInstance();
    
    this.createBackground();
    this.createHeader();
    this.createZonesList();
    this.createDetailPanel();
    this.createBuildPanel();
    this.createNavigationButtons();
    
    if (this.mode === 'build') {
      this.showBuildPanel();
    } else if (this.selectedZone) {
      this.showZoneDetails(this.selectedZone);
    }
  }

  private createZoneTextures(): void {
    const graphics = this.add.graphics();
    
    // Textura de zona
    graphics.fillStyle(0x8b4513);
    graphics.lineStyle(2, 0xffd700);
    graphics.fillRoundedRect(0, 0, 200, 150, 10);
    graphics.strokeRoundedRect(0, 0, 200, 150, 10);
    graphics.generateTexture('zone-item', 200, 150);
    
    // Textura de panel de detalles
    graphics.clear();
    graphics.fillStyle(0x2c1810);
    graphics.lineStyle(3, 0xffd700);
    graphics.fillRoundedRect(0, 0, 400, 500, 15);
    graphics.strokeRoundedRect(0, 0, 400, 500, 15);
    graphics.generateTexture('detail-panel', 400, 500);
    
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
      'Gestión de Zonas',
      {
        fontSize: '32px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    title.setOrigin(0.5, 0.5);
    title.setDepth(1);
    
    this.uiElements.title = title;
  }

  private createZonesList(): void {
    const zones = this.gameStateManager.getZones();
    const startX = 50;
    const startY = 120;
    const spacing = 220;
    const cols = 3;
    
    // Limpiar zonas existentes
    this.zoneCards.forEach(card => card.destroy());
    this.zoneCards = [];
    
    zones.forEach((zone, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      const x = startX + col * spacing;
      const y = startY + row * 180;
      
      const zoneCard = this.createZoneCard(zone, x, y);
      this.zoneCards.push(zoneCard);
    });
    
    // Botón para construir nueva zona
    if (zones.length < 6) {
      const newIndex = zones.length;
      const row = Math.floor(newIndex / cols);
      const col = newIndex % cols;
      const x = startX + col * spacing;
      const y = startY + row * 180;
      
      const buildCard = this.createBuildZoneCard(x, y);
      this.zoneCards.push(buildCard);
    }
  }

  private createZoneCard(zone: Zone, x: number, y: number): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    
    const cardBg = this.add.image(0, 0, 'zone-item');
    cardBg.setInteractive();
    cardBg.on('pointerdown', () => this.showZoneDetails(zone));
    
    // Icono de tipo de zona
    const typeIcon = this.add.text(
      0,
      -50,
      this.getZoneIcon(zone.type),
      {
        fontSize: '24px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#ffd700'
      }
    );
    typeIcon.setOrigin(0.5, 0.5);
    
    // Nombre de la zona
    const zoneName = this.add.text(
      0,
      -20,
      this.getZoneDisplayName(zone.type),
      {
        fontSize: '16px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    zoneName.setOrigin(0.5, 0.5);
    
    // Nivel
    const level = this.add.text(
      0,
      0,
      `Nivel ${zone.level}`,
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
      20,
      `Eficiencia: ${(zone.efficiency * 100).toFixed(0)}%`,
      {
        fontSize: '12px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#87ceeb'
      }
    );
    efficiency.setOrigin(0.5, 0.5);
    
    // Personal asignado
    const staffCount = this.add.text(
      0,
      40,
      `Personal: ${zone.assignedStaff.length}`,
      {
        fontSize: '12px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#90ee90'
      }
    );
    staffCount.setOrigin(0.5, 0.5);
    
    container.add([cardBg, typeIcon, zoneName, level, efficiency, staffCount]);
    container.setDepth(1);
    
    return container;
  }

  private createBuildZoneCard(x: number, y: number): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    
    const cardBg = this.add.image(0, 0, 'zone-item');
    cardBg.setTint(0x666666);
    cardBg.setInteractive();
    cardBg.on('pointerdown', () => this.showBuildPanel());
    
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
    
    const buildText = this.add.text(
      0,
      20,
      'Construir Zona',
      {
        fontSize: '14px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc'
      }
    );
    buildText.setOrigin(0.5, 0.5);
    
    container.add([cardBg, plusIcon, buildText]);
    container.setDepth(1);
    
    return container;
  }

  private createDetailPanel(): void {
    this.detailPanel = this.add.container(this.cameras.main.width - 220, this.cameras.main.centerY);
    
    const panelBg = this.add.image(0, 0, 'detail-panel');
    
    // Título del panel
    const panelTitle = this.add.text(
      0,
      -220,
      'Detalles de Zona',
      {
        fontSize: '20px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    panelTitle.setOrigin(0.5, 0.5);
    
    this.detailPanel.add([panelBg, panelTitle]);
    this.detailPanel.setVisible(false);
    this.detailPanel.setDepth(2);
  }

  private createBuildPanel(): void {
    this.buildPanel = this.add.container(this.cameras.main.width - 220, this.cameras.main.centerY);
    
    const panelBg = this.add.image(0, 0, 'detail-panel');
    
    // Título del panel
    const panelTitle = this.add.text(
      0,
      -220,
      'Construir Zona',
      {
        fontSize: '20px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    panelTitle.setOrigin(0.5, 0.5);
    
    // Tipos de zona disponibles
    const zoneTypes: ZoneType[] = ['alchemy', 'smithy', 'workshop', 'market', 'training', 'barracks'];
    
    zoneTypes.forEach((type, index) => {
      const y = -150 + index * 60;
      const cost = this.getZoneBuildCost(type);
      
      const typeButton = this.createButton(
        0,
        y,
        `${this.getZoneDisplayName(type)} (${cost.gold}g, ${cost.wood}m, ${cost.stone}p)`,
        () => this.buildZone(type),
        { width: 350, height: 40, fontSize: '12px' }
      );
      
      this.buildPanel.add(typeButton);
    });
    
    this.buildPanel.add([panelBg, panelTitle]);
    this.buildPanel.setVisible(false);
    this.buildPanel.setDepth(2);
  }

  private showZoneDetails(zone: Zone): void {
    this.selectedZone = zone;
    this.buildPanel.setVisible(false);
    
    // Limpiar contenido anterior
    this.detailPanel.removeAll(true);
    
    const panelBg = this.add.image(0, 0, 'detail-panel');
    
    // Título
    const title = this.add.text(
      0,
      -220,
      this.getZoneDisplayName(zone.type),
      {
        fontSize: '20px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    title.setOrigin(0.5, 0.5);
    
    // Información básica
    const info = [
      `Nivel: ${zone.level}`,
      `Eficiencia: ${(zone.efficiency * 100).toFixed(0)}%`,
      `Personal asignado: ${zone.assignedStaff.length}`,
      `Capacidad máxima: ${zone.maxStaff}`,
      `Producción: ${this.getZoneProduction(zone)}`
    ];
    
    info.forEach((text, index) => {
      const infoText = this.add.text(
        0,
        -150 + index * 25,
        text,
        {
          fontSize: '14px',
          fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
          color: '#d4c4a8'
        }
      );
      infoText.setOrigin(0.5, 0.5);
      this.detailPanel.add(infoText);
    });
    
    // Botones de acción
    const upgradeButton = this.createButton(
      0,
      50,
      'Mejorar Zona',
      () => this.upgradeZone(zone.id),
      { width: 200, height: 40 }
    );
    
    const manageStaffButton = this.createButton(
      0,
      100,
      'Gestionar Personal',
      () => this.manageZoneStaff(zone),
      { width: 200, height: 40 }
    );
    
    const closeButton = this.createButton(
      0,
      200,
      'Cerrar',
      () => this.hideDetailPanel(),
      { width: 150, height: 35, fontSize: '12px' }
    );
    
    this.detailPanel.add([panelBg, title, upgradeButton, manageStaffButton, closeButton]);
    this.detailPanel.setVisible(true);
  }

  private showBuildPanel(): void {
    this.detailPanel.setVisible(false);
    this.buildPanel.setVisible(true);
  }

  private hideDetailPanel(): void {
    this.detailPanel.setVisible(false);
    this.selectedZone = null;
  }

  private buildZone(type: ZoneType): void {
    const cost = this.getZoneBuildCost(type);
    const resources = this.gameStateManager.getResources();
    
    // Verificar recursos
    if (resources.gold >= cost.gold && 
        resources.materials.wood >= cost.wood && 
        resources.materials.stone >= cost.stone) {
      
      // Gastar recursos
      this.gameStateManager.spendResources({
        gold: cost.gold,
        wood: cost.wood,
        stone: cost.stone,
        iron: 0,
        herbs: 0
      });
      
      // Construir zona
      const success = this.gameStateManager.buildZone(type);
      
      if (success) {
        this.showMessage(`¡Zona de ${this.getZoneDisplayName(type)} construida!`);
        this.createZonesList();
        this.buildPanel.setVisible(false);
      }
    } else {
      this.showMessage('No tienes suficientes recursos para construir esta zona.');
    }
  }

  private upgradeZone(zoneId: string): void {
    const success = this.gameStateManager.upgradeZone(zoneId);
    
    if (success) {
      this.showMessage('¡Zona mejorada exitosamente!');
      this.createZonesList();
      
      // Actualizar panel de detalles si está abierto
      if (this.selectedZone) {
        const updatedZone = this.gameStateManager.getZones().find(z => z.id === zoneId);
        if (updatedZone) {
          this.showZoneDetails(updatedZone);
        }
      }
    } else {
      this.showMessage('No tienes suficientes recursos para mejorar esta zona.');
    }
  }

  private manageZoneStaff(zone: Zone): void {
    // Cambiar a la escena de personal con la zona seleccionada
    this.scene.start(GAME_CONSTANTS.SCENES.STAFF, { selectedZone: zone });
  }

  private createNavigationButtons(): void {
    const backButton = this.createButton(
      100,
      this.cameras.main.height - 50,
      'Volver a Fortaleza',
      () => this.scene.start(GAME_CONSTANTS.SCENES.FORTRESS),
      { width: 180, height: 40, fontSize: '14px' }
    );
    
    this.uiElements.backButton = backButton;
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
    
    const button = this.add.rectangle(0, 0, width, height, 0x5a3f2a);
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
    
    button.on('pointerover', () => button.setFillStyle(0x6b4c35));
    button.on('pointerout', () => button.setFillStyle(0x5a3f2a));
    button.on('pointerdown', callback);
    
    container.add([button, buttonText]);
    container.setDepth(3);
    
    return container;
  }

  private getZoneIcon(type: ZoneType): string {
    const icons = {
      alchemy: '⚗️',
      smithy: '🔨',
      workshop: '🛠️',
      market: '🏪',
      training: '⚔️',
      barracks: '🏰'
    };
    return icons[type];
  }

  private getZoneDisplayName(type: ZoneType): string {
    const names = {
      alchemy: 'Laboratorio de Alquimia',
      smithy: 'Herrería',
      workshop: 'Taller de Artesanía',
      market: 'Mercado',
      training: 'Campo de Entrenamiento',
      barracks: 'Cuartel'
    };
    return names[type];
  }

  private getZoneBuildCost(type: ZoneType): { gold: number; wood: number; stone: number } {
    const costs = {
      alchemy: { gold: 200, wood: 50, stone: 30 },
      smithy: { gold: 150, wood: 40, stone: 60 },
      workshop: { gold: 100, wood: 80, stone: 20 },
      market: { gold: 300, wood: 60, stone: 40 },
      training: { gold: 250, wood: 70, stone: 80 },
      barracks: { gold: 400, wood: 100, stone: 120 }
    };
    return costs[type];
  }

  private getZoneProduction(zone: Zone): string {
    const baseProduction = {
      alchemy: 'Pociones y hierbas',
      smithy: 'Armas y armaduras',
      workshop: 'Herramientas y objetos',
      market: 'Oro por comercio',
      training: 'Experiencia de personal',
      barracks: 'Defensa de fortaleza'
    };
    
    const production = baseProduction[zone.type];
    const efficiency = (zone.efficiency * 100).toFixed(0);
    return `${production} (${efficiency}%)`;
  }

  private showMessage(text: string): void {
    const message = this.add.text(
      this.cameras.main.centerX,
      100,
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
    
    this.tweens.add({
      targets: message,
      alpha: 0,
      duration: 2000,
      delay: 1500,
      onComplete: () => message.destroy()
    });
  }
}