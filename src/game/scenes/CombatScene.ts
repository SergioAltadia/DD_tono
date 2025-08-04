// Fortress D&D Manager - Combat Scene
// Sistema de combate por cartas estilo D&D

import Phaser from 'phaser';
import GameStateManager from '../GameStateManager';
import { GAME_CONSTANTS, GameConfigUtils } from '../GameConfig';
import { Card, CombatState, Enemy, CombatAction } from '../../types/game';

export default class CombatScene extends Phaser.Scene {
  private gameStateManager!: GameStateManager;
  private combatState!: CombatState;
  private handCards: Phaser.GameObjects.Container[] = [];
  private playedCards: Phaser.GameObjects.Container[] = [];
  private enemyContainer!: Phaser.GameObjects.Container;
  private playerStatsContainer!: Phaser.GameObjects.Container;
  private uiElements: { [key: string]: Phaser.GameObjects.GameObject } = {};
  private actionButtons: Phaser.GameObjects.Container[] = [];
  private combatLog: string[] = [];
  private logText!: Phaser.GameObjects.Text;
  private turnPhase: 'draw' | 'play' | 'resolve' | 'enemy' = 'draw';
  private selectedCards: Card[] = [];
  private maxCardsInHand = 7;
  private cardsPerTurn = 2;

  constructor() {
    super({ key: GAME_CONSTANTS.SCENES.COMBAT });
  }

  init(data: { enemy?: Enemy } = {}): void {
    // Inicializar estado de combate
    this.initializeCombat(data.enemy);
  }

  preload(): void {
    this.createCombatTextures();
  }

  create(): void {
    this.gameStateManager = GameStateManager.getInstance();
    
    // Crear interfaz de combate
    this.createBackground();
    this.createEnemyArea();
    this.createPlayerArea();
    this.createHandArea();
    this.createActionButtons();
    this.createCombatLog();
    this.createTurnIndicator();
    
    // Iniciar combate
    this.startCombat();
  }

  private createCombatTextures(): void {
    const graphics = this.add.graphics();
    
    // Textura de carta
    graphics.fillStyle(0xf4e4bc);
    graphics.lineStyle(2, 0x8b4513);
    graphics.fillRoundedRect(0, 0, 120, 160, 8);
    graphics.strokeRoundedRect(0, 0, 120, 160, 8);
    graphics.generateTexture('card', 120, 160);
    
    // Textura de carta seleccionada
    graphics.clear();
    graphics.fillStyle(0xffd700);
    graphics.lineStyle(3, 0xff6b35);
    graphics.fillRoundedRect(0, 0, 120, 160, 8);
    graphics.strokeRoundedRect(0, 0, 120, 160, 8);
    graphics.generateTexture('card-selected', 120, 160);
    
    // Textura de enemigo
    graphics.clear();
    graphics.fillStyle(0x8b0000);
    graphics.lineStyle(3, 0x000000);
    graphics.fillRoundedRect(0, 0, 200, 250, 12);
    graphics.strokeRoundedRect(0, 0, 200, 250, 12);
    graphics.generateTexture('enemy', 200, 250);
    
    // Textura de botón de acción
    graphics.clear();
    graphics.fillStyle(0x4a4a4a);
    graphics.lineStyle(2, 0xffd700);
    graphics.fillRoundedRect(0, 0, 150, 40, 6);
    graphics.strokeRoundedRect(0, 0, 150, 40, 6);
    graphics.generateTexture('action-button', 150, 40);
    
    graphics.destroy();
  }

  private initializeCombat(enemy?: Enemy): void {
    // Obtener enemigo aleatorio si no se proporciona
    const selectedEnemy = enemy || this.getRandomEnemy();
    
    // Obtener mazo del jugador
    const playerDeck = this.gameStateManager.getCombatDeck();
    
    // Inicializar estado de combate
    this.combatState = {
      playerHealth: 100,
      enemyHealth: selectedEnemy.health,
      player: {
        health: 100,
        maxHealth: 100,
        mana: 10,
        maxMana: 10,
        armor: 0,
        effects: []
      },
      enemy: selectedEnemy,
      playerDeck: [...playerDeck.cards],
      playerHand: [],
      playerGraveyard: [],
      enemyDeck: [],
      timeModifier: 1,
      turn: 'player',
      isPlayerTurn: true,
      combatEnded: false,
      winner: undefined
    };
    
    this.selectedCards = [];
    this.combatLog = [];
  }

