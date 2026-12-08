export interface LandingFaqItem {
	q: string;
	a: string;
	linkLabel: string;
	href: string;
}

export function getLandingFaqs(isEn: boolean): LandingFaqItem[] {
	const prefix = isEn ? '/en' : '';
	return isEn
		? [
				{
					q: 'Do I need Root, an unlocked bootloader, or a PC USB cable?',
					a: 'No. On Android 11 and above, pair Shizuku once via on-device Wireless Debugging for full background virtual-display and touch support (rooted devices can also switch directly to the built-in Root backend).',
					linkLabel: 'Wireless setup steps',
					href: `${prefix}/faq/setup/`,
				},
				{
					q: 'Is background farming safe? How does MaaMeow interact with Arknights?',
					a: 'Like desktop MAA, MaaMeow runs Arknights on a native Android virtual display and operates purely through screen-capture recognition and simulated touch: zero memory reading, zero process injection, and zero APK modification.',
					linkLabel: 'How MaaMeow works',
					href: `${prefix}/faq/getting-started/`,
				},
				{
					q: 'Which server regions are supported, and do desktop MAA copilots work?',
					a: 'Official CN, Bilibili, YoStar EN, YoStar JP, YoStar KR, and TW (txwy) are all supported. Because MaaMeow embeds upstream MAA Core directly, PRTS Plus copilot codes, local JSON files, and Auto I.S. / Base rules work identically to desktop.',
					linkLabel: 'Auto Combat & copilot search',
					href: `${prefix}/faq/copilot/`,
				},
				{
					q: 'Why do tasks pause or turn black a few minutes after switching apps or locking?',
					a: 'Android vendor ROMs (HyperOS, ColorOS, OriginOS, HarmonyOS 4, One UI; note that HarmonyOS 5/6/7 are not supported) aggressively freeze background apps or let built-in Game Boosters throttle virtual displays. Set battery usage to Unrestricted and remove Arknights from Game Space / Game Turbo.',
					linkLabel: '9-brand ROM keep-alive checklist',
					href: `${prefix}/faq/keepalive/`,
				},
				{
					q: 'Do I need to re-pair after rebooting, and can it wake my phone overnight?',
					a: 'After a phone reboot, Android automatically turns off Wireless Debugging and stops Shizuku — you will need to connect to Wi-Fi, re-enable Developer Options → Wireless Debugging, pair/start Shizuku, and re-authorize MaaMeow (Root mode does not need this). As long as the device stays powered on, Scheduled Tasks with a recorded unlock gesture can wake the screen at set times, clear dailies, close the game, and turn the screen back off.',
					linkLabel: 'Scheduled runs & screen-off farming',
					href: `${prefix}/faq/schedule/`,
				},
				{
					q: 'Can I mute Arknights audio separately or take manual control mid-run?',
					a: 'Yes: tap Options -> Mute Game (or enable Mute game audio on launch) to silence Arknights on the virtual display without affecting your music or videos. Tap the live preview anytime to touch and control the game directly.',
					linkLabel: 'Troubleshooting & tips',
					href: `${prefix}/faq/troubleshooting/`,
				},
			]
		: [
				{
					q: '需要解锁手机或 Root 吗？要不要连电脑插数据线授权？',
					a: '完全不需要。Android 11 及以上机型配合 Shizuku，只需在手机内开启无线调试配对一次即可获得后台虚拟屏与触控能力，全程免插电脑、免解锁 Bootloader（已 Root 设备也可直接切至内置 Root 模式）。',
					linkLabel: '查看安装与无线授权',
					href: `${prefix}/faq/setup/`,
				},
				{
					q: '挂在后台自动刷图安全吗？工作原理是什么？',
					a: 'MaaMeow 与电脑端 MAA 核心一致，仅在安卓系统原生的独立虚拟显示屏上通过画面截图识别与模拟点击完成操作，不注入游戏进程、不读写内存，也不修改任何安装包或本地游戏文件。',
					linkLabel: '了解工作原理与系统要求',
					href: `${prefix}/faq/getting-started/`,
				},
				{
					q: '官服、B 服和外服都能用吗？作业和电脑版 MAA 通用吗？',
					a: '支持国服官服、B 服以及国际服（YoStarEN）、日服（YoStarJP）、韩服（YoStarKR）、繁中服（txwy）。底层直接集成上游 MAA Core，作业站（PRTS Plus）神秘代码、本地作业 JSON 与肉鸽 / 基建逻辑和电脑端完全通用。',
					linkLabel: '查看自动战斗与内置搜作业',
					href: `${prefix}/faq/copilot/`,
				},
				{
					q: '为什么切到后台或锁屏几分钟后，任务就停了或画面变黑？',
					a: '多半是国产定制系统（HyperOS、ColorOS、OriginOS、HarmonyOS 4 等；注：不支持 HarmonyOS 5 / 6 / 7）省电策略冻结了后台，或系统「游戏管家 / 游戏助手」接管了虚拟屏里的《明日方舟》。将 MaaMeow 设为无限制后台，并把《明日方舟》移出游戏管家即可稳定长挂。',
					linkLabel: '对照 9 大品牌后台保活清单',
					href: `${prefix}/faq/keepalive/`,
				},
				{
					q: '重启手机后还要重新配对吗？支持半夜自动唤醒清体力吗？',
					a: '需要重新启动并授权：手机重启后安卓系统会自动关闭「无线调试」，Shizuku 服务也会停止；重启后需连上 Wi-Fi，进入「开发者选项 → 无线调试」重新开启并配对 / 启动 Shizuku，再给 MaaMeow 重新授权一次（Root 模式无需此步）。日常不关机重启时，配合「定时任务」与锁屏解锁手势，到点可自动亮屏清完日常与基建，结束后自动关闭游戏并重新熄屏休眠。',
					linkLabel: '查看定时任务与熄屏挂机',
					href: `${prefix}/faq/schedule/`,
				},
				{
					q: '挂机时游戏有声音能单独关掉吗？想临时自己接管怎么操作？',
					a: '点击任务页右下角「快捷选项 → 关闭游戏声音」（或勾选启动时自动静音），即可单独静音后台虚拟屏里的方舟，不影响前台刷视频听歌；想自己抽卡或操作时，直接点开顶部实时预览窗即可触控接管。',
					linkLabel: '查看更多故障排查与技巧',
					href: `${prefix}/faq/troubleshooting/`,
				},
			];
}
