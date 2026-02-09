import React, { useState, useEffect } from 'react';
import { Database, Search, ArrowLeft, Trash2, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Memory() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [memories, setMemories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchMemories = async () => {
    setLoading(true);
    try {
      // @ts-ignore
      const result = await window.electron.invoke('memory-get-all', 20);
      if (result && result.ids) {
        const formatted = result.ids.map((id: string, index: number) => ({
            id,
            content: result.documents[index],
            metadata: result.metadatas[index]
        }));
        setMemories(formatted);
      }
    } catch (error) {
      console.error("Failed to fetch memories", error);
    }
    setLoading(false);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
        fetchMemories();
        return;
    }
    setLoading(true);
    try {
      // @ts-ignore
      const result = await window.electron.invoke('memory-query', query);
      // ChromaDB query result structure is slightly different (arrays of arrays)
      if (result && result.ids && result.ids.length > 0) {
         const formatted = result.ids[0].map((id: string, index: number) => ({
            id,
            content: result.documents[0][index],
            metadata: result.metadatas[0][index]
         }));
         setMemories(formatted);
      } else {
        setMemories([]);
      }
    } catch (error) {
        console.error("Search failed", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchMemories();
  }, []);

  return (
    <div className="h-screen w-screen bg-[#0a0a0a] text-white font-mono p-8 overflow-hidden flex flex-col">
      <div className="flex items-center justify-between mb-8 border-b border-[#2d2d2d] pb-4">
        <div className="flex items-center space-x-4">
            <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-[#2d2d2d] rounded-full text-gray-400 hover:text-white transition-colors">
                <ArrowLeft size={24} />
            </button>
            <h1 className="text-2xl font-bold text-[#00d4ff] flex items-center">
                <Database className="mr-3" /> MEMORY CORE
            </h1>
        </div>
        <div className="flex space-x-2">
            <button onClick={fetchMemories} className="p-2 hover:bg-[#2d2d2d] rounded text-gray-400 hover:text-[#00d4ff]">
                <RefreshCw size={20} />
            </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <form onSubmit={handleSearch} className="flex items-center bg-[#111] border border-[#2d2d2d] p-3 rounded focus-within:border-[#00d4ff] transition-colors">
            <Search className="text-gray-500 mr-3" />
            <input 
                type="text" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search memory vectors..." 
                className="bg-transparent border-none outline-none text-white w-full font-mono"
            />
        </form>
      </div>

      {/* Memory List */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin scrollbar-thumb-[#2d2d2d]">
        {loading ? (
            <div className="text-center text-gray-500 py-10">ACCESSING VECTOR STORE...</div>
        ) : memories.length === 0 ? (
            <div className="text-center text-gray-500 py-10">NO DATA FOUND IN MEMORY CORE</div>
        ) : (
            memories.map((mem) => (
                <div key={mem.id} className="bg-[#111] border border-[#2d2d2d] p-4 rounded hover:border-[#00d4ff]/50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                        <span className="text-xs text-[#00d4ff] font-bold">{mem.metadata?.type || 'UNKNOWN_TYPE'}</span>
                        <span className="text-xs text-gray-600 font-mono">{mem.id}</span>
                    </div>
                    <p className="text-gray-300 text-sm whitespace-pre-wrap">{mem.content}</p>
                    {mem.metadata && (
                        <div className="mt-2 pt-2 border-t border-[#2d2d2d] flex flex-wrap gap-2">
                            {Object.entries(mem.metadata).map(([k, v]) => (
                                k !== 'type' && (
                                    <span key={k} className="text-[10px] bg-[#2d2d2d] px-2 py-1 rounded text-gray-400">
                                        {k}: {String(v)}
                                    </span>
                                )
                            ))}
                        </div>
                    )}
                </div>
            ))
        )}
      </div>
    </div>
  );
}
