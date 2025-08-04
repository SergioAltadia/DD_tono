// Fortress D&D Manager - Map Scene
// Mapa global y sistema de comercio

import Phaser from 'phaser';
import GameStateManager from '../GameStateManager';
import { GAME_CONSTANTS } from '../GameConfig';
import { MapLocation, TradeRoute } from '../../types/game';

export default class MapScene extends Phaser.Scene {
  private gameStateManager!: GameStateManager;
  private selectedLocation: MapLocation | null = null;
  private uiElements: { [key: string]: Phaser.GameObjects.GameObject } = {};
  private locationMarkers: Phaser.GameObjects.Container[] = [];
  private tradeRouteLines: Phaser.GameObjects.Graphics[] = [];
  private detailPanel!: Phaser.GameObjects.Container;
  private mapContainer!: Phaser.GameObjects.Container;
  private mapScale = 1;
  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;

  constructor() {
    super({ key: GAME_CONSTANTS.SCENES.MAP });
  }

  preload(): void {
    this.createMapTextures();
  }

  create(): void {
    this.gameStateManager = GameStateManager.getInstance();
    
    this.createBackground();
    this.createHeader();
    this.createMapContainer();
    this.createMapLocations();
    this.createTradeRoutes();
    this.createDetailPanel();
    this.createNavigationButtons();
    this.createMapControls();
    
    this.setupMapInteraction();
  }

  private createMapTextures(): void {
    const graphics = this.add.graphics();
    
    // Textura de ubicación
    graphics.fillStyle(0x8b4513);
    graphics.lineStyle(3, 0xffd700);
    graphics.fillCircle(25, 25, 20);
    graphics.strokeCircle(25, 25, 20);
    graphics.generateTexture('location-marker', 50, 50);
    
    // Textura de fortaleza (ubicación principal)
    graphics.clear();
    graphics.fillStyle(0x4169e1);
    graphics.lineStyle(4, 0xffd700);
    graphics.fillCircle(30, 30, 25);
    graphics.strokeCircle(30, 30, 25);
    graphics.generateTexture('fortress-marker', 60, 60);
    
    // Textura de panel de detalles
    graphics.clear();
    graphics.fillStyle(0x2c1810);
    graphics.lineStyle(3, 0xffd700);
    graphics.fillRoundedRect(0, 0, 350, 400, 15);
    graphics.strokeRoundedRect(0, 0, 350, 400, 15);
    graphics.generateTexture('map-detail-panel', 350, 400);
    
    graphics.destroy();
  }

  private createBackground(): void {
    // Fondo del mapa (simulando pergamino)
    const bg = this.add.rectangle(
      this.cameras.main.centerX,
      this.cameras.main.centerY,
      this.cameras.main.width,
      this.cameras.main.height,
      0xf4e4bc
    );
    bg.setDepth(-10);
    
    // Textura de pergamino
    const mapBg = this.add.rectangle(
      this.cameras.main.centerX,
      this.cameras.main.centerY,
      this.cameras.main.width - 100,
      this.cameras.main.height - 100,
      0xe6d3a3
    );
    mapBg.setStrokeStyle(5, 0x8b4513);
    mapBg.setDepth(-5);
  }

  private createHeader(): void {
    const title = this.add.text(
      this.cameras.main.centerX,
      30,
      'Mapa del Reino',
      {
        fontSize: '32px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#8b4513',
        fontStyle: 'bold'
      }
    );
    title.setOrigin(0.5, 0.5);
    title.setDepth(10);
    
    this.uiElements.title = title;
  }

  private createMapContainer(): void {
    this.mapContainer = this.add.container(this.cameras.main.centerX, this.cameras.main.centerY + 50);
    this.mapContainer.setDepth(1);
  }

  private createMapLocations(): void {
    const locations = this.gameStateManager.getMapLocations();
    
    // Limpiar marcadores existentes
    this.locationMarkers.forEach(marker => marker.destroy());
    this.locationMarkers = [];
    
    locations.forEach(location => {
      const marker = this.createLocationMarker(location);
      this.locationMarkers.push(marker);
      this.mapContainer.add(marker);
    });
  }

