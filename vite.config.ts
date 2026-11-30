import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const kitRoot = path.resolve(__dirname, './vendor/expressive-kit');

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: '@expressive-kit/tokens/css',
        replacement: path.join(kitRoot, 'tokens/css/tokens.css'),
      },
      {
        find: '@expressive-kit/theme/styles.css',
        replacement: path.join(kitRoot, 'theme/styles/theme.css'),
      },
      {
        find: '@expressive-kit/components/styles.css',
        replacement: path.join(kitRoot, 'components/styles/components.css'),
      },
      {
        find: '@expressive-kit/tokens',
        replacement: path.join(kitRoot, 'tokens/dist/index.js'),
      },
      {
        find: '@expressive-kit/color',
        replacement: path.join(kitRoot, 'color/dist/index.js'),
      },
      {
        find: '@expressive-kit/shapes',
        replacement: path.join(kitRoot, 'shapes/dist/index.js'),
      },
      {
        find: '@expressive-kit/motion',
        replacement: path.join(kitRoot, 'motion/dist/index.js'),
      },
      {
        find: '@expressive-kit/theme',
        replacement: path.join(kitRoot, 'theme/dist/index.js'),
      },
      {
        find: '@expressive-kit/adaptive',
        replacement: path.join(kitRoot, 'adaptive/dist/index.js'),
      },
      {
        find: '@expressive-kit/icons',
        replacement: path.join(kitRoot, 'icons/dist/index.js'),
      },
      {
        find: '@expressive-kit/components',
        replacement: path.join(kitRoot, 'components/dist/index.js'),
      },
    ],
    dedupe: ['react', 'react-dom', 'motion', 'lucide-react'],
  },
});
