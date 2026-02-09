import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wifi, Shield, RefreshCw, Smartphone, Server } from 'lucide-react';

const Network: React.FC = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState({ running: false, port: 3300, connectedClients: 0, token: '---' });
  const [loading, setLoading] = useState(false);
  const [sharedText, setSharedText] = useState('');
  const [syncLog, setSyncLog] = useState<string[]>([]);
  const [taskPrompt, setTaskPrompt] = useState('');
  const [taskResults, setTaskResults] = useState<any[]>([]);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 5000);

    // Listen for sync updates
    // @ts-ignore
    window.electron.ipcRenderer?.on('network-sync-update', (_: any, data: any) => {
      setSyncLog(prev => [...prev, `[RX] ${JSON.stringify(data)}`]);
      if (typeof data === 'string') setSharedText(data);
    });

    // Listen for task results
    // @ts-ignore
    window.electron.ipcRenderer?.on('network-task-result', (_: any, data: any) => {
       setTaskResults(prev => [...prev, data]);
    });

    return () => clearInterval(interval);
  }, []);

  const broadcastData = async () => {
    if (!sharedText) return;
    try {
      // @ts-ignore
      await window.electron.invoke('network-broadcast', 'SYNC_DATA', sharedText);
      setSyncLog(prev => [...prev, `[TX] ${sharedText}`]);
    } catch (err) {
      console.error(err);
    }
  };

  const offloadTask = async () => {
    if (!taskPrompt) return;
    try {
      // @ts-ignore
      const taskId = await window.electron.invoke('network-offload-task', taskPrompt);
      setTaskResults(prev => [...prev, { type: 'PENDING', taskId, workerId: 'BROADCAST', result: 'Waiting for available nodes...' }]);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStatus = async () => {
    try {
      // @ts-ignore
      const s = await window.electron.invoke('network-status');
      setStatus(s);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleServer = async () => {
    setLoading(true);
    try {
      // @ts-ignore
      await window.electron.invoke('network-toggle', !status.running);
      await fetchStatus();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const rotateToken = async () => {
    try {
      // @ts-ignore
      const newToken = await window.electron.invoke('network-rotate-token');
      setStatus(prev => ({ ...prev, token: newToken }));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="h-screen bg-gray-900 text-cyan-500 font-mono p-6 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 border-b border-cyan-800 pb-2">
        <h1 className="text-2xl font-bold tracking-wider flex items-center gap-2">
          <Wifi /> NETWORK COMMAND
        </h1>
        <button 
          onClick={() => navigate('/dashboard')}
          className="px-4 py-1 border border-cyan-700 hover:bg-cyan-900 transition-colors"
        >
          [ BACK TO HUD ]
        </button>
      </div>

      <div className="flex-1 flex gap-6 overflow-hidden">
        
        {/* Left: Server Control */}
        <div className="w-1/2 flex flex-col border border-cyan-800 bg-black/40 p-6 items-center justify-center text-center">
          <div className={`w-32 h-32 rounded-full border-4 flex items-center justify-center mb-6 transition-all ${status.running ? 'border-green-500 shadow-[0_0_30px_rgba(34,197,94,0.3)]' : 'border-red-900 grayscale opacity-50'}`}>
            <Server size={64} className={status.running ? 'text-green-500' : 'text-red-900'} />
          </div>

          <h2 className="text-2xl font-bold mb-2">SECURE GATEWAY</h2>
          <p className="text-sm text-cyan-400 mb-8">
            {status.running 
              ? `ONLINE | LISTENING ON PORT ${status.port}` 
              : 'OFFLINE | REMOTE ACCESS DISABLED'}
          </p>

          <button
            onClick={toggleServer}
            disabled={loading}
            className={`px-8 py-3 font-bold text-lg border-2 transition-all ${
              status.running 
                ? 'border-red-600 text-red-500 hover:bg-red-900/30' 
                : 'border-green-600 text-green-500 hover:bg-green-900/30'
            }`}
          >
            {loading ? 'PROCESSING...' : (status.running ? 'TERMINATE UPLINK' : 'INITIATE UPLINK')}
          </button>
        </div>

        {/* Right: Security & Pairing */}
        <div className="w-1/2 flex flex-col gap-6">
          
          {/* Pairing Token */}
          <div className="flex-1 border border-cyan-800 bg-black/60 p-6 flex flex-col">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Shield /> ACCESS CREDENTIALS
            </h2>
            <div className="flex-1 flex flex-col items-center justify-center">
              <p className="text-sm text-gray-400 mb-2">CURRENT SESSION TOKEN</p>
              <div className="text-5xl font-black tracking-widest text-white mb-6 bg-cyan-900/20 px-8 py-4 rounded border border-cyan-500/30">
                {status.token}
              </div>
              <button 
                onClick={rotateToken}
                className="flex items-center gap-2 text-sm text-cyan-400 hover:text-white transition-colors"
              >
                <RefreshCw size={14} /> ROTATE TOKEN
              </button>
            </div>
          </div>

          {/* Connected Devices */}
          <div className="flex-1 border border-cyan-800 bg-black/60 p-6 flex flex-col min-h-0">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Smartphone /> CONNECTED NODES
            </h2>
            <div className="flex-1 overflow-auto mb-4">
              {status.connectedClients > 0 ? (
                <div className="space-y-2">
                  {[...Array(status.connectedClients)].map((_, i) => (
                    <div key={i} className="flex justify-between items-center p-3 bg-cyan-900/10 border border-cyan-800">
                      <span className="font-mono text-sm">REMOTE_UNIT_{i+1}</span>
                      <span className="text-xs text-green-500">AUTHENTICATED</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-600 italic">
                  No active connections.
                </div>
              )}
            </div>

            {/* Sync Area */}
            <div className="border-t border-cyan-800 pt-4 flex flex-col gap-2">
              <h3 className="text-sm font-bold text-cyan-400">SHARED DATA UPLINK</h3>
              <div className="flex gap-2">
                <input 
                  value={sharedText}
                  onChange={(e) => setSharedText(e.target.value)}
                  className="flex-1 bg-black border border-cyan-700 p-2 text-sm focus:outline-none"
                  placeholder="Enter data to broadcast..."
                />
                <button 
                  onClick={broadcastData}
                  disabled={!status.running}
                  className="px-4 bg-cyan-900 hover:bg-cyan-800 disabled:opacity-50 text-xs font-bold"
                >
                  SEND
                </button>
              </div>
              <div className="h-24 overflow-y-auto bg-black/50 border border-cyan-900 p-2 text-xs font-mono text-gray-400">
                {syncLog.map((log, i) => <div key={i}>{log}</div>)}
              </div>
            </div>

            {/* Distributed Task Offloading */}
            <div className="border-t border-cyan-800 pt-4 flex flex-col gap-2 mt-4">
              <h3 className="text-sm font-bold text-cyan-400">DISTRIBUTED TASK OFFLOADING</h3>
              <div className="flex gap-2">
                <input 
                  value={taskPrompt}
                  onChange={(e) => setTaskPrompt(e.target.value)}
                  className="flex-1 bg-black border border-cyan-700 p-2 text-sm focus:outline-none"
                  placeholder="Enter task for swarm..."
                />
                <button 
                  onClick={offloadTask}
                  disabled={!status.running}
                  className="px-4 bg-cyan-900 hover:bg-cyan-800 disabled:opacity-50 text-xs font-bold"
                >
                  OFFLOAD
                </button>
              </div>
              <div className="h-32 overflow-y-auto bg-black/50 border border-cyan-900 p-2 text-xs font-mono text-gray-400">
                {taskResults.map((res, i) => (
                  <div key={i} className="mb-2 border-b border-cyan-900/30 pb-1">
                    <span className="text-green-500 font-bold">[{res.workerId || 'SYSTEM'}]</span> 
                    <span className="ml-2 text-cyan-300">{res.result}</span>
                    {res.error && <span className="ml-2 text-red-500">{res.error}</span>}
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default Network;