  private createBackground(): void {
    // Fondo de combate
    const bg = this.add.rectangle(
      this.cameras.main.centerX,
      this.cameras.main.centerY,
      this.cameras.main.width,
      this.cameras.main.height,
      0x2c1810
    );
    bg.setDepth(-10);
    
    // Línea divisoria
    const divider = this.add.rectangle(
      this.cameras.main.centerX,
      this.cameras.main.height * 0.6,
      this.cameras.main.width,
      4,
      0x8b4513
    );
    divider.setDepth(-5);
  }

  private createEnemyArea(): void {
    const enemyY = this.cameras.main.height * 0.25;
    
    this.enemyContainer = this.add.container(this.cameras.main.centerX, enemyY);
    
    // Imagen del enemigo
    const enemyImage = this.add.image(0, 0, 'enemy');
    
    // Nombre del enemigo
    const enemyName = this.add.text(
      0,
      -150,
      this.combatState.enemy.name,
      {
        fontSize: '24px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#ff6b35',
        fontStyle: 'bold'
      }
    );
    enemyName.setOrigin(0.5, 0.5);
    
    // Vida del enemigo
    const enemyHealth = this.add.text(
      0,
      100,
      `Vida: ${this.combatState.enemy.health}/${this.combatState.enemy.maxHealth}`,
      {
        fontSize: '18px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#f4e4bc'
      }
    );
    enemyHealth.setOrigin(0.5, 0.5);
    
    // Barra de vida del enemigo
    const healthBarBg = this.add.rectangle(0, 120, 180, 20, 0x8b0000);
    const healthBarFill = this.add.rectangle(
      -90 + (180 * this.combatState.enemy.health / this.combatState.enemy.maxHealth) / 2,
      120,
      180 * this.combatState.enemy.health / this.combatState.enemy.maxHealth,
      16,
      0xff0000
    );
    
    this.enemyContainer.add([enemyImage, enemyName, enemyHealth, healthBarBg, healthBarFill]);
    this.enemyContainer.setDepth(1);
    
    // Guardar referencias para actualizar
    this.uiElements.enemyHealth = enemyHealth;
    this.uiElements.enemyHealthBar = healthBarFill;
  }

  private createPlayerArea(): void {
    const playerY = this.cameras.main.height * 0.75;
    
    this.playerStatsContainer = this.add.container(100, playerY);
    
    // Panel de estadísticas del jugador
    const statsPanel = this.add.rectangle(0, 0, 180, 120, 0x4a4a4a);
    statsPanel.setStrokeStyle(2, 0xffd700);
    
    // Vida del jugador
    const playerHealth = this.add.text(
      0,
      -40,
      `Vida: ${this.combatState.player.health}/${this.combatState.player.maxHealth}`,
      {
        fontSize: '14px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#f4e4bc'
      }
    );
    playerHealth.setOrigin(0.5, 0.5);
    
    // Maná del jugador
    const playerMana = this.add.text(
      0,
      -20,
      `Maná: ${this.combatState.player.mana}/${this.combatState.player.maxMana}`,
      {
        fontSize: '14px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#87ceeb'
      }
    );
    playerMana.setOrigin(0.5, 0.5);
    
    // Armadura del jugador
    const playerArmor = this.add.text(
      0,
      0,
      `Armadura: ${this.combatState.player.armor}`,
      {
        fontSize: '14px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#c0c0c0'
      }
    );
    playerArmor.setOrigin(0.5, 0.5);
    
    // Turno actual
    const turnInfo = this.add.text(
      0,
      20,
      `Turno: ${this.combatState.turn}`,
      {
        fontSize: '14px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#f4e4bc'
      }
    );
    turnInfo.setOrigin(0.5, 0.5);
    
    this.playerStatsContainer.add([statsPanel, playerHealth, playerMana, playerArmor, turnInfo]);
    this.playerStatsContainer.setDepth(1);
    
    // Guardar referencias
    this.uiElements.playerHealth = playerHealth;
    this.uiElements.playerMana = playerMana;
    this.uiElements.playerArmor = playerArmor;
    this.uiElements.turnInfo = turnInfo;
  }

  private createHandArea(): void {
    // El área de la mano se actualizará dinámicamente
    this.updateHandDisplay();
  }

