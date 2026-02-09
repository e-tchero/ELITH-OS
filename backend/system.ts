import si from 'systeminformation';
import { exec } from 'child_process';
import util from 'util';

const execPromise = util.promisify(exec);

export const systemService = {
  async getSystemInfo() {
    try {
      const [cpu, mem, network] = await Promise.all([
        si.currentLoad(),
        si.mem(),
        si.networkInterfaces()
      ]);

      const mainNet = Array.isArray(network) 
        ? network.find(n => !n.internal && n.operstate === 'up') 
        : Object.values(network).flat().find((n: any) => !n.internal && n.operstate === 'up');

      return {
        cpu: `${Math.round(cpu.currentLoad)}%`,
        memory: `${Math.round(mem.active / 1024 / 1024 / 1024 * 10) / 10}GB / ${Math.round(mem.total / 1024 / 1024 / 1024 * 10) / 10}GB`,
        status: mainNet ? 'ONLINE (LOCAL)' : 'OFFLINE',
        processes: (await si.processes()).all // Get actual process count
      };
    } catch (error) {
      console.error('System Info Error:', error);
      return { cpu: 'ERR', memory: 'ERR', status: 'ERR' };
    }
  },

  async runApp(appPath: string) {
    try {
      // Windows start command
      await execPromise(`start "" "${appPath}"`);
      return { success: true, message: `Launched ${appPath}` };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  async executeSystemAction(action: 'shutdown' | 'restart' | 'lock' | 'sleep' | 'mute' | 'wifi' | 'display') {
    const commands = {
      shutdown: 'shutdown /s /t 0',
      restart: 'shutdown /r /t 0',
      lock: 'rundll32.exe user32.dll,LockWorkStation',
      sleep: 'rundll32.exe powrprof.dll,SetSuspendState 0,1,0',
      mute: 'powershell -c "(New-Object -ComObject WScript.Shell).SendKeys([char]173)"',
      wifi: 'start ms-settings:network-wifi',
      display: 'start ms-settings:display'
    };

    try {
      if (commands[action]) {
        await execPromise(commands[action]);
        return { success: true, message: `System ${action} initiated.` };
      }
      return { success: false, error: 'Invalid action' };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }
};
