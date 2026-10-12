import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import editor from './src/editor/integration.mjs';
import vercel from '@astrojs/vercel';
import { readdirSync, readFileSync } from 'node:fs';

// Date de dernière modification de chaque article, lue dans son en-tête.
const blogDir = new URL('./src/content/blog/', import.meta.url);
const postDates = Object.fromEntries(
  readdirSync(blogDir).filter((f) => f.endsWith('.md')).map((f) => {
    const head = readFileSync(new URL(f, blogDir), 'utf8').split(/^---$/m)[1] ?? '';
    const field = (name) => head.match(new RegExp(`^${name}:\\s*["']?(\\d{4}-\\d{2}-\\d{2})`, 'm'))?.[1];
    return [`/blog/${f.replace(/\.md$/, '')}/`, field('updated') ?? field('date')];
  }),
);

// Les pages du site restent du HTML statique. Seule l'interface d'édition (/keystatic)
// et son API tournent côté serveur, sur Vercel.
export default defineConfig({
  site: 'https://stagnum.fr',
  // L'interface d'édition appelle ses adresses sans barre oblique finale : on accepte les deux.
  // Les liens du site et l'adresse canonique gardent la barre finale.
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  adapter: vercel(),
  integrations: [
    sitemap({
      filter: (page) => !/\/(merci|mentions-legales|confidentialite)\/$/.test(page),
      // Les articles annoncent leur date de mise à jour (ou de publication) à Google.
      serialize: (item) => {
        const lastmod = postDates[new URL(item.url).pathname];
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
    react(),
    editor(),
  ],
});
