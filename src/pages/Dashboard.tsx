import React, { useState, useEffect } from 'react';
import { Terminal, Cpu, HardDrive, Wifi, Mic, MessageSquare, Play, Settings, Database, Code, Eye, Package, Workflow } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [sysInfo, setSysInfo] = useState({ cpu: '0%', memory: '0%', status: 'LOADING' });
  const [cpuHistory, setCpuHistory] = useState<number[]>(new Array(60).fill(0));
  const [logs, setLogs] = useState<string[]>([
    '[SYSTEM] E.L.I.T.H Core initialized.',
    '[MEMORY] Local context loaded from ChromaDB.',
    '[LLM] Core AI model ready.',
    '[READY] Awaiting operator command...'
  ]);

  const toggleMic = () => {
    const newState = !isListening;
    setIsListening(newState);
    if (newState) {
        setLogs(prev => [...prev, '[SYSTEM] Voice input active (Simulation)...']);
        // Simulate listening
        setTimeout(() => {
            setInput('System status report');
            setIsListening(false);
        }, 2000);
    } else {
        setLogs(prev => [...prev, '[SYSTEM] Voice input deactivated.']);
    }
  };


  useEffect(() => {
    const fetchInfo = async () => {
      // @ts-ignore
      const info = await window.electron.invoke('system-info');
      setSysInfo(info);
      
      // Parse CPU percentage and update history
      const cpuVal = parseFloat(info.cpu.replace('%', '')) || 0;
      setCpuHistory(prev => {
        const newHistory = [...prev, cpuVal];
        return newHistory.slice(-60); // Keep last 60 data points
      });
    };
    fetchInfo();
    const interval = setInterval(fetchInfo, 2000); // Faster update for graph
    return () => clearInterval(interval);
  }, []);

  const handleCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    setLogs(prev => [...prev, `[USER] ${input}`]);
    
    // Simulate processing
    setLogs(prev => [...prev, `[AGENT] Processing command...`]);
    
    try {
      // Direct IPC call to Electron Main process
      // @ts-ignore
      const result = await window.electron.invoke('execute-command', input, 'user_1');
      
      if (result) {
        setLogs(prev => [...prev, `[AGENT] ${result}`]);
      } else {
        setLogs(prev => [...prev, `[ERROR] No response from core.`]);
      }
    } catch (err) {
      setLogs(prev => [...prev, `[ERROR] Connection failed.`]);
    }
    
    setInput('');
  };

  return (
    <div className="h-screen w-screen bg-[#0a0a0a] text-white font-mono overflow-hidden flex flex-col">
      {/* Top Bar */}
      <header className="h-12 border-b border-[#2d2d2d] flex items-center justify-between px-4 bg-[#111]">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-[#00d4ff] rounded-full animate-pulse"></div>
          <span className="text-[#00d4ff] font-bold tracking-widest">E.L.I.T.H HUD</span>
        </div>
        <div className="flex items-center space-x-6 text-xs text-gray-400">
          <div className="flex items-center space-x-2">
            <Cpu size={14} /> <span>CPU: {sysInfo.cpu}</span>
          </div>
          <div className="flex items-center space-x-2">
            <HardDrive size={14} /> <span>MEM: {sysInfo.memory}</span>
          </div>
          <div className={`flex items-center space-x-2 ${sysInfo.status.includes('ONLINE') ? 'text-green-500' : 'text-red-500'}`}>
            <Wifi size={14} /> <span>{sysInfo.status}</span>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <div className="flex-1 grid grid-cols-12 grid-rows-6 gap-2 p-2">
        
        {/* Left Sidebar - Navigation/Modules */}
        <div className="col-span-2 row-span-6 bg-[#111] border border-[#2d2d2d] p-2 flex flex-col space-y-2">
          <NavButton icon={<Terminal size={20} />} label="CONSOLE" active onClick={() => navigate('/dashboard')} />
          <NavButton icon={<Code size={20} />} label="CODE ENGINE" onClick={() => navigate('/code-engine')} />
          <NavButton icon={<Eye size={20} />} label="VISUAL INTEL" onClick={() => navigate('/vision')} />
          <NavButton icon={<Package size={20} />} label="PLUGINS" onClick={() => navigate('/plugins')} />
          <NavButton icon={<Workflow size={20} />} label="WORKFLOWS" onClick={() => navigate('/workflow')} />
          <NavButton icon={<Wifi size={20} />} label="NETWORK" onClick={() => navigate('/network')} />
          <NavButton icon={<Database size={20} />} label="MEMORY CORE" onClick={() => navigate('/memory')} />
          <NavButton icon={<Settings size={20} />} label="SYSTEM" onClick={() => navigate('/system-control')} />
        </div>

        {/* Center - Main Display / Terminal */}
        <div className="col-span-7 row-span-4 bg-[#0a0a0a] border border-[#2d2d2d] relative flex flex-col">
          <div className="flex-1 p-4 overflow-y-auto font-mono text-sm space-y-1 scrollbar-thin scrollbar-thumb-[#2d2d2d]">
            {logs.map((log, i) => (
              <div key={i} className={`${log.startsWith('[USER]') ? 'text-[#00d4ff]' : 'text-gray-300'}`}>
                {log}
              </div>
            ))}
          </div>
          
          {/* Input Area */}
          <div className="h-14 border-t border-[#2d2d2d] flex items-center px-4 bg-[#111]">
            <span className="text-[#00d4ff] mr-2">{'>'}</span>
            <form onSubmit={handleCommand} className="flex-1">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-white font-mono"
                placeholder="Enter command..."
                autoFocus
              />
            </form>
            <Mic 
              onClick={toggleMic}
              className={`${isListening ? 'text-red-500 animate-pulse' : 'text-gray-500 hover:text-[#00d4ff]'} cursor-pointer transition-colors`} 
              size={20} 
            />
          </div>
        </div>

        {/* Right Sidebar - Status / Context */}
        <div className="col-span-3 row-span-4 bg-[#111] border border-[#2d2d2d] p-4">
          <h3 className="text-[#00d4ff] text-xs font-bold mb-4 border-b border-[#2d2d2d] pb-2">ACTIVE TASKS</h3>
          <div className="space-y-3">
            <TaskItem title="System Monitoring" status="RUNNING" color="green" />
            <TaskItem title="Memory Indexing" status="IDLE" color="gray" />
            <TaskItem title="Core AI Model" status="LOADED" color="blue" />
          </div>
        </div>

        {/* Bottom Panel - System Visuals / Graphs */}
        <div className="col-span-10 row-span-2 bg-[#111] border border-[#2d2d2d] p-4 flex flex-col relative overflow-hidden">
          <div className="absolute top-2 left-4 text-xs text-[#00d4ff] font-bold z-10">CPU LOAD HISTORY</div>
          <SystemGraph data={cpuHistory} />
        </div>

      </div>
    </div>
  );
}

