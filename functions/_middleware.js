import { markdownAssetPath } from './markdownAssetPath.mjs';

/** Ressources lisibles par les agents, annoncées sur l'accueil (RFC 8288). */
const HOME_LINKS = [
	'</llms.txt>; rel="describedby"; type="text/plain"',
	'</home.md>; rel="alternate"; type="text/markdown"',
].join(', ');

/**
 * Ajoute les liens à l'accueil. Fait ici et non dans `_headers`, que
 * Cloudflare Pages n'applique pas aux réponses des fonctions.
 */
export async function onRequest(context) {
	const response = await respond(context);
	if (new URL(context.request.url).pathname !== '/') return response;

	const linked = new Response(response.body, response);
	linked.headers.append('link', HOME_LINKS);
	return linked;
}

/**
 * Accept: text/markdown → le .md du build, avec Content-Type: text/markdown.
 * Un navigateur (Accept: text/html) reçoit toujours le HTML.
 */
async function respond(context) {
	const accept = context.request.headers.get('accept') ?? '';
	if (!accept.toLowerCase().includes('text/markdown')) {
		return context.next();
	}

	const { pathname } = new URL(context.request.url);
	const assetPath = markdownAssetPath(pathname);
	if (!assetPath) return context.next();

	const assetUrl = new URL(assetPath, context.request.url);
	const assetResponse = await context.env.ASSETS.fetch(new Request(assetUrl));
	if (!assetResponse.ok) return context.next();

	const headers = new Headers(assetResponse.headers);
	headers.set('content-type', 'text/markdown; charset=utf-8');
	const vary = headers.get('vary');
	headers.set('vary', vary ? `${vary}, Accept` : 'Accept');

	return new Response(assetResponse.body, {
		status: assetResponse.status,
		headers,
	});
}
