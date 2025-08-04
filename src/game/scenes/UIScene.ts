import Phaser from 'phaser';
import { GAME_CONSTANTS } from '../GameConfig';
import GameStateManager from '../GameStateManager';

export default class UIScene extends Phaser.Scene {
  private gameStateManager!: GameStateManager;
  private uiElements: { [key: string]: Phaser.GameObjects.GameObject } = {};
  private resourcesText!: Phaser.GameObjects.Text;
  private notificationText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: GAME_CONSTANTS.SCENES.UI });
  }

  init() {
    this.gameStateManager = GameStateManager.getInstance();
  }

  create() {
    // Panel superior para recursos
    const topPanel = this.add.rectangle(
      this.cameras.main.centerX,
      30,
      this.cameras.main.width,
      60,
      0x2c3e50,
      0.9
    );

    // Mostrar recursos
    this.createResourceDisplay();

    // Panel de notificaciones
    this.notificationText = this.add.text(
      this.cameras.main.centerX,
      this.cameras.main.height - 50,
      '',
      {
        fontSize: '16px',
        color: '#f39c12',
        fontFamily: 'Arial',
        backgroundColor: '#2c3e50',
        padding: { x: 10, y: 5 }
      }
    ).setOrigin(0.5).setVisible(false);

    // Escuchar eventos del juego
    this.setupEventListeners();

    // Actualizar UI cada segundo
    this.time.addEvent({
      delay: 1000,
      callback: this.updateUI,
      callbackScope: this,
      loop: true
    });
  }

  private createResourceDisplay(): void {
    const resources = this.gameStateManager.getResources();
    
    // Oro
    this.add.text(50, 30, '💰', { fontSize: '20px' }).setOrigin(0.5);
    const goldText = this.add.text(80, 30, resources.gold.toString(), {
      fontSize: '16px',
      color: '#f1c40f',
      fontFamily: 'Arial'
    }).setOrigin(0, 0.5);

    // Madera
    this.add.text(180, 30, '🪵', { fontSize: '20px' }).setOrigin(0.5);
    const woodText = this.add.text(210, 30, resources.materials.wood.toString(), {
      fontSize: '16px',
      color: '#8b4513',
      fontFamily: 'Arial'
    }).setOrigin(0, 0.5);

    // Piedra
    this.add.text(310, 30, '🪨', { fontSize: '20px' }).setOrigin(0.5);
    const stoneText = this.add.text(340, 30, resources.materials.stone.toString(), {
      fontSize: '16px',
      color: '#95a5a6',
      fontFamily: 'Arial'
    }).setOrigin(0, 0.5);

    // Hierro
    this.add.text(440, 30, '⚔️', { fontSize: '20px' }).setOrigin(0.5);
    const ironText = this.add.text(470, 30, resources.materials.iron.toString(), {
      fontSize: '16px',
      color: '#7f8c8d',
      fontFamily: 'Arial'
    }).setOrigin(0, 0.5);

    // Hierbas
    this.add.text(570, 30, '🌿', { fontSize: '20px' }).setOrigin(0.5);
    const herbsText = this.add.text(600, 30, resources.materials.herbs.toString(), {
      fontSize: '16px',
      color: '#27ae60',
      fontFamily: 'Arial'
    }).setOrigin(0, 0.5);

    // Guardar referencias para actualizar
    this.uiElements.goldText = goldText;
    this.uiElements.woodText = woodText;
    this.uiElements.stoneText = stoneText;
    this.uiElements.ironText = ironText;
    this.uiElements.herbsText = herbsText;
  }

  private setupEventListeners(): void {
    // Escuchar cambios en recursos
    this.gameStateManager.on('resources:updated', () => {
      this.updateResourceDisplay();
    });

    // Escuchar notificaciones
    this.gameStateManager.on('notification', (data: { message: string }) => {
      this.showNotification(data.message);
    });

    // Escuchar eventos de construcción
    this.gameStateManager.on('zone:built', (data: { zone: any }) => {
      this.showNotification(`¡Zona ${data.zone.name} construida!`);
    });

    // Escuchar eventos de personal
    this.gameStateManager.on('staff:hired', (data: { staff: any }) => {
      this.showNotification(`¡${data.staff.name} contratado!`);
    });
  }

  private updateUI(): void {
    this.updateResourceDisplay();
  }

  private updateResourceDisplay(): void {
    const resources = this.gameStateManager.getResources();
    
    if (this.uiElements.goldText) {
      (this.uiElements.goldText as Phaser.GameObjects.Text).setText(resources.gold.toString());
    }
    if (this.uiElements.woodText) {
      (this.uiElements.woodText as Phaser.GameObjects.Text).setText(resources.materials.wood.toString());
    }
    if (this.uiElements.stoneText) {
      (this.uiElements.stoneText as Phaser.GameObjects.Text).setText(resources.materials.stone.toString());
    }
    if (this.uiElements.ironText) {
      (this.uiElements.ironText as Phaser.GameObjects.Text).setText(resources.materials.iron.toString());
    }
    if (this.uiElements.herbsText) {
      (this.uiElements.herbsText as Phaser.GameObjects.Text).setText(resources.materials.herbs.toString());
    }
  }

  private showNotification(message: string): void {
    this.notificationText.setText(message);
    this.notificationText.setVisible(true);

    // Ocultar después de 3 segundos
    this.time.delayedCall(3000, () => {
      this.notificationText.setVisible(false);
    });
  }

  public hideUI(): void {
    this.scene.setVisible(false);
  }

  public showUI(): void {
    this.scene.setVisible(true);
  }
}