import fs from 'fs/promises';
import path from 'path';
import { app } from 'electron';
import { llmService } from './llm.js';

// Base workspace directory (Documents/ELITH_Workspace)
const WORKSPACE_DIR = path.join(app.getPath('documents'), 'ELITH_Workspace');

// Ensure workspace exists
(async () => {
  try {
    await fs.mkdir(WORKSPACE_DIR, { recursive: true });
  } catch (err) {
    console.error('Failed to create workspace:', err);
  }
})();

export const codeEngine = {
  async listProjects() {
    try {
      const entries = await fs.readdir(WORKSPACE_DIR, { withFileTypes: true });
      return entries
        .filter(dirent => dirent.isDirectory())
        .map(dirent => ({
          name: dirent.name,
          path: path.join(WORKSPACE_DIR, dirent.name),
          lastModified: new Date() // Placeholder, could read stat
        }));
    } catch (error) {
      return [];
    }
  },

  async createProject(name: string, type: 'react' | 'node' | 'python') {
    const projectPath = path.join(WORKSPACE_DIR, name);
    try {
      await fs.mkdir(projectPath, { recursive: true });
      
      // Basic Scaffolding based on type
      if (type === 'react') {
        // Create a simple Vite-like structure
        await fs.mkdir(path.join(projectPath, 'src'));
        await fs.mkdir(path.join(projectPath, 'public'));
        await fs.writeFile(path.join(projectPath, 'package.json'), JSON.stringify({
          name: name,
          version: "0.1.0",
          scripts: { "dev": "vite", "build": "vite build" }
        }, null, 2));
        await fs.writeFile(path.join(projectPath, 'src', 'App.jsx'), `export default function App() { return <h1>Hello ${name}</h1> }`);
      } else if (type === 'node') {
        await fs.writeFile(path.join(projectPath, 'package.json'), JSON.stringify({
          name: name,
          version: "1.0.0",
          main: "index.js"
        }, null, 2));
        await fs.writeFile(path.join(projectPath, 'index.js'), `console.log("Hello ${name}");`);
      } else if (type === 'python') {
        await fs.writeFile(path.join(projectPath, 'main.py'), `print("Hello ${name}")`);
      }

      return { success: true, path: projectPath };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  async generateCode(prompt: string, context: string) {
    // Leverage LLM to generate code snippet
    const systemPrompt = `You are the Code Engine. Generate clean, efficient code based on the user's request. 
    Return ONLY the code block without markdown formatting if possible, or wrapped in a standard block.`;
    
    return await llmService.executeCommand(`${systemPrompt}\nContext: ${context}\nRequest: ${prompt}`, 'system_code_engine');
  }
};
