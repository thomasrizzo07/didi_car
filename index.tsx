
import React, { useState, useCallback, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom/client';

// --- CONFIGURACIÓN Y CONSTANTES ---
type GameState = 'MENU' | 'PLAYING' | 'RESCUE' | 'GAME_OVER' | 'LEVEL_WIN' | 'SETTINGS';

const COLORS = {
  CAR: ['#e10600', '#00d2be', '#000000', '#ffeb33', '#ffffff', '#4b92db', '#ff8700'],
  CAT: ['#ffa500', '#808080', '#333333', '#ffffff', '#deb887'],
  BACKGROUNDS: {
    DARK: '#1a1a1a',
    ASPHALT: '#2c2c2c',
    SAND: '#d2b48c'
  }
};

const LEVELS = [
  { startPos: { x: 100, y: 300, rotation: 0 }, parkingZone: { x: 700, y: 300, width: 80, height: 140, rotation: 0 }, cats: [{ x: 400, y: 300 }] },
  { startPos: { x: 100, y: 150, rotation: 0 }, parkingZone: { x: 700, y: 450, width: 80, height: 140, rotation: Math.PI / 2 }, cats: [{ x: 300, y: 200 }, { x: 500, y: 400 }] },
  { startPos: { x: 100, y: 300, rotation: 0 }, parkingZone: { x: 400, y: 100, width: 80, height: 140, rotation: 0 }, cats: [{ x: 300, y: 300 }, { x: 500, y: 300, isMoving: true, startX: 450, endX: 650 }] },
  { startPos: { x: 50, y: 50, rotation: Math.PI/4 }, parkingZone: { x: 700, y: 500, width: 80, height: 140, rotation: -Math.PI/4 }, cats: [{ x: 200, y: 200 }, { x: 400, y: 400 }, { x: 600, y: 200 }] },
  { startPos: { x: 100, y: 300, rotation: 0 }, parkingZone: { x: 700, y: 100, width: 80, height: 140, rotation: 0 }, cats: Array.from({ length: 5 }, (_, i) => ({ x: 200 + i * 100, y: 300 + (i % 2 === 0 ? 50 : -50) })) },
  { startPos: { x: 400, y: 500, rotation: -Math.PI / 2 }, parkingZone: { x: 400, y: 100, width: 80, height: 140, rotation: Math.PI }, cats: [{ x: 300, y: 250, isMoving: true, startX: 200, endX: 600 }, { x: 500, y: 350, isMoving: true, startX: 200, endX: 600 }] },
  { startPos: { x: 100, y: 300, rotation: 0 }, parkingZone: { x: 750, y: 300, width: 60, height: 100, rotation: 0 }, cats: Array.from({ length: 8 }, (_, i) => ({ x: 300 + Math.random() * 300, y: 100 + i * 60 })) },
  { startPos: { x: 50, y: 550, rotation: -Math.PI/4 }, parkingZone: { x: 750, y: 50, width: 80, height: 140, rotation: 0 }, cats: [{ x: 400, y: 300, isMoving: true, startX: 100, endX: 700 }] },
  { startPos: { x: 400, y: 300, rotation: 0 }, parkingZone: { x: 50, y: 50, width: 80, height: 140, rotation: Math.PI/2 }, cats: Array.from({ length: 12 }, (_, i) => ({ x: Math.random() * 800, y: Math.random() * 600 })) },
  { startPos: { x: 100, y: 100, rotation: 0 }, parkingZone: { x: 700, y: 500, width: 60, height: 100, rotation: 0 }, cats: Array.from({ length: 15 }, (_, i) => ({ x: 150 + i * 40, y: 100 + Math.sin(i) * 200 })) }
];

// --- SISTEMA DE AUDIO ---
class AudioSystem {
  private ctx: AudioContext | null = null;

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  playEngine(freq: number = 100, vol: number = 0.05) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
    osc.connect(gain); gain.connect(this.ctx.destination);
    osc.start(); osc.stop(this.ctx.currentTime + 0.1);
  }

  playMeow() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(500, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.1);
    osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + 0.5);
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.6);
    osc.connect(gain); gain.connect(this.ctx.destination);
    osc.start(); osc.stop(this.ctx.currentTime + 0.6);
  }

  playSiren() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(Date.now() % 1000 < 500 ? 500 : 800, now);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
    osc.connect(gain); gain.connect(this.ctx.destination);
    osc.start(); osc.stop(now + 0.4);
  }

  playWater() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.1, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
    noise.connect(gain); gain.connect(this.ctx.destination);
    noise.start();
  }
}

