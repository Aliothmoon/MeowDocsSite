// @ts-check
import { execFileSync } from 'node:child_process';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import starlight from '@astrojs/starlight';
import starlightLlmsTxt from 'starlight-llms-txt';
import starlightThemeNova from 'starlight-theme-nova';

// sitemap 的 lastmod 取页面源文件最后一次 git 提交时间，帮助 Bing 等判断是否需要重新抓取。
// 首页内容还来自落地页组件、数据和脚本，一并计入。
function sitemapLastmod(url) {
	const path = new URL(url).pathname.replace(/^\/|\/$/g, '');
	const docs = 'src/content/docs';
	const sources =
		path === '' || path === 'en'
			? [`${docs}/${path ? 'en/' : ''}index.mdx`, 'src/components', 'src/data', 'src/scripts', 'src/styles']
			: [`${docs}/${path}.md`, `${docs}/${path}.mdx`];
	try {
		const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', ...sources], { encoding: 'utf8' }).trim();
		return out ? new Date(out).toISOString() : undefined;
	} catch {
		return undefined;
	}
}

// https://astro.build/config
export default defineConfig({
	site: 'https://docs.maameow.com',
	// 站内链接统一带尾斜杠，避免 /en 这类地址触发 nginx 的目录跳转
	trailingSlash: 'always',
	// 旧链接曾指向 /faq/toolbox/，Bing 仍在抓取，跳转到实际页面
	redirects: {
		'/faq/toolbox/': '/faq/tools/',
		'/en/faq/toolbox/': '/en/faq/tools/',
	},
	integrations: [
		// 自行注册后 Starlight 不再注入默认 sitemap，i18n 配置需与 locales 保持一致
		sitemap({
			i18n: { defaultLocale: 'root', locales: { root: 'zh-CN', en: 'en' } },
			serialize(item) {
				const lastmod = sitemapLastmod(item.url);
				return lastmod ? { ...item, lastmod } : item;
			},
		}),
		starlight({
			plugins: [
				starlightThemeNova({
					nav: [
						{
							label: { 'zh-CN': '常见问题', en: 'FAQ' },
							href: { 'zh-CN': '/faq/getting-started/', en: '/en/faq/getting-started/' },
						},
						{
							label: { 'zh-CN': '后台保活', en: 'Keep-Alive' },
							href: { 'zh-CN': '/faq/keepalive/', en: '/en/faq/keepalive/' },
						},
						{
							label: { 'zh-CN': '加入交流群', en: 'Community' },
							href: 'https://join.maameow.com/',
						},
						{ label: 'GitHub', href: 'https://github.com/Aliothmoon/MAA-Meow' },
					],
				}),
				starlightLlmsTxt({
					projectName: 'MaaMeow',
					description:
						'MaaMeow (MAA 手机版 / MAA on Android / 安卓牛) official documentation: Shizuku wireless debugging setup, vendor ROM background keep-alive across 9 brands, Arknights auto farming, Integrated Strategies, Reclamation Algorithm, and troubleshooting.',
					promote: ['index', 'faq/getting-started', 'faq/setup', 'faq/keepalive', 'faq/troubleshooting'],
					customSelectors: {
						all: ['[data-llms-ignore]', '.mm-setup-visual', '.mm-phone-unit', '.mm-step-num'],
					},
					customSets: [
						{
							label: 'Setup and Keep-Alive',
							description: '入门须知、Shizuku 安装授权、9 大品牌 ROM 后台保活与高频故障排查',
							paths: ['faq/getting-started', 'faq/setup', 'faq/keepalive', 'faq/troubleshooting'],
						},
						{
							label: 'Tasks and Automation',
							description: '一键长草、定时任务、自动肉鸽、生息演算、自动战斗抄作业、小工具、通知备份与外部自动化',
							paths: [
								'faq/daily',
								'faq/schedule',
								'faq/roguelike',
								'faq/reclamation',
								'faq/copilot',
								'faq/tools',
								'faq/settings-and-notifications',
								'faq/automation',
							],
						},
					],
					optionalLinks: [
						{ label: 'English Complete Documentation (Markdown)', url: 'https://docs.maameow.com/en/llms-full.txt' },
						{ label: 'English Documentation Home', url: 'https://docs.maameow.com/en/' },
						{ label: 'MaaMeow GitHub Repository', url: 'https://github.com/Aliothmoon/MAA-Meow' },
						{ label: 'Official MAA Documentation', url: 'https://docs.maa.plus/' },
					],
				}),
			],
			title: { 'zh-CN': 'MaaMeow 文档', en: 'MaaMeow Docs' },
			logo: { src: './src/assets/logo.png', alt: 'MaaMeow' },
			favicon: '/favicon.png',
			head: [
				{ tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
				// 百度搜索资源平台站点验证
				{ tag: 'meta', attrs: { name: 'baidu-site-verification', content: 'codeva-NmevNPIYCM' } },
			],
			description: 'MaaMeow 常见问题与基础使用指南',
			defaultLocale: 'root',
			locales: {
				root: { label: '简体中文', lang: 'zh-CN' },
				en: { label: 'English', lang: 'en' },
			},
			components: {
				Hero: './src/components/LandingHero.astro',
			},
			routeMiddleware: './src/routeData.ts',
			customCss: ['./src/styles/custom.css', './src/styles/landing.css'],
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/Aliothmoon/MAA-Meow' },
			],
			sidebar: [
				{
					label: '常见问题',
					translations: { en: 'FAQ' },
					items: [{ autogenerate: { directory: 'faq' } }],
				},
				{
					label: '更多文档',
					translations: { en: 'More docs' },
					items: [
						{
							label: 'MAA 官方文档',
							translations: { en: 'Official MAA docs' },
							link: 'https://docs.maa.plus/zh-cn/manual/introduction/startup.html',
							attrs: { target: '_blank', rel: 'noopener' },
						},
						{
							label: 'MaaMeow 快速上手',
							translations: { en: 'MaaMeow quick start (Chinese)' },
							link: 'https://docs.qq.com/doc/DS3NCWWdZb1ppQk9s',
							attrs: { target: '_blank', rel: 'noopener' },
						},
						{
							label: 'MaaMeow 常见问题解决方案',
							translations: { en: 'MaaMeow FAQ solutions (Chinese)' },
							link: 'https://docs.qq.com/doc/DVHJGbHNGbHJnY29S',
							attrs: { target: '_blank', rel: 'noopener' },
						},
					],
				},
			],
			lastUpdated: true,
			pagination: true,
		}),
	],
});
