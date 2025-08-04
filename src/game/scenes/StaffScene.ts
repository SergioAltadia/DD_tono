// Fortress D&D Manager - Staff Management Scene
// Gestión de personal de la fortaleza

import Phaser from 'phaser';
import GameStateManager from '../GameStateManager';
import { GAME_CONSTANTS } from '../GameConfig';
import { Staff, Zone, StaffType } from '../../types/game';

export default class StaffScene extends Phaser.Scene {
  private gameStateManager!: GameStateManager;
  private selectedZone: Zone | null = null;
  private selectedStaff: Staff | null = null;
  private mode: 'hire' | 'manage' | 'assign' = 'manage';
  private uiElements: { [key: string]: Phaser.GameObjects.GameObject } = {};
  private staffCards: Phaser.GameObjects.Container[] = [];
  private availableStaffCards: Phaser.GameObjects.Container[] = [];
  private detailPanel!: Phaser.GameObjects.Container;
  private hirePanel!: Phaser.GameObjects.Container;

  constructor() {
    super({ key: GAME_CONSTANTS.SCENES.STAFF });
  }

  init(data: { selectedZone?: Zone; mode?: 'hire' | 'manage' | 'assign' } = {}): void {
    this.selectedZone = data.selectedZone || null;
    this.mode = data.mode || 'manage';
  }

  preload(): void {
    this.createStaffTextures();
  }

  create(): void {
    this.gameStateManager = GameStateManager.getInstance();
    
    this.createBackground();
    this.createHeader();
    this.createStaffList();
    this.createDetailPanel();
    this.createHirePanel();
    this.createModeButtons();
    this.createNavigationButtons();
    
    if (this.mode === 'hire') {
      this.showHirePanel();
    }
  }

