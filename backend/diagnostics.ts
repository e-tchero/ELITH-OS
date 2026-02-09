import { db } from './db';
import { Ollama } from 'ollama';
import { app } from 'electron';
import path from 'path';
import fs from 'fs';

export const diagnostics = {
  async runAll() {
    console.log('--- STARTING SYSTEM DIAGNOSTICS ---');
    const results = {
      database: await this.testDatabase(),
      llm: await this.testLLM(),
      workspace: await this.testWorkspace(),
      timestamp: new Date().toISOString()
    };
    console.log('--- DIAGNOSTICS COMPLETE ---');
    console.log(JSON.stringify(results, null, 2));
    return results;
  },

  async testDatabase() {
    try {
      const row = db.prepare('SELECT 1 as val').get();
      // @ts-ignore
      if (row && row.val === 1) {
        console.log('✅ Database: Connected and query successful.');
        return { status: 'ok' };
      } else {
        throw new Error('Select 1 returned unexpected result');
      }
    } catch (error: any) {
      console.error('❌ Database Error:', error.message);
      return { status: 'error', message: error.message };
    }
  },

  async testLLM() {
    try {
      const ollama = new Ollama({ host: 'http://localhost:11434' });
      // Check if model exists in list
      const list = await ollama.list();
      const modelName = 'qwen-local';
      const hasModel = list.models.some(m => m.name.includes('qwen') || m.name.includes(modelName));
      
      if (hasModel) {
         console.log(`✅ LLM: Ollama connected. Model '${modelName}' found.`);
         return { status: 'ok', model: modelName };
      } else {
         console.warn(`⚠️ LLM: Ollama connected but '${modelName}' not found in list. Available: ${list.models.map(m => m.name).join(', ')}`);
         return { status: 'warning', message: 'Model not found' };
      }
    } catch (error: any) {
      console.error('❌ LLM Error:', error.message);
      return { status: 'error', message: 'Is Ollama running? ' + error.message };
    }
  },

  async testWorkspace() {
    try {
        const WORKSPACE_DIR = path.join(app.getPath('documents'), 'ELITH_Workspace');
        if (fs.existsSync(WORKSPACE_DIR)) {
            console.log(`✅ Workspace: Directory exists at ${WORKSPACE_DIR}`);
            return { status: 'ok', path: WORKSPACE_DIR };
        } else {
            console.log(`ℹ️ Workspace: Directory does not exist, attempting creation...`);
            fs.mkdirSync(WORKSPACE_DIR, { recursive: true });
            console.log(`✅ Workspace: Created successfully.`);
            return { status: 'ok', path: WORKSPACE_DIR };
        }
    } catch (error: any) {
        console.error('❌ Workspace Error:', error.message);
        return { status: 'error', message: error.message };
    }
  }
};
