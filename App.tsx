
import React, { useState, useCallback, useEffect } from 'react';
import GameCanvas from './components/GameCanvas';
import UIControls from './components/UIControls';
import { GameState, UserSettings } from './types';
import { COLORS } from './constants';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('MENU');
  const [level, setLevel] = useState(0);
  const [lives, setLives] = useState(4);
  const [score, setScore] = useState(0);
  const [controls, setControls] = useState({ steer: 0, pedal: 0 });
  const [settings, setSettings] = useState<UserSettings>({
    carColor: COLORS.CAR[0],
    catColor: COLORS.CAT[0],
    backgroundType: 'DARK'
  });

  const startGame = (startLevel: number = 0) => {
    setLevel(startLevel);
    setLives(4);
    setScore(startLevel * 1000);
    setGameState('PLAYING');
  };

  const handleCollision = useCallback(() => {
    setGameState('RESCUE');
    setLives(prev => prev - 1);
  }, []);

  const handleRescueComplete = useCallback(() => {
    if (lives <= 0) {
      setGameState('GAME_OVER');
    } else {
      setGameState('PLAYING');
    }
  }, [lives]);

  const handleWin = useCallback(() => {
    setScore(prev => prev + 500);
    if (level < 9) {
      setGameState('LEVEL_WIN');
    } else {
      setGameState('MENU'); // Finished all levels!
      alert("¡FELICIDADES! Has aparcado en todos los niveles.");
    }
  }, [level]);

  const nextLevel = () => {
    setLevel(prev => prev + 1);
    setGameState('PLAYING');
  };

  return (
    <div className="relative w-screen h-screen flex flex-col items-center justify-center bg-zinc-900 overflow-hidden">
      {/* Game Viewport */}
      <div className="relative w-[800px] h-[600px] bg-black overflow-hidden shadow-2xl">
        <GameCanvas 
          gameState={gameState} 
          level={level} 
          settings={settings}
          controls={controls}
          onCollision={handleCollision}
          onWin={handleWin}
          onRescueComplete={handleRescueComplete}
        />
        
        {/* HUD */}
        {(gameState === 'PLAYING' || gameState === 'RESCUE') && (
          <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none">
            <div className="bg-black/60 p-2 rounded border border-white/20 backdrop-blur-sm">
              <div className="text-white font-orbitron text-sm">LEVEL</div>
              <div className="text-yellow-400 font-bold text-2xl">{level + 1}</div>
            </div>
            <div className="bg-black/60 p-2 rounded border border-white/20 backdrop-blur-sm text-center min-w-[120px]">
              <div className="text-white font-orbitron text-sm">SCORE</div>
              <div className="text-white font-bold text-2xl">{score}</div>
            </div>
            <div className="bg-black/60 p-2 rounded border border-white/20 backdrop-blur-sm text-right">
              <div className="text-white font-orbitron text-sm">LIVES</div>
              <div className="flex gap-1 justify-end">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div 
                    key={i} 
                    className={`w-4 h-4 rounded-full border border-white/30 ${i < lives ? 'bg-red-500' : 'bg-gray-700'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Overlays */}
        {gameState === 'MENU' && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-8 z-50">
            <h1 className="text-7xl font-orbitron font-bold text-yellow-500 mb-2 italic tracking-tighter">DIDI CARS</h1>
            <p className="text-gray-400 mb-8 font-orbitron">THE F1 PARKING CHALLENGE</p>
            <button 
              onClick={() => startGame()}
              className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-4 px-12 rounded-full text-2xl mb-4 transition-transform hover:scale-105"
            >
              JUGAR AHORA
            </button>
            <button 
              onClick={() => setGameState('SETTINGS')}
              className="bg-white/10 hover:bg-white/20 text-white font-bold py-3 px-8 rounded-full transition-colors"
            >
              OPCIONES
            </button>
            <div className="mt-12 text-gray-500 text-sm">Maneja con cuidado. Cuidado con los gatos.</div>
          </div>
        )}

        {gameState === 'SETTINGS' && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center p-8 z-50">
            <h2 className="text-4xl font-orbitron text-white mb-8">CONFIGURACIÓN</h2>
            
            <div className="w-full max-w-md space-y-6">
              <div>
                <label className="text-gray-400 block mb-2 uppercase text-xs font-bold tracking-widest">Color del Coche</label>
                <div className="flex gap-2 flex-wrap">
                  {COLORS.CAR.map(c => (
                    <button 
                      key={c}
                      onClick={() => setSettings(s => ({ ...s, carColor: c }))}
                      className={`w-10 h-10 rounded-full border-2 ${settings.carColor === c ? 'border-white scale-110 shadow-lg' : 'border-transparent'}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-gray-400 block mb-2 uppercase text-xs font-bold tracking-widest">Color de los Gatos</label>
                <div className="flex gap-2">
                  {COLORS.CAT.map(c => (
                    <button 
                      key={c}
                      onClick={() => setSettings(s => ({ ...s, catColor: c }))}
                      className={`w-10 h-10 rounded-full border-2 ${settings.catColor === c ? 'border-white scale-110 shadow-lg' : 'border-transparent'}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-gray-400 block mb-2 uppercase text-xs font-bold tracking-widest">Tipo de Pista</label>
                <div className="flex gap-4">
                  {(['DARK', 'ASPHALT', 'SAND'] as const).map(bg => (
                    <button 
                      key={bg}
                      onClick={() => setSettings(s => ({ ...s, backgroundType: bg }))}
                      className={`flex-1 py-2 px-4 rounded border-2 font-bold ${settings.backgroundType === bg ? 'border-yellow-500 bg-yellow-500 text-black' : 'border-white/20 text-white hover:bg-white/5'}`}
                    >
                      {bg}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button 
              onClick={() => setGameState('MENU')}
              className="mt-12 bg-white text-black font-bold py-3 px-12 rounded-full hover:bg-gray-200 transition-colors"
            >
              VOLVER
            </button>
          </div>
        )}

        {gameState === 'GAME_OVER' && (
          <div className="absolute inset-0 bg-red-950/90 flex flex-col items-center justify-center p-8 z-50 text-center">
            <h2 className="text-7xl font-orbitron font-bold text-white mb-4">GAME OVER</h2>
            <p className="text-red-300 mb-8 max-w-md">¡Te has quedado sin vidas! Los gatos han ganado esta batalla.</p>
            <button 
              onClick={() => startGame(0)}
              className="bg-white text-black font-bold py-4 px-12 rounded-full text-xl hover:scale-105 transition-transform"
            >
              REINTENTAR DESDE NIVEL 1
            </button>
            <button 
              onClick={() => setGameState('MENU')}
              className="mt-4 text-white/60 hover:text-white transition-colors"
            >
              MENÚ PRINCIPAL
            </button>
          </div>
        )}

        {gameState === 'LEVEL_WIN' && (
          <div className="absolute inset-0 bg-green-950/90 flex flex-col items-center justify-center p-8 z-50 text-center">
            <h2 className="text-6xl font-orbitron font-bold text-white mb-4">¡NIVEL {level + 1} COMPLETADO!</h2>
            <div className="text-4xl font-bold text-yellow-400 mb-8">+500 PTS</div>
            <button 
              onClick={nextLevel}
              className="bg-white text-black font-bold py-4 px-12 rounded-full text-2xl hover:scale-105 transition-transform"
            >
              SIGUIENTE NIVEL
            </button>
          </div>
        )}

        {gameState === 'PLAYING' && (
          <UIControls onControlChange={(steer, pedal) => setControls({ steer, pedal })} />
        )}

        {gameState === 'RESCUE' && (
          <div className="absolute bottom-10 left-0 right-0 flex justify-center">
            <div className="bg-red-600 text-white font-bold py-2 px-8 rounded-full animate-pulse border-4 border-red-800 uppercase tracking-widest shadow-xl">
              ¡Rescate en curso!
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 text-white/20 font-orbitron pointer-events-none select-none">
        USE ARROWS OR ON-SCREEN CONTROLS
      </div>
    </div>
  );
};

export default App;
