import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
    base: './',
    plugins: [{
        name: 'use-built-library',
        enforce: 'pre',
        resolveId(source, importer) {
            if (source === './src/index.js' && importer?.endsWith('/demo.js')) {
                return { id: './lim-ui.js', external: true };
            }
        },
    }],
    build: {
        emptyOutDir: false,
        rollupOptions: {
            input: resolve(import.meta.dirname, 'demo.html'),
            output: {
                entryFileNames: 'demo.js',
            },
        },
    },
});