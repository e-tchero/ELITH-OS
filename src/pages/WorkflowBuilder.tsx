import React, { useState, useCallback, useEffect } from 'react';
import ReactFlow, { 
  addEdge, 
  MiniMap, 
  Controls, 
  Background, 
  useNodesState, 
  useEdgesState,
  MarkerType
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useNavigate } from 'react-router-dom';
import { Play, Save, Workflow as WorkflowIcon } from 'lucide-react';
import { Node } from 'reactflow';

interface WorkflowNodeData {
  label: string;
  actionType: string;
  command?: string;
  prompt?: string;
}

const initialNodes: Node<WorkflowNodeData>[] = [
  { 
    id: '1', 
    type: 'input', 
    data: { label: 'START: Manual Trigger', actionType: 'trigger' }, 
    position: { x: 250, y: 5 } 
  },
  { 
    id: '2', 
    data: { label: 'ACTION: System Check', actionType: 'system', command: 'check' }, 
    position: { x: 100, y: 100 } 
  },
  { 
    id: '3', 
    data: { label: 'LLM: Analyze Status', actionType: 'llm', prompt: 'Analyze system status and advise.' }, 
    position: { x: 400, y: 100 } 
  },
];

const initialEdges = [
  { id: 'e1-2', source: '1', target: '2', animated: true },
  { id: 'e1-3', source: '1', target: '3', animated: true },
];

const WorkflowBuilder: React.FC = () => {
  const navigate = useNavigate();
  const [nodes, setNodes, onNodesChange] = useNodesState<WorkflowNodeData>(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [workflowName, setWorkflowName] = useState('New Protocol');
  const [status, setStatus] = useState('');

  const onConnect = useCallback((params: any) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  const handleSave = async () => {
    setStatus('Saving protocol...');
    const workflow = {
      id: `wf_${Date.now()}`,
      name: workflowName,
      nodes,
      edges
    };
    try {
      // @ts-ignore
      await window.electron.invoke('workflow-save', workflow);
      setStatus('Protocol saved successfully.');
    } catch (err) {
      console.error(err);
      setStatus('Error saving protocol.');
    }
  };

  const handleExecute = async () => {
    // For demo purposes, we'll save then execute, or just mock execution of the current state
    // In a real app, we'd execute the saved ID
    setStatus('Executing protocol sequence...');
    try {
      // Temporary: Save first then execute
      const id = `wf_${Date.now()}`;
      const workflow = { id, name: workflowName, nodes, edges };
      // @ts-ignore
      await window.electron.invoke('workflow-save', workflow);
      // @ts-ignore
      await window.electron.invoke('workflow-execute', id);
      setStatus('Execution completed.');
    } catch (err) {
      console.error(err);
      setStatus('Execution failed.');
    }
  };

  return (
    <div className="h-screen bg-gray-900 text-blue-500 font-mono flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center p-4 border-b border-blue-800 bg-[#0a0a0a]">
        <div className="flex items-center gap-4">
          <WorkflowIcon />
          <input 
            value={workflowName}
            onChange={(e) => setWorkflowName(e.target.value)}
            className="bg-transparent border-b border-blue-800 text-xl font-bold focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-blue-300">{status}</span>
          <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 border border-blue-600 hover:bg-blue-900 transition-colors">
            <Save size={16} /> SAVE
          </button>
          <button onClick={handleExecute} className="flex items-center gap-2 px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white transition-colors">
            <Play size={16} /> RUN
          </button>
          <button 
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 border border-blue-700 hover:bg-blue-900 transition-colors ml-4"
          >
            [ EXIT ]
          </button>
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex-1 relative bg-black">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
          className="bg-black"
        >
          <Controls className="bg-gray-800 border-gray-700 fill-blue-500" />
          <MiniMap className="bg-gray-900 border-blue-900" nodeColor="#3b82f6" />
          <Background color="#1e3a8a" gap={16} />
        </ReactFlow>
        
        {/* Overlay Instructions */}
        <div className="absolute bottom-4 left-4 bg-black/80 p-4 border border-blue-900 text-xs text-blue-300 pointer-events-none">
          <p>Double-click nodes to edit (Not implemented in demo)</p>
          <p>Drag to connect nodes</p>
          <p>Right-click to delete</p>
        </div>
      </div>
    </div>
  );
};

export default WorkflowBuilder;