function NavButton({ icon, label, active = false, onClick }: { icon: any, label: string, active?: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center space-x-3 p-3 w-full text-left transition-colors ${active ? 'bg-[#00d4ff]/10 text-[#00d4ff] border-r-2 border-[#00d4ff]' : 'text-gray-400 hover:bg-[#2d2d2d] hover:text-white'}`}
    >
      {icon}
      <span className="text-xs font-bold tracking-wider">{label}</span>
    </button>
  );
}

function TaskItem({ title, status, color }: { title: string, status: string, color: string }) {
  const colors: any = { green: 'text-green-500', blue: 'text-blue-500', gray: 'text-gray-500' };
  return (
    <div className="flex justify-between items-center text-xs">
      <span className="text-gray-300">{title}</span>
      <span className={`${colors[color]} font-bold`}>{status}</span>
    </div>
  );
}

function SystemGraph({ data }: { data: number[] }) {
    // Simple SVG Line Chart
    const height = 100;
    const width = 1000;
    const max = 100;
    
    const points = data.map((val, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = height - (val / max) * height;
        return `${x},${y}`;
    }).join(' ');

    return (
        <div className="w-full h-full flex items-end">
            <svg className="w-full h-full" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
                <defs>
                    <linearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style={{stopColor:'#00d4ff', stopOpacity:0.5}} />
                        <stop offset="100%" style={{stopColor:'#00d4ff', stopOpacity:0}} />
                    </linearGradient>
                </defs>
                <path d={`M0,${height} ${points} L${width},${height}`} fill="url(#grad)" stroke="none" />
                <polyline points={points} fill="none" stroke="#00d4ff" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </svg>
        </div>
    );
}
