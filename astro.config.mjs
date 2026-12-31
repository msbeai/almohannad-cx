// @ts-check
import { readFile } from 'node:fs/promises';
import { imageMetadata } from 'astro/assets/utils';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { visit } from 'unist-util-visit';

/** lazy-load article images, and reserve their real height so jumps to a section land where they should */
function rehypeArticleImages() {
  return async (tree) => {
    const images = [];
    visit(tree, 'element', (node) => {
      if (node.tagName === 'img') images.push(node);
    });
    for (const { properties } of images) {
      properties.loading = 'lazy';
      properties.decoding = 'async';
      if (!properties.src?.startsWith('/images/')) continue;
      const { width, height } = await imageMetadata(await readFile(`public${decodeURI(properties.src)}`), properties.src);
      properties.width = width;
      properties.height = height;
    }
  };
}

export default defineConfig({
  site: 'https://almohannad.cx',
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      // keep the backup/recovery blog out of the sitemap (it's noindex)
      filter: (page) => !page.includes('/blog'),
      i18n: {
        defaultLocale: 'ar',
        locales: { ar: 'ar', en: 'en' },
      },
    }),
  ],
  markdown: {
    rehypePlugins: [rehypeArticleImages],
  },
});
