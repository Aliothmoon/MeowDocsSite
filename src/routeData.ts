import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { getLandingFaqs } from './data/landingFaq';

type SidebarEntry = App.Locals['starlightRoute']['sidebar'][number];

const SITE_ORIGIN = 'https://docs.maameow.com';
const REPO_URL = 'https://github.com/Aliothmoon/MAA-Meow';

// 侧边栏外链不能按语言配置，英文页面把 MAA 官方文档换成英文版
function localize(entries: SidebarEntry[]) {
	for (const entry of entries) {
		if (entry.type === 'group') localize(entry.entries);
		else if (entry.type === 'link') {
			entry.href = entry.href.replace('docs.maa.plus/zh-cn/', 'docs.maa.plus/en-us/');
		}
	}
}

export const onRequest = defineRouteMiddleware((context) => {
	const { starlightRoute } = context.locals;
	const { entry, head, lang, lastUpdated } = starlightRoute;
	const isEn = lang === 'en';
	const isHome = entry.data.template === 'splash';

	if (isEn) localize(starlightRoute.sidebar);

	const siteOrigin = context.site ? context.site.origin : SITE_ORIGIN;
	const homeUrl = isEn ? `${siteOrigin}/en/` : `${siteOrigin}/`;
	const canonicalEntry = head.find((item) => item.tag === 'link' && item.attrs?.rel === 'canonical');
	const canonicalUrl =
		(typeof canonicalEntry?.attrs?.href === 'string' && canonicalEntry.attrs.href) ||
		new URL(context.url.pathname, siteOrigin).href;

	const pageTitle = entry.data.title;
	const pageDescription =
		entry.data.description ||
		(isEn
			? 'Official guide for MaaMeow, the native Android port of MAA for Arknights.'
			: 'MaaMeow 常见问题、国产 ROM 后台保活与基础使用指南');
	const siteName = isEn ? 'MaaMeow Docs' : 'MaaMeow 文档';

	// 首页避免重复拼接站点标题，并将 og:type 修正为 website
	if (isHome) {
		const titleTag = head.find((item) => item.tag === 'title');
		if (titleTag) titleTag.content = pageTitle;

		const ogType = head.find((item) => item.tag === 'meta' && item.attrs?.property === 'og:type');
		if (ogType?.attrs) ogType.attrs.content = 'website';
	}

	// 英文页兜底本地化 description，防止遗漏 frontmatter description 时回退为中文
	if (isEn && !entry.data.description) {
		for (const tag of head) {
			if (
				tag.tag === 'meta' &&
				(tag.attrs?.name === 'description' || tag.attrs?.property === 'og:description')
			) {
				tag.attrs.content = pageDescription;
			}
		}
	}

	const ogImageUrl = `${siteOrigin}/${isEn ? 'og-en.png' : 'og-zh.png'}`;
	const ogImageAlt = isEn
		? 'MaaMeow Guide — Native MAA on Android for Arknights'
		: 'MaaMeow 使用指南 — 明日方舟原生安卓后台挂机手册';

	head.push(
		{ tag: 'meta', attrs: { property: 'og:locale:alternate', content: isEn ? 'zh-CN' : 'en' } },
		{ tag: 'meta', attrs: { property: 'og:image', content: ogImageUrl } },
		{ tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
		{ tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
		{ tag: 'meta', attrs: { property: 'og:image:type', content: 'image/png' } },
		{ tag: 'meta', attrs: { property: 'og:image:alt', content: ogImageAlt } },
		{ tag: 'meta', attrs: { name: 'twitter:image', content: ogImageUrl } },
		{ tag: 'meta', attrs: { name: 'twitter:image:alt', content: ogImageAlt } },
	);

	// 注入轻量、合规的 JSON-LD 结构化数据（首页 WebSite + SoftwareApplication + FAQPage；内页 BreadcrumbList + TechArticle）
	const publisher = {
		'@type': 'Organization',
		name: 'MaaMeow',
		url: REPO_URL,
		logo: {
			'@type': 'ImageObject',
			url: `${siteOrigin}/apple-touch-icon.png`,
		},
	};

	const schemaGraph = isHome
		? [
				{
					'@type': 'WebSite',
					name: siteName,
					alternateName: isEn ? ['MAA Android', 'MAA-Meow'] : ['MAA 手机版', 'MAA 安卓版', '安卓牛', 'MAA 安卓端', 'MAA-Meow'],
					url: homeUrl,
					inLanguage: lang,
					description: pageDescription,
					sameAs: [REPO_URL],
				},
				{
					'@type': 'SoftwareApplication',
					name: 'MaaMeow',
					alternateName: isEn ? ['MAA on Android', 'MAA-Meow'] : ['MAA 手机版', 'MAA 安卓版', '安卓牛', 'MAA 安卓端', 'MAA-Meow'],
					operatingSystem: 'Android 9.0+',
					applicationCategory: 'UtilitiesApplication',
					url: homeUrl,
					downloadUrl: `${REPO_URL}/releases`,
					sameAs: REPO_URL,
					offers: {
						'@type': 'Offer',
						price: '0',
						priceCurrency: 'USD',
					},
				},
				{
					'@type': 'FAQPage',
					inLanguage: lang,
					url: canonicalUrl,
					mainEntity: getLandingFaqs(isEn).map((item) => ({
						'@type': 'Question',
						name: item.q,
						acceptedAnswer: {
							'@type': 'Answer',
							text: item.a,
						},
					})),
				},
			]
		: [
				{
					'@type': 'BreadcrumbList',
					itemListElement: [
						{
							'@type': 'ListItem',
							position: 1,
							name: siteName,
							item: homeUrl,
						},
						{
							'@type': 'ListItem',
							position: 2,
							name: entry.data.sidebar?.label || pageTitle,
							item: canonicalUrl,
						},
					],
				},
				{
					'@type': 'TechArticle',
					headline: pageTitle,
					description: pageDescription,
					inLanguage: lang,
					url: canonicalUrl,
					image: ogImageUrl,
					...(lastUpdated instanceof Date ? { dateModified: lastUpdated.toISOString() } : {}),
					author: publisher,
					publisher,
					isPartOf: {
						'@type': 'WebSite',
						name: siteName,
						url: homeUrl,
					},
				},
			];

	head.push({
		tag: 'script',
		attrs: { type: 'application/ld+json' },
		content: JSON.stringify({
			'@context': 'https://schema.org',
			'@graph': schemaGraph,
		}),
	});
});