  private createLocationMarker(location: MapLocation): Phaser.GameObjects.Container {
    const container = this.add.container(location.x, location.y);
    
    // Determinar tipo de marcador
    const markerTexture = location.type === 'fortress' ? 'fortress-marker' : 'location-marker';
    const marker = this.add.image(0, 0, markerTexture);
    marker.setInteractive();
    marker.on('pointerdown', () => this.selectLocation(location));
    
    // Nombre de la ubicación
    const nameText = this.add.text(
      0,
      40,
      location.name,
      {
        fontSize: '12px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#8b4513',
        fontStyle: 'bold'
      }
    );
    nameText.setOrigin(0.5, 0.5);
    
    // Indicador de distancia desde la fortaleza
    if (location.type !== 'fortress') {
      const distance = this.calculateDistance(location);
      const distanceText = this.add.text(
        0,
        55,
        `${distance.toFixed(0)} km`,
        {
          fontSize: '10px',
          fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
          color: '#666666'
        }
      );
      distanceText.setOrigin(0.5, 0.5);
      container.add(distanceText);
    }
    
    // Efectos hover
    marker.on('pointerover', () => {
      marker.setTint(0xcccccc);
      nameText.setScale(1.1);
    });
    
    marker.on('pointerout', () => {
      marker.clearTint();
      nameText.setScale(1);
    });
    
    container.add([marker, nameText]);
    
    return container;
  }

  private createTradeRoutes(): void {
    const tradeRoutes = this.gameStateManager.getTradeRoutes();
    
    // Limpiar rutas existentes
    this.tradeRouteLines.forEach(line => line.destroy());
    this.tradeRouteLines = [];
    
    tradeRoutes.forEach(route => {
      const line = this.createTradeRouteLine(route);
      this.tradeRouteLines.push(line);
      this.mapContainer.add(line);
    });
  }

  private createTradeRouteLine(route: TradeRoute): Phaser.GameObjects.Graphics {
    const graphics = this.add.graphics();
    
    const fromLocation = this.gameStateManager.getMapLocations().find(l => l.id === route.fromLocationId);
    const toLocation = this.gameStateManager.getMapLocations().find(l => l.id === route.toLocationId);
    
    if (fromLocation && toLocation) {
      // Determinar color según el estado de la ruta
      const routeColor = route.isActive ? 0x00ff00 : 0xff6b35;
      
      graphics.lineStyle(3, routeColor, 0.8);
      graphics.beginPath();
      graphics.moveTo(fromLocation.x, fromLocation.y);
      graphics.lineTo(toLocation.x, toLocation.y);
      graphics.strokePath();
      
      // Añadir flecha direccional
      const angle = Phaser.Math.Angle.Between(fromLocation.x, fromLocation.y, toLocation.x, toLocation.y);
      const arrowX = toLocation.x - Math.cos(angle) * 30;
      const arrowY = toLocation.y - Math.sin(angle) * 30;
      
      graphics.fillStyle(routeColor);
      graphics.fillTriangle(
        arrowX + Math.cos(angle - 0.5) * 10,
        arrowY + Math.sin(angle - 0.5) * 10,
        arrowX + Math.cos(angle + 0.5) * 10,
        arrowY + Math.sin(angle + 0.5) * 10,
        arrowX + Math.cos(angle) * 15,
        arrowY + Math.sin(angle) * 15
      );
    }
    
    graphics.setDepth(0);
    return graphics;
  }

  private createDetailPanel(): void {
    this.detailPanel = this.add.container(this.cameras.main.width - 200, this.cameras.main.centerY + 50);
    
    const panelBg = this.add.image(0, 0, 'map-detail-panel');
    
    const panelTitle = this.add.text(
      0,
      -180,
      'Información de Ubicación',
      {
        fontSize: '16px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#8b4513',
        fontStyle: 'bold'
      }
    );
    panelTitle.setOrigin(0.5, 0.5);
    
    this.detailPanel.add([panelBg, panelTitle]);
    this.detailPanel.setVisible(false);
    this.detailPanel.setDepth(5);
  }

  private createMapControls(): void {
    const controlsY = this.cameras.main.height - 100;
    
    // Botones de zoom
    const zoomInButton = this.createButton(
      this.cameras.main.width - 150,
      controlsY,
      'Zoom +',
      () => this.zoomMap(1.2),
      { width: 80, height: 30, fontSize: '12px' }
    );
    
    const zoomOutButton = this.createButton(
      this.cameras.main.width - 60,
      controlsY,
      'Zoom -',
      () => this.zoomMap(0.8),
      { width: 80, height: 30, fontSize: '12px' }
    );
    
    // Botón de reset
    const resetButton = this.createButton(
      this.cameras.main.width - 105,
      controlsY + 40,
      'Reset',
      () => this.resetMapView(),
      { width: 80, height: 30, fontSize: '12px' }
    );
    
    this.uiElements.zoomInButton = zoomInButton;
    this.uiElements.zoomOutButton = zoomOutButton;
    this.uiElements.resetButton = resetButton;
  }

