// Fortress D&D Manager - Main Game Class
// Inicialización y configuración principal del juego

import Phaser from 'phaser';
import { gameConfig } from './GameConfig';
import GameStateManager from './GameStateManager';
import FortressScene from './scenes/FortressScene';
import CombatScene from './scenes/CombatScene';
import ZonesScene from './scenes/ZonesScene';
import StaffScene from './scenes/StaffScene';
import MapScene from './scenes/MapScene';
import TradeScene from './scenes/TradeScene';
import InventoryScene from './scenes/InventoryScene';
import SettingsScene from './scenes/SettingsScene';
import UIScene from './scenes/UIScene';

export default class Game {
  private game: Phaser.Game | null = null;
  private gameStateManager: GameStateManager;
  private autoSaveInterval: number | null = null;
  private readonly AUTO_SAVE_INTERVAL = 30000; // 30 segundos

  constructor() {
    this.gameStateManager = GameStateManager.getInstance();
  }

  /**
   * Inicializa el juego
   */
  public init(containerId: string = 'game-container'): void {
    try {
      console.log('🚀 Iniciando inicialización del juego...');
      
      // Configurar el contenedor del juego
      const container = document.getElementById(containerId);
      if (!container) {
        throw new Error(`No se encontró el contenedor con ID: ${containerId}`);
      }
      console.log('✅ Contenedor encontrado:', containerId);

      // Configuración del juego con el contenedor
      const config = {
        ...gameConfig,
        parent: containerId,
        scene: [
          FortressScene,
          CombatScene,
          ZonesScene,
          StaffScene,
          MapScene,
          TradeScene,
          InventoryScene,
          SettingsScene,
          UIScene
        ]
      };
      console.log('✅ Configuración del juego preparada');

      // Crear la instancia del juego
      console.log('🎮 Creando instancia de Phaser...');
      this.game = new Phaser.Game(config);
      console.log('✅ Instancia de Phaser creada');

      // Esperar a que Phaser esté completamente inicializado
      this.game.events.once('ready', () => {
        console.log('🚀 Phaser está listo, iniciando FortressScene...');
        
        // Forzar el inicio de la primera escena
        if (this.game && this.game.scene) {
          this.game.scene.start('FortressScene');
          console.log('✅ FortressScene iniciada');
          
          // Emitir evento personalizado para notificar que el juego está listo
          setTimeout(() => {
            window.dispatchEvent(new CustomEvent('gameReady'));
            console.log('📢 Evento gameReady emitido');
          }, 100);
        }
      });
      
      // También escuchar el evento boot como respaldo
      this.game.events.once('boot', () => {
        console.log('🚀 Phaser boot completado');
      });

      // Configurar eventos del juego
      console.log('🔧 Configurando eventos del juego...');
      this.setupGameEvents();
      console.log('✅ Eventos configurados');

      // Inicializar el estado del juego
      console.log('💾 Inicializando estado del juego...');
      this.initializeGameState();
      console.log('✅ Estado del juego inicializado');

      // Configurar guardado automático
      console.log('⏰ Configurando guardado automático...');
      this.setupAutoSave();
      console.log('✅ Guardado automático configurado');

      console.log('🎮 Fortress D&D Manager iniciado correctamente');
    } catch (error) {
      console.error('❌ Error al inicializar el juego:', error);
      throw error;
    }
  }

  /**
   * Destruye el juego y limpia recursos
   */
  public destroy(): void {
    try {
      // Detener guardado automático
      this.stopAutoSave();

      // Guardar estado final
      this.saveGame();

      // Destruir la instancia del juego
      if (this.game) {
        this.game.destroy(true);
        this.game = null;
      }

      console.log('🎮 Juego destruido correctamente');
    } catch (error) {
      console.error('❌ Error al destruir el juego:', error);
    }
  }

  /**
   * Pausa el juego
   */
  public pause(): void {
    if (this.game) {
      // Pausar todas las escenas activas
      const scenes = this.game.scene.getScenes(true);
      scenes.forEach(scene => {
        this.game!.scene.pause(scene.scene.key);
      });
      this.stopAutoSave();
      console.log('⏸️ Juego pausado');
    }
  }

  /**
   * Reanuda el juego
   */
  public resume(): void {
    if (this.game) {
      // Reanudar todas las escenas pausadas
      const scenes = this.game.scene.getScenes(false);
      scenes.forEach(scene => {
        if (this.game!.scene.isPaused(scene.scene.key)) {
          this.game!.scene.resume(scene.scene.key);
        }
      });
      this.setupAutoSave();
      console.log('▶️ Juego reanudado');
    }
  }

