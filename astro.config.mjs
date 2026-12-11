import { defineConfig } from 'astro/config';

// En Vercel, las variables de entorno dan la URL absoluta que necesita Open Graph.
const host = process.env.VERCEL_ENV === 'production'
  ? process.env.VERCEL_PROJECT_PRODUCTION_URL
  : process.env.VERCEL_URL;

export default defineConfig({
  site: host ? `https://${host}` : undefined,
});
