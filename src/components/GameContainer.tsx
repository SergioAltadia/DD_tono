// Fortress D&D Manager - Game Container Component
// Componente React que integra el juego Phaser con la interfaz

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { gameInstance } from '../game/Game';
import GameStateManager from '../game/GameStateManager';

interface GameContainerProps {
  className?: string;
}

const GameContainer: React.FC<GameContainerProps> = ({ className = '' }) => {
  const gameContainerRef = useRef<HTMLDivElement>(null);
  const [isGameLoaded, setIsGameLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [gameStats, setGameStats] = useState<any>(null);
  const [showControls, setShowControls] = useState(false);
  const gameStateManager = GameStateManager.getInstance();

  // Inicializar el juego
  const initializeGame = useCallback(async () => {
    try {
      console.log('🚀 GameContainer: Iniciando inicialización del juego...');
      setIsLoading(true);
      setError(null);

      if (!gameContainerRef.current) {
        throw new Error('Contenedor del juego no encontrado');
      }
      console.log('✅ GameContainer: Contenedor encontrado');

      // Configurar el ID del contenedor
      gameContainerRef.current.id = 'phaser-game-container';
      console.log('✅ GameContainer: ID del contenedor configurado');

      // Inicializar el juego
      console.log('🎮 GameContainer: Configurando contenedor...');
      console.log('🔍 gameContainerRef.current:', gameContainerRef.current);
      
      if (!gameContainerRef.current) {
        console.error('❌ GameContainer: gameContainerRef.current es null');
        throw new Error('Contenedor del juego no encontrado - gameContainerRef.current es null');
      }
      
      const containerId = 'phaser-game-container';
      gameContainerRef.current.id = containerId;
      
      console.log('🎮 GameContainer: Contenedor configurado con ID:', containerId);
      console.log('🎮 GameContainer: Elemento DOM:', gameContainerRef.current);
      
      // Verificar que el elemento esté en el DOM
      const element = document.getElementById(containerId);
      if (!element) {
        throw new Error(`Elemento con ID ${containerId} no encontrado en el DOM`);
      }
      
      console.log('🎮 GameContainer: Llamando a gameInstance.init()...');
      await new Promise<void>((resolve, reject) => {
        try {
          gameInstance.init(containerId);
          console.log('✅ GameContainer: gameInstance.init() llamado');
          
          // Esperar un momento para que el juego se inicialice
          console.log('⏳ GameContainer: Esperando inicialización...');
          let attempts = 0;
          const maxAttempts = 10;
          
          const checkGameStatus = () => {
            attempts++;
            console.log(`🔍 GameContainer: Verificando estado del juego (intento ${attempts}/${maxAttempts})`);
            
            if (gameInstance.isRunning()) {
              console.log('🎉 GameContainer: Juego iniciado correctamente');
              setIsGameLoaded(true);
              setGameStats(gameInstance.getGameStats());
              resolve();
            } else if (attempts >= maxAttempts) {
              console.error('❌ GameContainer: Tiempo de espera agotado');
              reject(new Error('El juego no se inició correctamente - tiempo de espera agotado'));
            } else {
              console.log('⏳ GameContainer: Juego aún no está listo, esperando...');
              setTimeout(checkGameStatus, 500);
            }
          };
          
          setTimeout(checkGameStatus, 500);
        } catch (err) {
          console.error('❌ GameContainer: Error en gameInstance.init():', err);
          reject(err);
        }
      });

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      console.error('❌ GameContainer: Error al inicializar el juego:', err);
      setError(errorMessage);
    } finally {
      console.log('🏁 GameContainer: Finalizando inicialización');
      setIsLoading(false);
    }
  }, []);

  // Limpiar el juego al desmontar
  const cleanupGame = useCallback(() => {
    try {
      if (gameInstance.isRunning()) {
        gameInstance.destroy();
      }
      setIsGameLoaded(false);
    } catch (err) {
      console.error('Error al limpiar el juego:', err);
    }
  }, []);

  // Manejar redimensionamiento de ventana
  const handleResize = useCallback(() => {
    if (gameInstance.isRunning()) {
      const game = gameInstance.getGameInstance();
      if (game && gameContainerRef.current) {
        const container = gameContainerRef.current;
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;
        
        // Redimensionar el canvas del juego
        game.scale.resize(containerWidth, containerHeight);
      }
    }
  }, []);

  // Actualizar estadísticas del juego
  const updateGameStats = useCallback(() => {
    if (gameInstance.isRunning()) {
      setGameStats(gameInstance.getGameStats());
    }
  }, []);

  // Efectos
  useEffect(() => {
    // Escuchar el evento personalizado de juego listo
    const handleGameReady = () => {
      console.log('🎉 GameContainer: Evento gameReady recibido');
      setIsGameLoaded(true);
      setIsLoading(false);
      setGameStats(gameInstance.getGameStats());
    };
    
    window.addEventListener('gameReady', handleGameReady);
    
    // Asegurar que el contenedor esté disponible antes de inicializar
    const timer = setTimeout(() => {
      if (gameContainerRef.current) {
        initializeGame();
      }
    }, 500); // Aumentar delay para asegurar que el DOM esté listo

    // Configurar eventos de ventana
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    // Actualizar estadísticas periódicamente
    const statsInterval = setInterval(updateGameStats, 5000);

    // Cleanup al desmontar
    return () => {
      clearTimeout(timer);
      window.removeEventListener('gameReady', handleGameReady);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      clearInterval(statsInterval);
      cleanupGame();
    };
  }, [initializeGame, handleResize, updateGameStats, cleanupGame]);

  // Funciones de control del juego
  const handleSaveGame = () => {
    const success = gameInstance.saveGame();
    if (success) {
      updateGameStats();
    }
  };

  const handleLoadGame = () => {
    const success = gameInstance.loadGame();
    if (success) {
      updateGameStats();
    }
  };

  const handleNewGame = () => {
    if (window.confirm('¿Estás seguro de que quieres iniciar un nuevo juego? Se perderá el progreso actual.')) {
      gameInstance.newGame();
      updateGameStats();
    }
  };

  const handleExportData = () => {
    const data = gameInstance.exportGameData();
    if (data) {
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `fortress-dnd-save-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        if (content) {
          const success = gameInstance.importGameData(content);
          if (success) {
            updateGameStats();
            alert('Datos importados correctamente');
          } else {
            alert('Error al importar los datos');
          }
        }
      };
      reader.readAsText(file);
    }
    // Limpiar el input
    event.target.value = '';
  };

  // Renderizado condicional
  if (isLoading) {
    return (
      <div className={`game-container loading ${className}`}>
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <h2>Cargando Fortress D&D Manager...</h2>
          <p>Preparando tu fortaleza</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`game-container error ${className}`}>
        <div className="error-screen">
          <h2>Error al cargar el juego</h2>
          <p>{error}</p>
          <button onClick={initializeGame} className="retry-button">
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`game-container ${className}`}>
      {/* Controles del juego */}
      <div className={`game-controls ${showControls ? 'visible' : ''}`}>
        <button 
          className="controls-toggle"
          onClick={() => setShowControls(!showControls)}
          title="Mostrar/Ocultar controles"
        >
          ⚙️
        </button>
        
        {showControls && (
          <div className="controls-panel">
            <div className="controls-section">
              <h3>Guardado</h3>
              <button onClick={handleSaveGame} className="control-button save">
                💾 Guardar
              </button>
              <button onClick={handleLoadGame} className="control-button load">
                📁 Cargar
              </button>
              <button onClick={handleNewGame} className="control-button new">
                🆕 Nuevo Juego
              </button>
            </div>
            
            <div className="controls-section">
              <h3>Datos</h3>
              <button onClick={handleExportData} className="control-button export">
                📤 Exportar
              </button>
              <label className="control-button import">
                📥 Importar
                <input 
                  type="file" 
                  accept=".json" 
                  onChange={handleImportData}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
            
            {gameStats && (
              <div className="controls-section stats">
                <h3>Estadísticas</h3>
                <div className="stats-grid">
                  <div className="stat-item">
                    <span className="stat-label">Fortaleza:</span>
                    <span className="stat-value">{gameStats.fortress?.name || 'N/A'}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Nivel:</span>
                    <span className="stat-value">{gameStats.fortress?.level || 0}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Oro:</span>
                    <span className="stat-value">{gameStats.resources?.gold || 0}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Zonas:</span>
                    <span className="stat-value">{gameStats.zones?.length || 0}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Personal:</span>
                    <span className="stat-value">{gameStats.staff?.length || 0}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Items:</span>
                    <span className="stat-value">{gameStats.inventory?.length || 0}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Contenedor del juego Phaser */}
      <div 
        ref={gameContainerRef}
        className="phaser-container"
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          overflow: 'hidden'
        }}
      />

      {/* Indicador de estado */}
      {isGameLoaded && (
        <div className="game-status">
          <span className="status-indicator online">🟢</span>
          <span className="status-text">Juego activo</span>
        </div>
      )}
    </div>
  );
};

export default GameContainer;