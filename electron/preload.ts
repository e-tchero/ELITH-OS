import { contextBridge, ipcRenderer } from 'electron'

// Channels the renderer is allowed to call on the main process. Anything
// else is refused, so compromised renderer code cannot reach handlers that
// were never meant for the UI.
const INVOKE_CHANNELS = new Set([
  'code-create-project',
  'code-generate',
  'code-list-projects',
  'execute-command',
  'memory-get-all',
  'memory-query',
  'network-broadcast',
  'network-offload-task',
  'network-rotate-token',
  'network-status',
  'network-toggle',
  'plugin-execute',
  'plugin-list',
  'system-action',
  'system-info',
  'vision-capture',
  'vision-ocr',
  'workflow-execute',
  'workflow-list',
  'workflow-save',
])

// Channels the main process is allowed to push events on.
const LISTEN_CHANNELS = new Set([
  'main-process-message',
  'network-sync-update',
  'network-task-result',
])

// --------- Expose some API to the Renderer process ---------
contextBridge.exposeInMainWorld('electron', {
  invoke: (channel: string, ...args: any[]) => {
    if (!INVOKE_CHANNELS.has(channel)) {
      return Promise.reject(new Error(`IPC channel not allowed: ${channel}`))
    }
    return ipcRenderer.invoke(channel, ...args)
  },
  ipcRenderer: {
    on: (channel: string, func: (...args: any[]) => void) => {
      if (!LISTEN_CHANNELS.has(channel)) {
        return () => undefined
      }
      const subscription = (_event: any, ...args: any[]) => func(...args)
      ipcRenderer.on(channel, subscription)
      return () => ipcRenderer.removeListener(channel, subscription)
    },
    removeListener: (channel: string, func: (...args: any[]) => void) => {
      if (!LISTEN_CHANNELS.has(channel)) return
      ipcRenderer.removeListener(channel, func)
    },
  },
})