  private createStaffTextures(): void {
    const graphics = this.add.graphics();
    
    // Textura de carta de personal
    graphics.fillStyle(0x4a4a4a);
    graphics.lineStyle(2, 0xffd700);
    graphics.fillRoundedRect(0, 0, 180, 120, 8);
    graphics.strokeRoundedRect(0, 0, 180, 120, 8);
    graphics.generateTexture('staff-card', 180, 120);
    
    // Textura de personal disponible
    graphics.clear();
    graphics.fillStyle(0x2d5a2d);
    graphics.lineStyle(2, 0x90ee90);
    graphics.fillRoundedRect(0, 0, 180, 120, 8);
    graphics.strokeRoundedRect(0, 0, 180, 120, 8);
    graphics.generateTexture('available-staff-card', 180, 120);
    
    // Textura de panel de detalles
    graphics.clear();
    graphics.fillStyle(0x2c1810);
    graphics.lineStyle(3, 0xffd700);
    graphics.fillRoundedRect(0, 0, 350, 450, 15);
    graphics.strokeRoundedRect(0, 0, 350, 450, 15);
    graphics.generateTexture('staff-detail-panel', 350, 450);
    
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
      'Gestión de Personal',
      {
        fontSize: '32px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    title.setOrigin(0.5, 0.5);
    title.setDepth(1);
    
    // Información de la zona seleccionada
    if (this.selectedZone) {
      const zoneInfo = this.add.text(
        this.cameras.main.centerX,
        80,
        `Zona: ${this.getZoneDisplayName(this.selectedZone.type)}`,
        {
          fontSize: '18px',
          fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
          color: '#d4c4a8'
        }
      );
      zoneInfo.setOrigin(0.5, 0.5);
      zoneInfo.setDepth(1);
      
      this.uiElements.zoneInfo = zoneInfo;
    }
    
    this.uiElements.title = title;
  }

  private createStaffList(): void {
    const staff = this.gameStateManager.getStaff();
    const startX = 50;
    const startY = 150;
    const spacing = 200;
    const cols = 4;
    
    // Limpiar personal existente
    this.staffCards.forEach(card => card.destroy());
    this.staffCards = [];
    
    // Filtrar personal según el modo
    let displayStaff = staff;
    if (this.selectedZone) {
      displayStaff = staff.filter(s => 
        this.selectedZone!.assignedStaff.includes(s.id) || s.assignedZone === null
      );
    }
    
    displayStaff.forEach((member, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      const x = startX + col * spacing;
      const y = startY + row * 140;
      
      const staffCard = this.createStaffCard(member, x, y);
      this.staffCards.push(staffCard);
    });
    
    // Mostrar personal disponible para contratar si estamos en modo hire
    if (this.mode === 'hire') {
      this.createAvailableStaffList();
    }
  }

  private createAvailableStaffList(): void {
    const availableStaff = this.generateAvailableStaff();
    const startX = 50;
    const startY = 350;
    const spacing = 200;
    const cols = 4;
    
    // Limpiar personal disponible existente
    this.availableStaffCards.forEach(card => card.destroy());
    this.availableStaffCards = [];
    
    // Título para personal disponible
    const availableTitle = this.add.text(
      this.cameras.main.centerX,
      320,
      'Personal Disponible para Contratar',
      {
        fontSize: '20px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#90ee90',
        fontStyle: 'bold'
      }
    );
    availableTitle.setOrigin(0.5, 0.5);
    availableTitle.setDepth(1);
    
    availableStaff.forEach((member, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      const x = startX + col * spacing;
      const y = startY + row * 140;
      
      const staffCard = this.createAvailableStaffCard(member, x, y);
      this.availableStaffCards.push(staffCard);
    });
  }

  private createStaffCard(staff: Staff, x: number, y: number): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    
    const cardBg = this.add.image(0, 0, 'staff-card');
    cardBg.setInteractive();
    cardBg.on('pointerdown', () => this.showStaffDetails(staff));
    
    // Nombre del personal
    const staffName = this.add.text(
      0,
      -40,
      staff.name,
      {
        fontSize: '14px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    staffName.setOrigin(0.5, 0.5);
    
    // Tipo de personal
    const staffType = this.add.text(
      0,
      -20,
      this.getStaffTypeDisplayName(staff.type),
      {
        fontSize: '12px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#d4c4a8'
      }
    );
    staffType.setOrigin(0.5, 0.5);
    
    // Nivel y experiencia
    const level = this.add.text(
      0,
      0,
      `Nivel ${staff.level} (${staff.experience}/${staff.level * 100} XP)`,
      {
        fontSize: '10px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#87ceeb'
      }
    );
    level.setOrigin(0.5, 0.5);
    
    // Estado de asignación
    const assignment = staff.assignedZone ? 'Asignado' : 'Disponible';
    const assignmentColor = staff.assignedZone ? '#ff6b35' : '#90ee90';
    const assignmentText = this.add.text(
      0,
      20,
      assignment,
      {
        fontSize: '10px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: assignmentColor
      }
    );
    assignmentText.setOrigin(0.5, 0.5);
    
    // Salario
    const salary = this.add.text(
      0,
      35,
      `Salario: ${staff.salary}g/día`,
      {
        fontSize: '9px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#ffd700'
      }
    );
    salary.setOrigin(0.5, 0.5);
    
    container.add([cardBg, staffName, staffType, level, assignmentText, salary]);
    container.setDepth(1);
    
    return container;
  }

  private createAvailableStaffCard(staff: Staff, x: number, y: number): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    
    const cardBg = this.add.image(0, 0, 'available-staff-card');
    cardBg.setInteractive();
    cardBg.on('pointerdown', () => this.hireStaff(staff));
    
    // Nombre del personal
    const staffName = this.add.text(
      0,
      -40,
      staff.name,
      {
        fontSize: '14px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    staffName.setOrigin(0.5, 0.5);
    
    // Tipo de personal
    const staffType = this.add.text(
      0,
      -20,
      this.getStaffTypeDisplayName(staff.type),
      {
        fontSize: '12px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#d4c4a8'
      }
    );
    staffType.setOrigin(0.5, 0.5);
    
    // Nivel
    const level = this.add.text(
      0,
      0,
      `Nivel ${staff.level}`,
      {
        fontSize: '12px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#87ceeb'
      }
    );
    level.setOrigin(0.5, 0.5);
    
    // Costo de contratación
    const hireCost = staff.salary * 10; // 10 días de salario como costo inicial
    const cost = this.add.text(
      0,
      20,
      `Costo: ${hireCost}g`,
      {
        fontSize: '12px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#ffd700',
        fontStyle: 'bold'
      }
    );
    cost.setOrigin(0.5, 0.5);
    
    // Botón de contratar
    const hireButton = this.add.text(
      0,
      40,
      'CONTRATAR',
      {
        fontSize: '10px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#ffffff',
        backgroundColor: '#228b22',
        padding: { x: 8, y: 4 }
      }
    );
    hireButton.setOrigin(0.5, 0.5);
    
    container.add([cardBg, staffName, staffType, level, cost, hireButton]);
    container.setDepth(1);
    
    return container;
  }

  private createDetailPanel(): void {
    this.detailPanel = this.add.container(this.cameras.main.width - 200, this.cameras.main.centerY);
    
    const panelBg = this.add.image(0, 0, 'staff-detail-panel');
    
    const panelTitle = this.add.text(
      0,
      -200,
      'Detalles del Personal',
      {
        fontSize: '18px',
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

  private createHirePanel(): void {
    this.hirePanel = this.add.container(this.cameras.main.width - 200, this.cameras.main.centerY);
    
    const panelBg = this.add.image(0, 0, 'staff-detail-panel');
    
    const panelTitle = this.add.text(
      0,
      -200,
      'Contratar Personal',
      {
        fontSize: '18px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    panelTitle.setOrigin(0.5, 0.5);
    
    this.hirePanel.add([panelBg, panelTitle]);
    this.hirePanel.setVisible(false);
    this.hirePanel.setDepth(2);
  }

  private createModeButtons(): void {
    const buttonY = 110;
    const buttonSpacing = 150;
    const startX = this.cameras.main.centerX - buttonSpacing;
    
    const modes = [
      { text: 'Gestionar', mode: 'manage' as const },
      { text: 'Contratar', mode: 'hire' as const },
      { text: 'Asignar', mode: 'assign' as const }
    ];
    
    modes.forEach((modeData, index) => {
      const x = startX + index * buttonSpacing;
      const isActive = this.mode === modeData.mode;
      
      const button = this.createButton(
        x,
        buttonY,
        modeData.text,
        () => this.switchMode(modeData.mode),
        { 
          width: 120, 
          height: 35, 
          fontSize: '14px',
          color: isActive ? 0x228b22 : 0x5a3f2a
        }
      );
      
      this.uiElements[`${modeData.mode}Button`] = button;
    });
  }

  private showStaffDetails(staff: Staff): void {
    this.selectedStaff = staff;
    this.hirePanel.setVisible(false);
    
    // Limpiar contenido anterior
    this.detailPanel.removeAll(true);
    
    const panelBg = this.add.image(0, 0, 'staff-detail-panel');
    
    // Título
    const title = this.add.text(
      0,
      -200,
      staff.name,
      {
        fontSize: '18px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    title.setOrigin(0.5, 0.5);
    
    // Información detallada
    const details = [
      `Tipo: ${this.getStaffTypeDisplayName(staff.type)}`,
      `Nivel: ${staff.level}`,
      `Experiencia: ${staff.experience}/${staff.level * 100}`,
      `Salario: ${staff.salary} oro/día`,
      `Eficiencia: ${(staff.efficiency * 100).toFixed(0)}%`,
      `Estado: ${staff.assignedZone ? 'Asignado' : 'Disponible'}`,
      `Especialidades: ${staff.skills.join(', ')}`
    ];
    
    details.forEach((detail, index) => {
      const detailText = this.add.text(
        0,
        -150 + index * 25,
        detail,
        {
          fontSize: '12px',
          fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
          color: '#d4c4a8'
        }
      );
      detailText.setOrigin(0.5, 0.5);
      this.detailPanel.add(detailText);
    });
    
    // Botones de acción
    let buttonY = 50;
    
    if (!staff.assignedZone && this.selectedZone) {
      const assignButton = this.createButton(
        0,
        buttonY,
        'Asignar a Zona',
        () => this.assignStaffToZone(staff, this.selectedZone!),
        { width: 180, height: 35, fontSize: '12px' }
      );
      this.detailPanel.add(assignButton);
      buttonY += 45;
    }
    
    if (staff.assignedZone) {
      const unassignButton = this.createButton(
        0,
        buttonY,
        'Desasignar',
        () => this.unassignStaff(staff),
        { width: 180, height: 35, fontSize: '12px' }
      );
      this.detailPanel.add(unassignButton);
      buttonY += 45;
    }
    
    const trainButton = this.createButton(
      0,
      buttonY,
      'Entrenar (+100 XP)',
      () => this.trainStaff(staff),
      { width: 180, height: 35, fontSize: '12px' }
    );
    this.detailPanel.add(trainButton);
    buttonY += 45;
    
    const fireButton = this.createButton(
      0,
      buttonY,
      'Despedir',
      () => this.fireStaff(staff),
      { width: 180, height: 35, fontSize: '12px', color: 0x8b0000 }
    );
    this.detailPanel.add(fireButton);
    buttonY += 45;
    
    const closeButton = this.createButton(
      0,
      buttonY,
      'Cerrar',
      () => this.hideDetailPanel(),
      { width: 150, height: 30, fontSize: '11px' }
    );
    this.detailPanel.add(closeButton);
    
    this.detailPanel.add([panelBg, title]);
    this.detailPanel.setVisible(true);
  }

  private showHirePanel(): void {
    this.detailPanel.setVisible(false);
    this.hirePanel.setVisible(true);
    this.createStaffList();
  }

  private hideDetailPanel(): void {
    this.detailPanel.setVisible(false);
    this.selectedStaff = null;
  }

  private switchMode(newMode: 'hire' | 'manage' | 'assign'): void {
    this.mode = newMode;
    this.hideDetailPanel();
    this.hirePanel.setVisible(false);
    
    // Actualizar botones
    Object.keys(this.uiElements).forEach(key => {
      if (key.endsWith('Button')) {
        const button = this.uiElements[key] as Phaser.GameObjects.Container;
        const rect = button.list[0] as Phaser.GameObjects.Rectangle;
        const mode = key.replace('Button', '');
        rect.setFillStyle(this.mode === mode ? 0x228b22 : 0x5a3f2a);
      }
    });
    
    this.createStaffList();
    
    if (newMode === 'hire') {
      this.showHirePanel();
    }
  }

  private hireStaff(staff: Staff): void {
    const hireCost = staff.salary * 10;
    const resources = this.gameStateManager.getResources();
    
    if (resources.gold >= hireCost) {
      this.gameStateManager.spendResources({ gold: hireCost });
      this.gameStateManager.hireStaff(staff);
      
      this.showMessage(`¡${staff.name} ha sido contratado!`);
      this.createStaffList();
    } else {
      this.showMessage('No tienes suficiente oro para contratar este personal.');
    }
  }

  private assignStaffToZone(staff: Staff, zone: Zone): void {
    const success = this.gameStateManager.assignStaffToZone(staff.id, zone.id);
    
    if (success) {
      this.showMessage(`${staff.name} ha sido asignado a ${this.getZoneDisplayName(zone.type)}.`);
      this.createStaffList();
      this.hideDetailPanel();
    } else {
      this.showMessage('No se pudo asignar el personal a esta zona.');
    }
  }

  private unassignStaff(staff: Staff): void {
    this.gameStateManager.unassignStaff(staff.id);
    this.showMessage(`${staff.name} ha sido desasignado.`);
    this.createStaffList();
    this.hideDetailPanel();
  }

  private trainStaff(staff: Staff): void {
    const trainingCost = staff.level * 50;
    const resources = this.gameStateManager.getResources();
    
    if (resources.gold >= trainingCost) {
      this.gameStateManager.spendResources({ gold: trainingCost });
      this.gameStateManager.trainStaff(staff.id, 100);
      
      this.showMessage(`${staff.name} ha sido entrenado (+100 XP).`);
      
      // Actualizar detalles si el panel está abierto
      if (this.selectedStaff && this.selectedStaff.id === staff.id) {
        const updatedStaff = this.gameStateManager.getStaff().find(s => s.id === staff.id);
        if (updatedStaff) {
          this.showStaffDetails(updatedStaff);
        }
      }
    } else {
      this.showMessage(`No tienes suficiente oro (${trainingCost}g) para entrenar a ${staff.name}.`);
    }
  }

  private fireStaff(staff: Staff): void {
    this.gameStateManager.fireStaff(staff.id);
    this.showMessage(`${staff.name} ha sido despedido.`);
    this.createStaffList();
    this.hideDetailPanel();
  }

  private createNavigationButtons(): void {
    const backButton = this.createButton(
      100,
      this.cameras.main.height - 50,
      'Volver',
      () => {
        if (this.selectedZone) {
          this.scene.start(GAME_CONSTANTS.SCENES.ZONES, { selectedZone: this.selectedZone });
        } else {
          this.scene.start(GAME_CONSTANTS.SCENES.FORTRESS);
        }
      },
      { width: 120, height: 40, fontSize: '14px' }
    );
    
    this.uiElements.backButton = backButton;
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
      const newColor = color === 0x5a3f2a ? 0x6b4c35 : color + 0x111111;
      button.setFillStyle(newColor);
    });
    button.on('pointerout', () => button.setFillStyle(color));
    button.on('pointerdown', callback);
    
    container.add([button, buttonText]);
    container.setDepth(3);
    
    return container;
  }

  private generateAvailableStaff(): Staff[] {
    const staffTypes: StaffType[] = ['alchemist', 'blacksmith', 'craftsman', 'merchant', 'guard', 'trainer'];
    const names = [
      'Aldric el Sabio', 'Mira Forjahierro', 'Gareth Manoshábiles',
      'Elena Comerciante', 'Thorin Guardián', 'Lyra Entrenadora',
      'Bran el Alquimista', 'Vera Martillo', 'Felix Artesano'
    ];
    
    return Array.from({ length: 6 }, (_, index) => {
      const type = staffTypes[index % staffTypes.length];
      const level = Math.floor(Math.random() * 3) + 1;
      
      const cost = level * 50 + Math.floor(Math.random() * 100);
      return {
        id: `available_${index}`,
        name: names[index] || `Trabajador ${index + 1}`,
        type,
        level,
        experience: 0,
        efficiency: 0.7 + Math.random() * 0.3,
        cost,
        salary: level * 10 + Math.floor(Math.random() * 20),
        skills: this.getSkillsForType(type).map(skill => ({ name: skill, level: 1, bonus: 0.1 })),
        assignedZone: null
      };
    });
  }

  private getSkillsForType(type: StaffType): string[] {
    const skillSets = {
      alchemist: ['Pociones', 'Hierbas', 'Transmutación'],
      blacksmith: ['Forja', 'Reparación', 'Armas'],
      craftsman: ['Carpintería', 'Herramientas', 'Construcción'],
      merchant: ['Negociación', 'Comercio', 'Evaluación'],
      guard: ['Combate', 'Defensa', 'Vigilancia'],
      trainer: ['Enseñanza', 'Combate', 'Liderazgo']
    };
    return skillSets[type] || [];
  }

  private getStaffTypeDisplayName(type: StaffType): string {
    const names = {
      alchemist: 'Alquimista',
      blacksmith: 'Herrero',
      craftsman: 'Artesano',
      merchant: 'Comerciante',
      guard: 'Guardia',
      trainer: 'Entrenador'
    };
    return names[type];
  }

  private getZoneDisplayName(type: Zone['type']): string {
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