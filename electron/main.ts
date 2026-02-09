import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { llmService } from '../backend/llm.js'
import { systemService } from '../backend/system.js'
import { initDB } from '../backend/db.js'
import { memoryService } from '../backend/memory.js'
import { codeEngine } from '../backend/code_engine.js'
import { captureScreen, recognizeText } from '../backend/vision.js'
import { pluginManager } from '../backend/plugin_manager.js'
import { workflowEngine } from '../backend/workflow_engine.js'
import { networkService } from '../backend/network.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

import { diagnostics } from '../backend/diagnostics.js'

// Initialize Backend Services
initDB();
memoryService.init();
pluginManager.init();
workflowEngine.init();

// Run Diagnostics on Startup
app.whenReady().then(async () => {
  await diagnostics.runAll();
});

// IPC Handlers
ipcMain.handle('memory-get-all', async (_, limit) => {
  return await memoryService.getAllContext(limit);
});

ipcMain.handle('memory-query', async (_, query) => {
  return await memoryService.queryContext(query);
});

ipcMain.handle('execute-command', async (_, command, userId) => {
  return await llmService.executeCommand(command, userId);
});

ipcMain.handle('network-status', async () => {
  return networkService.getStatus();
});

ipcMain.handle('network-toggle', async (_, enable) => {
  if (enable) {
    return networkService.startServer();
  } else {
    return networkService.stopServer();
  }
});

ipcMain.handle('network-rotate-token', async () => {
  return networkService.rotateToken();
});

ipcMain.handle('network-broadcast', async (_, type, payload) => {
  networkService.broadcast(type, payload);
});

// Forward sync events to renderer
networkService.onSyncData = (data) => {
  if (win) {
    win.webContents.send('network-sync-update', data);
  }
};

networkService.onTaskResult = (data) => {
  if (win) {
    win.webContents.send('network-task-result', data);
  }
};

ipcMain.handle('network-offload-task', async (_, prompt) => {
  // Broadcast request to all clients (simulating a swarm)
  // In a real P2P mesh, we'd target specific nodes. Here we broadcast.
  const taskId = `task_${Date.now()}`;
  networkService.broadcast('OFFLOAD_REQUEST', { taskId, prompt });
  return taskId;
});

ipcMain.handle('workflow-list', async () => {
  return await workflowEngine.loadWorkflows();
});

ipcMain.handle('workflow-save', async (_, workflow) => {
  return await workflowEngine.saveWorkflow(workflow);
});

ipcMain.handle('workflow-execute', async (_, workflowId) => {
  return await workflowEngine.executeWorkflow(workflowId);
});

ipcMain.handle('plugin-list', async () => {
  return pluginManager.getPlugins();
});

ipcMain.handle('plugin-execute', async (_, pluginId, commandId, args) => {
  return await pluginManager.executePluginCommand(pluginId, commandId, args);
});

ipcMain.handle('vision-capture', async () => {
  return await captureScreen();
});

ipcMain.handle('vision-ocr', async (_, imageDataUrl) => {
  return await recognizeText(imageDataUrl);
});

ipcMain.handle('system-info', async () => {
  return await systemService.getSystemInfo();
});

ipcMain.handle('system-action', async (_, action) => {
  return await systemService.executeSystemAction(action);
});

ipcMain.handle('code-list-projects', async () => {
  return await codeEngine.listProjects();
});

ipcMain.handle('code-create-project', async (_, name, type) => {
  return await codeEngine.createProject(name, type);
});

ipcMain.handle('code-generate', async (_, prompt, context) => {
  return await codeEngine.generateCode(prompt, context);
});

// The built directory structure
//
// ├─┬─ dist
// │ ├─ index.html
// │ ├─ assets
// │ └─ ...
// ├─┬─ dist-electron
// │ ├─ main.js
// │ └─ preload.js
//
process.env.DIST = path.join(__dirname, '../dist')
process.env.VITE_PUBLIC = app.isPackaged ? process.env.DIST : path.join(__dirname, '../public')

let win: BrowserWindow | null

// 🚧 Use ['ENV_NAME'] avoid vite:define plugin - Vite@2.x
const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']

function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 800,
    autoHideMenuBar: true, // Hide the menu bar
    icon: path.join(process.env.VITE_PUBLIC, 'electron-vite.svg'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: true,
      contextIsolation: false, // For easier IPC initially, but should be true for security in prod
    },
  })

  // Test active push message to Renderer-process.
  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', (new Date).toLocaleString())
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    // win.loadFile('dist/index.html')
    win.loadFile(path.join(process.env.DIST, 'index.html'))
  }
}

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

app.whenReady().then(createWindow)
