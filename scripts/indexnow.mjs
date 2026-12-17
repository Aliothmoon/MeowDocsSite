// 部署完成后向 IndexNow（Bing / Yandex / Seznam 等共享）推送 URL。
// 用法：
//   npm run indexnow                      推送 dist 里 sitemap 的全部 URL
//   npm run indexnow -- faq/schedule/     只推送指定路径或完整 URL（Git Bash 下路径别以 / 开头）
import { readFile } from 'node:fs/promises';

const SITE = 'https://docs.maameow.com';
const KEY = 'c4a44a62ac6b30135ad2eaaf3d07cff6';
const KEY_LOCATION = `${SITE}/${KEY}.txt`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

async function sitemapUrls() {
	const index = await readFile(new URL('../dist/sitemap-index.xml', import.meta.url), 'utf8');
	const sitemaps = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
	const urls = [];
	for (const path of sitemaps) {
		const xml = await readFile(new URL(`../dist${path}`, import.meta.url), 'utf8');
		urls.push(...[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
	}
	return urls;
}

async function main() {
	const args = process.argv.slice(2);
	const urlList = args.length ? args.map((a) => new URL(a, SITE).href) : await sitemapUrls();

	// Git Bash 会把 /faq/xxx/ 这类参数改写成 C:/Program Files/Git/faq/xxx/，提交前拦下
	const foreign = urlList.filter((u) => new URL(u).origin !== SITE);
	if (foreign.length) {
		console.error(`以下 URL 不属于 ${SITE}：\n${foreign.join('\n')}`);
		console.error('Git Bash 下请传完整 URL、去掉开头的 /，或加 MSYS_NO_PATHCONV=1。');
		return 1;
	}

	// 密钥文件没上线时 IndexNow 会返回 403，先确认线上已部署
	const live = await fetch(KEY_LOCATION).then((r) => (r.ok ? r.text() : ''), () => '');
	if (live.trim() !== KEY) {
		console.error(`密钥文件未上线：${KEY_LOCATION}，请先部署后再推送。`);
		return 1;
	}

	const res = await fetch(ENDPOINT, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json; charset=utf-8' },
		body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: KEY_LOCATION, urlList }),
	});

	// 200 已接收；202 已接收、密钥待校验；其余为错误
	console.log(`IndexNow ${res.status} ${res.statusText}，提交 ${urlList.length} 个 URL`);
	if (!res.ok) {
		console.error(await res.text());
		return 1;
	}
	return 0;
}

// Windows 上 fetch 后直接 process.exit 会触发 libuv 断言，改为设置退出码自然退出
process.exitCode = await main();
