import { ElithPlugin, PluginContext } from '../plugin_manager';

const weatherPlugin: ElithPlugin = {
  id: 'core-weather',
  name: 'Tactical Weather Intel',
  version: '1.0.0',
  description: 'Provides atmospheric conditions for operational planning.',
  permissions: ['network'],

  onLoad: async (ctx: PluginContext) => {
    ctx.log('Weather systems online.');
  },

  commands: [
    {
      id: 'get-weather',
      name: 'Get Local Weather',
      handler: async (args: { city: string }) => {
        // Mock data for offline demonstration
        // In a real scenario, this would fetch from an API if online mode is enabled
        const city = args.city || 'Unknown Sector';
        return {
          location: city,
          temp: '22°C',
          condition: 'Overcast',
          wind: '12 km/h NW',
          tactical_advisory: 'Conditions favorable for ground operations.'
        };
      }
    }
  ]
};

export default weatherPlugin;