  private createActionButtons(): void {
    const buttonY = this.cameras.main.height - 50;
    const buttonSpacing = 160;
    const startX = this.cameras.main.centerX - buttonSpacing;
    
    const actions = [
      { text: 'Jugar Cartas', action: () => this.playSelectedCards() },
      { text: 'Terminar Turno', action: () => this.endPlayerTurn() },
      { text: 'Huir', action: () => this.fleeCombat() }
    ];
    
    actions.forEach((action, index) => {
      const x = startX + index * buttonSpacing;
      const button = this.createActionButton(x, buttonY, action.text, action.action);
      this.actionButtons.push(button);
    });
  }

  private createActionButton(
    x: number,
    y: number,
    text: string,
    callback: () => void
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    
    const button = this.add.image(0, 0, 'action-button');
    button.setInteractive();
    
    const buttonText = this.add.text(
      0,
      0,
      text,
      {
        fontSize: '14px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#f4e4bc'
      }
    );
    buttonText.setOrigin(0.5, 0.5);
    
    button.on('pointerover', () => button.setTint(0xcccccc));
    button.on('pointerout', () => button.clearTint());
    button.on('pointerdown', callback);
    
    container.add([button, buttonText]);
    container.setDepth(3);
    
    return container;
  }

  private createCombatLog(): void {
    const logX = this.cameras.main.width - 200;
    const logY = this.cameras.main.height * 0.4;
    
    // Panel del log
    const logPanel = this.add.rectangle(logX, logY, 350, 300, 0x1a1a1a);
    logPanel.setStrokeStyle(2, 0x8b4513);
    logPanel.setDepth(1);
    
    // Título del log
    const logTitle = this.add.text(
      logX,
      logY - 130,
      'Registro de Combate',
      {
        fontSize: '16px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#f4e4bc',
        fontStyle: 'bold'
      }
    );
    logTitle.setOrigin(0.5, 0.5);
    logTitle.setDepth(2);
    
    // Texto del log
    this.logText = this.add.text(
      logX - 160,
      logY - 100,
      '',
      {
        fontSize: '12px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#d4c4a8',
        wordWrap: { width: 320 }
      }
    );
    this.logText.setOrigin(0, 0);
    this.logText.setDepth(2);
    
    this.uiElements.logPanel = logPanel;
    this.uiElements.logTitle = logTitle;
  }

  private createTurnIndicator(): void {
    const indicator = this.add.text(
      this.cameras.main.centerX,
      50,
      'Tu Turno',
      {
        fontSize: '20px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#00ff00',
        fontStyle: 'bold'
      }
    );
    indicator.setOrigin(0.5, 0.5);
    indicator.setDepth(2);
    
    this.uiElements.turnIndicator = indicator;
  }

  private startCombat(): void {
    this.addToCombatLog(`¡Combate iniciado contra ${this.combatState.enemy.name}!`);
    this.drawCards(5); // Mano inicial
    this.turnPhase = 'play';
  }

  private drawCards(count: number): void {
    for (let i = 0; i < count && this.combatState.playerDeck.length > 0; i++) {
      if (this.combatState.playerHand.length < this.maxCardsInHand) {
        const card = this.combatState.playerDeck.pop()!;
        this.combatState.playerHand.push(card);
      }
    }
    this.updateHandDisplay();
    this.addToCombatLog(`Robaste ${count} carta(s).`);
  }

  private updateHandDisplay(): void {
    // Limpiar cartas existentes
    this.handCards.forEach(card => card.destroy());
    this.handCards = [];
    
    const handY = this.cameras.main.height - 120;
    const cardSpacing = 130;
    const startX = this.cameras.main.centerX - (this.combatState.playerHand.length - 1) * cardSpacing / 2;
    
    this.combatState.playerHand.forEach((card, index) => {
      const x = startX + index * cardSpacing;
      const cardContainer = this.createCardDisplay(card, x, handY, index);
      this.handCards.push(cardContainer);
    });
  }

