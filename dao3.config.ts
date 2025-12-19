import type { IDao3Config } from 'vite-plugin-arenapro-script';

export default {
  bundles: {
    'bundle.client': {
      client: { entry: 'app.tsx' },
      server: { entry: 'elements.ts' },
      enable: true,
    },
    // elements: {
    //   client: { entry: 'elements/index.ts' },
    //   server: { entry: 'elements.ts' },
    //   enable: true,
    // },
    // hooks: {
    //   client: { entry: 'hooks/index.ts' },
    //   server: { entry: 'hooks.ts' },
    //   enable: true,
    // },
    // renderer: {
    //   client: { entry: 'renderer.ts' },
    //   server: { entry: 'renderer.ts' },
    //   enable: true,
    // },
  },
} as IDao3Config;
