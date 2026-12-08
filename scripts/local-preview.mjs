import { preview } from 'vite';

const server = await preview({
  configFile: false,
  appType: 'mpa',
  base: process.env.DH_BASE_PATH ?? '/',
  build: { outDir: 'build' },
  preview: { host: '127.0.0.1', port: Number(process.env.DH_PREVIEW_PORT ?? 4173), strictPort: true, cors: false },
});
server.printUrls();