  private createCardDisplay(
    card: Card,
    x: number,
    y: number,
    index: number
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    
    // Determinar si la carta está seleccionada
    const isSelected = this.selectedCards.includes(card);
    const cardImage = this.add.image(0, 0, isSelected ? 'card-selected' : 'card');
    cardImage.setInteractive();
    
    // Nombre de la carta
    const cardName = this.add.text(
      0,
      -60,
      card.name,
      {
        fontSize: '12px',
        fontFamily: GAME_CONSTANTS.FONTS.PRIMARY,
        color: '#000000',
        fontStyle: 'bold',
        wordWrap: { width: 100 }
      }
    );
    cardName.setOrigin(0.5, 0.5);
    
    // Costo de maná
    const manaCost = this.add.text(
      -45,
      -70,
      card.cost.toString(),
      {
        fontSize: '14px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#0066cc',
        fontStyle: 'bold'
      }
    );
    manaCost.setOrigin(0.5, 0.5);
    
    // Tipo de carta
    const cardType = this.add.text(
      0,
      -30,
      this.getCardTypeText(card.type),
      {
        fontSize: '10px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#666666'
      }
    );
    cardType.setOrigin(0.5, 0.5);
    
    // Descripción
    const description = this.add.text(
      0,
      10,
      card.description,
      {
        fontSize: '9px',
        fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
        color: '#333333',
        wordWrap: { width: 100 }
      }
    );
    description.setOrigin(0.5, 0.5);
    
    // Daño/Curación (si aplica)
    if (card.damage > 0) {
      const damage = this.add.text(
        35,
        60,
        card.damage.toString(),
        {
          fontSize: '16px',
          fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
          color: '#ff0000',
          fontStyle: 'bold'
        }
      );
      damage.setOrigin(0.5, 0.5);
      container.add(damage);
    }
    
    if (card.healing > 0) {
      const healing = this.add.text(
        -35,
        60,
        `+${card.healing}`,
        {
          fontSize: '16px',
          fontFamily: GAME_CONSTANTS.FONTS.SECONDARY,
          color: '#00ff00',
          fontStyle: 'bold'
        }
      );
      healing.setOrigin(0.5, 0.5);
      container.add(healing);
    }
    
    // Eventos de interacción
    cardImage.on('pointerdown', () => this.toggleCardSelection(card, index));
    cardImage.on('pointerover', () => {
      if (!isSelected) {
        cardImage.setTint(0xcccccc);
      }
    });
    cardImage.on('pointerout', () => {
      if (!isSelected) {
        cardImage.clearTint();
      }
    });
    
    container.add([cardImage, cardName, manaCost, cardType, description]);
    container.setDepth(2);
    
    return container;
  }

  private toggleCardSelection(card: Card, index: number): void {
    const selectedIndex = this.selectedCards.indexOf(card);
    
    if (selectedIndex > -1) {
      // Deseleccionar carta
      this.selectedCards.splice(selectedIndex, 1);
    } else {
      // Seleccionar carta (máximo 3 cartas por turno)
      if (this.selectedCards.length < 3) {
        this.selectedCards.push(card);
      }
    }
    
    this.updateHandDisplay();
  }

  private playSelectedCards(): void {
    if (this.selectedCards.length === 0) {
      this.addToCombatLog('No has seleccionado ninguna carta.');
      return;
    }
    
    // Verificar si el jugador tiene suficiente maná
    const totalManaCost = this.selectedCards.reduce((total, card) => total + card.cost, 0);
    if (totalManaCost > this.combatState.player.mana) {
      this.addToCombatLog('No tienes suficiente maná para jugar estas cartas.');
      return;
    }
    
    // Ejecutar efectos de las cartas
    this.selectedCards.forEach(card => {
      this.executeCardEffect(card);
      
      // Remover carta de la mano y añadir al cementerio
      const handIndex = this.combatState.playerHand.indexOf(card);
      if (handIndex > -1) {
        this.combatState.playerHand.splice(handIndex, 1);
        this.combatState.playerGraveyard.push(card);
      }
    });
    
    // Gastar maná
    this.combatState.player.mana -= totalManaCost;
    
    // Limpiar selección
    this.selectedCards = [];
    
    // Actualizar interfaz
    this.updateHandDisplay();
    this.updatePlayerStats();
    this.updateEnemyStats();
    
    // Verificar si el combate ha terminado
    if (this.checkCombatEnd()) {
      return;
    }
  }

  private executeCardEffect(card: Card): void {
    this.addToCombatLog(`Jugaste: ${card.name}`);
    
    switch (card.type) {
      case 'attack':
        this.dealDamageToEnemy(card.damage);
        break;
      case 'defense':
        this.combatState.player.armor += card.armorGain || 0;
        this.addToCombatLog(`Ganaste ${card.armorGain} de armadura.`);
        break;
      case 'healing':
        this.healPlayer(card.healing);
        break;
      case 'spell':
        this.executeSpellEffect(card);
        break;
    }
  }

  private executeSpellEffect(card: Card): void {
    // Efectos específicos de hechizos
    if (card.effect) {
      const effect = card.effect;
      switch (effect.type) {
        case 'damage':
          this.dealDamageToEnemy(effect.value);
          break;
        case 'healing':
          this.healPlayer(effect.value);
          break;
        case 'mana':
          this.combatState.player.mana = Math.min(
            this.combatState.player.maxMana,
            this.combatState.player.mana + effect.value
          );
          this.addToCombatLog(`Recuperaste ${effect.value} de maná.`);
          break;
      }
    }
  }

