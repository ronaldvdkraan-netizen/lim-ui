import assert from 'node:assert/strict';
import { copyFile, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import LiMUI, { Components, Component, Dom } from '../dist/lim-ui.js';
import DirectDom from '../dist/dom.js';
import DirectComponents from '../dist/components.js';

assert.equal(LiMUI.Dom, Dom);
assert.equal(DirectDom, Dom);
assert.equal(DirectComponents, Components);
assert.equal(Components.Component, Component);

const directory = await mkdtemp(join(tmpdir(), 'lim-ui-'));
try {
    const standalone = join(directory, 'lim-ui.mjs');
    await copyFile(new URL('../dist/lim-ui.js', import.meta.url), standalone);
    const library = await import(pathToFileURL(standalone).href);
    assert.equal(typeof library.Component, 'function');
    assert.equal(typeof library.Dom.create, 'function');
} finally {
    await rm(directory, { recursive: true, force: true });
}

const html = await readFile(new URL('../dist/demo.html', import.meta.url), 'utf8');
const script = await readFile(new URL('../dist/demo.js', import.meta.url), 'utf8');
const stylesheet = html.match(/href="(\.\/assets\/[^" ]+\.css)"/)?.[1];
assert.ok(html.includes('src="./demo.js"'));
assert.ok(script.includes('./lim-ui.js'));
assert.ok(stylesheet);
assert.ok((await readFile(new URL(`../dist/${stylesheet}`, import.meta.url), 'utf8')).length);
assert.ok((await readFile(new URL('../dist/styles.css', import.meta.url), 'utf8')).length);

console.log('Distribution entry points, standalone module and demo assets verified.');