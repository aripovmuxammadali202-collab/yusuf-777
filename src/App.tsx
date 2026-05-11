import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  Zap, 
  Heart, 
  Box, 
  Map as MapIcon, 
  Plus, 
  ArrowUpRight,
  Target,
  Trophy,
  Users,
  Settings as SettingsIcon,
  HelpCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';

// Types
type ResourceType = 'baxt' | 'energiya' | 'modda';

interface Building {
  id: string;
  type: string;
  name: string;
  x: number;
  y: number;
  level: number;
  outputs: Partial<Record<ResourceType, number>>;
  icon: any;
}

interface Task {
  id: string;
  title: string;
  description: string;
  target: { type: ResourceType; amount: number };
  reward: { type: ResourceType; amount: number };
  completed: boolean;
}

const BUILDING_TYPES = {
  RESIDENTIAL: {
    name: 'Yaxshilik uyi',
    cost: { modda: 50, energiya: 20 },
    outputs: { baxt: 5 },
    icon: Users,
    color: '#FF6B6B'
  },
  ENERGY: {
    name: 'Nura Generator',
    cost: { modda: 40, baxt: 10 },
    outputs: { energiya: 10 },
    icon: Zap,
    color: '#4DABF7'
  },
  PRODUCTION: {
    name: 'Modda Lab',
    cost: { energiya: 30, baxt: 15 },
    outputs: { modda: 15 },
    icon: Box,
    color: '#82C91E'
  },
  KNOWLEDGE: {
    name: 'Bilim bog\'i',
    cost: { modda: 100, energiya: 50 },
    outputs: { baxt: 10, modda: 5 },
    icon: Target,
    color: '#CC5DE8'
  }
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [resources, setResources] = useState<Record<ResourceType, number>>({
    baxt: 100,
    energiya: 100,
    modda: 200
  });
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [activeTab, setActiveTab] = useState<'build' | 'tasks' | 'stats'>('build');
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: '1',
      title: 'Yashash joyi',
      description: '3 ta Yaxshilik uyi quring',
      target: { type: 'baxt', amount: 15 },
      reward: { type: 'modda', amount: 100 },
      completed: false
    },
    {
      id: '2',
      title: 'Energiya markazi',
      description: '50 energiya to\'plang',
      target: { type: 'energiya', amount: 50 },
      reward: { type: 'baxt', amount: 50 },
      completed: false
    }
  ]);

  // Game Loop for Animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    const render = () => {
      time += 0.01;
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      // Draw Nebula Background
      const gradient = ctx.createRadialGradient(
        width / 2, height / 2, 0,
        width / 2, height / 2, width
      );
      gradient.addColorStop(0, '#0a051a');
      gradient.addColorStop(0.5, '#1a0b35');
      gradient.addColorStop(1, '#05020a');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Draw floating particles
      for (let i = 0; i < 50; i++) {
        const x = (Math.sin(time * 0.2 + i) * 0.5 + 0.5) * width;
        const y = (Math.cos(time * 0.3 + i) * 0.5 + 0.5) * height;
        const size = Math.random() * 2;
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.5})`;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw Islands & Buildings
      buildings.forEach((b, idx) => {
        const floatY = Math.sin(time + idx) * 10;
        const centerX = b.x;
        const centerY = b.y + floatY;

        // Draw Island Base
        ctx.beginPath();
        ctx.ellipse(centerX, centerY + 40, 60, 30, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(70, 70, 100, 0.4)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(100, 100, 255, 0.2)';
        ctx.stroke();

        // Draw Building
        ctx.fillStyle = (BUILDING_TYPES as any)[b.type]?.color || '#fff';
        ctx.shadowBlur = 20;
        ctx.shadowColor = ctx.fillStyle;
        
        ctx.beginPath();
        ctx.roundRect(centerX - 15, centerY - 30, 30, 60, [5, 5, 0, 0]);
        ctx.fill();
        
        ctx.shadowBlur = 0;

        // Connections
        if (idx > 0) {
          const prev = buildings[idx - 1];
          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          ctx.lineTo(prev.x, prev.y + Math.sin(time + idx - 1) * 10);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
          ctx.setLineDash([5, 5]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    handleResize();
    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [buildings]);

  // Resource Production Loop
  useEffect(() => {
    const interval = setInterval(() => {
      setResources(prev => {
        const next = { ...prev };
        buildings.forEach(b => {
          Object.entries(b.outputs).forEach(([type, amount]) => {
            next[type as ResourceType] += (amount as number) / 10;
          });
        });
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [buildings]);

  const handleBuild = useCallback((typeKey: keyof typeof BUILDING_TYPES) => {
    const type = BUILDING_TYPES[typeKey];
    
    // Check cost
    const canAfford = Object.entries(type.cost).every(([res, amount]) => resources[res as ResourceType] >= (amount as number));
    
    if (!canAfford) return;

    // Deduct cost
    setResources(prev => {
      const next = { ...prev };
      Object.entries(type.cost).forEach(([res, amount]) => {
        next[res as ResourceType] -= (amount as number);
      });
      return next;
    });

    // Add building
    const newBuilding: Building = {
      id: Math.random().toString(36).substr(2, 9),
      type: typeKey as string,
      name: type.name,
      x: 200 + Math.random() * (window.innerWidth - 400),
      y: 200 + Math.random() * (window.innerHeight - 400),
      level: 1,
      outputs: type.outputs,
      icon: type.icon
    };

    setBuildings(prev => [...prev, newBuilding]);
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  }, [resources]);

  const handleTaskComplete = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (task && !task.completed) {
      setResources(prev => ({
        ...prev,
        [task.reward.type]: prev[task.reward.type] + task.reward.amount
      }));
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, completed: true } : t));
      confetti({
        particleCount: 150,
        spread: 100,
        colors: ['#FFD700', '#FFA500']
      });
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black text-white font-sans selection:bg-purple-500 selection:text-white">
      {/* Background Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-0"
      />

      {/* Atmospheric Overlays */}
      <div className="absolute inset-0 z-1 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-black/50 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-black/50 to-transparent" />
      </div>

      {/* Top Bar - Resources */}
      <div className="absolute top-0 left-0 right-0 z-10 p-6 flex justify-between items-center bg-gradient-to-b from-black/40 to-transparent backdrop-blur-sm border-b border-white/5">
        <div className="flex items-center gap-8">
          <div className="flex flex-col">
            <h1 className="text-2xl font-black tracking-tighter uppercase italic text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
              Qurilish Baxtlari
            </h1>
            <span className="text-[10px] uppercase tracking-[0.3em] font-bold opacity-50">Sivilizatsiya Simulyatori</span>
          </div>

          <div className="h-10 w-[1px] bg-white/10 mx-4" />

          <div className="flex gap-8">
            <ResourceItem icon={<Heart className="w-4 h-4 text-pink-500" />} label="Baxt" value={Math.floor(resources.baxt)} />
            <ResourceItem icon={<Zap className="w-4 h-4 text-blue-400" />} label="Energiya" value={Math.floor(resources.energiya)} />
            <ResourceItem icon={<Box className="w-4 h-4 text-green-400" />} label="Modda" value={Math.floor(resources.modda)} />
          </div>
        </div>

        <div className="flex gap-4">
          <button className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors border border-white/10">
            <SettingsIcon className="w-5 h-5 opacity-60" />
          </button>
          <button className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors border border-white/10">
            <HelpCircle className="w-5 h-5 opacity-60" />
          </button>
        </div>
      </div>

      {/* Main UI Sidebar */}
      <div className="absolute top-24 right-6 bottom-6 w-80 z-20 flex flex-col gap-4">
        {/* Navigation Tabs */}
        <div className="flex bg-black/40 backdrop-blur-md rounded-2xl p-1 border border-white/10 shadow-2xl">
          {(['build', 'tasks', 'stats'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
                activeTab === tab 
                  ? 'bg-white/10 text-white shadow-lg' 
                  : 'text-white/40 hover:text-white/60'
              }`}
            >
              {tab === 'build' ? 'Qurish' : tab === 'tasks' ? 'Vazifalar' : 'Statistika'}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-black/40 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex flex-col">
          <AnimatePresence mode="wait">
            {activeTab === 'build' && (
              <motion.div
                key="build-tab"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-6 flex flex-col gap-4 overflow-y-auto"
              >
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-lg font-bold">Inshootlar</h2>
                  <span className="text-[10px] uppercase opacity-40">{buildings.length} ta qurilgan</span>
                </div>
                
                {Object.entries(BUILDING_TYPES).map(([key, type]) => {
                  const canAfford = Object.entries(type.cost).every(([res, amount]) => resources[res as ResourceType] >= (amount as number));
                  return (
                    <button
                      key={key}
                      onClick={() => handleBuild(key as keyof typeof BUILDING_TYPES)}
                      disabled={!canAfford}
                      className={`group relative p-4 rounded-2xl border transition-all duration-300 text-left overflow-hidden ${
                        canAfford 
                          ? 'bg-white/5 border-white/10 hover:bg-white/10 hover:scale-[1.02]' 
                          : 'bg-white/0 border-white/5 opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex gap-4 items-center">
                        <div className="p-3 rounded-xl bg-white/5" style={{ color: (type as any).color }}>
                          <type.icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-bold">{type.name}</div>
                          <div className="flex gap-2 mt-1">
                             {Object.entries(type.cost).map(([res, amount]) => (
                               <span key={res} className="text-[10px] opacity-60 flex items-center gap-1">
                                 {res === 'modda' ? <Box size={10}/> : res === 'energiya' ? <Zap size={10}/> : <Heart size={10}/>}
                                 {amount}
                               </span>
                             ))}
                          </div>
                        </div>
                        <Plus className="w-4 h-4 opacity-30 group-hover:opacity-100 transition-opacity" />
                      </div>
                      {canAfford && (
                         <div className="absolute bottom-0 left-0 h-[2px] bg-white/20 w-0 group-hover:w-full transition-all duration-500" />
                      )}
                    </button>
                  );
                })}
              </motion.div>
            )}

            {activeTab === 'tasks' && (
              <motion.div
                key="tasks-tab"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-6 flex flex-col gap-4 overflow-y-auto"
              >
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-lg font-bold">Amaliyotlar</h2>
                  <span className="text-[10px] uppercase opacity-40">{tasks.filter(t => t.completed).length}/{tasks.length}</span>
                </div>

                {tasks.map((task) => (
                  <div 
                    key={task.id}
                    className={`p-4 rounded-2xl border ${task.completed ? 'bg-green-500/10 border-green-500/20' : 'bg-white/5 border-white/10'}`}
                  >
                    <div className="flex gap-3">
                      <div className={`p-2 rounded-lg ${task.completed ? 'bg-green-500/20' : 'bg-white/5'}`}>
                        {task.completed ? <Trophy className="w-4 h-4 text-green-400" /> : <Target className="w-4 h-4 text-blue-400" />}
                      </div>
                      <div>
                        <div className={`text-sm font-bold ${task.completed ? 'text-green-200' : 'text-white'}`}>{task.title}</div>
                        <p className="text-[10px] opacity-50 mt-1">{task.description}</p>
                      </div>
                    </div>
                    
                    {!task.completed && (
                      <div className="mt-4">
                        <div className="flex justify-between text-[10px] mb-1">
                          <span>Progress</span>
                          <span>{Math.min(100, Math.floor((resources[task.target.type] / task.target.amount) * 100))}%</span>
                        </div>
                        <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-blue-500 transition-all duration-1000" 
                            style={{ width: `${Math.min(100, (resources[task.target.type] / task.target.amount) * 100)}%` }}
                          />
                        </div>
                        {resources[task.target.type] >= task.target.amount && (
                          <button 
                            onClick={() => handleTaskComplete(task.id)}
                            className="w-full mt-3 py-2 bg-blue-500 hover:bg-blue-400 text-white text-[10px] font-bold rounded-lg transition-colors"
                          >
                            Mukofotni olish
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </motion.div>
            )}

            {activeTab === 'stats' && (
              <motion.div
                key="stats-tab"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-6 flex flex-col gap-6"
              >
                <div>
                   <h2 className="text-lg font-bold mb-4">Shahar Holati</h2>
                   <StatRow label="Populyatsiya" value={`${Math.floor(buildings.filter(b => b.type === 'RESIDENTIAL').length * 120)} kishi`} icon={<Users size={14}/>} />
                   <StatRow label="Yashillik ko'rsatkichi" value="84%" icon={<MapIcon size={14}/>} />
                   <StatRow label="O'rtacha baxt" value={resources.baxt > 200 ? "Yuqori" : "O'rtacha"} icon={<Heart size={14}/>} />
                </div>

                <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                  <h3 className="text-xs font-bold uppercase tracking-wider opacity-40 mb-3">Tizim Loglari</h3>
                  <div className="space-y-2">
                    <LogItem text="Yangi energiya tarmog'i ulandi" time="2m ago" />
                    <LogItem text="Citizen #402 ko'chib keldi" time="5m ago" />
                    <LogItem text="Nebula darajasi odatiy" time="15m ago" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Floating Mini Compass/Map Tooltip */}
        <div className="p-4 bg-black/40 backdrop-blur-md rounded-2xl border border-white/10 flex items-center justify-between">
           <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center animate-spin-slow">
               <MapIcon className="w-4 h-4 opacity-50" />
             </div>
             <div>
               <div className="text-[10px] font-bold opacity-30 uppercase tracking-tighter">Lokatsiya</div>
               <div className="text-xs font-mono">Sector 7G-Alpha</div>
             </div>
           </div>
           <ArrowUpRight className="w-4 h-4 opacity-20" />
        </div>
      </div>

      {/* Footer Info */}
      <div className="absolute bottom-6 left-6 z-10 flex gap-6 items-center text-[10px] font-bold uppercase tracking-widest opacity-20">
        <div>v1.0.4 - Proto</div>
        <div className="h-4 w-[1px] bg-white" />
        <div>Engine: Celestial-1</div>
        <div className="h-4 w-[1px] bg-white" />
        <div>Latency: 12ms</div>
      </div>

      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 12s linear infinite;
        }
        canvas {
          image-rendering: pixelated;
        }
      `}</style>
    </div>
  );
}

function ResourceItem({ icon, label, value }: { icon: any, label: string, value: number }) {
  return (
    <div className="flex items-center gap-3 group">
      <div className="p-2 rounded-lg bg-white/5 border border-white/5 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <div>
        <div className="text-[9px] uppercase tracking-wider opacity-30 font-bold">{label}</div>
        <div className="text-lg font-mono tracking-tighter leading-none">{value.toLocaleString()}</div>
      </div>
    </div>
  );
}

function StatRow({ label, value, icon }: { label: string, value: string, icon: any }) {
  return (
    <div className="flex justify-between items-center py-3 border-b border-white/5 last:border-0">
      <div className="flex items-center gap-3 opacity-60">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <span className="text-xs font-bold">{value}</span>
    </div>
  );
}

function LogItem({ text, time }: { text: string, time: string }) {
  return (
    <div className="flex justify-between items-start">
      <p className="text-[10px] opacity-70 leading-relaxed max-w-[160px]">• {text}</p>
      <span className="text-[9px] opacity-30">{time}</span>
    </div>
  );
}