  private dealDamageToEnemy(damage: number): void {
    this.combatState.enemy.health = Math.max(0, this.combatState.enemy.health - damage);
    this.addToCombatLog(`Infligiste ${damage} de daño a ${this.combatState.enemy.name}.`);
  }

  private healPlayer(healing: number): void {
    const actualHealing = Math.min(
      healing,
      this.combatState.player.maxHealth - this.combatState.player.health
    );
    this.combatState.player.health += actualHealing;
    this.addToCombatLog(`Te curaste ${actualHealing} puntos de vida.`);
  }

  private endPlayerTurn(): void {
    this.addToCombatLog('Terminaste tu turno.');
    
    // Robar cartas
    this.drawCards(this.cardsPerTurn);
    
    // Recuperar maná
    this.combatState.player.mana = Math.min(
      this.combatState.player.maxMana,
      this.combatState.player.mana + 2
    );
    
    // Turno del enemigo
    this.enemyTurn();
  }

  private enemyTurn(): void {
    this.combatState.isPlayerTurn = false;
    this.updateTurnIndicator();
    
    // Simular acción del enemigo
    this.time.delayedCall(1000, () => {
      this.executeEnemyAction();
      
      // Verificar si el combate ha terminado
      if (!this.checkCombatEnd()) {
        // Siguiente turno
        this.combatState.turn = this.combatState.turn === 'player' ? 'enemy' : 'player';
        this.combatState.isPlayerTurn = true;
        this.updateTurnIndicator();
        this.updatePlayerStats();
      }
    });
  }

  private executeEnemyAction(): void {
    const enemy = this.combatState.enemy;
    const action = this.selectEnemyAction();
    
    switch (action.type) {
      case 'attack':
        const damage = Math.max(0, action.value - this.combatState.player.armor);
        this.combatState.player.health = Math.max(0, this.combatState.player.health - damage);
        this.combatState.player.armor = Math.max(0, this.combatState.player.armor - action.value);
        this.addToCombatLog(`${enemy.name} te atacó por ${damage} de daño.`);
        break;
      case 'heal':
        const healing = Math.min(action.value, enemy.maxHealth - enemy.health);
        enemy.health += healing;
        this.addToCombatLog(`${enemy.name} se curó ${healing} puntos de vida.`);
        break;
      case 'special':
        this.addToCombatLog(`${enemy.name} usó ${action.name}!`);
        // Implementar efectos especiales específicos
        break;
    }
    
    this.updatePlayerStats();
    this.updateEnemyStats();
  }

  private selectEnemyAction(): CombatAction {
    const enemy = this.combatState.enemy;
    
    // Lógica simple de IA: atacar la mayoría del tiempo
    if (Math.random() < 0.8) {
      return {
        type: 'attack',
        name: 'Ataque',
        value: enemy.damage
      };
    } else if (enemy.health < enemy.maxHealth * 0.3 && Math.random() < 0.5) {
      return {
        type: 'heal',
        name: 'Curación',
        value: 15
      };
    } else {
      return {
        type: 'special',
        name: 'Habilidad Especial',
        value: enemy.damage + 5
      };
    }
  }

  private checkCombatEnd(): boolean {
    if (this.combatState.enemy.health <= 0) {
      this.endCombat('player');
      return true;
    } else if (this.combatState.player.health <= 0) {
      this.endCombat('enemy');
      return true;
    }
    return false;
  }

  private endCombat(winner: 'player' | 'enemy'): void {
    this.combatState.combatEnded = true;
    this.combatState.winner = winner;
    
    if (winner === 'player') {
      this.addToCombatLog(`¡Victoria! Derrotaste a ${this.combatState.enemy.name}!`);
      this.giveRewards();
    } else {
      this.addToCombatLog('Derrota... Has sido derrotado.');
    }
    
    // Mostrar botón para continuar
    this.time.delayedCall(2000, () => {
      this.showCombatEndOptions();
    });
  }

  private giveRewards(): void {
    const enemy = this.combatState.enemy;
    let goldReward = 0;
    let expReward = 0;
    
    enemy.rewards.forEach(reward => {
      if (reward.type === 'gold') {
        goldReward += reward.amount;
      } else if (reward.type === 'experience') {
        expReward += reward.amount;
      }
    });
    
    // Añadir oro
    this.gameStateManager.addResources({ gold: goldReward });
    
    this.addToCombatLog(`Recompensas: ${goldReward} oro, ${expReward} experiencia.`);
  }

