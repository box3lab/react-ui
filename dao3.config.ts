import type { IDao3Config } from 'vite-plugin-arenapro-script';

export default {
  bundles: {
    elements: {
      client: { entry: 'elements.ts' },
      server: { entry: 'elements.ts' },
      enable: true,
    },
    hooks: {
      client: { entry: 'hooks.ts' },
      server: { entry: 'hooks.ts' },
      enable: true,
    },
    renderer: {
      client: { entry: 'renderer.ts' },
      server: { entry: 'renderer.ts' },
      enable: true,
    },
  },
} as IDao3Config;
