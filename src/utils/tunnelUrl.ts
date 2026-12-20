/** Origine du tunnel GoHighLevel (sans slash final dans les calculs d’URL). */
export const TUNNEL_ORIGIN = 'https://cecile-coaching.fr';
export const TUNNEL_ENTRY_PATH = '/';
/** Quiz RE-FLOW, hébergé dans le funnel GoHighLevel. */
export const QUIZ_PATH = '/quiz';
export const QUIZ_URL = `${TUNNEL_ORIGIN}${QUIZ_PATH}`;

/** Calendrier « 1er RDV » de Cécile (GoHighLevel). Les mails du quiz utilisent « Bilan Quizz ». */
export const BOOKING_URL = 'https://api.leadconnectorhq.com/widget/booking/ZTApDuE0gkZlCd9uJdzo';

const UTM_SOURCE = 'cecilecoaching.fr';
const UTM_MEDIUM = 'referral';

const withUtm = (url: URL, campaign: string): string => {
	url.searchParams.set('utm_source', UTM_SOURCE);
	url.searchParams.set('utm_medium', UTM_MEDIUM);
	url.searchParams.set('utm_campaign', campaign);
	return url.toString();
};

/**
 * URL d’entrée du tunnel avec UTM pour l’attribution côté GHL.
 * @param campaign identifiant court (ex. hero, final-cta, pillar-apa)
 */
export function tunnelEntryUrl(campaign: string, path = TUNNEL_ENTRY_PATH): string {
	return withUtm(new URL(path, `${TUNNEL_ORIGIN}/`), campaign);
}

/** URL du calendrier avec UTM. Même convention de `campaign` que `tunnelEntryUrl`. */
export function bookingUrl(campaign: string): string {
	return withUtm(new URL(BOOKING_URL), campaign);
}
