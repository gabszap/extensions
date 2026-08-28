'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const buildModuleUrl = pathToFileURL(path.resolve(__dirname, '..', 'scripts', 'build.mjs')).href;

test('userscript rendering is identical for LF and CRLF source checkouts', async () => {
  const { renderUserscript } = await import(buildModuleUrl);
  const lf = {
    metadata: '// ==UserScript==\n// @name Test\n// ==/UserScript==\n',
    legacy: "(function () {\n  'use strict';\n  /*__PINBOARD_UI_STATE__*/\n})();\n",
    uiState: "'use strict';\n\nfunction helper() { return true; }\n\nif (typeof module !== 'undefined' && module.exports) {\n  module.exports = { helper: helper };\n}\n"
  };
  const crlf = Object.fromEntries(Object.entries(lf).map(([key, value]) => [key, value.replace(/\n/g, '\r\n')]));

  assert.equal(renderUserscript(crlf), renderUserscript(lf));
});

test('rendered userscript preserves metadata and removes build-only markers', async () => {
  const { renderUserscript } = await import(buildModuleUrl);
  const output = renderUserscript({
    metadata: '// ==UserScript==\n// @name Test\n// ==/UserScript==\n',
    legacy: "(function () {\n  'use strict';\n  /*__PINBOARD_UI_STATE__*/\n})();\n",
    uiState: "'use strict';\n\nfunction helper() {}\n\nif (typeof module !== 'undefined' && module.exports) {\n  module.exports = { helper: helper };\n}\n"
  });

  assert.ok(output.startsWith('// ==UserScript=='));
  assert.equal(output.match(/\/\/ ==UserScript==/g).length, 1);
  assert.equal(output.match(/\/\/ ==\/UserScript==/g).length, 1);
  assert.equal(output.includes('/*__PINBOARD_UI_STATE__*/'), false);
  assert.equal(output.includes('module.exports'), false);
});

test('ordered source modules concatenate without changing bytes or order', async () => {
  const { concatenateSourceModules } = await import(buildModuleUrl);
  const modules = [
    "(function () {\n",
    "  function first() {}\n\n",
    "  function second() {}\n",
    "})();\n"
  ];

  assert.equal(concatenateSourceModules(modules), modules.join(''));
});

test('module manifest accepts ordered JavaScript modules and rejects unsafe entries', async () => {
  const { parseModuleManifest } = await import(buildModuleUrl);

  assert.deepEqual(
    parseModuleManifest('["bootstrap.js", "video-player.js"]'),
    ['bootstrap.js', 'video-player.js']
  );
  assert.throws(() => parseModuleManifest('[]'), /non-empty array/);
  assert.throws(() => parseModuleManifest('["routes.js", "routes.js"]'), /duplicate/);
  assert.throws(() => parseModuleManifest('["../outside.js"]'), /invalid module filename/);
});

test('generates userscript metadata dynamically from package.json version and metadata', async () => {
  const { generateUserscriptMetadata } = await import(buildModuleUrl);
  const metadata = generateUserscriptMetadata({
    version: '3.1.0',
    author: 'gabszap',
    description: 'Custom pinboard description'
  });

  assert.ok(metadata.startsWith('// ==UserScript=='));
  assert.ok(metadata.endsWith('// ==/UserScript=='));
  assert.ok(metadata.includes('// @version     3.1.0'));
  assert.ok(metadata.includes('// @author      gabszap'));
  assert.ok(metadata.includes('// @description Custom pinboard description'));
  assert.throws(() => generateUserscriptMetadata({}), /valid version/);
  assert.throws(() => generateUserscriptMetadata(null), /valid version/);
});