  private showCombatEndOptions(): void {
    const continueButton = this.createActionButton(
      this.cameras.main.centerX,
      this.cameras.main.height - 100,
      'Continuar',
      () => this.scene.start(GAME_CONSTANTS.SCENES.FORTRESS)
    );
    
    this.actionButtons.push(continueButton);
  }

  private fleeCombat(): void {
    this.addToCombatLog('Huiste del combate.');
    this.time.delayedCall(1000, () => {
      this.scene.start(GAME_CONSTANTS.SCENES.FORTRESS);
    });
  }

  private updatePlayerStats(): void {
    const player = this.combatState.player;
    
    if (this.uiElements.playerHealth) {
      (this.uiElements.playerHealth as Phaser.GameObjects.Text).setText(
        `Vida: ${player.health}/${player.maxHealth}`
      );
    }
    
    if (this.uiElements.playerMana) {
      (this.uiElements.playerMana as Phaser.GameObjects.Text).setText(
        `Maná: ${player.mana}/${player.maxMana}`
      );
    }
    
    if (this.uiElements.playerArmor) {
      (this.uiElements.playerArmor as Phaser.GameObjects.Text).setText(
        `Armadura: ${player.armor}`
      );
    }
    
    if (this.uiElements.turnInfo) {
      (this.uiElements.turnInfo as Phaser.GameObjects.Text).setText(
        `Turno: ${this.combatState.turn}`
      );
    }
  }

  private updateEnemyStats(): void {
    const enemy = this.combatState.enemy;
    
    if (this.uiElements.enemyHealth) {
      (this.uiElements.enemyHealth as Phaser.GameObjects.Text).setText(
        `Vida: ${enemy.health}/${enemy.maxHealth}`
      );
    }
    
    if (this.uiElements.enemyHealthBar) {
      const healthPercentage = enemy.health / enemy.maxHealth;
      const bar = this.uiElements.enemyHealthBar as Phaser.GameObjects.Rectangle;
      bar.width = 180 * healthPercentage;
      bar.x = -90 + (180 * healthPercentage) / 2;
    }
  }

  private updateTurnIndicator(): void {
    if (this.uiElements.turnIndicator) {
      const indicator = this.uiElements.turnIndicator as Phaser.GameObjects.Text;
      if (this.combatState.isPlayerTurn) {
        indicator.setText('Tu Turno');
        indicator.setColor('#00ff00');
      } else {
        indicator.setText('Turno del Enemigo');
        indicator.setColor('#ff0000');
      }
    }
  }

  private addToCombatLog(message: string): void {
    this.combatLog.push(message);
    
    // Mantener solo los últimos 10 mensajes
    if (this.combatLog.length > 10) {
      this.combatLog.shift();
    }
    
    // Actualizar texto del log
    if (this.logText) {
      this.logText.setText(this.combatLog.join('\n'));
    }
  }

  private getCardTypeText(type: Card['type']): string {
    const types = {
      attack: 'Ataque',
      defense: 'Defensa',
      healing: 'Curación',
      spell: 'Hechizo'
    };
    return types[type];
  }

  private getRandomEnemy(): Enemy {
    const enemies: Enemy[] = [
      {
        id: 'goblin',
        name: 'Goblin Guerrero',
        level: 1,
        health: 40,
        maxHealth: 40,
        damage: 8,
        armor: 2,
        abilities: ['Ataque Rápido'],
        description: 'Un goblin guerrero básico',
        deck: [],
        ai: { difficulty: 'easy', strategy: 'aggressive', cardPlayProbability: 0.8, preferredCardTypes: ['attack'] },
        rewards: [
          { type: 'gold', amount: 15 },
          { type: 'experience', amount: 25 }
        ]
      },
      {
        id: 'orc',
        name: 'Orco Berserker',
        level: 2,
        health: 60,
        maxHealth: 60,
        damage: 12,
        armor: 4,
        abilities: ['Furia'],
        description: 'Un orco berserker feroz',
        deck: [],
        ai: { difficulty: 'medium', strategy: 'balanced', cardPlayProbability: 0.7, preferredCardTypes: ['attack', 'defense'] },
        rewards: [
          { type: 'gold', amount: 25 },
          { type: 'experience', amount: 40 }
        ]
      }
    ];
    
    return enemies[Math.floor(Math.random() * enemies.length)];
  }
}