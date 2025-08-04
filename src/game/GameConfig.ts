// Fortress D&D Manager - Phaser Game Configuration
// Configuración principal del motor de juego

import Phaser from 'phaser';
import FortressScene from './scenes/FortressScene';
import ZonesScene from './scenes/ZonesScene';
import StaffScene from './scenes/StaffScene';
import MapScene from './scenes/MapScene';
import TradeScene from './scenes/TradeScene';
import CombatScene from './scenes/CombatScene';
import InventoryScene from './scenes/InventoryScene';
import SettingsScene from './scenes/SettingsScene';
import UIScene from './scenes/UIScene';

// Configuración del juego
export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 1200,
  height: 800,
  parent: 'game-container',
  backgroundColor: '#2c1810',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    min: {
      width: 800,
      height: 600
    },
    max: {
      width: 1920,
      height: 1080
    }
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false
    }
  },
  scene: [
    FortressScene,
    ZonesScene,
    StaffScene,
    MapScene,
    TradeScene,
    CombatScene,
    InventoryScene,
    SettingsScene,
    UIScene
  ],
  render: {
    antialias: true,
    pixelArt: false,
    roundPixels: false
  },
  input: {
    mouse: true,
    touch: true,
    smoothFactor: 0.2
  },
  audio: {
    disableWebAudio: false
  }
};

// Constantes del juego
export const GAME_CONSTANTS = {
  SCENES: {
    FORTRESS: 'FortressScene',
    ZONES: 'ZonesScene',
    STAFF: 'StaffScene',
    MAP: 'MapScene',
    TRADE: 'TradeScene',
    COMBAT: 'CombatScene',
    INVENTORY: 'InventoryScene',
    SETTINGS: 'SettingsScene',
    UI: 'UIScene'
  },
  COLORS: {
    PRIMARY: {
      BROWN: 0x8B4513,
      GOLD: 0xDAA520
    },
    SECONDARY: {
      FOREST_GREEN: 0x228B22,
      STEEL_BLUE: 0x4682B4
    },
    UI: {
      BACKGROUND: 0x2c1810,
      PANEL: 0x3d2817,
      BUTTON: 0x5a3f2a,
      BUTTON_HOVER: 0x6b4a32,
      TEXT: 0xf4e4bc,
      TEXT_SECONDARY: 0xd4c4a8
    }
  },
  FONTS: {
    PRIMARY: 'Georgia, serif',
    SECONDARY: 'Arial, sans-serif'
  },
  CARD_DIMENSIONS: {
    WIDTH: 120,
    HEIGHT: 180,
    SCALE: 0.8
  },
  ZONE_DIMENSIONS: {
    WIDTH: 200,
    HEIGHT: 150
  },
  ANIMATION_DURATION: {
    FAST: 200,
    NORMAL: 400,
    SLOW: 800
  }
};

// Utilidades de configuración
export class GameConfigUtils {
  static getResponsiveScale(baseWidth: number, baseHeight: number): number {
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    
    const scaleX = screenWidth / baseWidth;
    const scaleY = screenHeight / baseHeight;
    
    return Math.min(scaleX, scaleY, 1);
  }
  
  static isMobile(): boolean {
    return window.innerWidth <= 768;
  }
  
  static isTablet(): boolean {
    return window.innerWidth > 768 && window.innerWidth <= 1024;
  }
  
  static isDesktop(): boolean {
    return window.innerWidth > 1024;
  }
  
  static getUIScale(): number {
    if (this.isMobile()) return 0.7;
    if (this.isTablet()) return 0.85;
    return 1.0;
  }
}

export default gameConfig;