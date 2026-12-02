import { fileURLToPath, URL } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import type { Plugin } from 'vite';

/** Rutas publicas que vale la pena indexar. */
const INDEXABLE_PATHS = ['/', '/reservar'] as const;

/**
 * Genera robots.txt y sitemap.xml en el build con el dominio real.
 *
 * No pueden vivir en `public/` porque los archivos de esa carpeta se copian tal
 * cual, sin sustituir variables, y ambos exigen URL absoluta: un `Sitemap:`
 * relativo se ignora y un `<loc>` relativo invalida el sitemap.
 */
const seoFiles = (siteUrl: string): Plugin => ({
  name: 'bj-seo-files',
  apply: 'build',

  buildStart() {
    if (!siteUrl) {
      this.warn(
        'VITE_SITE_URL no esta definida. Las tarjetas de WhatsApp y Facebook ' +
          'saldran sin imagen, y no se generaran robots.txt ni sitemap.xml. ' +
          'Definela en .env.local o en las variables del despliegue.',
      );
    }
  },

  generateBundle() {
    if (!siteUrl) return;

    const base = siteUrl.replace(/\/$/, '');
    const today = new Date().toISOString().slice(0, 10);

    this.emitFile({
      type: 'asset',
      fileName: 'robots.txt',
      source: [
        'User-agent: *',
        'Allow: /',
        '',
        '# El panel del barbero no aporta nada a un buscador, y /mis-citas',
        '# muestra datos de una persona.',
        'Disallow: /admin',
        'Disallow: /mis-citas',
        '',
        `Sitemap: ${base}/sitemap.xml`,
        '',
      ].join('\n'),
    });

    this.emitFile({
      type: 'asset',
      fileName: 'sitemap.xml',
      source: [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...INDEXABLE_PATHS.map((path) =>
          [
            '  <url>',
            `    <loc>${base}${path}</loc>`,
            `    <lastmod>${today}</lastmod>`,
            `    <changefreq>${path === '/' ? 'monthly' : 'weekly'}</changefreq>`,
            `    <priority>${path === '/' ? '1.0' : '0.9'}</priority>`,
            '  </url>',
          ].join('\n'),
        ),
        '</urlset>',
        '',
      ].join('\n'),
    });
  },
});

export default defineConfig(({ mode }) => {
  // Se cargan aqui para poder usar VITE_SITE_URL en la generacion de archivos.
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), seoFiles(env.VITE_SITE_URL ?? '')],
    resolve: {
      alias: {
        modules: fileURLToPath(new URL('./src/modules', import.meta.url)),
        styles: fileURLToPath(new URL('./src/styles', import.meta.url)),
      },
    },
    css: {
      preprocessorOptions: {
        scss: {
          // Permite @use 'styles/mixins' desde cualquier archivo .scss.
          loadPaths: [fileURLToPath(new URL('./src', import.meta.url))],
        },
      },
    },
    server: {
      host: true,
      port: 5173,
    },
  };
});
