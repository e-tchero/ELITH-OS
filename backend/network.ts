import { WebSocketServer, WebSocket } from 'ws';
import { v4 as uuidv4 } from 'uuid';
import { randomBytes } from 'node:crypto';
import { llmService } from './llm.js';

interface Client {
  id: string;
  ws: WebSocket;
  authenticated: boolean;
  failedAuthAttempts: number;
}

class NetworkService {
  private wss: WebSocketServer | null = null;
  private clients: Map<string, Client> = new Map();
  private authToken: string = '';
  private port: number = 3300;
  private isRunning: boolean = false;

  constructor() {
    // Generate a secure token on startup, but server remains off until enabled
    this.rotateToken();
  }

  // Generate a new pairing token (64 bits of entropy, 16 hex characters)
  public rotateToken(): string {
    this.authToken = randomBytes(8).toString('hex');
    return this.authToken;
  }

  public getToken(): string {
    return this.authToken;
  }

  public getStatus() {
    return {
      running: this.isRunning,
      port: this.port,
      connectedClients: this.clients.size,
      token: this.authToken
    };
  }

  public startServer(port: number = 3300, host: string = '127.0.0.1'): boolean {
    if (this.isRunning) return true;

    try {
      this.port = port;
      // Loopback by default: the pairing token is the only thing standing
      // between a LAN client and remote command execution, so the server is
      // not reachable from the network unless a host is passed explicitly.
      this.wss = new WebSocketServer({ port: this.port, host });
      this.isRunning = true;

      this.wss.on('connection', (ws: WebSocket) => {
        const clientId = uuidv4();
        this.clients.set(clientId, { id: clientId, ws, authenticated: false, failedAuthAttempts: 0 });
        
        console.log(`[Network] Client connected: ${clientId}`);

        ws.on('message', async (message: string) => {
          try {
            const data = JSON.parse(message.toString());
            await this.handleMessage(clientId, data, ws);
          } catch (e) {
            console.error('[Network] Invalid message format');
          }
        });

        ws.on('close', () => {
          this.clients.delete(clientId);
          console.log(`[Network] Client disconnected: ${clientId}`);
        });
      });

      console.log(`[Network] Secure Server started on port ${this.port}`);
      return true;
    } catch (error) {
      console.error('[Network] Failed to start server:', error);
      return false;
    }
  }

  public stopServer(): boolean {
    if (!this.wss) return true;
    
    this.wss.close();
    this.wss = null;
    this.isRunning = false;
    this.clients.clear();
    console.log('[Network] Server stopped');
    return true;
  }

  // Broadcast a message to all authenticated clients
  public broadcast(type: string, payload: any) {
    const message = JSON.stringify({ type, payload });
    for (const client of this.clients.values()) {
      if (client.authenticated && client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(message);
      }
    }
  }

  private async handleMessage(clientId: string, data: any, ws: WebSocket) {
    const client = this.clients.get(clientId);
    if (!client) return;

    // 1. Authentication Handshake
    if (data.type === 'AUTH') {
      if (data.token === this.authToken) {
        client.authenticated = true;
        client.failedAuthAttempts = 0;
        ws.send(JSON.stringify({ type: 'AUTH_SUCCESS', message: 'Connected to E.L.I.T.H Core' }));
        console.log(`[Network] Client ${clientId} authenticated successfully.`);
      } else {
        client.failedAuthAttempts += 1;
        ws.send(JSON.stringify({ type: 'AUTH_FAILED', message: 'Invalid Token' }));
        console.warn(`[Network] Client ${clientId} failed auth attempt ${client.failedAuthAttempts}.`);
        // Drop clients that keep guessing the pairing token.
        if (client.failedAuthAttempts >= 5) {
          ws.close(1008, 'Too many failed authentication attempts');
        }
      }
      return;
    }

    // Enforce Authentication for all other commands
    if (!client.authenticated) {
      ws.send(JSON.stringify({ type: 'ERROR', message: 'Not Authenticated' }));
      return;
    }

    // 2. Command Execution (Remote Control)
    if (data.type === 'COMMAND') {
      console.log(`[Network] Executing remote command from ${clientId}: ${data.payload}`);
      try {
        const result = await llmService.executeCommand(data.payload, 'remote_user');
        ws.send(JSON.stringify({ type: 'COMMAND_RESULT', payload: result }));
      } catch (error: any) {
        ws.send(JSON.stringify({ type: 'ERROR', message: error.message }));
      }
    }

    // 3. Data Synchronization (Shared Clipboard/Context)
    if (data.type === 'SYNC_DATA') {
      console.log(`[Network] Sync data received from ${clientId}`);
      // Broadcast this data to ALL other clients (excluding sender if desired, but here we broadcast to all for simplicity or consistency)
      // Actually, usually we don't send back to sender, but for state consistency it's sometimes fine.
      // Let's broadcast to everyone else.
      for (const otherClient of this.clients.values()) {
        if (otherClient.id !== clientId && otherClient.authenticated && otherClient.ws.readyState === WebSocket.OPEN) {
          otherClient.ws.send(JSON.stringify({ type: 'SYNC_UPDATE', payload: data.payload, source: clientId }));
        }
      }
      // Also, we might want to emit this to the local Electron app via an event listener if we had one attached.
      if (this.onSyncData) {
        this.onSyncData(data.payload);
      }
    }

    // 4. Distributed Task Offloading (Swarm Protocol)
    if (data.type === 'OFFLOAD_REQUEST') {
      console.log(`[Network] Task offload request from ${clientId}`);
      try {
        // Execute the task locally
        const result = await llmService.executeCommand(data.payload.prompt, `offload_worker_${clientId}`);
        
        // Send result back to requester
        ws.send(JSON.stringify({ 
          type: 'OFFLOAD_RESPONSE', 
          taskId: data.payload.taskId, 
          result,
          workerId: 'MASTER_NODE' // Identify self
        }));
      } catch (error: any) {
        ws.send(JSON.stringify({ 
          type: 'OFFLOAD_ERROR', 
          taskId: data.payload.taskId, 
          error: error.message 
        }));
      }
    }

    // Handle Response from a Worker (if we are the Master requesting work)
    if (data.type === 'OFFLOAD_RESPONSE') {
       // Emit to UI or resolve pending promise
       if (this.onTaskResult) {
         this.onTaskResult(data);
       }
    }
  }

  public onSyncData: ((data: any) => void) | null = null;
  public onTaskResult: ((data: any) => void) | null = null;
}


export const networkService = new NetworkService();
