import React, { Suspense, lazy } from 'react';
import './styles/game.css';

// Lazy load GameContainer for better initial load performance
const GameContainer = lazy(() => import('./components/GameContainer'));

// Loading component
const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-900 to-stone-900">
    <div className="text-center">
      <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-amber-500 mb-4"></div>
      <h2 className="text-2xl font-bold text-amber-100">Cargando Fortress D&D Manager...</h2>
      <p className="text-amber-300 mt-2">Preparando tu fortaleza</p>
    </div>
  </div>
);

function App() {
  return (
    <div className="app">
      <Suspense fallback={<LoadingScreen />}>
        <GameContainer className="main-game" />
      </Suspense>
    </div>
  );
}

export default React.memo(App);
