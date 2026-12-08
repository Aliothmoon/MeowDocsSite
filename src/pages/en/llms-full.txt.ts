import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getLandingFaqs } from '../../data/landingFaq';

export const prerender = true;

export const GET: APIRoute = async ({ site }) => {
	const origin = site ? site.origin : 'https://docs.maameow.com';
	const docs = await getCollection(
		'docs',
		(doc) => (doc.id === 'en' || doc.id.startsWith('en/')) && !doc.data.draft,
	);

	docs.sort((a, b) => {
		const orderA = a.id === 'en' ? 0 : (a.data.sidebar?.order ?? 999);
		const orderB = b.id === 'en' ? 0 : (b.data.sidebar?.order ?? 999);
		return orderA - orderB || a.id.localeCompare(b.id);
	});

	const sections = [
		'<SYSTEM>Complete English documentation for MaaMeow (MAA on Android for Arknights).</SYSTEM>',
	];

	for (const doc of docs) {
		const slug = doc.id === 'en' ? '/en/' : `/${doc.id}/`;
		const header = `# ${doc.data.title}\n\nSource: ${origin}${slug}`;
		const desc = doc.data.description ? `\n\n> ${doc.data.description}` : '';
		const body = (doc.body ?? '')
			.replace(/^import\s+.*$/gm, '')
			.replace(
				/<LandingSections[^>]*\/>/g,
				[
					'Native Android port of MAA for Arknights. Supports headless virtual display background mode (Android 11+; HarmonyOS 5/6/7 not supported), no-root Shizuku wireless debugging, keep-alive across 9 vendor ROMs, auto farming, Auto I.S., Reclamation Algorithm, Copilot Search, Stronghold Protocol, scheduled runs, and external automation.',
					'',
					'## Frequently Asked Questions',
					...getLandingFaqs(true).map((item) => `\n### ${item.q}\n\n${item.a}`),
				].join('\n'),
			)
			.replace(/<\/?CardGrid[^>]*>/g, '')
			.replace(/<Card\s+title="([^"]+)"[^>]*>/g, '### $1\n')
			.replace(/<\/Card>/g, '')
			.replace(/\n{3,}/g, '\n\n')
			.trim();
		sections.push(`${header}${desc}\n\n${body}`);
	}

	return new Response(sections.join('\n\n---\n\n') + '\n', {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	});
};
