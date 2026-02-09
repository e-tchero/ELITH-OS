import { Ollama } from 'ollama';
import { memoryService } from './memory.js';
import { db } from './db.js';

const ollama = new Ollama({ host: 'http://localhost:11434' });

export const llmService = {
  async executeCommand(command: string, userId: string) {
    try {
      // 1. Log execution start
      const logId = `exec_${Date.now()}`;
      const insertLog = db.prepare('INSERT INTO execution_logs (id, user_id, command, status) VALUES (?, ?, ?, ?)');
      insertLog.run(logId, userId || 'guest', command, 'running');

      // 2. Retrieve Context (Memory)
      const context: any = await memoryService.queryContext(command);
      const contextStr = context.documents && context.documents.length > 0 
        ? JSON.stringify(context.documents) 
        : '';

      // 3. Process with LLM
      const response = await ollama.chat({
        model: 'qwen-local',
        messages: [
          { role: 'system', content: `You are E.L.I.T.H. Use the following memory context if relevant: ${contextStr}` },
          { role: 'user', content: command }
        ]
      });

      const llmContent = response.message.content;

      // 4. Log completion
      const updateLog = db.prepare('UPDATE execution_logs SET status = ?, result = ?, completed_at = CURRENT_TIMESTAMP WHERE id = ?');
      updateLog.run('completed', llmContent, logId);

      // 5. Store new interaction in Memory
      await memoryService.addContext(logId, `User: ${command}\nAssistant: ${llmContent}`, { type: 'interaction' });

      return llmContent;

    } catch (error: any) {
      console.error('Execution error:', error);
      return `Error: ${error.message}`;
    }
  }
};
