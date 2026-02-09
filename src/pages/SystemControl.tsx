import React, { useState, useEffect } from 'react';
import { Power, Lock, Moon, Activity, Wifi, Monitor, Volume2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function SystemControl() {
  const navigate = useNavigate();
  const [sysInfo, setSysInfo] = useState<any>({ cpu: '...', memory: '...', status: '...', processes: 0 });

  useEffect(() => {
    const fetchInfo = async () => {
      // @ts-ignore
      const info = await window.electron.invoke('system-info');
      setSysInfo(info);
    };
    fetchInfo();
    const interval = setInterval(fetchInfo, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleAction = async (action: string) => {
    // @ts-ignore
    await window.electron.invoke('system-action', action);
  };

  return (
    <div className="h-screen w-screen bg-[#0a0a0a] text-white font-mono p-8 overflow-hidden">
      <div className="flex justify-between items-center mb-8 border-b border-[#2d2d2d] pb-4">
        <h1 className="text-2xl font-bold text-[#00d4ff]">SYSTEM CONTROL MODULE</h1>
        <button 
          onClick={() => navigate('/dashboard')}
          className="px-4 py-1 border border-[#00d4ff] text-[#00d4ff] text-xs hover:bg-[#00d4ff] hover:text-black transition-colors"
        >
          [ BACK TO HUD ]
        </button>
      </div>

      <div className="grid grid-cols-3 gap-8">
        {/* System Status Panel */}
        <div className="col-span-2 bg-[#111] border border-[#2d2d2d] p-6">
          <h2 className="text-gray-400 text-sm mb-6 flex items-center">
            <Activity className="mr-2" size={16} /> LIVE METRICS
          </h2>
          <div className="grid grid-cols-2 gap-8">
            <MetricCard label="CPU LOAD" value={sysInfo.cpu} />
            <MetricCard label="MEMORY USAGE" value={sysInfo.memory} />
            <MetricCard label="NETWORK STATUS" value={sysInfo.status} color={sysInfo.status.includes('ONLINE') ? 'text-green-500' : 'text-red-500'} />
            <MetricCard label="ACTIVE PROCESSES" value={sysInfo.processes || 'N/A'} />
          </div>
        </div>

        {/* Power Controls */}
        <div className="col-span-1 bg-[#111] border border-[#2d2d2d] p-6 flex flex-col space-y-4">
          <h2 className="text-gray-400 text-sm mb-2 flex items-center">
            <Power className="mr-2" size={16} /> POWER MANAGEMENT
          </h2>
          
          <ActionButton 
            label="SHUTDOWN SYSTEM" 
            icon={<Power size={20} />} 
            color="hover:bg-red-500/20 hover:text-red-500"
            onClick={() => handleAction('shutdown')}
          />
          <ActionButton 
            label="RESTART SYSTEM" 
            icon={<Activity size={20} />} 
            color="hover:bg-yellow-500/20 hover:text-yellow-500"
            onClick={() => handleAction('restart')}
          />
          <ActionButton 
            label="LOCK WORKSTATION" 
            icon={<Lock size={20} />} 
            color="hover:bg-blue-500/20 hover:text-blue-500"
            onClick={() => handleAction('lock')}
          />
          <ActionButton 
            label="SLEEP MODE" 
            icon={<Moon size={20} />} 
            color="hover:bg-gray-500/20 hover:text-gray-300"
            onClick={() => handleAction('sleep')}
          />
        </div>

        {/* Quick Settings */}
        <div className="col-span-3 bg-[#111] border border-[#2d2d2d] p-6">
          <h2 className="text-gray-400 text-sm mb-6">ENVIRONMENT CONTROLS</h2>
          <div className="grid grid-cols-4 gap-4">
             <div 
               onClick={() => handleAction('wifi')}
               className="flex flex-col items-center p-4 border border-[#2d2d2d] rounded hover:border-[#00d4ff] cursor-pointer transition-colors group active:bg-[#00d4ff]/10"
             >
               <Wifi className="mb-2 text-gray-500 group-hover:text-[#00d4ff]" />
               <span className="text-xs">WIFI SETTINGS</span>
             </div>
             <div 
               onClick={() => handleAction('display')}
               className="flex flex-col items-center p-4 border border-[#2d2d2d] rounded hover:border-[#00d4ff] cursor-pointer transition-colors group active:bg-[#00d4ff]/10"
             >
               <Monitor className="mb-2 text-gray-500 group-hover:text-[#00d4ff]" />
               <span className="text-xs">DISPLAY SETTINGS</span>
             </div>
             <div 
               onClick={() => handleAction('mute')}
               className="flex flex-col items-center p-4 border border-[#2d2d2d] rounded hover:border-[#00d4ff] cursor-pointer transition-colors group active:bg-[#00d4ff]/10"
             >
               <Volume2 className="mb-2 text-gray-500 group-hover:text-[#00d4ff]" />
               <span className="text-xs">TOGGLE MUTE</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, color = 'text-white' }: { label: string, value: string, color?: string }) {
  return (
    <div className="bg-[#0a0a0a] p-4 border-l-2 border-[#00d4ff]">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className={`text-xl font-bold font-mono ${color}`}>{value}</div>
    </div>
  );
}

function ActionButton({ label, icon, onClick, color }: any) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center p-4 border border-[#2d2d2d] transition-all text-sm font-bold text-gray-300 ${color}`}
    >
      <span className="mr-3">{icon}</span>
      {label}
    </button>
  );
}
