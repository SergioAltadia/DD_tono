import Phaser from 'phaser';
import { GAME_CONSTANTS } from '../GameConfig';
import GameStateManager from '../GameStateManager';

export default class SettingsScene extends Phaser.Scene {
  private gameStateManager!: GameStateManager;
  private uiElements: { [key: string]: Phaser.GameObjects.GameObject } = {};

  constructor() {
    super({ key: GAME_CONSTANTS.SCENES.SETTINGS });
  }

  init() {
    this.gameStateManager = GameStateManager.getInstance();
  }

  create() {
    // Fondo
    this.add.rectangle(
      this.cameras.main.centerX,
      this.cameras.main.centerY,
      this.cameras.main.width,
      this.cameras.main.height,
      0x2c3e50
    );

    // Título
    this.add.text(
      this.cameras.main.centerX,
      100,
      'Configuraciones',
      {
        fontSize: '32px',
        color: '#ecf0f1',
        fontFamily: 'Arial'
      }
    ).setOrigin(0.5);

    // Panel de configuraciones
    const settingsPanel = this.add.rectangle(
      this.cameras.main.centerX,
      this.cameras.main.centerY,
      600,
      400,
      0x34495e
    ).setStrokeStyle(2, 0xecf0f1);

    // Configuración de sonido
    const soundLabel = this.add.text(
      this.cameras.main.centerX - 250,
      this.cameras.main.centerY - 150,
      'Sonido:',
      {
        fontSize: '20px',
        color: '#ecf0f1',
        fontFamily: 'Arial'
      }
    );

    const soundToggle = this.add.rectangle(
      this.cameras.main.centerX + 100,
      this.cameras.main.centerY - 150,
      100,
      40,
      this.gameStateManager.getGameSettings().soundEnabled ? 0x27ae60 : 0xe74c3c
    ).setInteractive();

    const soundText = this.add.text(
      this.cameras.main.centerX + 100,
      this.cameras.main.centerY - 150,
      this.gameStateManager.getGameSettings().soundEnabled ? 'ON' : 'OFF',
      {
        fontSize: '16px',
        color: '#ffffff',
        fontFamily: 'Arial'
      }
    ).setOrigin(0.5);

    soundToggle.on('pointerdown', () => {
      const settings = this.gameStateManager.getGameSettings();
      settings.soundEnabled = !settings.soundEnabled;
      this.gameStateManager.updateGameSettings(settings);
      
      soundToggle.setFillStyle(settings.soundEnabled ? 0x27ae60 : 0xe74c3c);
      soundText.setText(settings.soundEnabled ? 'ON' : 'OFF');
    });

    // Configuración de música
    const musicLabel = this.add.text(
      this.cameras.main.centerX - 250,
      this.cameras.main.centerY - 100,
      'Música:',
      {
        fontSize: '20px',
        color: '#ecf0f1',
        fontFamily: 'Arial'
      }
    );

    const musicToggle = this.add.rectangle(
      this.cameras.main.centerX + 100,
      this.cameras.main.centerY - 100,
      100,
      40,
      this.gameStateManager.getGameSettings().musicEnabled ? 0x27ae60 : 0xe74c3c
    ).setInteractive();

    const musicText = this.add.text(
      this.cameras.main.centerX + 100,
      this.cameras.main.centerY - 100,
      this.gameStateManager.getGameSettings().musicEnabled ? 'ON' : 'OFF',
      {
        fontSize: '16px',
        color: '#ffffff',
        fontFamily: 'Arial'
      }
    ).setOrigin(0.5);

    musicToggle.on('pointerdown', () => {
      const settings = this.gameStateManager.getGameSettings();
      settings.musicEnabled = !settings.musicEnabled;
      this.gameStateManager.updateGameSettings(settings);
      
      musicToggle.setFillStyle(settings.musicEnabled ? 0x27ae60 : 0xe74c3c);
      musicText.setText(settings.musicEnabled ? 'ON' : 'OFF');
    });

    // Configuración de dificultad
    const difficultyLabel = this.add.text(
      this.cameras.main.centerX - 250,
      this.cameras.main.centerY - 50,
      'Dificultad:',
      {
        fontSize: '20px',
        color: '#ecf0f1',
        fontFamily: 'Arial'
      }
    );

    const difficultyText = this.add.text(
      this.cameras.main.centerX + 100,
      this.cameras.main.centerY - 50,
      this.gameStateManager.getGameSettings().difficulty.toUpperCase(),
      {
        fontSize: '16px',
        color: '#f39c12',
        fontFamily: 'Arial'
      }
    ).setOrigin(0.5).setInteractive();

    difficultyText.on('pointerdown', () => {
      const settings = this.gameStateManager.getGameSettings();
      const difficulties = ['easy', 'normal', 'hard'];
      const currentIndex = difficulties.indexOf(settings.difficulty);
      const nextIndex = (currentIndex + 1) % difficulties.length;
      settings.difficulty = difficulties[nextIndex] as 'easy' | 'normal' | 'hard';
      this.gameStateManager.updateGameSettings(settings);
      
      difficultyText.setText(settings.difficulty.toUpperCase());
    });

    // Botón de guardar y salir
    const saveButton = this.add.rectangle(
      this.cameras.main.centerX - 100,
      this.cameras.main.centerY + 100,
      150,
      50,
      0x27ae60
    ).setInteractive();

    this.add.text(
      this.cameras.main.centerX - 100,
      this.cameras.main.centerY + 100,
      'Guardar',
      {
        fontSize: '18px',
        color: '#ffffff',
        fontFamily: 'Arial'
      }
    ).setOrigin(0.5);

    saveButton.on('pointerdown', () => {
      this.gameStateManager.saveGame();
      this.scene.start(GAME_CONSTANTS.SCENES.FORTRESS);
    });

    // Botón de volver
    const backButton = this.add.rectangle(
      this.cameras.main.centerX + 100,
      this.cameras.main.centerY + 100,
      150,
      50,
      0x95a5a6
    ).setInteractive();

    this.add.text(
      this.cameras.main.centerX + 100,
      this.cameras.main.centerY + 100,
      'Volver',
      {
        fontSize: '18px',
        color: '#ffffff',
        fontFamily: 'Arial'
      }
    ).setOrigin(0.5);

    backButton.on('pointerdown', () => {
      this.scene.start(GAME_CONSTANTS.SCENES.FORTRESS);
    });
  }
}