  private setupMapInteraction(): void {
    // Hacer el mapa arrastrable
    this.mapContainer.setInteractive(
      new Phaser.Geom.Rectangle(
        -this.cameras.main.width / 2,
        -this.cameras.main.height / 2,
        this.cameras.main.width,
        this.cameras.main.height
      ),
      Phaser.Geom.Rectangle.Contains
    );
    
    this.mapContainer.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.isDragging = true;
      this.dragStartX = pointer.x;
      this.dragStartY = pointer.y;
    });
    
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.isDragging) {
        const deltaX = pointer.x - this.dragStartX;
        const deltaY = pointer.y - this.dragStartY;
        
        this.mapContainer.x += deltaX;
        this.mapContainer.y += deltaY;
        
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
      }
    });
    
    this.input.on('pointerup', () => {
      this.isDragging = false;
    });
  }

  private selectLocation(location: MapLocation): void {
    this.selectedLocation = location;
    this.showLocationDetails(location);
  }

  private showLocationDetails(location: MapLocation): void {
    // Limpiar contenido anterior
    this.detailPanel.removeAll(true);
    
    const panelBg = this.add.image(0, 0, 'map-detail-panel');
    
    // Título
    const title = this.add.text(
      0,
      -180,
      location.name,
      {
        fontSize: '16px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#8b4513',
        fontStyle: 'bold'
      }
    );
    title.setOrigin(0.5, 0.5);
    
    // Información básica
    const info = [
      `Tipo: ${this.getLocationTypeDisplayName(location.type)}`,
      `Distancia: ${this.calculateDistance(location).toFixed(0)} km`,
      `Población: ${location.population || 'Desconocida'}`,
      `Recursos disponibles:`,
      ...location.availableResources.map(resource => `• ${resource}`)
    ];
    
    info.forEach((text, index) => {
      const infoText = this.add.text(
        0,
        -140 + index * 20,
        text,
        {
          fontSize: '11px',
          fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
          color: '#5a3f2a',
          wordWrap: { width: 300 }
        }
      );
      infoText.setOrigin(0.5, 0.5);
      this.detailPanel.add(infoText);
    });
    
    // Botones de acción
    let buttonY = 50;
    
    if (location.type !== 'fortress') {
      // Botón para establecer ruta comercial
      const tradeButton = this.createButton(
        0,
        buttonY,
        'Establecer Ruta Comercial',
        () => this.establishTradeRoute(location),
        { width: 200, height: 35, fontSize: '11px' }
      );
      this.detailPanel.add(tradeButton);
      buttonY += 45;
      
      // Botón para explorar (si es explorable)
      if (location.isExplorable) {
        const exploreButton = this.createButton(
          0,
          buttonY,
          'Explorar Ubicación',
          () => this.exploreLocation(location),
          { width: 200, height: 35, fontSize: '11px' }
        );
        this.detailPanel.add(exploreButton);
        buttonY += 45;
      }
      
      // Botón para comerciar (si hay ruta activa)
      const existingRoute = this.gameStateManager.getTradeRoutes()
        .find(route => route.toLocationId === location.id && route.isActive);
      
      if (existingRoute) {
        const tradeNowButton = this.createButton(
          0,
          buttonY,
          'Comerciar Ahora',
          () => this.startTrading(location),
          { width: 200, height: 35, fontSize: '11px' }
        );
        this.detailPanel.add(tradeNowButton);
        buttonY += 45;
      }
    }
    
    // Botón de cerrar
    const closeButton = this.createButton(
      0,
      buttonY,
      'Cerrar',
      () => this.hideLocationDetails(),
      { width: 150, height: 30, fontSize: '11px' }
    );
    this.detailPanel.add(closeButton);
    
    this.detailPanel.add([panelBg, title]);
    this.detailPanel.setVisible(true);
  }

  private hideLocationDetails(): void {
    this.detailPanel.setVisible(false);
    this.selectedLocation = null;
  }

  private establishTradeRoute(location: MapLocation): void {
    const cost = this.calculateTradeRouteCost(location);
    const resources = this.gameStateManager.getResources();
    
    if (resources.gold >= cost) {
      this.gameStateManager.spendResources({ gold: cost });
      
      const success = this.gameStateManager.establishTradeRoute(
        location.id,
        location.availableResources?.map(r => r.type) || ['Madera', 'Piedra']
      );
      
      if (success) {
        this.showMessage(`¡Ruta comercial establecida con ${location.name}!`);
        this.createTradeRoutes();
        this.showLocationDetails(location);
      }
    } else {
      this.showMessage(`Necesitas ${cost} oro para establecer esta ruta comercial.`);
    }
  }

  private exploreLocation(location: MapLocation): void {
    const explorationCost = 50;
    const resources = this.gameStateManager.getResources();
    
    if (resources.gold >= explorationCost) {
      this.gameStateManager.spendResources({ gold: explorationCost });
      
      // Simular exploración
      const discoveries = this.simulateExploration(location);
      
      if (discoveries.length > 0) {
        this.showMessage(`¡Exploración exitosa! Descubriste: ${discoveries.join(', ')}`);
        
        // Añadir recursos descubiertos
        discoveries.forEach(discovery => {
          if (discovery.includes('oro')) {
            this.gameStateManager.addResources({ gold: 25 });
          } else if (discovery.includes('hierro')) {
            this.gameStateManager.addResources({ iron: 10 });
          }
        });
      } else {
        this.showMessage('La exploración no reveló nada de valor.');
      }
    } else {
      this.showMessage(`Necesitas ${explorationCost} oro para explorar esta ubicación.`);
    }
  }

  private startTrading(location: MapLocation): void {
    // Cambiar a la escena de comercio con la ubicación seleccionada
    this.scene.start(GAME_CONSTANTS.SCENES.TRADE, { selectedLocation: location });
  }

  private zoomMap(factor: number): void {
    this.mapScale *= factor;
    this.mapScale = Phaser.Math.Clamp(this.mapScale, 0.5, 2);
    this.mapContainer.setScale(this.mapScale);
  }

  private resetMapView(): void {
    this.mapContainer.setPosition(this.cameras.main.centerX, this.cameras.main.centerY + 50);
    this.mapScale = 1;
    this.mapContainer.setScale(this.mapScale);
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
      'Centro de Comercio',
      () => this.scene.start(GAME_CONSTANTS.SCENES.TRADE),
      { width: 180, height: 40, fontSize: '14px' }
    );
    
    this.uiElements.backButton = backButton;
    this.uiElements.tradeButton = tradeButton;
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
    
    const button = this.add.rectangle(0, 0, width, height, 0x8b4513);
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
    
    button.on('pointerover', () => button.setFillStyle(0x9d5a2a));
    button.on('pointerout', () => button.setFillStyle(0x8b4513));
    button.on('pointerdown', callback);
    
    container.add([button, buttonText]);
    container.setDepth(10);
    
    return container;
  }

  private calculateDistance(location: MapLocation): number {
    // Calcular distancia desde la fortaleza (asumiendo que está en 0,0)
    return Math.sqrt(location.x * location.x + location.y * location.y) / 10; // Escalar para km
  }

  private calculateTradeRouteCost(location: MapLocation): number {
    const distance = this.calculateDistance(location);
    return Math.floor(distance * 10) + 100; // Costo base + distancia
  }

  private simulateExploration(location: MapLocation): string[] {
    const discoveries = [];
    const random = Math.random();
    
    if (random < 0.3) {
      discoveries.push('Veta de oro');
    }
    if (random < 0.4) {
      discoveries.push('Depósito de hierro');
    }
    if (random < 0.2) {
      discoveries.push('Ruinas antiguas');
    }
    if (random < 0.1) {
      discoveries.push('Artefacto mágico');
    }
    
    return discoveries;
  }

  private getLocationTypeDisplayName(type: MapLocation['type']): string {
    const names = {
      fortress: 'Fortaleza',
      city: 'Ciudad',
      town: 'Pueblo',
      village: 'Aldea',
      dungeon: 'Mazmorra',
      ruins: 'Ruinas',
      mine: 'Mina',
      forest: 'Bosque'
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
        color: '#8b4513',
        backgroundColor: '#f4e4bc',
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