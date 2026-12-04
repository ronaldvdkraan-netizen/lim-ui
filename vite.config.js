import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
    plugins: [{
        name: 'public-entry-points',
        generateBundle() {
            this.emitFile({
                type: 'asset',
                fileName: 'dom.js',
                source: "export { Dom as default, Dom } from './lim-ui.js';\n",
            });
            this.emitFile({
                type: 'asset',
                fileName: 'components.js',
                source: "export { Components as default, Component } from './lim-ui.js';\n",
            });
        },
    }],
    build: {
        lib: {
            entry: resolve(import.meta.dirname, 'src/build.js'),
            formats: ['es'],
            fileName: () => 'lim-ui.js',
            cssFileName: 'styles',
        },
    },
});