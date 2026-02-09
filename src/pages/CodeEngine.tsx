import React, { useState, useEffect } from 'react';
import { Folder, FileCode, Plus, Play, Cpu, Server } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function CodeEngine() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [prompt, setPrompt] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    // @ts-ignore
    const list = await window.electron.invoke('code-list-projects');
    setProjects(list || []);
    if (list && list.length > 0 && !selectedProject) {
        setSelectedProject(list[0]);
    }
  };

  const handleCreateProject = async () => {
    if (!newProjectName) return;
    // @ts-ignore
    await window.electron.invoke('code-create-project', newProjectName, 'react');
    setNewProjectName('');
    loadProjects();
  };

  const handleGenerate = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    // @ts-ignore
    const code = await window.electron.invoke('code-generate', prompt, selectedProject ? `Project: ${selectedProject.name}` : 'Current Project Context');
    setGeneratedCode(code);
    setIsGenerating(false);
  };

  return (
    <div className="h-screen w-screen bg-[#0a0a0a] text-white font-mono flex">
      {/* Sidebar - Projects */}
      <div className="w-64 border-r border-[#2d2d2d] bg-[#111] p-4 flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-[#00d4ff] font-bold">WORKSPACE</h2>
          <Server size={18} className="text-gray-500" />
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-2">
          {projects.map((p: any) => (
            <div 
              key={p.name} 
              onClick={() => setSelectedProject(p)}
              className={`flex items-center space-x-2 p-2 rounded cursor-pointer text-sm transition-colors ${selectedProject?.name === p.name ? 'bg-[#2d2d2d] text-[#00d4ff]' : 'hover:bg-[#2d2d2d] text-gray-400'}`}
            >
              <Folder size={16} className={selectedProject?.name === p.name ? 'text-[#00d4ff]' : 'text-yellow-500'} />
              <span>{p.name}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-[#2d2d2d]">
          <input 
            className="w-full bg-[#0a0a0a] border border-[#2d2d2d] p-2 text-xs text-white mb-2 outline-none focus:border-[#00d4ff]"
            placeholder="New Project Name..."
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.target.value)}
          />
          <button 
            onClick={handleCreateProject}
            className="w-full bg-[#2d2d2d] hover:bg-[#00d4ff] hover:text-black transition-colors p-2 text-xs flex items-center justify-center space-x-2"
          >
            <Plus size={14} /> <span>CREATE PROJECT</span>
          </button>
        </div>
      </div>

      {/* Main Content - Code Generation */}
      <div className="flex-1 flex flex-col">
        <header className="h-12 border-b border-[#2d2d2d] bg-[#111] flex items-center justify-between px-6">
          <div className="flex items-center">
             <FileCode className="text-[#00d4ff] mr-2" size={20} />
             <span className="font-bold">CODE ENGINE CORE</span>
          </div>
          <button 
            onClick={() => navigate('/dashboard')}
            className="px-4 py-1 border border-[#00d4ff] text-[#00d4ff] text-xs hover:bg-[#00d4ff] hover:text-black transition-colors"
          >
            [ BACK TO HUD ]
          </button>
        </header>

        <div className="flex-1 grid grid-cols-2 gap-0">
          {/* Input Panel */}
          <div className="p-6 border-r border-[#2d2d2d] flex flex-col">
            <h3 className="text-gray-400 text-sm mb-4">NATURAL LANGUAGE INSTRUCTION</h3>
            <textarea 
              className="flex-1 bg-[#111] border border-[#2d2d2d] p-4 text-sm outline-none focus:border-[#00d4ff] resize-none font-mono"
              placeholder="Describe the code you want to generate..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
            <button 
              onClick={handleGenerate}
              disabled={isGenerating}
              className="mt-4 bg-[#00d4ff] text-black font-bold py-3 px-6 flex items-center justify-center space-x-2 hover:bg-[#00b8dd] disabled:opacity-50"
            >
              {isGenerating ? <Cpu className="animate-spin" /> : <Play size={18} />}
              <span>{isGenerating ? 'GENERATING...' : 'GENERATE CODE'}</span>
            </button>
          </div>

          {/* Output Panel */}
          <div className="p-6 flex flex-col bg-[#1e1e1e]">
            <h3 className="text-gray-400 text-sm mb-4">GENERATED OUTPUT</h3>
            <div className="flex-1 overflow-auto bg-[#0a0a0a] border border-[#2d2d2d] p-4">
              <pre className="text-xs text-green-400 whitespace-pre-wrap font-mono">
                {generatedCode || '// Output will appear here...'}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
