import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
	// Code généré, dépendances et outils d’agents copiés tels quels dans le dépôt
	globalIgnores(['dist/', '.astro/', '.wrangler/', '.impeccable/', '.*/skills/']),
	js.configs.recommended,
	tseslint.configs.recommended,
	astro.configs.recommended,
	{
		rules: {
			// Les espaces insécables avant ? ! : ; sont voulues dans les textes français ; la règle reste active dans le code
			'no-irregular-whitespace': ['error', { skipStrings: true, skipTemplates: true, skipComments: true, skipJSXText: true }],
		},
	},
	{
		// Scripts Node et configuration
		files: ['scripts/**', 'tests/**', 'src/integrations/**', '*.{js,mjs,ts}'],
		languageOptions: { globals: globals.node },
	},
	{
		// Middleware Cloudflare Pages
		files: ['functions/**'],
		languageOptions: { globals: globals.worker },
	},
]);
