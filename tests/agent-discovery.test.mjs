import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import { onRequest } from '../functions/_middleware.js';
import llmsMd from '../src/integrations/llmsMd.mjs';

const LINK =
	'</llms.txt>; rel="describedby"; type="text/plain", </home.md>; rel="alternate"; type="text/markdown"';

function request(pathname, accept = 'text/html') {
	return onRequest({
		request: new Request(`https://cecilecoaching.fr${pathname}`, { headers: { accept } }),
		next: async () => new Response('page html', { headers: { 'content-type': 'text/html' } }),
		env: { ASSETS: { fetch: async () => new Response('# page markdown') } },
	});
}

test('l’accueil HTML annonce llms.txt et sa version Markdown', async () => {
	const response = await request('/');
	assert.equal(response.headers.get('link'), LINK);
	assert.equal(response.headers.get('content-type'), 'text/html');
	assert.equal(await response.text(), 'page html');
});

test('l’accueil en Markdown porte les mêmes liens', async () => {
	const response = await request('/', 'text/markdown');
	assert.equal(response.headers.get('link'), LINK);
	assert.equal(await response.text(), '# page markdown');
});

test('les autres pages ne portent pas les liens de l’accueil', async () => {
	assert.equal((await request('/contact/')).headers.get('link'), null);
	assert.equal((await request('/contact/', 'text/markdown')).headers.get('link'), null);
});

test('llms.txt pointe vers le fichier Markdown réellement généré pour l’accueil', async (t) => {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'llms-md-'));
	t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
	fs.writeFileSync(
		path.join(dir, 'index.html'),
		'<html><head><title>Accueil</title></head><body><main><h1>Accueil</h1><p>Texte</p></main></body></html>',
	);

	await llmsMd().hooks['astro:build:done']({
		dir: pathToFileURL(`${dir}${path.sep}`),
		logger: { info() {}, warn() {} },
	});

	const llms = fs.readFileSync(path.join(dir, 'llms.txt'), 'utf8');
	const [, target] = llms.match(/\]\(https:\/\/cecilecoaching\.fr(\/[^)]*)\)/);
	assert.ok(fs.existsSync(path.join(dir, target)), `${target} n’existe pas`);
});