const audio = new AudioSystem();

// --- COMPONENTE PRINCIPAL ---
const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('MENU');
  const [level, setLevel] = useState(0);
  const [lives, setLives] = useState(4);
  const [score, setScore] = useState(0);
  const [controls, setControls] = useState({ steer: 0, pedal: 0 });
  const [settings, setSettings] = useState({ carColor: COLORS.CAR[0], catColor: COLORS.CAT[0], backgroundType: 'DARK' });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  const carRef = useRef({ x: 0, y: 0, rotation: 0, speed: 0, isFiring: false });
  const rescueRef = useRef({ truckX: -200, truckY: 300, spraying: false, progress: 0 });
  const catsRef = useRef<any[]>([]);
  const parkTimerRef = useRef(0);

  const initLevel = useCallback((lv: number) => {
    const config = LEVELS[lv];
    carRef.current = { x: config.startPos.x, y: config.startPos.y, rotation: config.startPos.rotation, speed: 0, isFiring: false };
    catsRef.current = config.cats.map((c: any, i) => ({
      x: c.x || 0, y: c.y || 0, color: settings.catColor, phase: Math.random() * 10, 
      isMoving: !!c.isMoving, startX: c.startX || 0, endX: c.endX || 0, speed: 1.5 + Math.random(), dir: 1
    }));
    parkTimerRef.current = 0;
    rescueRef.current = { truckX: -200, truckY: 300, spraying: false, progress: 0 };
  }, [settings.catColor]);

  useEffect(() => {
    if (gameState === 'PLAYING') initLevel(level);
  }, [gameState, level, initLevel]);

  const update = () => {
    if (gameState === 'PLAYING') {
      const car = carRef.current;
      car.speed = (car.speed + controls.pedal * 0.18) * 0.98; // Ligeramente más rápido
      if (Math.abs(car.speed) > 0.1) {
        car.rotation += controls.steer * 0.055 * (car.speed > 0 ? 1 : -1) * (Math.min(Math.abs(car.speed), 3) / 3);
        audio.playEngine(120 + Math.abs(car.speed) * 35);
      }
      car.x += Math.cos(car.rotation) * car.speed;
      car.y += Math.sin(car.rotation) * car.speed;

      // Colisión bordes
      if (car.x < 5 || car.x > 795 || car.y < 45 || car.y > 555) triggerCollision();

      // Colisión gatos
      catsRef.current.forEach(cat => {
        cat.phase += 0.25;
        if (cat.isMoving) {
          cat.x += cat.dir * cat.speed;
          if (cat.x > cat.endX) cat.dir = -1;
          if (cat.x < cat.startX) cat.dir = 1;
        }
        if (Math.sqrt((car.x - cat.x)**2 + (car.y - cat.y)**2) < 38) triggerCollision();
      });

      // Aparcamiento
      const pz = LEVELS[level].parkingZone;
      if (Math.sqrt((car.x - pz.x)**2 + (car.y - pz.y)**2) < 45 && Math.abs(car.speed) < 0.2) {
        parkTimerRef.current += 16;
        if (parkTimerRef.current > 1500) { setScore(s => s + 500); setGameState('LEVEL_WIN'); }
      } else parkTimerRef.current = 0;

    } else if (gameState === 'RESCUE') {
      const res = rescueRef.current;
      res.progress += 0.008; // Rescate pausado y visible
      if (res.progress < 0.4) {
        res.truckX += (carRef.current.x - 130 - res.truckX) * 0.08;
        res.truckY += (carRef.current.y - res.truckY) * 0.08;
        audio.playSiren();
      } else if (res.progress < 0.8) {
        res.spraying = true; audio.playWater();
      } else {
        res.spraying = false;
        if (lives <= 0) setGameState('GAME_OVER');
        else setGameState('PLAYING');
      }
    }
  };

  const triggerCollision = () => {
    carRef.current.isFiring = true; carRef.current.speed = 0;
    audio.playMeow(); setLives(l => l - 1); setGameState('RESCUE');
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = (COLORS.BACKGROUNDS as any)[settings.backgroundType];
    ctx.fillRect(0, 0, 800, 600);
    
    // Bordes de Césped con líneas blancas
    ctx.fillStyle = '#2d5a27'; ctx.fillRect(0, 0, 800, 40); ctx.fillRect(0, 560, 800, 40);
    ctx.strokeStyle = 'white'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0,40); ctx.lineTo(800,40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0,560); ctx.lineTo(800,560); ctx.stroke();
    
    // Zona Parking
    const pz = LEVELS[level].parkingZone;
    ctx.save(); ctx.translate(pz.x, pz.y); ctx.rotate(pz.rotation);
    ctx.strokeStyle = '#ffff00'; ctx.lineWidth = 4; ctx.strokeRect(-pz.width/2, -pz.height/2, pz.width, pz.height);
    ctx.fillStyle = 'rgba(255,255,0,0.2)'; ctx.fillRect(-pz.width/2, -pz.height/2, pz.width, pz.height);
    ctx.fillStyle = '#ffff00'; ctx.font = 'bold 36px Orbitron'; ctx.textAlign = 'center'; ctx.fillText('P', 0, 12);
    ctx.restore();

    // Gatos Animados con Cara
    catsRef.current.forEach(cat => {
      ctx.save(); ctx.translate(cat.x, cat.y);
      // Cola moviéndose
      ctx.strokeStyle = cat.color; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 5);
      for(let i=0; i<6; i++) ctx.lineTo(Math.sin(cat.phase + i*0.6)*18, 5 + i*7); ctx.stroke();
      // Cuerpo
      ctx.fillStyle = cat.color; ctx.beginPath(); ctx.ellipse(0, 0, 18, 14, 0, 0, Math.PI*2); ctx.fill();
      // Cabeza
      ctx.beginPath(); ctx.arc(0, -12, 12, 0, Math.PI*2); ctx.fill();
      // Orejas
      ctx.beginPath(); ctx.moveTo(-10, -18); ctx.lineTo(-14, -26); ctx.lineTo(-4, -20); ctx.fill();
      ctx.beginPath(); ctx.moveTo(10, -18); ctx.lineTo(14, -26); ctx.lineTo(4, -20); ctx.fill();
      // Cara visible (Ojos, Nariz, Boca)
      ctx.fillStyle = 'white'; 
      ctx.beginPath(); ctx.arc(-5, -14, 3, 0, Math.PI*2); ctx.fill(); // Ojo izq
      ctx.beginPath(); ctx.arc(5, -14, 3, 0, Math.PI*2); ctx.fill();  // Ojo der
      ctx.fillStyle = 'black';
      ctx.beginPath(); ctx.arc(-5, -14, 1.5, 0, Math.PI*2); ctx.fill(); // Pupila
      ctx.beginPath(); ctx.arc(5, -14, 1.5, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#ffb6c1'; ctx.beginPath(); ctx.arc(0, -10, 2, 0, Math.PI*2); ctx.fill(); // Nariz
      ctx.strokeStyle = 'black'; ctx.lineWidth = 1; 
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(-3, -6); ctx.stroke(); // Bigote/Boca
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(3, -6); ctx.stroke();
      ctx.restore();
    });

    // --- DISEÑO COCHE F1 REALISTA ---
    const car = carRef.current;
    ctx.save(); ctx.translate(car.x, car.y); ctx.rotate(car.rotation);
    
    // Alerón Trasero
    ctx.fillStyle = '#111'; ctx.fillRect(-35, -20, 8, 40);
    
    // Chasis "Botella de Coca-Cola"
    ctx.fillStyle = settings.carColor;
    ctx.beginPath();
    ctx.moveTo(35, 0); // Punta Nariz
    ctx.lineTo(15, -5); // Unión nariz
    ctx.lineTo(10, -16); // Pontón izquierdo
    ctx.lineTo(-18, -16);
    ctx.lineTo(-24, -8);
    ctx.lineTo(-24, 8);
    ctx.lineTo(-18, 16);
    ctx.lineTo(10, 16);
    ctx.lineTo(15, 5);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.stroke();

    // Alerón Delantero
    ctx.fillStyle = '#222'; ctx.fillRect(24, -24, 6, 48);

    // Ruedas y Suspensión
    ctx.fillStyle = '#0a0a0a';
    ctx.strokeStyle = '#333'; ctx.lineWidth = 2;
    // Delanteras
    ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(14, -24); ctx.stroke();
    ctx.fillRect(10, -28, 12, 10);
    ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(14, 24); ctx.stroke();
    ctx.fillRect(10, 18, 12, 10);
    // Traseras
    ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-20, -26); ctx.stroke();
    ctx.fillRect(-26, -32, 16, 12);
    ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-20, 26); ctx.stroke();
    ctx.fillRect(-26, 20, 16, 12);

    // Cockpit / Halo
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(-2, 0, 7, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#555'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-2, 0, 8, -Math.PI*0.8, Math.PI*0.8); ctx.stroke();

    // Efecto de Fuego
    if (car.isFiring) {
      for(let i=0; i<10; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#ff4500' : '#ffd700';
        ctx.beginPath(); ctx.arc(Math.random()*28-14, Math.random()*28-14, 6+Math.random()*16, 0, Math.PI*2); ctx.fill();
      }
    }
    ctx.restore();

    // Coche de Bomberos y Rescate
    if (gameState === 'RESCUE') {
      const res = rescueRef.current;
      ctx.save(); ctx.translate(res.truckX, res.truckY);
      // Cuerpo Camión
      ctx.fillStyle = '#e60000'; ctx.fillRect(-50, -24, 100, 48);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(28, -18, 18, 36); // Cabina
      // Escalera
      ctx.strokeStyle = '#aaa'; ctx.lineWidth = 4; 
      ctx.beginPath(); ctx.moveTo(-35, 0); ctx.lineTo(35, 0); ctx.moveTo(-35, 6); ctx.lineTo(35, 6); ctx.stroke();
      // Luces de Emergencia
      const isBlue = Date.now() % 400 < 200;
      ctx.fillStyle = isBlue ? '#0000ff' : '#ff0000'; ctx.beginPath(); ctx.arc(-18, -27, 7, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = !isBlue ? '#0000ff' : '#ff0000'; ctx.beginPath(); ctx.arc(18, -27, 7, 0, Math.PI*2); ctx.fill();
      // Chorro de agua
      if (res.spraying) {
        ctx.strokeStyle = 'rgba(135,206,250,0.8)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(50, 0);
        ctx.bezierCurveTo(85, -50, 120, -50, carRef.current.x - res.truckX, carRef.current.y - res.truckY); ctx.stroke();
        ctx.fillStyle = 'white'; for(let i=0; i<20; i++) { ctx.beginPath(); ctx.arc(carRef.current.x - res.truckX + Math.random()*24-12, carRef.current.y - res.truckY + Math.random()*24-12, Math.random()*8, 0, Math.PI*2); ctx.fill(); }
      }
      ctx.restore();
    }
  };

  const loop = () => {
    update();
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) draw(ctx);
    requestRef.current = requestAnimationFrame(loop);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(requestRef.current);
  }, [gameState, level, controls]);

  const ControlBtn = ({ label, active, onDown, onUp, className }: any) => (
    <button onMouseDown={onDown} onMouseUp={onUp} onMouseLeave={onUp} onTouchStart={(e)=>{e.preventDefault(); onDown();}} onTouchEnd={(e)=>{e.preventDefault(); onUp();}}
      className={`w-18 h-18 md:w-28 md:h-28 rounded-full flex items-center justify-center text-white font-bold text-3xl shadow-2xl transition-all active:scale-90 select-none ${active?'opacity-100 scale-110':'opacity-80'} ${className}`}>
      {label}
    </button>
  );

  return (
    <div className="relative w-[min(100vw,800px)] aspect-[4/3] bg-black overflow-hidden shadow-2xl rounded-xl border-4 border-zinc-800">
      <canvas ref={canvasRef} width={800} height={600} className="w-full h-full object-contain" />

      {gameState === 'MENU' && (
        <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center z-50 p-6 text-center">
          <h1 className="text-7xl md:text-9xl font-orbitron font-bold text-yellow-500 italic mb-2 drop-shadow-lg">DIDI CARS</h1>
          <p className="text-zinc-400 font-orbitron tracking-widest mb-12">F1 PARKING LEGENDS</p>
          <button onClick={()=>{audio.init(); setLevel(0); setLives(4); setScore(0); setGameState('PLAYING');}} className="bg-yellow-500 hover:bg-yellow-400 text-black font-extrabold py-5 px-16 rounded-full text-4xl mb-6 transition-transform hover:scale-110 active:scale-95 shadow-xl">¡A JUGAR!</button>
          <button onClick={()=>setGameState('SETTINGS')} className="bg-white/10 hover:bg-white/20 text-white py-3 px-10 rounded-full font-bold border border-white/20">CONFIGURAR</button>
        </div>
      )}

      {gameState === 'SETTINGS' && (
        <div className="absolute inset-0 bg-zinc-900/95 flex flex-col items-center justify-center z-50 p-8 text-white">
          <h2 className="text-4xl font-orbitron font-bold mb-10 border-b-2 border-yellow-500 pb-2">GARAJE DE DIDI</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 w-full max-w-2xl">
            <div className="space-y-6">
              <label className="text-sm font-orbitron text-yellow-500 block">COLOR DEL MONOPLAZA</label>
              <div className="flex gap-3 flex-wrap">{COLORS.CAR.map(c=><button key={c} onClick={()=>setSettings(s=>({...s, carColor:c}))} className={`w-10 h-10 rounded-full border-4 ${settings.carColor===c?'border-white scale-125 shadow-lg':'border-transparent opacity-50'}`} style={{background:c}}/>)}</div>
            </div>
            <div className="space-y-6">
              <label className="text-sm font-orbitron text-yellow-500 block">COLOR DE LOS OBSTÁCULOS</label>
              <div className="flex gap-3 flex-wrap">{COLORS.CAT.map(c=><button key={c} onClick={()=>setSettings(s=>({...s, catColor:c}))} className={`w-10 h-10 rounded-full border-4 ${settings.catColor===c?'border-white scale-125 shadow-lg':'border-transparent opacity-50'}`} style={{background:c}}/>)}</div>
            </div>
            <div className="md:col-span-2 space-y-6">
              <label className="text-sm font-orbitron text-yellow-500 block text-center">TIPO DE CIRCUITO</label>
              <div className="flex gap-4">{(['DARK', 'ASPHALT', 'SAND'] as const).map(b=><button key={b} onClick={()=>setSettings(s=>({...s, backgroundType: b}))} className={`flex-1 py-4 font-bold rounded-lg border-2 ${settings.backgroundType===b?'bg-yellow-500 text-black border-yellow-300':'bg-zinc-800 text-white border-zinc-700'}`}>{b}</button>)}</div>
            </div>
          </div>
          <button onClick={()=>setGameState('MENU')} className="mt-16 bg-white text-black py-3 px-14 rounded-full font-black text-xl hover:bg-zinc-200">GUARDAR Y SALIR</button>
        </div>
      )}

      {gameState === 'LEVEL_WIN' && (
        <div className="absolute inset-0 bg-green-900/95 flex flex-col items-center justify-center z-50 p-8 text-center text-white">
          <h2 className="text-6xl font-orbitron font-bold mb-4">¡PÓDIUM!</h2>
          <p className="text-2xl mb-12">Nivel {level+1} aparcado como un profesional</p>
          <button onClick={()=>{if(level<9)setLevel(l=>l+1); setGameState('PLAYING');}} className="bg-white text-black py-5 px-16 rounded-full font-black text-3xl animate-pulse shadow-2xl">SIGUIENTE GP</button>
        </div>
      )}

      {gameState === 'GAME_OVER' && (
        <div className="absolute inset-0 bg-red-950 flex flex-col items-center justify-center z-50 p-8 text-center text-white">
          <h2 className="text-8xl font-orbitron font-bold mb-6">RETRATADO</h2>
          <p className="text-2xl text-red-300 mb-12">¡Te has quedado sin intentos!</p>
          <button onClick={()=>{setLevel(0); setLives(4); setScore(0); setGameState('PLAYING');}} className="bg-white text-black py-5 px-16 rounded-full font-black text-3xl hover:scale-105 transition-transform shadow-2xl">VOLVER A EMPEZAR</button>
          <button onClick={()=>setGameState('MENU')} className="mt-8 text-white/50 hover:text-white underline font-bold">VOLVER AL BOXES</button>
        </div>
      )}

      {(gameState === 'PLAYING' || gameState === 'RESCUE') && (
        <>
          <div className="absolute top-6 left-6 right-6 flex justify-between text-white font-orbitron pointer-events-none drop-shadow-md">
            <div className="bg-black/70 p-3 rounded-xl border border-white/10 backdrop-blur-md">GP: <span className="text-yellow-400 font-bold">{level+1}/10</span></div>
            <div className="bg-black/70 p-3 rounded-xl border border-white/10 backdrop-blur-md">SCORE: <span className="text-green-400 font-bold">{score}</span></div>
            <div className="bg-black/70 p-3 rounded-xl border border-white/10 backdrop-blur-md flex items-center gap-3">
              VIDAS:
              <div className="flex gap-2">{Array.from({length:4}).map((_,i)=><div key={i} className={`w-4 h-4 rounded-full shadow-inner ${i<lives?'bg-red-600 animate-pulse':'bg-zinc-800'}`}/>)}</div>
            </div>
          </div>
          
          <div className="absolute inset-0 flex pointer-events-none">
            {/* Controles Izquierda: Dirección */}
            <div className="w-1/2 flex items-end p-8 gap-6 pointer-events-auto">
              <ControlBtn label="←" active={controls.steer===-1} onDown={()=>setControls(c=>({...c, steer:-1}))} onUp={()=>setControls(c=>({...c, steer:0}))} className="bg-blue-600 border-b-8 border-blue-900" />
              <ControlBtn label="→" active={controls.steer===1} onDown={()=>setControls(c=>({...c, steer:1}))} onUp={()=>setControls(c=>({...c, steer:0}))} className="bg-blue-600 border-b-8 border-blue-900" />
            </div>
            {/* Controles Derecha: Pedales */}
            <div className="w-1/2 flex items-end justify-end p-8 gap-6 pointer-events-auto">
              <ControlBtn label="REV" active={controls.pedal===-1} onDown={()=>setControls(c=>({...c, pedal:-1}))} onUp={()=>setControls(c=>({...c, pedal:0}))} className="bg-red-600 border-b-8 border-red-900" />
              <ControlBtn label="GAS" active={controls.pedal===1} onDown={()=>setControls(c=>({...c, pedal:1}))} onUp={()=>setControls(c=>({...c, pedal:0}))} className="bg-green-600 border-b-8 border-green-900 !h-40" />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const root = document.getElementById('root');
if (root) {
  ReactDOM.createRoot(root).render(<App />);
}
