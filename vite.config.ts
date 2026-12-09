import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const API_ROUTES = ['send-gift-email', 'send-gift-details', 'gift-opened'];

// During `npm run dev` the functions of api/ answer under /api as they do on Vercel, so the whole
// app works with one command. The settings come from .env.local.
function serverlessApi(): Plugin {
  return {
    name: 'regift-serverless-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const route = req.url?.match(/^\/api\/([a-z-]+)\/?(?:\?.*)?$/)?.[1];
        if (!route || !API_ROUTES.includes(route)) return next();
        const file = pathToFileURL(resolve(process.cwd(), 'api', `${route}.js`)).href;
        const { default: handler } = await import(/* @vite-ignore */ file);
        await handler(req, res);
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Make the server-side settings of .env.local (RESEND_API_KEY, ...) available to the functions.
  for (const [key, value] of Object.entries(loadEnv(mode, process.cwd(), ''))) {
    if (process.env[key] === undefined) process.env[key] = value;
  }
  return {
    plugins: [react(), serverlessApi()],
    server: { port: 5173, strictPort: true },
    preview: { port: 4173, strictPort: true },
  };
});