  /**
   * Guarda el estado actual del juego
   */
  public saveGame(): boolean {
    try {
      this.gameStateManager.saveGame();
      console.log('💾 Juego guardado correctamente');
      this.showSaveNotification();
      return true;
    } catch (error) {
      console.error('❌ Error al guardar el juego:', error);
      return false;
    }
  }

  /**
   * Carga el estado del juego
   */
  public loadGame(): boolean {
    try {
      const success = this.gameStateManager.loadGame();
      if (success) {
        console.log('📁 Juego cargado correctamente');
        this.refreshAllScenes();
      } else {
        console.warn('⚠️ No se pudo cargar el juego');
      }
      return success;
    } catch (error) {
      console.error('❌ Error al cargar el juego:', error);
      return false;
    }
  }

  /**
   * Reinicia el juego con datos por defecto
   */
  public newGame(): void {
    try {
      this.gameStateManager.resetToDefault();
      this.refreshAllScenes();
      console.log('🆕 Nuevo juego iniciado');
    } catch (error) {
      console.error('❌ Error al iniciar nuevo juego:', error);
    }
  }

  /**
   * Obtiene estadísticas del juego
   */
  public getGameStats(): any {
    try {
      const fortress = this.gameStateManager.getFortress();
      const resources = this.gameStateManager.getResources();
      const zones = this.gameStateManager.getZones();
      const staff = this.gameStateManager.getStaff();
      
      return {
        fortress: {
          name: fortress?.name || 'Sin nombre',
          level: fortress?.level || 1,
          reputation: fortress?.reputation || 0
        },
        resources: {
          gold: resources?.gold || 0,
          wood: resources?.materials?.wood || 0,
          stone: resources?.materials?.stone || 0,
          iron: resources?.materials?.iron || 0,
          herbs: resources?.materials?.herbs || 0
        },
        zones: {
          total: zones?.length || 0,
          built: zones?.filter(z => z.isBuilt).length || 0
        },
        staff: {
          total: staff?.length || 0,
          assigned: staff?.filter(s => s.assignedZone).length || 0
        },
        gameRunning: this.isRunning(),
        lastSaved: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error al obtener estadísticas del juego:', error);
      return {
        fortress: { name: 'Error', level: 0, reputation: 0 },
        resources: { gold: 0, wood: 0, stone: 0, iron: 0, herbs: 0 },
        zones: { total: 0, built: 0 },
        staff: { total: 0, assigned: 0 },
        gameRunning: false,
        lastSaved: new Date().toISOString(),
        error: 'Error al cargar estadísticas'
      };
    }
  }

  /**
   * Verifica si el juego está ejecutándose
   */
  public isRunning(): boolean {
    const gameExists = this.game !== null;
    const isBooted = this.game?.isBooted || false;
    const hasScenes = this.game?.scene && Object.keys(this.game.scene.scenes).length > 0;
    const isRunning = gameExists && isBooted;
    
    console.log('🔍 Game.isRunning():', {
      gameExists,
      isBooted,
      hasScenes,
      sceneCount: this.game?.scene ? Object.keys(this.game.scene.scenes).length : 0,
      result: isRunning
    });
    
    return isRunning;
  }

  /**
   * Obtiene la instancia del juego Phaser
   */
  public getGameInstance(): Phaser.Game | null {
    return this.game;
  }

  /**
   * Configura eventos del juego
   */
  private setupGameEvents(): void {
    if (!this.game) {
      console.warn('⚠️ No hay instancia de juego para configurar eventos');
      return;
    }

    console.log('🔧 Configurando eventos de Phaser...');

    // Evento cuando el juego está listo
    this.game.events.on('ready', () => {
      console.log('🎮 Evento: Juego listo');
    });

    // Evento cuando el juego se inicia
    this.game.events.on('boot', () => {
      console.log('🚀 Evento: Juego iniciado (boot)');
    });

    // Evento cuando el juego pierde el foco
    this.game.events.on('blur', () => {
      this.saveGame();
      console.log('👁️ Evento: Juego perdió el foco - Guardado automático');
    });

    // Evento cuando el juego recupera el foco
    this.game.events.on('focus', () => {
      console.log('👁️ Evento: Juego recuperó el foco');
    });

    // Evento antes de cerrar la ventana
    window.addEventListener('beforeunload', () => {
      this.saveGame();
    });

    // Evento de visibilidad de la página
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.saveGame();
      }
    });

    console.log('✅ Eventos de Phaser configurados');
  }

  /**
   * Inicializa el estado del juego
   */
  private initializeGameState(): void {
    try {
      console.log('💾 Iniciando inicialización del estado del juego...');
      
      // Intentar cargar juego guardado
      console.log('📁 Intentando cargar juego guardado...');
      const loaded = this.loadGame();
      
      if (!loaded) {
        // Si no hay guardado, inicializar con datos por defecto
        console.log('📝 No hay guardado previo, inicializando nuevo juego con datos por defecto');
        this.gameStateManager.resetToDefault();
        console.log('✅ Datos por defecto establecidos');
      } else {
        console.log('✅ Juego cargado desde guardado previo');
      }

      // Verificar integridad de los datos
      console.log('🔍 Validando integridad del estado del juego...');
      this.validateGameState();
      console.log('✅ Estado del juego validado correctamente');
    } catch (error) {
      console.error('❌ Error al inicializar estado del juego:', error);
      // En caso de error, usar datos por defecto
      console.log('🔄 Usando datos por defecto debido al error');
      this.gameStateManager.resetToDefault();
    }
  }

  /**
   * Configura el guardado automático
   */
  private setupAutoSave(): void {
    this.stopAutoSave(); // Detener cualquier guardado automático previo
    
    this.autoSaveInterval = window.setInterval(() => {
      this.saveGame();
    }, this.AUTO_SAVE_INTERVAL);

    console.log(`⏰ Guardado automático configurado cada ${this.AUTO_SAVE_INTERVAL / 1000} segundos`);
  }

  /**
   * Detiene el guardado automático
   */
  private stopAutoSave(): void {
    if (this.autoSaveInterval) {
      clearInterval(this.autoSaveInterval);
      this.autoSaveInterval = null;
      console.log('⏰ Guardado automático detenido');
    }
  }

  /**
   * Refresca todas las escenas activas
   */
  private refreshAllScenes(): void {
    if (!this.game) return;

    // Obtener todas las escenas activas
    const activeScenes = this.game.scene.getScenes(true);
    
    activeScenes.forEach(scene => {
      // Emitir evento de actualización de datos
      scene.events.emit('gameStateUpdated');
    });
  }

  /**
   * Valida la integridad del estado del juego
   */
  private validateGameState(): void {
    const fortress = this.gameStateManager.getFortress();
    const resources = this.gameStateManager.getResources();
    
    // Validaciones básicas
    if (!fortress || !fortress.name) {
      throw new Error('Estado de fortaleza inválido');
    }
    
    if (!resources || typeof resources.gold !== 'number') {
      throw new Error('Estado de recursos inválido');
    }
    
    console.log('✅ Estado del juego validado correctamente');
  }

  /**
   * Muestra notificación de guardado
   */
  private showSaveNotification(): void {
    if (!this.game) return;

    // Buscar escena activa para mostrar notificación
    const activeScene = this.game.scene.getScenes(true)[0];
    if (activeScene && typeof (activeScene as any).showMessage === 'function') {
      (activeScene as any).showMessage('Juego guardado');
    }
  }

  /**
   * Exporta los datos del juego para respaldo
   */
  public exportGameData(): string {
    try {
      const gameData = this.gameStateManager.exportData();
      return JSON.stringify(gameData, null, 2);
    } catch (error) {
      console.error('❌ Error al exportar datos del juego:', error);
      return '';
    }
  }

  /**
   * Importa datos del juego desde respaldo
   */
  public importGameData(jsonData: string): boolean {
    try {
      const gameData = JSON.parse(jsonData);
      const success = this.gameStateManager.importData(gameData);
      
      if (success) {
        this.refreshAllScenes();
        console.log('📥 Datos del juego importados correctamente');
      }
      
      return success;
    } catch (error) {
      console.error('❌ Error al importar datos del juego:', error);
      return false;
    }
  }



  /**
   * Obtiene información de depuración
   */
  public getDebugInfo(): any {
    return {
      isRunning: this.isRunning(),
      autoSaveActive: this.autoSaveInterval !== null,
      gameStats: this.getGameStats(),
      phaserVersion: Phaser.VERSION,
      timestamp: new Date().toISOString()
    };
  }
}

// Exportar instancia singleton del juego
export const gameInstance = new Game();