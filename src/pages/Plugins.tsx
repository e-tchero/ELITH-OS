import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Play, AlertCircle } from 'lucide-react';

interface Plugin {
  id: string;
  name: string;
  version: string;
  description: string;
  commands: string[];
}

const Plugins: React.FC = () => {
  const navigate = useNavigate();
  const [plugins, setPlugins] = useState<Plugin[]>([]);
  const [selectedPlugin, setSelectedPlugin] = useState<Plugin | null>(null);
  const [output, setOutput] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPlugins();
  }, []);

  const fetchPlugins = async () => {
    try {
      // @ts-ignore
      const list = await window.electron.invoke('plugin-list');
      setPlugins(list);
    } catch (error) {
      console.error('Failed to load plugins:', error);
    }
  };

  const executeCommand = async (command: string) => {
    if (!selectedPlugin) return;
    
    setLoading(true);
    setOutput(prev => [...prev, `[EXEC] Running ${command} on ${selectedPlugin.name}...`]);
    
    try {
      // @ts-ignore
      const result = await window.electron.invoke('plugin-execute', selectedPlugin.id, command, { city: 'Sector 7' });
      setOutput(prev => [...prev, `[RESULT] ${JSON.stringify(result, null, 2)}`]);
    } catch (error: any) {
      setOutput(prev => [...prev, `[ERROR] ${error.message}`]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-gray-900 text-purple-500 font-mono p-6 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 border-b border-purple-800 pb-2">
        <h1 className="text-2xl font-bold tracking-wider flex items-center gap-2">
          <Package /> PLUGIN FRAMEWORK
        </h1>
          <button 
          onClick={() => navigate('/dashboard')}
          className="px-4 py-1 border border-purple-700 hover:bg-purple-900 transition-colors"
        >
          [ BACK TO HUD ]
        </button>
      </div>

      <div className="flex-1 flex gap-6 overflow-hidden">
        
        {/* Left: Plugin List */}
        <div className="w-1/3 flex flex-col gap-2 overflow-y-auto">
          <h2 className="text-sm font-bold text-purple-400 mb-2">INSTALLED MODULES</h2>
          {plugins.map(plugin => (
            <div 
              key={plugin.id}
              onClick={() => setSelectedPlugin(plugin)}
              className={`p-4 border cursor-pointer transition-all ${
                selectedPlugin?.id === plugin.id 
                  ? 'bg-purple-900/40 border-purple-400 text-white' 
                  : 'border-purple-800 hover:bg-purple-900/20'
              }`}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold">{plugin.name}</span>
                <span className="text-xs bg-purple-900 px-2 rounded">v{plugin.version}</span>
              </div>
              <p className="text-xs text-purple-300/70">{plugin.description}</p>
            </div>
          ))}
          
          {plugins.length === 0 && (
            <div className="p-4 border border-dashed border-purple-800 text-center text-gray-500">
              No plugins detected.
            </div>
          )}
        </div>

        {/* Center: Details & Actions */}
        <div className="w-1/3 flex flex-col border border-purple-800 bg-black/40 p-4">
          {selectedPlugin ? (
            <>
              <h2 className="text-xl font-bold mb-4 border-b border-purple-900 pb-2">{selectedPlugin.name}</h2>
              <div className="mb-6">
                <h3 className="text-xs text-purple-400 mb-2">AVAILABLE COMMANDS</h3>
                <div className="flex flex-col gap-2">
                  {selectedPlugin.commands.map(cmd => (
                    <button
                      key={cmd}
                      onClick={() => executeCommand(cmd)}
                      disabled={loading}
                      className="flex items-center gap-2 px-4 py-2 border border-purple-600 hover:bg-purple-900 text-left transition-colors text-sm"
                    >
                      <Play size={14} /> {cmd}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-auto text-xs text-gray-500">
                <p>Plugin ID: {selectedPlugin.id}</p>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-purple-800">
              <Package size={48} className="mb-4 opacity-50" />
              <p>Select a module to configure</p>
            </div>
          )}
        </div>

        {/* Right: Execution Log */}
        <div className="w-1/3 flex flex-col border border-purple-800 bg-black p-4">
          <h2 className="text-sm font-bold text-purple-400 mb-2">EXECUTION SANDBOX LOG</h2>
          <div className="flex-1 overflow-auto whitespace-pre-wrap font-mono text-xs text-purple-300">
            {output.length > 0 ? output.join('\n\n') : <span className="text-gray-700 italic">Ready...</span>}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Plugins;
