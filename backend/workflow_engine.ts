import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { llmService } from './llm.js';
import { systemService } from './system.js';

interface WorkflowNode {
  id: string;
  type: string; // 'action' | 'trigger' | 'condition'
  data: {
    label: string;
    actionType?: string; // 'system' | 'llm' | 'script'
    command?: string;
    prompt?: string;
  };
}

interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
}

interface Workflow {
  id: string;
  name: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

class WorkflowEngine {
  private workflowsDir: string;

  constructor() {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    this.workflowsDir = path.join(__dirname, '../workflows');
  }

  async init() {
    try {
      await fs.access(this.workflowsDir);
    } catch {
      await fs.mkdir(this.workflowsDir, { recursive: true });
    }
  }

  async saveWorkflow(workflow: Workflow) {
    const filePath = path.join(this.workflowsDir, `${workflow.id}.json`);
    await fs.writeFile(filePath, JSON.stringify(workflow, null, 2));
    return { success: true, path: filePath };
  }

  async loadWorkflows(): Promise<Workflow[]> {
    try {
      const files = await fs.readdir(this.workflowsDir);
      const workflows = [];
      for (const file of files) {
        if (file.endsWith('.json')) {
          const content = await fs.readFile(path.join(this.workflowsDir, file), 'utf-8');
          workflows.push(JSON.parse(content));
        }
      }
      return workflows;
    } catch (error) {
      console.error('Error loading workflows:', error);
      return [];
    }
  }

  async executeWorkflow(workflowId: string) {
    const workflows = await this.loadWorkflows();
    const workflow = workflows.find(w => w.id === workflowId);
    
    if (!workflow) throw new Error(`Workflow ${workflowId} not found`);

    console.log(`[WorkflowEngine] Starting execution of: ${workflow.name}`);
    
    // Find Start Node (node with no incoming edges)
    const targetIds = new Set(workflow.edges.map(e => e.target));
    const startNode = workflow.nodes.find(n => !targetIds.has(n.id));

    if (!startNode) {
        throw new Error("Invalid workflow: No start node found.");
    }

    await this.processNode(startNode, workflow);
    return { status: 'completed', workflow: workflow.name };
  }

  private async processNode(node: WorkflowNode, workflow: Workflow) {
    console.log(`[WorkflowEngine] Processing Node: ${node.data.label} (${node.id})`);

    // Execute Action
    if (node.data.actionType === 'llm' && node.data.prompt) {
      await llmService.executeCommand(node.data.prompt, 'system_workflow');
    } else if (node.data.actionType === 'system' && node.data.command) {
        // Safe mapping for system commands
        if (node.data.command === 'lock') await systemService.executeSystemAction('lock');
        // Add more mappings as needed
    }

    // Find Next Node
    const edges = workflow.edges.filter(e => e.source === node.id);
    for (const edge of edges) {
      const nextNode = workflow.nodes.find(n => n.id === edge.target);
      if (nextNode) {
        // Sequential execution for now
        await this.processNode(nextNode, workflow);
      }
    }
  }
}

export const workflowEngine = new WorkflowEngine();
