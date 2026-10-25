import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

// Define the Plugin Interface
export interface ElithPlugin {
  id: string;
  name: string;
  version: string;
  description: string;
  permissions: string[]; // e.g., ['filesystem', 'network']
  onLoad?: (context: PluginContext) => Promise<void>;
  onUnload?: () => Promise<void>;
  commands: PluginCommand[];
}

export interface PluginCommand {
  id: string;
  name: string;
  handler: (args: any) => Promise<any>;
}

// Context passed to plugins (The "Sandbox" API)
export interface PluginContext {
  log: (msg: string) => void;
  // We can add restricted system access here later
}

class PluginManager {
  private plugins: Map<string, ElithPlugin> = new Map();
  private pluginDir: string;

  constructor() {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    this.pluginDir = path.join(__dirname, 'plugins');
  }

  async init() {
    await this.ensurePluginDir();
    await this.loadPlugins();
  }

  private async ensurePluginDir() {
    try {
      await fs.access(this.pluginDir);
    } catch {
      await fs.mkdir(this.pluginDir, { recursive: true });
    }
  }

  async loadPlugins() {
    console.log(`[PluginManager] Loading plugins from ${this.pluginDir}...`);
    try {
      const files = await fs.readdir(this.pluginDir);
      
      for (const file of files) {
        if (file.endsWith('.js') || file.endsWith('.ts')) {
          await this.loadPlugin(path.join(this.pluginDir, file));
        }
      }
    } catch (error) {
      console.error('[PluginManager] Error reading plugin directory:', error);
    }
  }

  async loadPlugin(filePath: string) {
    try {
      // Dynamic import of the plugin module
      // Note: In a real production environment, we might use vm2 or separate processes for true sandboxing.
      // For this "Phase 2" implementation, we trust local plugins but wrap them in a logical boundary.
      // @vite-ignore keeps the bundler from rewriting this into a glob import,
      // which breaks loading plugins from absolute paths at runtime.
      const importModule = (spec: string) => import(/* @vite-ignore */ spec);
      const module = await importModule(`file://${filePath}`);
      const plugin: ElithPlugin = module.default;

      if (!plugin || !plugin.id) {
        console.warn(`[PluginManager] Invalid plugin at ${filePath}`);
        return;
      }

      // Initialize
      if (plugin.onLoad) {
        await plugin.onLoad({
          log: (msg) => console.log(`[Plugin:${plugin.name}] ${msg}`),
        });
      }

      this.plugins.set(plugin.id, plugin);
      console.log(`[PluginManager] Loaded: ${plugin.name} v${plugin.version}`);
    } catch (error) {
      console.error(`[PluginManager] Failed to load plugin ${filePath}:`, error);
    }
  }

  getPlugins() {
    return Array.from(this.plugins.values()).map(p => ({
      id: p.id,
      name: p.name,
      version: p.version,
      description: p.description,
      commands: p.commands.map(c => c.name)
    }));
  }

  async executePluginCommand(pluginId: string, commandId: string, args: any) {
    const plugin = this.plugins.get(pluginId);
    if (!plugin) throw new Error(`Plugin ${pluginId} not found`);

    const command = plugin.commands.find(c => c.id === commandId);
    if (!command) throw new Error(`Command ${commandId} not found in plugin ${pluginId}`);

    return await command.handler(args);
  }
}

export const pluginManager = new PluginManager();
