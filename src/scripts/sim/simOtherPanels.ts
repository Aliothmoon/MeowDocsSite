// 1:1 Verbatim Jetpack Compose UI & Interactivity for MaaMeow Simulator:
// - ToolboxPanel.kt (牛杂 / 公招识别 / 仓库识别 / 干员识别 / 牛牛抽卡)
// - AutoBattlePanel.kt + CopilotSearchSheet.kt (自动战斗 + 搜索作业)
// - LogPanel.kt + LogGroups.kt + LogColors.kt (运行日志)
// - SettingsView.kt + ThemeColor / Notification / LiveUpdate / Yituliu Sub-Pages (设置 11 分组，不含自定义客户端包名)

import { COPILOT_ITEMS, THEME_SEEDS, type CopilotItemSpec } from '../maaPhoneData';
import { SIM_ICONS } from './simIcons';
import { HANGOVER_PATH_DATA, HANGOVER_VIEWBOX } from './simPallasPath';
import {
	escapeHtml,
	renderCheckbox,
	renderCheckRow,
	renderDivider,
	renderM3Slider,
	renderOutlinedField,
	renderRadio,
	renderRecruitTimeSelector,
	renderSelectableChipGroup,
	renderSwitch,
	renderTipContent,
	renderTipIcon,
	updateM3SliderVisual,
} from './simPrimitives';
import type { SimHost, SimLocale } from './simTypes';

/* ============================================================================
 * 1. STATE INTERFACES & DEFAULT FACTORY
 * ========================================================================== */

export type ToolboxSubTab = 'mini_game' | 'recruit' | 'depot' | 'operbox' | 'gacha';
export type SettingsSubPage = null | 'themeColor' | 'notifications' | 'liveUpdate' | 'yituliu';

export type LogLineLevel =
	| 'info'
	| 'trace'
	| 'success'
	| 'warning'
	| 'error'
	| 'roguelike_combat'
	| 'roguelike_win'
	| 'roguelike_emergency'
	| 'roguelike_boss'
	| 'rare';

export interface SimLogLineItem {
	time: string;
	level: LogLineLevel;
	zh: string;
	en: string;
}

export interface SimLogGroupItem {
	id: string;
	status: 'running' | 'done' | 'failed';
	titleZh: string;
	titleEn: string;
	duration: string;
	warnings: number;
	expanded: boolean;
	lines: SimLogLineItem[];
}

export interface AutoBattleJobRow {
	uid: string;
	id: string;
	name: string;
	checked: boolean;
	difficulty: 'normal' | 'raid';
}

export interface UserAdditionalOper {
	id: string;
	nameZh: string;
	nameEn: string;
	operAssetIdx: number;
	skill: 0 | 1 | 2 | 3; // 0 = 默认 / Default
}

export interface GachaPullResult {
	nameZh: string;
	nameEn: string;
	rarity: 3 | 4 | 5 | 6;
}

export interface OtherPanelsState {
	toolboxTab: ToolboxSubTab;

	miniGame: {
		selectedTask: string;
		shopBlacklist: Record<string, boolean>;
		shopCustomBlacklist: string;
		useNormalToken: boolean;
		secretFrontEnding: 'A' | 'B' | 'C' | 'D' | 'E';
		secretFrontEvent: string;
		raTheme: 'Tales' | 'Fire' | 'RelaunchAnchor';
		raMode: 0 | 1 | 16 | 48 | 32;
		raToolToCraft: string;
		raIncrementMode: 0 | 1;
		raMaxCraftCount: string;
		raClearStore: boolean;
		spMode: 'badge' | 'score';
		spTarget: 3 | 6;
		spRuns: string;
	};

	recruit: {
		autoSetTime: boolean;
		choose3: boolean;
		choose4: boolean;
		choose5: boolean;
		choose6: boolean;
		time3H: number;
		time3M: number;
		time4H: number;
		time4M: number;
		synced: boolean;
	};

	depot: {
		synced: boolean;
		lastSyncTime: string;
		category: 'all' | 't5' | 't4' | 't3' | 'basic';
		searchQuery: string;
		onlyChanged: boolean;
	};

	operBox: {
		synced: boolean;
		lastSyncTime: string;
		tab: 'owned' | 'unowned';
		rarityFilter: 0 | 6 | 5;
		classFilter: string;
		exportOpen: boolean;
		selectedOperId: string | null;
	};

	gacha: {
		disclaimerAccepted: boolean;
		quoteIdx: number; // -1 = initial quote, 0..16 = gacha_tip_1..17
		pulls: GachaPullResult[];
		totalPulls: number;
	};

	copilotSearch: {
		sortTab: 'hot' | 'new';
		query: string;
		filterE2: boolean;
		filterMod: boolean;
	};

	autoBattle: {
		stageCatExpanded: boolean;
		stageTabIndex: 0 | 1 | 2 | 3; // 0=MAIN, 1=SSS, 2=PARADOX, 3=OTHER_ACTIVITY
		code: string;
		builtinExpanded: boolean;
		loadedId: string | null;
		loadedTitleZh: string;
		loadedTitleEn: string;
		loadedStage: string;
		loadedLocal: boolean;
		detailExpanded: boolean;
		autoSquad: boolean;
		useFormation: boolean;
		formationIndex: 1 | 2 | 3 | 4;
		ignoreRequirements: boolean;
		useSupportUnit: boolean;
		supportMode: 1 | 3; // 1=补漏, 3=随机
		addLowTrust: boolean;
		addUserAdditional: boolean;
		userAdditionalList: UserAdditionalOper[];
		userAdditionalQuery: string;
		yituliuAssist: boolean;
		multiJobMode: boolean;
		useSanityPotion: boolean;
		loopEnabled: boolean;
		loopTimes: string;
		jobList: AutoBattleJobRow[];
		confirmClearOpen: boolean;
		footerTipsExpanded: boolean;
	};

	logs: {
		filterWarnOnly: boolean;
		groups: SimLogGroupItem[];
		showSummary: boolean;
	};

	settings: {
		subPage: SettingsSubPage;
		searchQuery: string;
		collapsedSections: Record<string, boolean>;
		openInfoTips: Record<string, boolean>;

		// Section 1: Updates
		autoCheckUpdate: boolean;
		autoDownloadPolicy: 'off' | 'wifi' | 'always';
		updateChannel: 'stable' | 'beta';

		// Section 2: Logs
		debugMode: boolean;

		// Section 3: Display
		pageScale: number;
		pageScaleManual: boolean;

		// Section 4: Runtime
		startupBackend: 'shizuku' | 'root';
		shizukuShortcut: boolean;
		skipShizukuCheck: boolean;

		// Section 5: Background
		bgResolution: '720p' | '1080p';
		forceFullscreen: boolean;
		autoPipOnHome: boolean;
		virtualDisplayMode: 'auto' | 'legacy' | 'vdm';

		// Section 6: Third-party
		telemetry: boolean;
		reportPenguin: boolean;
		penguinId: string;
		yituliuFetchOper: boolean;
		yituliuAssistSquad: boolean;
		yituliuPerProfileToken: boolean;
		yituliuToken: string;
		yituliuTokenExpanded: boolean;
		yituliuReportDrops: boolean;

		// Section 7: Task Settings (2 rows only per spec)
		pauseTrick: boolean;
		taskOverride: boolean;
		taskOverrideJsonOpen: boolean;
		taskOverrideJson: string;

		// Section 9: Notifications & Live Update Sub-Pages
		internalNotifEnable: boolean;
		internalNotifPopup: boolean;
		extOnComplete: boolean;
		extOnError: boolean;
		extOnServiceDied: boolean;
		extIncludeLogs: boolean;
		extAttachScreenshot: boolean;
		channelsEnabled: Record<string, boolean>;
		islandContent: 'task_prog' | 'task_only' | 'prog_only' | 'latest_log' | 'none';
		liveBarColor: 'semantic' | 'blue' | 'green' | 'teal' | 'orange' | 'pink' | 'purple' | 'custom';
		liveStatusIcon: 'orundum' | 'maa' | 'dot' | 'custom';

		// Section 10: Achievements
		pallasTaps: number;
		achievementToast: boolean;
	};
}

export function createDefaultOtherPanelsState(): OtherPanelsState {
	const secondCopilot = COPILOT_ITEMS[1];
	return {
		toolboxTab: 'mini_game',

		miniGame: {
			selectedTask: 'SS@Store@Begin',
			shopBlacklist: {
				mod_update_token_2: false,
				mod_update_token_1: false,
				'4001': false,
				'3401': false,
			},
			shopCustomBlacklist: '',
			useNormalToken: false,
			secretFrontEnding: 'A',
			secretFrontEvent: '',
			raTheme: 'Tales',
			raMode: 1,
			raToolToCraft: '',
			raIncrementMode: 0,
			raMaxCraftCount: '16',
			raClearStore: true,
			spMode: 'badge',
			spTarget: 3,
			spRuns: '60',
		},

		recruit: {
			autoSetTime: true,
			choose3: true,
			choose4: true,
			choose5: true,
			choose6: true,
			time3H: 9,
			time3M: 0,
			time4H: 9,
			time4M: 0,
			synced: false,
		},

		depot: {
			synced: false,
			lastSyncTime: '2026-04-19 11:42',
			category: 'all',
			searchQuery: '',
			onlyChanged: false,
		},

		operBox: {
			synced: false,
			lastSyncTime: '2026-04-19 11:42',
			tab: 'owned',
			rarityFilter: 0,
			classFilter: 'all',
			exportOpen: false,
			selectedOperId: null,
		},

		gacha: {
			disclaimerAccepted: false,
			quoteIdx: -1,
			pulls: [],
			totalPulls: 0,
		},

		copilotSearch: {
			sortTab: 'hot',
			query: '',
			filterE2: false,
			filterMod: false,
		},

		autoBattle: {
			stageCatExpanded: false,
			stageTabIndex: 0,
			code: secondCopilot ? `maa://${secondCopilot.id}` : '',
			builtinExpanded: false,
			loadedId: secondCopilot ? secondCopilot.id : null,
			loadedTitleZh: secondCopilot ? secondCopilot.titleZh : '',
			loadedTitleEn: secondCopilot ? secondCopilot.titleEn : '',
			loadedStage: secondCopilot ? secondCopilot.stage : '',
			loadedLocal: false,
			detailExpanded: false,
			autoSquad: true,
			useFormation: false,
			formationIndex: 1,
			ignoreRequirements: false,
			useSupportUnit: false,
			supportMode: 1,
			addLowTrust: false,
			addUserAdditional: false,
			userAdditionalList: [
				{ id: 'ines', nameZh: '伊内丝', nameEn: 'Ines', operAssetIdx: 3, skill: 2 },
			],
			userAdditionalQuery: '',
			yituliuAssist: false,
			multiJobMode: false,
			useSanityPotion: false,
			loopEnabled: false,
			loopTimes: '1',
			jobList: [],
			confirmClearOpen: false,
			footerTipsExpanded: true,
		},

		logs: {
			filterWarnOnly: false,
			showSummary: true,
			groups: [
				{
					id: 'lg-1',
					status: 'done',
					titleZh: '开始唤醒',
					titleEn: 'Wake Up',
					duration: '8s',
					warnings: 0,
					expanded: false,
					lines: [
						{
							time: '11:41:52',
							level: 'info',
							zh: '已连接后台独立虚拟屏 (1280×720 @ 60FPS)',
							en: 'Connected to background virtual display (1280×720 @ 60FPS)',
						},
						{
							time: '11:41:56',
							level: 'trace',
							zh: '正在启动客户端: 官服 (com.hypergryph.arknights)',
							en: 'Launching client: Official (com.hypergryph.arknights)',
						},
						{
							time: '11:42:00',
							level: 'success',
							zh: '完成任务: 开始唤醒',
							en: 'Complete task: Wake Up',
						},
					],
				},
				{
					id: 'lg-2',
					status: 'done',
					titleZh: '基建换班',
					titleEn: 'Base',
					duration: '42s',
					warnings: 0,
					expanded: false,
					lines: [
						{
							time: '11:42:01',
							level: 'info',
							zh: '制造站 / 贸易站 / 控制中枢 最优干员排班完成',
							en: 'Optimal shift rotation applied for Manufacturing / Trading / Control Center',
						},
						{
							time: '11:42:29',
							level: 'rare',
							zh: '无人机加速贸易站订单：龙门币 +2000',
							en: 'Drones expedited Trading Post order: LMD +2000',
						},
						{
							time: '11:42:43',
							level: 'success',
							zh: '完成任务: 基建换班',
							en: 'Complete task: Base',
						},
					],
				},
				{
					id: 'lg-3',
					status: 'done',
					titleZh: '自动肉鸽',
					titleEn: 'Auto I.S.',
					duration: '2m 15s',
					warnings: 1,
					expanded: true,
					lines: [
						{
							time: '11:42:44',
							level: 'info',
							zh: '主题: 黑流树海 · 难度: MAX (16) · 策略: 刷等级',
							en: 'Theme: BlackFlow · Difficulty: MAX (16) · Strategy: Gain XP',
						},
						{
							time: '11:43:02',
							level: 'roguelike_combat',
							zh: '第 1 层｜行动力 4→3｜移动至 作战｜安全余量 1',
							en: 'Floor 1 | AP 4→3 | Move to Combat | Margin 1',
						},
						{
							time: '11:43:38',
							level: 'roguelike_win',
							zh: '自动部署干员完成，作战胜利',
							en: 'Squad auto-deployed; combat cleared',
						},
						{
							time: '11:44:10',
							level: 'rare',
							zh: '获取收藏品：热水壶（希望 +2，生命值 +1）',
							en: 'Obtained collectible: Hot Water Kettle (Hope +2, LP +1)',
						},
						{
							time: '11:44:59',
							level: 'warning',
							zh: '部分干员带有「特别关注」标记，已切换备用模板匹配',
							en: 'Favorite badge detected on operator; switched to fallback template matching',
						},
					],
				},
			],
		},

		settings: {
			subPage: null,
			searchQuery: '',
			collapsedSections: {},
			openInfoTips: {},

			autoCheckUpdate: true,
			autoDownloadPolicy: 'off',
			updateChannel: 'stable',

			debugMode: false,

			pageScale: 100,
			pageScaleManual: false,

			startupBackend: 'shizuku',
			shizukuShortcut: false,
			skipShizukuCheck: false,

			bgResolution: '720p',
			forceFullscreen: false,
			autoPipOnHome: true,
			virtualDisplayMode: 'auto',

			telemetry: true,
			reportPenguin: true,
			penguinId: '',
			yituliuFetchOper: false,
			yituliuAssistSquad: false,
			yituliuPerProfileToken: false,
			yituliuToken: '',
			yituliuTokenExpanded: true,
			yituliuReportDrops: true,

			pauseTrick: false,
			taskOverride: false,
			taskOverrideJsonOpen: false,
			taskOverrideJson: '{\n  "Task": {}\n}',

			internalNotifEnable: true,
			internalNotifPopup: false,
			extOnComplete: true,
			extOnError: true,
			extOnServiceDied: true,
			extIncludeLogs: true,
			extAttachScreenshot: false,
			channelsEnabled: { telegram: true },
			islandContent: 'task_prog',
			liveBarColor: 'semantic',
			liveStatusIcon: 'orundum',

			pallasTaps: 0,
			achievementToast: true,
		},
	};
}

/* ============================================================================
 * 2. BOTTOM ACTION BAR VISIBILITY PREDICATES (BackgroundTaskView.kt:553-745)
 * ========================================================================== */

export function isBottomActionBarHidden(
	subTab: 'tasks' | 'autobattle' | 'toolbox' | 'log',
	state: OtherPanelsState,
	copilotSearchOpen: boolean,
): boolean {
	if (subTab === 'toolbox' && state.toolboxTab === 'gacha' && !state.gacha.disclaimerAccepted) {
		return true;
	}
	if (subTab === 'autobattle' && copilotSearchOpen) {
		return true;
	}
	return false;
}

export function isGachaSplitBottomBar(
	subTab: 'tasks' | 'autobattle' | 'toolbox' | 'log',
	state: OtherPanelsState,
): boolean {
	return subTab === 'toolbox' && state.toolboxTab === 'gacha' && state.gacha.disclaimerAccepted;
}

/* ============================================================================
 * 3. VERBATIM CATALOGS (strings.xml & values-en/strings.xml)
 * ========================================================================== */

interface MiniGameSpec {
	id: string;
	category: 'permanent_activity' | 'permanent_feature';
	zh: string;
	en: string;
	tipZh: string | null;
	tipEn: string | null;
}

const MINI_GAMES: MiniGameSpec[] = [
	{
		id: 'MiniGame@SecretFront',
		category: 'permanent_activity',
		zh: '隐秘战线',
		en: 'Hidden Front',
		tipZh: '在选小队界面开始，如有存档须手动删除。\n第一次打自己看完把教程关了。\n推荐勾选游戏内 ｢继承上一支队伍发回的数据｣',
		tipEn: "Start from the squad selection screen;\nIf there is a saved game, please delete it manually.\nClose the tutorial after playing it for the first time.\nRecommended to enable in-game ｢Inherit previous squad's data｣.",
	},
	{
		id: 'Reclamation',
		category: 'permanent_activity',
		zh: '生息演算',
		en: 'Reclamation Algorithm',
		tipZh: null,
		tipEn: null,
	},
	{
		id: 'StrongholdProtocol@Farm@Begin',
		category: 'permanent_activity',
		zh: '卫戍协议',
		en: 'Stronghold Protocol',
		tipZh: null,
		tipEn: null,
	},
	{
		id: 'SS@Store@Begin',
		category: 'permanent_feature',
		zh: '活动商店',
		en: 'Event Shop',
		tipZh: '请在活动商店页面开始。\n不买无限池。',
		tipEn: "Please start from the event shop page.\nWon't buy items with unlimited purchase quantities.",
	},
	{
		id: 'GreenTicket@Store@Begin',
		category: 'permanent_feature',
		zh: '绿票商店',
		en: 'Green Ticket Store',
		tipZh: '1层全买。\n2层买寻访凭证和招聘许可。',
		tipEn: 'Buy everything on the 1st floor.\nBuy Headhunting Permits and Recruitment Permits on the 2nd floor.',
	},
	{
		id: 'YellowTicket@Store@Begin',
		category: 'permanent_feature',
		zh: '黄票商店',
		en: 'Yellow Ticket Store',
		tipZh: '请确保自己至少有258张黄票。',
		tipEn: 'Please ensure you have at least 258 yellow tickets.',
	},
	{
		id: 'RA@Store@Begin',
		category: 'permanent_feature',
		zh: '生息演算商店',
		en: 'Reclamation Algorithm Shop',
		tipZh: '请在活动商店页面开始。',
		tipEn: 'Please start from the event shop page.',
	},
	{
		id: 'MiniGame@AutoRaisePotential@Begin',
		category: 'permanent_feature',
		zh: '自动提升潜能',
		en: 'Auto raise potential',
		tipZh: '请先进入干员列表界面，再开始任务。自动提升所有带提示标记干员的潜能。\n完成后停留在最后一名干员档案；没有可提升目标时停留在干员列表',
		tipEn: 'Enter the operator list screen before starting. Raises the potential of every operator with a notice badge.\nStops on the profile of the last processed operator; stays on the operator list when there is nothing to raise.',
	},
	{
		id: 'MiniGame@MaterialSynthesis@Begin',
		category: 'permanent_feature',
		zh: '缺口材料合成',
		en: 'Missing material synthesis',
		tipZh: '请先手动从培养页面(如精英化、专精、模组升级)缺少的材料弹窗跳转到加工站合成页，再开始任务。\n会递归合成可加工的下级材料，材料不足时停止',
		tipEn: 'Open the missing-material popup from a training page (elite promotion, mastery, module upgrade) and jump to the workshop synthesis page before starting.\nRecursively synthesizes craftable sub-materials and stops when materials run out.',
	},
	{
		id: 'MiniGame@CursedRelic@Begin',
		category: 'permanent_feature',
		zh: '刷傀影维多利亚皇冠',
		en: 'Phantom Victoria Crown reroll',
		tipZh: '请从傀影肉鸽主菜单中「探索」按钮可见的状态开始。\n反复开始探索并检查开局收藏品，未刷到「维多利亚王冠」时放弃重开并等待冷却，刷到后自动停止',
		tipEn: 'Please start from the Phantom roguelike main menu where the EXPLORE button is visible.\nRepeatedly starts an exploration and checks the starting relic; abandons and waits for the cooldown until the Victoria Crown shows up, then stops.',
	},
];

const RA_RELAUNCH_TIPS: Record<number, { zh: string; en: string }> = {
	16: {
		zh: `重启锚点 RA-1

收益参考：每把约 159 代币 + 统筹点数，单轮耗时约 2 分 10 秒

干员要求：无

前置步骤：推进主线至 RA-1 已通关状态

在大地图打开 RA-1，右下角出现「开启建设」时启动任务，即可自动循环

注意：如果已解锁开局额外携带物品的相关科技，请将基地内会导致开局额外携带物品的设施拆除，如食品供给站、饮品供给站、兽栏等

任务流程：自动执行精耕细作、建设、交付资源、结算循环`,
		en: `Relaunch Anchor RA-1

Reward estimate: ~159 Mission Acceptance Slip + ~2 Points per run, ~2 min per round

Operator requirement: None

Prerequisite: Clear RA-1 in the main story

Open RA-1 on the map and start the task when "Start" appears at the bottom-right to loop automatically

Note: Please dismantle the buildings in the base that cause starting with extra items, such as Supply Stations and Corrals...

Task flow: Automatically executes farming, construction, resource delivery, and settlement loop`,
	},
	48: {
		zh: `重启锚点 RA-4

收益参考：每把约 417 代币 + 统筹点数，单轮耗时约 1 分 40 秒

干员要求：维什戴尔（可以借助战）

前置步骤：
1. 推进主线至 RA-4 已通关状态
2. 解锁策略筹划经营（提示：RA-3 配合焰影苇草）
3. 如果自己有维什戴尔，请手动打开关卡并配队一次，保证为任意 5 个费用比维什戴尔低的干员+ 维什戴尔，且维什戴尔位于六号位即最后一个选的人，然后确认招募，放弃本次建设并在开始建设处开始
4. 如果使用助战维什戴尔，请保证维什戴尔在狙击助战首页（考虑挚友），请手动打开关卡编入任意 5 个费用比维什戴尔低的干员，六号位选择维什戴尔助战后确认招募，放弃本次建设并在开始建设处开始（保证队伍前五位有人且六号位为空）

在大地图打开 RA-4，右下角出现「开启建设」时启动任务，即可自动循环

注意：
1. 如果已解锁开局额外携带物品的相关科技，请将基地内会导致开局额外携带物品的设施拆除，如食品供给站、饮品供给站、兽栏等
2. 需要保证游戏帧率为 60 帧，否则可能出现滑动异常导致任务出错

任务流程：使用筹划经营策略给予的赤金解锁区域，使用维什戴尔完成击杀 boss 任务`,
		en: `Relaunch Anchor RA-4

Reward estimate: ~421 Mission Acceptance Slip + ~5 Points per run, ~1 min 40 sec per round

Operator requirement: Wis'adel (support unit allowed)

Prerequisite:
1. Advance the main story until RA-4 is cleared.
2. Unlock Strategy Business Management. (Hint: RA-3 with Reed the Flame Shadow)
3. If you have your own Wis'adel, manually enter the stage and form a team once, ensuring any 5 operators with lower DP cost than Wis'adel + Wis'adel, and Wis'adel is in the 6th slot (i.e., the last one selected). Then confirm recruitment, abandon the current construction, and start from "Start".
4. If using a support Wis'adel, ensure that Wis'adel is on the front page of sniper support units (consider using a friend). Manually enter the stage and add any 5 operators with lower DP cost than Wis'adel, select support Wis'adel for the 6th slot, then confirm recruitment, abandon the current construction, and start from "Start" (ensure the first five slots have operators and the 6th slot is empty).

Open RA-4 on the map and start the task when "Start" appears at the bottom-right to loop automatically

Note:
1. Please dismantle the buildings in the base that cause starting with extra items, such as Supply Stations and Corrals...
2. Keep the game at 60 FPS, otherwise swipes may misbehave and cause the task to fail.

Task flow: Use the Gold from Strategy Business Management to unlock areas, and use Wis'adel to complete the boss elimination mission.`,
	},
	32: {
		zh: `重启锚点 RA-15

收益参考：每把约 500 代币 + 统筹点数，单轮耗时约 3 分钟

干员要求：圣聆初雪（可以借助战）

前置步骤：
1. 推进主线至 RA-15 已通关状态
2. 解锁策略筹划经营（提示：RA-3 配合焰影苇草）
3. 如果自己有圣聆初雪，请手动打开关卡并配队一次，保证为五先锋（无练度要求）+ 初雪，且初雪位于六号位即最后一个选的人，然后保存配队并退出关卡
4. 如果使用助战圣聆初雪，请保证圣聆初雪在术士助战首页（考虑挚友）

在大地图打开 RA-15，右下角出现「开启建设」时启动任务，即可自动循环

注意：如果已解锁开局额外携带物品的相关科技，请将基地内会导致开局额外携带物品的设施拆除，如食品供给站、饮品供给站、兽栏等

任务流程：用圣聆初雪完成 60 杀任务`,
		en: `Relaunch Anchor RA-15

Reward estimate: ~500 Mission Acceptance Slip + Points per run, ~2 min per round

Operator requirement: Pramanix the Prerita (support unit allowed)

Prerequisite:
1. Clear RA-15 in the main story
2. Unlock Strategy Business Management. (Hint: RA-3 with Reed the Flame Shadow)
3. If you have Pramanix the Prerita, manually open RA-15 and form a squad once. Use 5 Vanguards (no level requirement) + Pramanix the Prerita, pick her last, then save the squad and exit the stage
4. If you use support Pramanix the Prerita, make sure she is on the first page of the Caster support list (consider adding as friend)

Open RA-15 on the map and start the task when "Start" appears at the bottom-right to loop automatically

Note: Please dismantle the buildings in the base that cause starting with extra items, such as Supply Stations and Corrals...

Task flow: Automatically use support operator to execute 60-kill mission`,
	},
};

const STRONGHOLD_BADGE_TIP = {
	zh: `请使用卫戍默认主题 UI，在有 ｢极速模拟｣ 的活动主界面启动任务。已有存档时，请先手动放弃。
MAA 会选择未达标的策略（不包含 ｢极速模拟｣ 无法使用的策略），并打完每一局。目前仅适配国服简体中文界面。

本模式最多可借用 30 名助战干员。
建议先借齐商店优先名单中的干员（见下），再借齐 VI 阶输出干员，名额允许时也尽量借齐 V 阶输出干员，可提高通过率。

MAA 会从自选编队中每阶选 2 名六星干员，优先顺序如下：
赤刃明霄陈 → 维什戴尔 → 斩业星熊

商店满级后，优先购买以下干员：
塔露拉 → 赤刃明霄陈 → 维什戴尔 → 斩业星熊 → 逻各斯 → 蕾缪安 → 圣聆初雪
其余干员按以下顺序购买：
自选 VI 阶 → 自选 V 阶 → 普通 VI 阶 → 账号替补（自有干员不足时由游戏提供）→ 普通 V 阶。`,
	en: `Use the default Stronghold Protocol theme UI and start from the main event screen with the ｢Express Simulation｣ option. Manually abandon any saved run first.
MAA picks a strategy that still needs clears (excluding strategies unavailable in ｢Express Simulation｣) and plays each run to the end. Only the CN client in Simplified Chinese is supported for now.

You can borrow up to 30 support units in this mode.
For a better chance of clearing, borrow everyone on the shop priority list (see below) first, then all tier VI damage dealers. Fill any remaining slots with tier V damage dealers.

From the custom squad, MAA picks 2 six-star operators per tier, in this order:
Ch'en the Dawnstreak → Wiš'adel → Hoshiguma the Breacher

Once the shop reaches its highest level, MAA buys these operators first, in order:
塔露拉 → Ch'en the Dawnstreak → Wiš'adel → Hoshiguma the Breacher → Logos → Lemuen → Pramanix the Prerita
For other operators, the purchase order is:
Custom squad tier VI → custom squad tier V → regular tier VI → substitutes the game provides for unfilled roster slots → regular tier V.`,
};

const STRONGHOLD_SCORE_TIP = {
	zh: `在活动主界面（有 ｢极速模拟｣ 处）开始任务
需要使用卫戍默认主题 UI
在有存档时需要先手动放弃
不干预对局，快速过回合刷等级奖励`,
	en: `Start the task from the main event screen (where ｢Express Simulation｣ is located)
The default Stronghold Protocol theme UI must be used
If there is a saved game, you need to manually abandon it first
Leaves the run alone and quickly clears rounds for level rewards`,
};

const GACHA_INIT_TIP = {
	zh: '在罗德岛竟然有这么多志同道合的志士。是的，诗歌！战争！自由！能在历史的洪流中汇集众人的力量，为这片大地的改变而奋斗。真是令人振奋！这些悲壮又非凡的故事，是应当被传颂下去的。',
	en: "To think that there were so many like-minded comrades in Rhodes Island. Yes, poetry! War! Freedom! To gather the people's strength from within the torrent of history, and fight to change this world. How exhilarating! These tragic yet extraordinary stories should be immortalized and passed down forevermore.",
};

const GACHA_RUNNING_TIPS: Array<{ zh: string; en: string }> = [
	{ zh: '保佑胜利的英雄，我将领受你们的祝福。', en: 'Heroes who promise victory, I shall receive your blessings.' },
	{ zh: '伟大的战士们啊，我会在你们身边，与你们一同奋勇搏杀。', en: 'I am with you, o great warriors, to fight by your side.' },
	{ zh: '再转身回头的时候，我们将带着胜利归来。', en: 'The next time you turn your head, it shall be us returning with victory in hand.' },
	{ zh: '不需畏惧，我们会战胜那些鲁莽的家伙！', en: 'Fear not, for we shall claim victory over these reckless fellows!' },
	{ zh: '欢呼吧！', en: 'Rejoice!' },
	{ zh: '来吧——', en: 'Come——' },
	{ zh: '现在可没有后悔的余地了。', en: 'There is no room for regret.' },
	{ zh: '无需退路。', en: 'We need not retreat.' },
	{ zh: '英雄们啊，为这最强大的信念，请站在我们这边。', en: "O' heroes, for this greatest faith of ours, please stand on our side." },
	{ zh: '颤抖吧，在真正的勇敢面前。', en: 'Tremble, in the face of true bravery.' },
	{ zh: '哭嚎吧，为你们不堪一击的信念。', en: 'Weep, for that worthless faith of yours.' },
	{ zh: '你将在此跪拜。', en: 'You shall kneel here.' },
	{ zh: '是吗，我们做到了吗……我现在，正体会至高的荣誉和幸福。', en: 'Have we done it……? I feel only the greatest honor and joy.' },
	{ zh: '转身吧，勇士们。我们已经获得了完美的胜利，现在是该回去享受庆祝的盛典了。', en: 'Turn about, o heroes. We have achieved a perfect victory, and it is now time to return and enjoy the fruits of our labors.' },
	{ zh: '听啊，悲鸣停止了。这是幸福的和平到来前的宁静。', en: 'Listen well, the laments have ceased. This calm heralds the arrival of peace and joy.' },
	{ zh: '纵使人类的战争没尽头……在这一刻，我们守护住了自己生的尊严。离开吧。但要昂首挺胸。', en: 'Even though the wars of humanity have no end in sight…… At this moment, we have protected our dignity. Leave. Keep your heads held high.' },
	{ zh: '这对角可能会不小心撞倒些家具，我会尽量小心。', en: 'My horns are a danger to furniture. I shall be vigilant.' },
];

const AUTOBATTLE_FOOTER_TIPS = {
	zh: `1. 使用前请确认作业与所选的关卡类型一致。
2. 主线、故事集、SideStory: 请在关卡界面的右下角存在 ｢开始行动｣ 按钮界面启动。
3. 保全派驻: resource/copilot 文件夹内置多份作业。请先手动编队，在右下角存在 ｢开始部署｣ 按钮界面启动，可配合 ｢循环次数｣。
4. 悖论模拟: 选好技能后，在技能选择界面存在 ｢开始模拟｣ 按钮界面启动，½ 星干员（无技能）在右下角存在 ｢开始模拟｣ 按钮界面开始。若使用 ｢多作业模式｣，请从干员列表 ｢等级/稀有度｣ 筛选下启动。
5. 其他活动: 仅支持单作业与常规 Copilot 配置，请在目标活动关卡界面直接启动，不支持作业集和多作业模式。
6. 干员若被标记为 ｢特别关注｣，可能影响 ｢自动编队｣ 的识别与选择。建议使用 ｢自动编队｣ 时移除关注，或在报错后关闭 ｢自动编队｣，根据提示手动补充缺失的干员。
7. Copilot 作业站的神秘代码可通过输入框右侧的粘贴按钮粘贴，或输入后点击 ｢读取作业｣，自动识别格式：
• prts://s = 作业集 prts:// = 单个作业
• 作业集仅支持主线/故事集/SideStory、悖论模拟。
8. 多作业模式:
• 选择作业后，检查下方关卡名是否正确 (例: CV-EX-1)。
• 可通过 ｢清除未勾选/清空列表｣ 按钮快速整理任务。
• 请在能看到目标关卡名的界面启动，不支持跨章节导航。
• 遇到理智不足、战斗失败、未能三星结算时将自动中止。`,
	en: `1. Make sure the loaded homework matches the selected stage type before starting.
2. Main Theme, Story Collection, Side Story: start from the screen with the blue "Start" button in the bottom right.
3. SSS: multiple built-in homework files are in resource/copilot. Form your squad manually first, then start from the screen with the "Start Deployment" button in the bottom right. It can be used together with "Loop Times".
4. Paradox Simulation: after selecting skills, start from the skill selection screen with the "Start Simulation" button. For ½-star operators without skills, start from the screen with the bottom-right "Start Simulation" button. If using "Multi-Job mode", start from the operator list page.
5. Other Activities: only single homework and regular Copilot settings are supported. Start directly from the target stage screen. Set import and Multi-Job mode are not supported.
6. Operators marked as "Favorite" may affect "Auto Squad" recognition and selection. Consider removing favorites before using Auto Squad, or turn it off and add missing operators manually if prompted.
7. Copilot codes can be pasted via the paste button on the right side of the input box, or typed in and loaded with "Load Copilot". Formats are auto-detected:
• prts://s = Job set prts:// = Single job
• Job sets are only supported for Main Theme / Story Collection / Side Story and Paradox Simulation.
8. Multi-Job mode:
• After loading homework, check that the stage name below is correct (for example, CV-EX-1).
• Use "Remove Unchecked" / "Clear List" to tidy the queue quickly.
• Start from a screen where the target stage name is visible. Cross-chapter navigation is not supported.
• The queue stops automatically if sanity is insufficient, battle fails, or the clear is not 3-star.`,
};

interface DepotMaterialSpec {
	id: string;
	zh: string;
	en: string;
	cat: 't5' | 't4' | 't3' | 'basic';
	count: number;
	delta: number;
	accent: string;
	code: string;
}

const DEPOT_MATERIALS: DepotMaterialSpec[] = [
	{ id: '30135', zh: 'D32钢', en: 'D32 Steel', cat: 't5', count: 24, delta: 2, accent: '#e08b36', code: 'D32' },
	{ id: '30125', zh: '双极纳米片', en: 'Bipolar Nanoflake', cat: 't5', count: 19, delta: 0, accent: '#e08b36', code: 'NANO' },
	{ id: '30115', zh: '聚合剂', en: 'Polymerization Prep', cat: 't5', count: 21, delta: -1, accent: '#e08b36', code: 'POLY' },
	{ id: '30145', zh: '晶体电子单元', en: 'Crystalline Unit', cat: 't5', count: 16, delta: 1, accent: '#e08b36', code: 'CRYS' },
	{ id: '31024', zh: '炽合金块', en: 'Incandescent Block', cat: 't4', count: 48, delta: 4, accent: '#9c7cff', code: 'ALOY' },
	{ id: '30064', zh: '改量装置', en: 'Optimized Device', cat: 't4', count: 37, delta: 0, accent: '#9c7cff', code: 'DEV4' },
	{ id: '30074', zh: '白马醇', en: 'White Horse Kohl', cat: 't4', count: 52, delta: -3, accent: '#9c7cff', code: 'KOHL' },
	{ id: '30084', zh: '三水锰矿', en: 'Manganese Trihydrate', cat: 't4', count: 44, delta: 0, accent: '#9c7cff', code: 'MANG' },
	{ id: '30104', zh: 'RMA70-24', en: 'RMA70-24', cat: 't4', count: 39, delta: 2, accent: '#9c7cff', code: 'RMA4' },
	{ id: '30013', zh: '固源岩组', en: 'Orirock Cluster', cat: 't3', count: 186, delta: 18, accent: '#3f8fc0', code: 'ROCK' },
	{ id: '30063', zh: '全新装置', en: 'Integrated Device', cat: 't3', count: 74, delta: 5, accent: '#3f8fc0', code: 'DEV3' },
	{ id: '30043', zh: '异铁组', en: 'Oriron Cluster', cat: 't3', count: 93, delta: -4, accent: '#3f8fc0', code: 'IRON' },
	{ id: '30073', zh: '扭转醇', en: 'Loxic Kohl', cat: 't3', count: 118, delta: 9, accent: '#3f8fc0', code: 'KOH3' },
	{ id: '4001', zh: '龙门币', en: 'LMD', cat: 'basic', count: 2480, delta: 120, accent: '#2b9cd8', code: 'LMD' },
	{ id: '2004', zh: '高级作战记录', en: 'Strategic Record', cat: 'basic', count: 412, delta: 16, accent: '#d9a226', code: 'EXP' },
	{ id: 'mod_update_token_2', zh: '数据增补仪', en: 'Supplement Inst.', cat: 'basic', count: 68, delta: 0, accent: '#5aa469', code: 'MOD2' },
];

interface OperRosterItem {
	id: string;
	zh: string;
	en: string;
	rarity: 6 | 5;
	role: 'sniper' | 'guard' | 'special' | 'defender' | 'caster' | 'vanguard';
	roleZh: string;
	roleEn: string;
	owned: boolean;
	assetIdx: number; // 0..3 -> host.assets.opers[idx], -1 -> host.assets.appIcon (Pallas)
	elite: 2;
	level: number;
	pot: number;
	skillLabel: string;
	modLabel: string;
}

const OPER_ROSTER: OperRosterItem[] = [
	{
		id: 'wisadel',
		zh: '维什戴尔',
		en: "Wiš'adel",
		rarity: 6,
		role: 'sniper',
		roleZh: '狙击',
		roleEn: 'Sniper',
		owned: true,
		assetIdx: 0,
		elite: 2,
		level: 90,
		pot: 3,
		skillLabel: 'S3M3',
		modLabel: 'Δ3',
	},
	{
		id: 'mlynar',
		zh: '玛恩纳',
		en: 'Młynar',
		rarity: 6,
		role: 'guard',
		roleZh: '近卫',
		roleEn: 'Guard',
		owned: true,
		assetIdx: 1,
		elite: 2,
		level: 90,
		pot: 2,
		skillLabel: 'S3M3',
		modLabel: 'χ3',
	},
	{
		id: 'texas2',
		zh: '缄默德克萨斯',
		en: 'Texas the Omertosa',
		rarity: 6,
		role: 'special',
		roleZh: '特种',
		roleEn: 'Specialist',
		owned: true,
		assetIdx: 2,
		elite: 2,
		level: 90,
		pot: 6,
		skillLabel: 'S3M3',
		modLabel: 'γ3',
	},
	{
		id: 'pepe',
		zh: '佩佩',
		en: 'Pepe',
		rarity: 6,
		role: 'guard',
		roleZh: '近卫',
		roleEn: 'Guard',
		owned: true,
		assetIdx: 3,
		elite: 2,
		level: 90,
		pot: 1,
		skillLabel: 'S3M3',
		modLabel: 'α3',
	},
	{
		id: 'pallas',
		zh: '帕拉斯',
		en: 'Pallas',
		rarity: 6,
		role: 'guard',
		roleZh: '近卫',
		roleEn: 'Guard',
		owned: true,
		assetIdx: -1,
		elite: 2,
		level: 90,
		pot: 6,
		skillLabel: 'S3M3',
		modLabel: 'β3',
	},
	{
		id: 'logos',
		zh: '逻各斯',
		en: 'Logos',
		rarity: 6,
		role: 'caster',
		roleZh: '术师',
		roleEn: 'Caster',
		owned: true,
		assetIdx: 0,
		elite: 2,
		level: 90,
		pot: 2,
		skillLabel: 'S3M3',
		modLabel: 'Δ3',
	},
	{
		id: 'shu',
		zh: '黍',
		en: 'Shu',
		rarity: 6,
		role: 'defender',
		roleZh: '重装',
		roleEn: 'Defender',
		owned: true,
		assetIdx: 1,
		elite: 2,
		level: 90,
		pot: 3,
		skillLabel: 'S3M3',
		modLabel: 'α3',
	},
	{
		id: 'lappland',
		zh: '拉普兰德',
		en: 'Lappland',
		rarity: 5,
		role: 'guard',
		roleZh: '近卫',
		roleEn: 'Guard',
		owned: true,
		assetIdx: 2,
		elite: 2,
		level: 80,
		pot: 6,
		skillLabel: 'S2M3',
		modLabel: 'α3',
	},
	{
		id: 'ray',
		zh: '莱伊',
		en: 'Ray',
		rarity: 6,
		role: 'sniper',
		roleZh: '狙击',
		roleEn: 'Sniper',
		owned: false,
		assetIdx: 3,
		elite: 2,
		level: 1,
		pot: 0,
		skillLabel: '—',
		modLabel: '—',
	},
	{
		id: 'lemuen',
		zh: '蕾缪安',
		en: 'Lemuen',
		rarity: 6,
		role: 'sniper',
		roleZh: '狙击',
		roleEn: 'Sniper',
		owned: false,
		assetIdx: 0,
		elite: 2,
		level: 1,
		pot: 0,
		skillLabel: '—',
		modLabel: '—',
	},
];

const NOTIFICATION_CHANNELS: Array<{ id: string; zh: string; en: string }> = [
	{ id: 'serverchan', zh: 'Server酱', en: 'Server Chan' },
	{ id: 'telegram', zh: 'Telegram', en: 'Telegram' },
	{ id: 'discord', zh: 'Discord', en: 'Discord' },
	{ id: 'dingtalk', zh: '钉钉机器人', en: 'DingTalk' },
	{ id: 'kook', zh: 'KOOK 机器人', en: 'KOOK Bot' },
	{ id: 'discord_webhook', zh: 'Discord Webhook', en: 'Discord Webhook' },
	{ id: 'smtp', zh: 'SMTP', en: 'SMTP' },
	{ id: 'bark', zh: 'Bark', en: 'Bark' },
	{ id: 'qmsg_legacy', zh: 'Qmsg（旧版接口）', en: 'Qmsg (Legacy API)' },
	{ id: 'qmsg3', zh: 'Qmsg 3.0', en: 'Qmsg 3.0' },
	{ id: 'gotify', zh: 'Gotify', en: 'Gotify' },
	{ id: 'custom_webhook', zh: '自定义 Webhook', en: 'Custom Webhook' },
];

const EXTRA_OPER_SUGGESTIONS: Array<{ id: string; zh: string; en: string; idx: number }> = [
	{ id: 'ines', zh: '伊内丝', en: 'Ines', idx: 3 },
	{ id: 'wisadel', zh: '维什戴尔', en: "Wiš'adel", idx: 0 },
	{ id: 'mlynar', zh: '玛恩纳', en: 'Młynar', idx: 1 },
	{ id: 'texas2', zh: '缄默德克萨斯', en: 'Texas the Omertosa', idx: 2 },
	{ id: 'myrtle', zh: '桃金娘', en: 'Myrtle', idx: 1 },
];

/* ============================================================================
 * 4. VECTOR SVG HELPERS (ZERO UNICODE EMOJI ICONS)
 * ========================================================================== */

function renderItemBadgeSvg(code: string, accent: string, size = 20): string {
	return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" aria-hidden="true" style="flex-shrink:0;"><rect x="2" y="2" width="32" height="32" rx="8" fill="${accent}" fill-opacity="0.18" stroke="${accent}" stroke-width="1.6"/><polygon points="18,6 28,12 28,24 18,30 8,24 8,12" fill="${accent}" fill-opacity="0.22"/><text x="18" y="21.5" text-anchor="middle" font-size="8.5" font-weight="800" fill="${accent}" font-family="system-ui,sans-serif">${escapeHtml(code)}</text></svg>`;
}

function renderStatusCircleSvg(kind: 'running' | 'done' | 'failed', size = 18): string {
	if (kind === 'running') {
		return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="color:var(--m3-primary);flex-shrink:0;"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>`;
	}
	if (kind === 'failed') {
		return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="color:var(--m3-error);flex-shrink:0;"><path d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59z"/></svg>`;
	}
	return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="color:#67c23a;flex-shrink:0;"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>`;
}

function renderPallasSilhouetteSvg(): string {
	return `<svg viewBox="${HANGOVER_VIEWBOX}" style="width:100%;height:100%;display:block;" fill="currentColor" aria-hidden="true"><path d="${HANGOVER_PATH_DATA}"/></svg>`;
}

function nowTimeStr(): string {
	const d = new Date();
	const hh = String(d.getHours()).padStart(2, '0');
	const mm = String(d.getMinutes()).padStart(2, '0');
	const ss = String(d.getSeconds()).padStart(2, '0');
	return `${hh}:${mm}:${ss}`;
}

/* ============================================================================
 * 5. SECTION 1 — 小工具 (ToolboxPanel.kt — ALL 5 SUB-TABS)
 * ========================================================================== */

export function renderToolboxPanel(state: OtherPanelsState, host: SimHost): string {
	const isEn = host.locale === 'en';
	const subTabs: Array<{ id: ToolboxSubTab; zh: string; en: string }> = [
		{ id: 'mini_game', zh: '牛杂', en: 'Useful Tasks' },
		{ id: 'recruit', zh: '公招识别', en: 'Recruitment' },
		{ id: 'depot', zh: '仓库识别', en: 'Depot' },
		{ id: 'operbox', zh: '干员识别', en: 'Operator Recognition' },
		{ id: 'gacha', zh: '牛牛抽卡', en: 'Gacha' },
	];

	const tabBarHtml = `
		<div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;padding:2px 0 6px;flex-shrink:0;">
			${subTabs
				.map((t) => {
					const active = state.toolboxTab === t.id;
					return `<button
						type="button"
						data-act="op-tb-tab"
						data-val="${t.id}"
						style="height:36px;border-radius:8px;border:1px solid ${active ? 'var(--m3-primary)' : 'var(--m3-outline-variant)'};background:${active ? 'var(--m3-primary-container)' : 'var(--m3-surface)'};color:${active ? 'var(--m3-on-primary-container)' : 'var(--m3-on-surface)'};font-weight:${active ? '700' : '500'};font-size:${isEn ? '10px' : '11px'};line-height:12.5px;padding:0 2px;display:flex;align-items:center;justify-content:center;text-align:center;cursor:pointer;overflow:hidden;word-break:break-word;"
					>${escapeHtml(isEn ? t.en : t.zh)}</button>`;
				})
				.join('')}
		</div>
	`;

	let bodyHtml = '';
	switch (state.toolboxTab) {
		case 'mini_game':
			bodyHtml = renderMiniGameSubTab(state, host);
			break;
		case 'recruit':
			bodyHtml = renderRecruitCalcSubTab(state, host);
			break;
		case 'depot':
			bodyHtml = renderDepotSubTab(state, host);
			break;
		case 'operbox':
			bodyHtml = renderOperBoxSubTab(state, host);
			break;
		case 'gacha':
			bodyHtml = renderGachaSubTab(state, host);
			break;
	}

	return `
		<div style="flex:1;min-height:0;display:flex;flex-direction:column;">
			${tabBarHtml}
			${bodyHtml}
		</div>
	`;
}

function renderMiniGameSubTab(state: OtherPanelsState, host: SimHost): string {
	const isEn = host.locale === 'en';
	const mg = state.miniGame;
	const activeSpec = MINI_GAMES.find((g) => g.id === mg.selectedTask) || MINI_GAMES[3];

	const isReclamation = activeSpec.id === 'Reclamation';
	const isStronghold = activeSpec.id === 'StrongholdProtocol@Farm@Begin';
	const tipText = isEn ? activeSpec.tipEn : activeSpec.tipZh;
	const showTopTip = Boolean(tipText) && !isReclamation && !isStronghold;

	const topTipHtml = showTopTip
		? `<div class="msim-variant-banner is-muted" style="padding:10px;">
				<div style="font-size:13px;line-height:18px;font-weight:700;color:var(--m3-on-surface-variant);margin-bottom:4px;">${escapeHtml(isEn ? activeSpec.en : activeSpec.zh)}</div>
				<div style="font-size:12.5px;line-height:17.5px;color:var(--m3-on-surface-variant);white-space:pre-line;">${escapeHtml(tipText || '')}</div>
			</div>`
		: '';

	const permActivities = MINI_GAMES.filter((g) => g.category === 'permanent_activity');
	const permFeatures = MINI_GAMES.filter((g) => g.category === 'permanent_feature');

	const renderGrid = (items: MiniGameSpec[]) => `
		<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px 5px;">
			${items
				.map((g) => {
					const sel = mg.selectedTask === g.id;
					return `<button type="button" class="msim-card-btn" data-selected="${sel}" data-act="op-mg-select" data-val="${escapeHtml(g.id)}" style="width:100%;min-height:36px;padding:4px 5px;font-size:11.5px;line-height:14.5px;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(isEn ? g.en : g.zh)}</button>`;
				})
				.join('')}
		</div>
	`;

	let settingsHtml = '';

	if (activeSpec.id === 'SS@Store@Begin') {
		const shopItems = [
			{ id: 'mod_update_token_2', zh: '数据增补仪', en: 'Data Supplement Instrument', code: 'MOD2', accent: '#5aa469' },
			{ id: 'mod_update_token_1', zh: '数据增补条', en: 'Data Supplement Stick', code: 'MOD1', accent: '#3f8fc0' },
			{ id: '4001', zh: '龙门币', en: 'LMD', code: 'LMD', accent: '#2b9cd8' },
			{ id: '3401', zh: '家具零件', en: 'Furniture Part', code: 'FURN', accent: '#8e6f4e' },
		];
		settingsHtml = `
			${renderDivider()}
			<div style="display:flex;flex-direction:column;gap:8px;">
				<span style="font-size:13px;line-height:18px;color:var(--m3-on-surface-variant);">
					${isEn ? 'Item blacklist (checked or listed items are not bought)' : '商品黑名单（勾选或填写的商品不购买）'}
				</span>
				<div style="display:flex;flex-wrap:wrap;gap:6px 12px;">
					${shopItems
						.map((it) => {
							const checked = Boolean(mg.shopBlacklist[it.id]);
							return `<div style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;padding:2px 0;" data-act="op-mg-shop-bl" data-val="${it.id}">
								${renderCheckbox(checked)}
								<span style="font-size:14px;color:var(--m3-on-surface);">${escapeHtml(isEn ? it.en : it.zh)}</span>
								${renderItemBadgeSvg(it.code, it.accent, 20)}
							</div>`;
						})
						.join('')}
				</div>
				<div style="margin-top:4px;">
					${renderOutlinedField({
						fieldId: 'mg-shop-custom',
						value: mg.shopCustomBlacklist,
						inputAct: 'opi-shop-custom',
						label: isEn ? 'Other items' : '其他商品',
						placeholder: isEn ? 'Substrings of item names, separated by semicolons' : '商品名子串即可，分号分隔',
					})}
				</div>
			</div>
		`;
	} else if (activeSpec.id === 'MiniGame@AutoRaisePotential@Begin') {
		settingsHtml = `
			${renderDivider()}
			${renderCheckRow({
				checked: mg.useNormalToken,
				label: isEn ? 'Use regular tokens when Kernel Tokens run out' : '中坚信物不足时使用普通信物',
				act: 'op-mg-normal-token',
			})}
		`;
	} else if (activeSpec.id === 'MiniGame@SecretFront') {
		const endings: Array<'A' | 'B' | 'C' | 'D' | 'E'> = ['A', 'B', 'C', 'D', 'E'];
		const events = [
			{ val: '', zh: '不选择', en: 'Not selected' },
			{ val: '支援作战平台', zh: '支援作战平台', en: 'Support Platform' },
			{ val: '游侠', zh: '游侠', en: 'Knight-errant' },
			{ val: '诡影迷踪', zh: '诡影迷踪', en: 'Sly Shadows' },
		];
		settingsHtml = `
			${renderDivider()}
			<div style="display:flex;flex-direction:column;gap:6px;">
				<span style="font-size:13px;color:var(--m3-on-surface-variant);">${isEn ? 'Ending' : '结局'}</span>
				<div style="display:flex;flex-wrap:wrap;gap:6px;">
					${endings
						.map(
							(ed) =>
								`<button type="button" class="msim-card-btn" style="min-width:44px;" data-selected="${mg.secretFrontEnding === ed}" data-act="op-mg-ending" data-val="${ed}">${ed}</button>`,
						)
						.join('')}
				</div>
			</div>
			<div style="display:flex;flex-direction:column;gap:6px;">
				<span style="font-size:13px;color:var(--m3-on-surface-variant);">${isEn ? 'Priority for Series of Events' : '优先系列事件'}</span>
				<div style="display:flex;flex-wrap:wrap;gap:5px;">
					${events
						.map(
							(ev) =>
								`<button type="button" class="msim-card-btn" data-selected="${mg.secretFrontEvent === ev.val}" data-act="op-mg-event" data-val="${escapeHtml(ev.val)}">${escapeHtml(isEn ? ev.en : ev.zh)}</button>`,
						)
						.join('')}
				</div>
			</div>
		`;
	} else if (isReclamation) {
		settingsHtml = `${renderDivider()}${renderReclamationSettings(state, host.locale)}`;
	} else if (isStronghold) {
		settingsHtml = `${renderDivider()}${renderStrongholdSettings(state, host.locale)}`;
	}

	return `
		<div class="msim-scroll" data-scroll-key="tb-minigame" style="flex:1;min-height:0;display:flex;flex-direction:column;gap:10px;padding:2px 0 6px;">
			${topTipHtml}
			<div style="display:flex;flex-direction:column;gap:6px;">
				<span style="font-size:12px;line-height:16px;font-weight:600;color:var(--m3-on-surface-variant);">
					${isEn ? 'Permanent activities' : '常驻活动'}
				</span>
				${renderGrid(permActivities)}
			</div>
			<div style="display:flex;flex-direction:column;gap:6px;">
				<span style="font-size:12px;line-height:16px;font-weight:600;color:var(--m3-on-surface-variant);">
					${isEn ? 'Permanent features' : '常驻功能'}
				</span>
				${renderGrid(permFeatures)}
			</div>
			${settingsHtml}
		</div>
	`;
}

function renderReclamationSettings(state: OtherPanelsState, locale: SimLocale): string {
	const isEn = locale === 'en';
	const mg = state.miniGame;

	const themeChips = renderSelectableChipGroup({
		label: isEn ? 'Theme' : '主题',
		mediumLabel: true,
		selected: mg.raTheme,
		act: 'op-ra-theme',
		options: [
			{ value: 'Tales', label: isEn ? 'Tales Within the Sand' : '沙洲遗闻' },
			{ value: 'Fire', label: isEn ? 'Fire Within the Sand (Closed)' : '沙中之火（已关闭）' },
			{ value: 'RelaunchAnchor', label: isEn ? 'RELAUNCH ANCHOR' : '重启锚点' },
		],
	});

	const secondChips =
		mg.raTheme === 'RelaunchAnchor'
			? renderSelectableChipGroup({
					label: isEn ? 'Stage' : '关卡',
					mediumLabel: true,
					selected: mg.raMode,
					act: 'op-ra-mode',
					options: [
						{ value: 16, label: 'RA-1' },
						{ value: 48, label: 'RA-4' },
						{ value: 32, label: 'RA-15' },
					],
				})
			: renderSelectableChipGroup({
					label: isEn ? 'Strategy' : '策略',
					mediumLabel: true,
					selected: mg.raMode,
					act: 'op-ra-mode',
					options: [
						{
							value: 0,
							label: isEn
								? 'No save (farm prosperity by entering and exiting stages)'
								: '无存档（进出关卡刷点数）',
						},
						{
							value: 1,
							label: isEn
								? 'Existing save (farm prosperity by crafting props)'
								: '有存档（组装道具刷点数）',
						},
					],
				});

	let branchHtml = '';
	if (mg.raTheme === 'RelaunchAnchor') {
		const stageTip = RA_RELAUNCH_TIPS[mg.raMode] || RA_RELAUNCH_TIPS[16];
		branchHtml = `<div class="msim-tertiary-banner" style="padding:8px;">${escapeHtml(isEn ? stageTip.en : stageTip.zh)}</div>`;
	} else if (mg.raMode === 1) {
		branchHtml = `
			<div class="msim-tertiary-banner" style="padding:8px;">${
				isEn
					? 'Farm prosperity points by crafting support props; an existing save is required'
					: '通过组装支援道具刷生息点数，需要有存档'
			}</div>
			<div style="display:flex;flex-direction:column;gap:6px;">
				<div style="font-size:14.5px;font-weight:700;color:var(--m3-on-surface);">
					${isEn ? 'Farm points through crafting with an existing save' : '有存档通过制造刷点数'}
				</div>
				<div style="font-size:12.5px;line-height:17.5px;color:var(--m3-on-surface-variant);">
					${
						isEn
							? '1. It must be the first day after settlement, and there must be no enemy attacks entering the stationed area for the next three days'
							: '1. 要求是结算后的第一天，且后续三天没有敌袭进入驻扎地'
					}
				</div>
				<div style="font-size:12.5px;line-height:17.5px;color:var(--m3-on-surface-variant);">
					${
						isEn
							? '2. You must start from the overworld screen where the stationed area is visible'
							: '2. 必须在进入大地图后的界面开始（能看到驻扎地的界面）'
					}
				</div>
				<div style="font-size:12.5px;line-height:17.5px;color:var(--m3-on-surface-variant);">
					${
						isEn
							? '3. If the craftable amount is exactly a multiple of 99, it may get stuck. Use some materials before saving'
							: '3. 如果能制造的数量刚好是 99 的倍数会卡住，在存档前可以先用掉一点'
					}
				</div>
			</div>
			<div style="display:flex;flex-direction:column;gap:5px;">
				<span style="font-size:14px;font-weight:500;color:var(--m3-on-surface);">${isEn ? 'Support prop name' : '支援道具名称'}</span>
				${renderOutlinedField({
					fieldId: 'ra-tool',
					value: mg.raToolToCraft,
					inputAct: 'opi-ra-tool',
					placeholder: isEn ? 'Glow Stick' : '荧光棒',
				})}
				<span style="font-size:12px;color:var(--m3-on-surface-variant);">${isEn ? 'Separate multiple props with semicolons' : '多个道具用分号分隔'}</span>
			</div>
			${renderSelectableChipGroup({
				label: isEn ? 'Increment Mode' : '增加方式',
				mediumLabel: true,
				selected: mg.raIncrementMode,
				act: 'op-ra-inc',
				options: [
					{ value: 0, label: isEn ? 'Click' : '连点' },
					{ value: 1, label: isEn ? 'Hold' : '长按' },
				],
			})}
			<div style="display:flex;flex-direction:column;gap:5px;">
				<span style="font-size:14px;font-weight:500;color:var(--m3-on-surface);">${isEn ? 'Max Craft Count Per Round' : '单次最大组装轮数'}</span>
				${renderOutlinedField({
					fieldId: 'ra-max-craft',
					value: mg.raMaxCraftCount,
					inputAct: 'opi-ra-max-craft',
					placeholder: '16',
					numeric: true,
				})}
			</div>
		`;
	} else {
		branchHtml = `
			${renderCheckRow({
				checked: mg.raClearStore,
				label: isEn ? 'Clear Store after completion' : '任务完成后购买商店',
				act: 'op-ra-clear-store',
			})}
			<div class="msim-error-banner" style="padding:8px;font-weight:500;">${
				isEn
					? 'Support for Reclamation Algorithm is still under development. Please keep the following in mind.'
					: '目前生息演算的支持仍处于中期阶段，使用时请注意以下几点。'
			}</div>
			<div style="display:flex;flex-direction:column;gap:6px;">
				<div style="font-size:14.5px;font-weight:700;color:var(--m3-on-surface);">
					${
						isEn
							? 'Farm points by repeatedly entering and exiting stages (existing saves may be deleted)'
							: '通过开局刷点数（小心已有存档被删除）'
					}
				</div>
				<div style="font-size:12.5px;line-height:17.5px;color:var(--m3-on-surface-variant);">
					${
						isEn
							? '1. The task stops automatically after max points are reached and outputs "Task completed"'
							: '1. 点数刷满后会输出「任务完成」，自动停止任务'
					}
				</div>
				<div style="font-size:12.5px;line-height:17.5px;color:var(--m3-on-surface-variant);">
					${
						isEn
							? '2. Do not use this when there are operators in the Reclamation squad'
							: '2. 不要在生息演算的编队中有干员的情况下使用'
					}
				</div>
				<div style="font-size:12.5px;line-height:17.5px;color:var(--m3-error);font-weight:500;">
					${
						isEn
							? '3. Check and delete save data manually to avoid MAA deleting a valuable save'
							: '3. 手动确认存档情况并删除，以免 MAA 删除你的珍贵存档'
					}
				</div>
				<div style="font-size:12.5px;line-height:17.5px;color:var(--m3-on-surface-variant);">
					${
						isEn
							? '4. The task must be started from the main screen where "Start Reclamation" appears at the bottom-right'
							: '4. 需要在主界面右下角有开始演算的界面开始任务'
					}
				</div>
				<div style="font-size:12.5px;line-height:17.5px;color:var(--m3-on-surface-variant);">
					${
						isEn
							? '5. If an error occurs or the task completes before max points are reached, please submit a GitHub issue'
							: '5. 如果任务过程中报错、点数没刷满就任务完成，请前往 GitHub 提交 Issue'
					}
				</div>
			</div>
		`;
	}

	return `
		<div style="display:flex;flex-direction:column;gap:10px;">
			${themeChips}
			${secondChips}
			${branchHtml}
		</div>
	`;
}

function renderStrongholdSettings(state: OtherPanelsState, locale: SimLocale): string {
	const isEn = locale === 'en';
	const mg = state.miniGame;

	const modeChips = renderSelectableChipGroup({
		label: isEn ? 'Mode' : '模式',
		mediumLabel: true,
		selected: mg.spMode,
		act: 'op-sp-mode',
		options: [
			{ value: 'badge', label: isEn ? 'Farm badges (full clear)' : '刷角标（完整通关）' },
			{ value: 'score', label: isEn ? 'Farm score (idle rush)' : '刷分（放生速通）' },
		],
	});

	const badgeControls =
		mg.spMode === 'badge'
			? `
				${renderSelectableChipGroup({
					label: isEn ? 'Badge goal' : '角标目标',
					mediumLabel: true,
					selected: mg.spTarget,
					act: 'op-sp-target',
					options: [
						{ value: 3, label: isEn ? 'Gold badge (3 clears)' : '金色角标（通关 3 次）' },
						{ value: 6, label: isEn ? 'Colored badge (6 clears)' : '彩色角标（通关 6 次）' },
					],
				})}
				<div style="display:flex;flex-direction:column;gap:5px;">
					<span style="font-size:14px;font-weight:500;color:var(--m3-on-surface);">${isEn ? 'Clears' : '通关局数'}</span>
					${renderOutlinedField({
						fieldId: 'sp-runs',
						value: mg.spRuns,
						inputAct: 'opi-sp-runs',
						numeric: true,
						halfWidth: true,
					})}
				</div>
			`
			: '';

	const tip = mg.spMode === 'badge' ? STRONGHOLD_BADGE_TIP : STRONGHOLD_SCORE_TIP;

	return `
		<div style="display:flex;flex-direction:column;gap:10px;">
			${modeChips}
			${badgeControls}
			<div class="msim-variant-banner is-muted" style="padding:10px;">${escapeHtml(isEn ? tip.en : tip.zh)}</div>
		</div>
	`;
}

function renderRecruitCalcSubTab(state: OtherPanelsState, host: SimHost): string {
	const isEn = host.locale === 'en';
	const rec = state.recruit;

	const starRows: Array<{ star: 3 | 4 | 5 | 6; checked: boolean; h: number; m: number }> = [
		{ star: 3, checked: rec.choose3, h: rec.time3H, m: rec.time3M },
		{ star: 4, checked: rec.choose4, h: rec.time4H, m: rec.time4M },
		{ star: 5, checked: rec.choose5, h: 9, m: 0 },
		{ star: 6, checked: rec.choose6, h: 9, m: 0 },
	];

	const detectedTags = isEn
		? ['Senior Operator', 'Nuker', 'Guard', 'DPS', 'Survival']
		: ['资深干员', '爆发', '近卫干员', '输出', '生存'];

	const resultCombos: Array<{
		level: 5 | 4 | 3;
		tagsZh: string[];
		tagsEn: string[];
		opersZh: string;
		opersEn: string;
	}> = [
		{
			level: 5,
			tagsZh: ['资深干员', '近卫干员', '输出'],
			tagsEn: ['Senior Operator', 'Guard', 'DPS'],
			opersZh: '星极  布洛卡  诗怀雅',
			opersEn: 'Astesia  Broca  Swire',
		},
		{
			level: 5,
			tagsZh: ['资深干员', '爆发'],
			tagsEn: ['Senior Operator', 'Nuker'],
			opersZh: '守林人',
			opersEn: 'Firewatch',
		},
		{
			level: 5,
			tagsZh: ['资深干员', '近卫干员', '生存'],
			tagsEn: ['Senior Operator', 'Guard', 'Survival'],
			opersZh: '幽灵鲨',
			opersEn: 'Specter',
		},
		{
			level: 4,
			tagsZh: ['输出', '生存'],
			tagsEn: ['DPS', 'Survival'],
			opersZh: '火神  因陀罗  宴',
			opersEn: 'Vulcan  Indra  Utage',
		},
		{
			level: 3,
			tagsZh: ['近卫干员', '输出'],
			tagsEn: ['Guard', 'DPS'],
			opersZh: '星极  慕斯  霜叶  玫兰莎',
			opersEn: 'Astesia  Mousse  Frostleaf  Melantha',
		},
	];

	const resultsHtml = !rec.synced
		? `<div style="padding:8px 4px;text-align:center;font-size:13px;line-height:18px;color:var(--m3-on-surface-variant);">
				${
					isEn
						? 'Tap Start to recognize current recruitment tags and calculate possible operator combinations'
						: '点击「开始任务」识别当前公招标签并计算可能的干员组合'
				}
			</div>`
		: `
			<div style="display:flex;flex-direction:column;gap:5px;padding-top:2px;">
				<div style="display:flex;align-items:center;justify-content:space-between;">
					<span style="font-size:11px;color:var(--m3-on-surface-variant);">${isEn ? 'Detected tags' : '检测到的标签'}</span>
					<button type="button" class="msim-text-btn" style="font-size:11.5px;padding:1px 6px;" data-act="op-rec-reset">${isEn ? 'Clear' : '重置'}</button>
				</div>
				<div style="display:flex;flex-wrap:wrap;gap:4px 6px;">
					${detectedTags
						.map(
							(tag) =>
								`<span style="padding:3px 8px;border-radius:6px;background:var(--m3-secondary-container);color:var(--m3-on-secondary-container);font-size:12.5px;line-height:17px;">${escapeHtml(tag)}</span>`,
						)
						.join('')}
				</div>
			</div>
			${renderDivider(true)}
			<div style="display:flex;flex-direction:column;gap:5px;">
				${resultCombos
					.map((r) => {
						const levelColor = r.level === 5 ? '#FFD700' : r.level === 4 ? '#9C7CFF' : 'var(--m3-on-surface-variant)';
						const cardBg =
							r.level === 5
								? 'rgba(255, 215, 0, 0.08)'
								: 'color-mix(in srgb, var(--m3-surface-variant) 48%, transparent)';
						const badgeBg =
							r.level === 5
								? 'rgba(255, 215, 0, 0.16)'
								: r.level === 4
									? 'rgba(156, 124, 255, 0.16)'
									: 'var(--m3-surface-variant)';
						const tags = isEn ? r.tagsEn : r.tagsZh;
						return `
							<div style="padding:8px;border-radius:8px;background:${cardBg};display:flex;align-items:flex-start;gap:8px;">
								<span style="padding:3px 6px;border-radius:6px;background:${badgeBg};color:${levelColor};font-size:12px;line-height:16px;font-weight:700;flex-shrink:0;">${r.level}★</span>
								<div style="display:flex;flex-direction:column;gap:4px;min-width:0;">
									<div style="display:flex;flex-wrap:wrap;gap:3px 4px;">
										${tags
											.map(
												(tg) =>
													`<span style="padding:2px 6px;border-radius:4px;background:var(--m3-primary-container);color:var(--m3-on-primary-container);font-size:11px;line-height:14px;">${escapeHtml(tg)}</span>`,
											)
											.join('')}
									</div>
									<div style="font-size:12px;line-height:16px;color:var(--m3-on-surface-variant);">${escapeHtml(isEn ? r.opersEn : r.opersZh)}</div>
								</div>
							</div>
						`;
					})
					.join('')}
			</div>
		`;

	return `
		<div class="msim-scroll" data-scroll-key="tb-recruit" style="flex:1;min-height:0;display:flex;flex-direction:column;gap:4px;padding:2px 0 6px;">
			<div style="min-height:46px;display:flex;align-items:center;justify-content:space-between;">
				<span style="font-size:15px;font-weight:500;color:var(--m3-on-surface);">
					${isEn ? 'Auto-set recruit time' : '自动设置招募时间'}
				</span>
				${renderSwitch(rec.autoSetTime, 'op-rec-autotime')}
			</div>
			${starRows
				.map(
					(row) => `
					<div style="min-height:50px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
						<div style="display:flex;align-items:center;gap:8px;cursor:pointer;flex:1;min-width:0;" data-act="op-rec-star" data-val="${row.star}">
							${renderCheckbox(row.checked)}
							<span style="font-size:14.5px;color:var(--m3-on-surface);">${isEn ? `Auto-select ${row.star}★ Tags` : `自动选择 ${row.star}★ Tags`}</span>
						</div>
						${
							rec.autoSetTime
								? renderRecruitTimeSelector({
										idPrefix: `rec-${row.star}`,
										hour: row.h,
										min: row.m,
										hourAct: `opi-rec-${row.star}-h`,
										minAct: `opi-rec-${row.star}-m`,
										enabled: row.star < 5,
									})
								: ''
						}
					</div>
				`,
				)
				.join('')}
			${resultsHtml}
		</div>
	`;
}

function renderDepotMaterialCells(state: OtherPanelsState, locale: SimLocale): string {
	const isEn = locale === 'en';
	const q = state.depot.searchQuery.trim().toLowerCase();
	const items = DEPOT_MATERIALS.filter((it) => {
		if (state.depot.category !== 'all' && it.cat !== state.depot.category) return false;
		if (state.depot.onlyChanged && it.delta === 0) return false;
		if (q && !it.zh.toLowerCase().includes(q) && !it.en.toLowerCase().includes(q) && !it.code.toLowerCase().includes(q)) {
			return false;
		}
		return true;
	});

	if (items.length === 0) {
		return `<div style="grid-column:1 / -1;padding:18px 8px;text-align:center;font-size:13px;color:var(--m3-on-surface-variant);">${isEn ? 'No matching depot items' : '没有匹配的仓库物品'}</div>`;
	}

	return items
		.map((it) => {
			const deltaText = it.delta > 0 ? `+${it.delta}` : it.delta < 0 ? `${it.delta}` : '';
			const deltaColor = it.delta > 0 ? '#ff8585' : '#7ed957';
			const countText = it.id === '4001' ? `${it.count}K` : `x${it.count}`;
			return `
				<div style="border-radius:6px;background:color-mix(in srgb, var(--m3-surface-variant) 55%, transparent);padding:6px 4px;display:flex;flex-direction:column;align-items:center;gap:2px;">
					${renderItemBadgeSvg(it.code, it.accent, 38)}
					<span style="font-size:11px;line-height:14px;color:var(--m3-on-surface-variant);max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center;">
						${escapeHtml(isEn ? it.en : it.zh)}
					</span>
					<strong style="font-size:13px;line-height:16px;color:var(--m3-on-surface);">${escapeHtml(countText)}</strong>
					<span style="font-size:10.5px;line-height:13px;height:13px;font-weight:600;color:${deltaColor};">${deltaText}</span>
				</div>
			`;
		})
		.join('');
}

function renderDepotSubTab(state: OtherPanelsState, host: SimHost): string {
	const isEn = host.locale === 'en';
	if (!state.depot.synced) {
		return `
			<div class="msim-empty-hint" style="flex:1;">
				<h4 class="msim-empty-title">${isEn ? 'Depot' : '仓库识别'}</h4>
				<div class="msim-empty-row">
					${SIM_ICONS.info}
					<span>${isEn ? 'Tap Start to scan the current depot items and quantities.' : '点击下方「开始任务」扫描当前仓库物品及数量。'}</span>
				</div>
				<div class="msim-empty-row">
					${SIM_ICONS.info}
					<span>${isEn ? 'After recognition, you can export to Penguin Stats planner / Arknights Toolbox format.' : '识别完成后支持导出企鹅物流刷图规划 / 明日方舟工具箱格式。'}</span>
				</div>
			</div>
		`;
	}

	const cats: Array<{ id: OtherPanelsState['depot']['category']; zh: string; en: string }> = [
		{ id: 'all', zh: '全部', en: 'All' },
		{ id: 't5', zh: 'T5 精炼', en: 'T5' },
		{ id: 't4', zh: 'T4 高阶', en: 'T4' },
		{ id: 't3', zh: 'T3 中阶', en: 'T3' },
		{ id: 'basic', zh: '基础物资', en: 'Basic' },
	];

	return `
		<div class="msim-scroll" data-scroll-key="tb-depot" style="flex:1;min-height:0;display:flex;flex-direction:column;gap:6px;padding:4px 0;">
			<div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;color:var(--m3-on-surface-variant);">
				<span>${isEn ? `${DEPOT_MATERIALS.length} item types` : `共 ${DEPOT_MATERIALS.length} 种物品`}</span>
				<span style="display:inline-flex;align-items:center;gap:4px;">
					<span>${isEn ? `Last sync: ${state.depot.lastSyncTime}` : `上次同步：${state.depot.lastSyncTime}`}</span>
					<button type="button" class="msim-tf-icon-btn" style="width:22px;height:22px;" data-act="op-depot-reset" title="${isEn ? 'Reset' : '重新扫描'}">${SIM_ICONS.refresh}</button>
				</span>
			</div>

			<div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;color:var(--m3-on-surface-variant);">
				<span>${isEn ? 'vs 2026-04-18: 11 changed' : '较 2026-04-18：11 种有变化'}</span>
				<button type="button" class="msim-filter-chip" data-selected="${state.depot.onlyChanged}" data-act="op-depot-delta">
					${state.depot.onlyChanged ? SIM_ICONS.checkFill : ''}
					<span>${isEn ? 'Changes only' : '仅看变化'}</span>
				</button>
			</div>

			<div style="display:flex;align-items:center;font-size:12.5px;color:var(--m3-on-surface-variant);">
				<span style="flex:1;">${isEn ? 'Penguin Stats planner' : '企鹅物流刷图规划'}</span>
				<button type="button" class="msim-text-btn" style="font-size:12.5px;padding:2px 8px;" data-act="op-depot-copy" data-val="penguin">${isEn ? 'Copy' : '复制'}</button>
				<button type="button" class="msim-text-btn" style="font-size:12.5px;padding:2px 8px;" data-act="op-depot-export" data-val="penguin">${isEn ? 'Export file' : '导出文件'}</button>
			</div>

			<div style="display:flex;align-items:center;font-size:12.5px;color:var(--m3-on-surface-variant);">
				<span style="flex:1;">${isEn ? 'Arknights Toolbox' : '明日方舟工具箱'}</span>
				<button type="button" class="msim-text-btn" style="font-size:12.5px;padding:2px 8px;" data-act="op-depot-copy" data-val="toolbox">${isEn ? 'Copy' : '复制'}</button>
				<button type="button" class="msim-text-btn" style="font-size:12.5px;padding:2px 8px;" data-act="op-depot-export" data-val="toolbox">${isEn ? 'Export file' : '导出文件'}</button>
			</div>

			<div style="display:flex;flex-wrap:wrap;gap:5px;">
				${cats
					.map(
						(c) =>
							`<button type="button" class="msim-chip" style="height:25px;font-size:12px;padding:0 9px;" data-selected="${state.depot.category === c.id}" data-act="op-depot-cat" data-val="${c.id}">${escapeHtml(isEn ? c.en : c.zh)}</button>`,
					)
					.join('')}
			</div>

			<div class="msim-cs-input-wrap" style="height:32px;flex:none;">
				${SIM_ICONS.search}
				<input type="text" class="msim-cs-input" data-field-id="depot-search" data-input-act="opi-depot-search" value="${escapeHtml(state.depot.searchQuery)}" placeholder="${isEn ? 'Search materials…' : '搜索材料名称…'}" />
			</div>

			<div data-op-depot-grid style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding-top:2px;">
				${renderDepotMaterialCells(state, host.locale)}
			</div>
		</div>
	`;
}

function renderOperBoxSubTab(state: OtherPanelsState, host: SimHost): string {
	const isEn = host.locale === 'en';
	const ob = state.operBox;
	if (!ob.synced) {
		return `
			<div class="msim-empty-hint" style="flex:1;">
				<h4 class="msim-empty-title">${isEn ? 'Operator Recognition' : '干员识别'}</h4>
				<div class="msim-empty-row">
					${SIM_ICONS.info}
					<span>${isEn ? 'Tap "Start Task" below to scan owned operator data.' : '点击下方「开始任务」扫描已拥有的干员信息。'}</span>
				</div>
				<div class="msim-empty-row">
					${SIM_ICONS.info}
					<span>${isEn ? 'After recognition, you can review owned / not owned operators and export the result.' : '识别完成后可查看已拥有 / 未拥有干员，支持导出。'}</span>
				</div>
			</div>
		`;
	}

	const ownedCount = OPER_ROSTER.filter((o) => o.owned).length;
	const unownedCount = OPER_ROSTER.length - ownedCount;

	const filtered = OPER_ROSTER.filter((o) => {
		if (ob.tab === 'owned' && !o.owned) return false;
		if (ob.tab === 'unowned' && o.owned) return false;
		if (ob.rarityFilter !== 0 && o.rarity !== ob.rarityFilter) return false;
		if (ob.classFilter !== 'all' && o.role !== ob.classFilter) return false;
		return true;
	});

	const selectedOper = ob.selectedOperId ? OPER_ROSTER.find((o) => o.id === ob.selectedOperId) || null : null;

	const classes: Array<{ id: string; zh: string; en: string }> = [
		{ id: 'all', zh: '全部职业', en: 'All' },
		{ id: 'sniper', zh: '狙击', en: 'Sniper' },
		{ id: 'guard', zh: '近卫', en: 'Guard' },
		{ id: 'special', zh: '特种', en: 'Specialist' },
		{ id: 'caster', zh: '术师', en: 'Caster' },
		{ id: 'defender', zh: '重装', en: 'Defender' },
	];

	return `
		<div class="msim-scroll" data-scroll-key="tb-operbox" style="flex:1;min-height:0;display:flex;flex-direction:column;gap:6px;padding:4px 0;">
			<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:6px;">
				<div style="display:flex;flex-direction:column;gap:2px;min-width:0;">
					<div style="display:flex;align-items:center;gap:14px;">
						<button type="button" style="border:0;background:transparent;padding:2px 0;font-size:13px;cursor:pointer;color:${ob.tab === 'owned' ? 'var(--m3-primary)' : 'var(--m3-on-surface-variant)'};font-weight:${ob.tab === 'owned' ? '700' : '400'};" data-act="op-ob-tab" data-val="owned">
							${isEn ? `Owned (${ownedCount})` : `已拥有 (${ownedCount})`}
						</button>
						<button type="button" style="border:0;background:transparent;padding:2px 0;font-size:13px;cursor:pointer;color:${ob.tab === 'unowned' ? 'var(--m3-primary)' : 'var(--m3-on-surface-variant)'};font-weight:${ob.tab === 'unowned' ? '700' : '400'};" data-act="op-ob-tab" data-val="unowned">
							${isEn ? `Not Owned (${unownedCount})` : `未拥有 (${unownedCount})`}
						</button>
					</div>
					<span style="font-size:11.5px;color:var(--m3-on-surface-variant);">
						${isEn ? `Last sync: ${ob.lastSyncTime}` : `上次同步：${ob.lastSyncTime}`}
					</span>
				</div>
				<div style="display:flex;align-items:center;gap:2px;flex-shrink:0;">
					<button type="button" class="msim-text-btn" style="font-size:12.5px;padding:2px 6px;" data-act="op-ob-copy">${isEn ? 'Copy' : '复制'}</button>
					<button type="button" class="msim-text-btn" style="font-size:12.5px;padding:2px 6px;" data-act="op-ob-toggle-export">
						<span>${isEn ? 'Export file' : '导出文件'}</span>
						${SIM_ICONS.arrowDropDown}
					</button>
					<button type="button" class="msim-tf-icon-btn" style="width:22px;height:22px;" data-act="op-ob-reset" title="${isEn ? 'Reset' : '重置'}">${SIM_ICONS.refresh}</button>
				</div>
			</div>

			${
				ob.exportOpen
					? `<div style="display:flex;justify-content:flex-end;gap:4px;">
						${['JSON', 'Markdown', 'CSV']
							.map(
								(fmt) =>
									`<button type="button" class="msim-text-btn" style="font-size:12px;padding:2px 8px;" data-act="op-ob-export-fmt" data-val="${fmt}">${fmt}</button>`,
							)
							.join('')}
					</div>`
					: ''
			}

			<div style="display:flex;flex-wrap:wrap;gap:4px;">
				<button type="button" class="msim-filter-chip" data-selected="${ob.rarityFilter === 6}" data-act="op-ob-rarity" data-val="6">6★</button>
				<button type="button" class="msim-filter-chip" data-selected="${ob.rarityFilter === 5}" data-act="op-ob-rarity" data-val="5">5★</button>
				${classes
					.map(
						(c) =>
							`<button type="button" class="msim-filter-chip" data-selected="${ob.classFilter === c.id}" data-act="op-ob-class" data-val="${c.id}">${escapeHtml(isEn ? c.en : c.zh)}</button>`,
					)
					.join('')}
			</div>

			${
				selectedOper
					? `<div class="msim-variant-banner" style="padding:8px 10px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
						<div style="font-size:12px;line-height:17px;">
							<strong>${escapeHtml(isEn ? selectedOper.en : selectedOper.zh)}</strong> · ${selectedOper.rarity}★ ${escapeHtml(isEn ? selectedOper.roleEn : selectedOper.roleZh)}<br/>
							${
								selectedOper.owned
									? isEn
										? `Elite 2 · Lv.${selectedOper.level} · Pot ${selectedOper.pot} · ${selectedOper.skillLabel} · Mod ${selectedOper.modLabel}`
										: `精英化 E2 · Lv.${selectedOper.level} · 潜能 ${selectedOper.pot} · ${selectedOper.skillLabel} · 模组 ${selectedOper.modLabel}`
									: isEn
										? 'Owned: No'
										: '拥有：否'
							}
						</div>
						<button type="button" class="msim-tf-icon-btn" data-act="op-ob-select" data-val="${selectedOper.id}">${SIM_ICONS.close}</button>
					</div>`
					: ''
			}

			<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding-top:2px;">
				${filtered
					.map((op) => {
						const imgSrc = op.assetIdx === -1 ? host.assets.appIcon : host.assets.opers[op.assetIdx] || host.assets.appIcon;
						const bg = !op.owned
							? 'rgba(128, 128, 128, 0.55)'
							: op.id === 'pallas'
								? 'linear-gradient(135deg, rgba(255,107,53,0.65), rgba(255,215,0,0.55), rgba(156,124,255,0.65))'
								: op.rarity === 6
									? 'rgba(255, 107, 53, 0.45)'
									: 'rgba(255, 215, 0, 0.45)';
						return `
							<button type="button" data-act="op-ob-select" data-val="${op.id}" style="border:0;background:transparent;padding:0;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;min-width:0;">
								<div style="position:relative;width:100%;aspect-ratio:1;border-radius:6px;background:${bg};overflow:hidden;display:flex;align-items:center;justify-content:center;">
									<img decoding="sync" src="${escapeHtml(imgSrc)}" alt="${escapeHtml(isEn ? op.en : op.zh)}" style="width:82%;height:82%;border-radius:5px;object-fit:cover;${op.owned ? '' : 'filter:grayscale(1) opacity(0.68);'}" />
									<span style="position:absolute;top:2px;left:2px;padding:1px 3px;border-radius:3px;background:rgba(24,24,24,0.72);color:#fff;font-size:8px;line-height:10px;font-weight:700;">${escapeHtml(isEn ? op.roleEn.slice(0, 3).toUpperCase() : op.roleZh.slice(0, 1))}</span>
									<span style="position:absolute;top:2px;right:3px;color:#fff;font-size:7.5px;line-height:10px;text-shadow:0 1px 2px rgba(0,0,0,0.85);">${'★'.repeat(op.rarity)}</span>
									${
										op.owned
											? `<div style="position:absolute;left:2px;bottom:2px;display:flex;flex-direction:column;align-items:flex-start;gap:1px;">
													<span style="padding:0 3px;border-radius:2.5px;background:rgba(24,24,24,0.76);color:#fff;font-size:8px;line-height:11px;font-weight:700;">E${op.elite}</span>
													<span style="padding:0 3px;border-radius:2.5px;background:rgba(24,24,24,0.76);color:#fff;font-size:8px;line-height:11px;font-weight:600;">Lv.${op.level}</span>
												</div>
												<div style="position:absolute;right:2px;bottom:2px;display:flex;flex-direction:column;align-items:flex-end;gap:1px;">
													<span style="padding:0 3px;border-radius:2.5px;background:rgba(24,24,24,0.76);color:#ffd580;font-size:7.5px;line-height:11px;font-weight:700;">${escapeHtml(op.modLabel)}</span>
													<span style="padding:0 3px;border-radius:2.5px;background:rgba(24,24,24,0.76);color:#fff;font-size:7.5px;line-height:11px;font-weight:700;">${escapeHtml(op.skillLabel)}</span>
												</div>`
											: ''
									}
								</div>
								<span style="font-size:11px;line-height:14px;color:${op.owned ? 'var(--m3-on-surface)' : 'var(--m3-on-surface-variant)'};max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
									${escapeHtml(isEn ? op.en : op.zh)}
								</span>
							</button>
						`;
					})
					.join('')}
			</div>
		</div>
	`;
}

function renderGachaSubTab(state: OtherPanelsState, host: SimHost): string {
	const isEn = host.locale === 'en';
	const g = state.gacha;

	if (!g.disclaimerAccepted) {
		return `
			<div class="msim-scroll" data-scroll-key="tb-gacha-warn" style="flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:8px 6px;text-align:center;">
				<div style="width:100%;text-align:left;font-size:15px;font-weight:600;color:var(--m3-on-surface);margin-bottom:2px;">
					${isEn ? 'Gacha' : '牛牛抽卡'}
				</div>
				<div style="font-size:16.5px;font-weight:700;color:var(--m3-on-surface);">
					${isEn ? 'Note that this is a' : '请注意，这是'}
				</div>
				<div class="msim-rainbow-tip" style="font-size:32px;line-height:38px;font-weight:800;cursor:default;padding:2px 6px;">
					${isEn ? 'REAL GACHA!' : '真正的抽卡'}
				</div>
				<div class="msim-error-banner" style="width:100%;border-radius:8px;padding:10px 12px;text-align:left;">
					<div style="font-weight:700;margin-bottom:3px;">${isEn ? 'Warning' : '警告'}</div>
					<div>${
						isEn
							? "It's a dangerous feature and may result in a mis-pull.\nBy pressing Confirm, you understand and are willing to accept the possible risks."
							: '该功能属于危险功能，可能会造成误抽\n按下「确认」即视为你了解并愿意承担可能出现的风险'
					}</div>
				</div>
				<button type="button" class="msim-btn-filled" style="height:42px;padding:0 20px;font-size:14.5px;margin-top:4px;" data-act="op-gacha-accept">
					${isEn ? 'I understand, continue' : '我已知晓，继续使用'}
				</button>
			</div>
		`;
	}

	const quoteObj =
		g.quoteIdx >= 0 && g.quoteIdx < GACHA_RUNNING_TIPS.length ? GACHA_RUNNING_TIPS[g.quoteIdx] : GACHA_INIT_TIP;

	return `
		<div class="msim-scroll" data-scroll-key="tb-gacha" style="flex:1;min-height:0;display:flex;flex-direction:column;gap:10px;padding:6px 2px;">
			<div style="display:flex;align-items:center;justify-content:space-between;">
				<span style="font-size:15px;font-weight:600;color:var(--m3-on-surface);">${isEn ? 'Gacha' : '牛牛抽卡'}</span>
				${
					g.totalPulls > 0
						? `<span style="font-size:12px;color:var(--m3-primary);font-weight:600;">${isEn ? `Total pulls: ${g.totalPulls}` : `累计寻访：${g.totalPulls} 次`}</span>`
						: ''
				}
			</div>

			<div
				data-act="op-gacha-next-quote"
				title="${isEn ? 'Tap to cycle Pallas quotes' : '点击切换牛牛语录'}"
				style="flex:1;display:flex;align-items:center;justify-content:center;padding:14px 10px;border-radius:10px;background:color-mix(in srgb, var(--m3-surface-variant) 42%, transparent);text-align:center;font-size:14px;line-height:21px;font-weight:500;color:var(--m3-on-surface);cursor:pointer;"
			>
				${escapeHtml(isEn ? quoteObj.en : quoteObj.zh)}
			</div>

			${
				g.pulls.length > 0
					? `<div class="msim-card" style="padding:10px;display:flex;flex-direction:column;gap:6px;">
						<div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;color:var(--m3-on-surface-variant);">
							<span>${isEn ? `Latest pull (${g.pulls.length}×)` : `最近寻访结果 (${g.pulls.length} 抽)`}</span>
							<button type="button" class="msim-text-btn" style="font-size:11.5px;padding:1px 6px;" data-act="op-gacha-clear">${isEn ? 'Clear' : '清空'}</button>
						</div>
						<div style="display:flex;flex-wrap:wrap;gap:5px;">
							${g.pulls
								.map((p) => {
									const bg =
										p.rarity === 6
											? '#ff6b35'
											: p.rarity === 5
												? '#d69e00'
												: p.rarity === 4
													? 'rgba(156, 124, 255, 0.24)'
													: 'var(--m3-surface-variant)';
									const fg = p.rarity >= 5 ? '#ffffff' : p.rarity === 4 ? '#b79eff' : 'var(--m3-on-surface-variant)';
									return `<span style="padding:3px 8px;border-radius:6px;background:${bg};color:${fg};font-size:12px;font-weight:${p.rarity >= 5 ? '700' : '500'};">${p.rarity}★ ${escapeHtml(isEn ? p.nameEn : p.nameZh)}</span>`;
								})
								.join('')}
						</div>
					</div>`
					: ''
			}
		</div>
	`;
}

const GACHA_POOL_6: Array<{ zh: string; en: string }> = [
	{ zh: '帕拉斯', en: 'Pallas' },
	{ zh: '维什戴尔', en: "Wiš'adel" },
	{ zh: '玛恩纳', en: 'Młynar' },
	{ zh: '逻各斯', en: 'Logos' },
	{ zh: '黍', en: 'Shu' },
];
const GACHA_POOL_5: Array<{ zh: string; en: string }> = [
	{ zh: '拉普兰德', en: 'Lappland' },
	{ zh: '白面鸮', en: 'Ptilopsis' },
	{ zh: '德克萨斯', en: 'Texas' },
	{ zh: '幽灵鲨', en: 'Specter' },
];
const GACHA_POOL_4: Array<{ zh: string; en: string }> = [
	{ zh: '桃金娘', en: 'Myrtle' },
	{ zh: '宴', en: 'Utage' },
	{ zh: '砾', en: 'Gravel' },
	{ zh: '白雪', en: 'Shirayuki' },
];
const GACHA_POOL_3: Array<{ zh: string; en: string }> = [
	{ zh: '克洛丝', en: 'Kroos' },
	{ zh: '玫兰莎', en: 'Melantha' },
	{ zh: '安赛尔', en: 'Ansel' },
	{ zh: '芬', en: 'Fang' },
];

function rollGachaOnce(guaranteedFivePlus = false): GachaPullResult {
	const r = Math.random();
	if (r < 0.08) {
		const pick = GACHA_POOL_6[Math.floor(Math.random() * GACHA_POOL_6.length)];
		return { nameZh: pick.zh, nameEn: pick.en, rarity: 6 };
	}
	if (r < 0.24 || guaranteedFivePlus) {
		const pick = GACHA_POOL_5[Math.floor(Math.random() * GACHA_POOL_5.length)];
		return { nameZh: pick.zh, nameEn: pick.en, rarity: 5 };
	}
	if (r < 0.68) {
		const pick = GACHA_POOL_4[Math.floor(Math.random() * GACHA_POOL_4.length)];
		return { nameZh: pick.zh, nameEn: pick.en, rarity: 4 };
	}
	const pick = GACHA_POOL_3[Math.floor(Math.random() * GACHA_POOL_3.length)];
	return { nameZh: pick.zh, nameEn: pick.en, rarity: 3 };
}

export function triggerToolboxTaskStart(state: OtherPanelsState, host: SimHost, mode?: 'once' | 'ten'): void {
	if (state.toolboxTab === 'mini_game') {
		const spec = MINI_GAMES.find((g) => g.id === state.miniGame.selectedTask) || MINI_GAMES[3];
		appendSimLog(
			state,
			spec.zh,
			spec.en,
			`开始执行小工具任务：${spec.zh}`,
			`Started useful task: ${spec.en}`,
		);
		host.startTaskRun('小游戏任务已启动', 'Mini game task started');
		host.requestRender();
		return;
	}

	if (state.toolboxTab === 'recruit') {
		state.recruit.synced = true;
		appendSimLog(
			state,
			'公招识别',
			'Recruitment',
			'检测到标签：资深干员、爆发、近卫干员、输出、生存（含 5★ 必出组合）',
			'Detected tags: Senior Operator, Nuker, Guard, DPS, Survival (5★ guaranteed)',
		);
		host.showToast('公招标签识别完成', 'Recruitment tags recognized');
		host.requestRender();
		return;
	}

	if (state.toolboxTab === 'depot') {
		state.depot.synced = true;
		state.depot.lastSyncTime = '2026-04-19 11:42';
		appendSimLog(
			state,
			'仓库识别',
			'Depot',
			`已扫描仓库共 ${DEPOT_MATERIALS.length} 种物品，可导出企鹅物流与工具箱格式`,
			`Scanned ${DEPOT_MATERIALS.length} depot item types; ready for export`,
		);
		host.showToast('仓库物品扫描完成', 'Depot scan completed');
		host.requestRender();
		return;
	}

	if (state.toolboxTab === 'operbox') {
		state.operBox.synced = true;
		state.operBox.lastSyncTime = '2026-04-19 11:42';
		const ownedCount = OPER_ROSTER.filter((o) => o.owned).length;
		appendSimLog(
			state,
			'干员识别',
			'Operator Recognition',
			`已识别拥有干员 ${ownedCount} 名（含技能专精与模组等级）`,
			`Recognized ${ownedCount} owned operators (with skill masteries & modules)`,
		);
		host.showToast('干员名册识别完成', 'Operator recognition completed');
		host.requestRender();
		return;
	}

	if (state.toolboxTab === 'gacha') {
		if (!state.gacha.disclaimerAccepted) {
			state.gacha.disclaimerAccepted = true;
			host.requestRender();
			return;
		}
		const count = mode === 'ten' ? 10 : 1;
		const pulls: GachaPullResult[] = [];
		for (let i = 0; i < count; i++) {
			const needGuarantee = count === 10 && i === 9 && !pulls.some((p) => p.rarity >= 5);
			pulls.push(rollGachaOnce(needGuarantee));
		}
		state.gacha.pulls = pulls;
		state.gacha.totalPulls += count;
		state.gacha.quoteIdx = (state.gacha.quoteIdx + 1 + Math.floor(Math.random() * 4)) % GACHA_RUNNING_TIPS.length;

		const topPull = [...pulls].sort((a, b) => b.rarity - a.rarity)[0];
		appendSimLog(
			state,
			'牛牛抽卡',
			'Gacha',
			`执行寻访 ${count} 次，最高稀有度：${topPull.rarity}★ ${topPull.nameZh}`,
			`Pulled ${count}×; highest rarity: ${topPull.rarity}★ ${topPull.nameEn}`,
		);
		host.showToast(
			count === 10 ? `十连寻访完成（最高 ${topPull.rarity}★ ${topPull.nameZh}）` : `单抽获得：${topPull.rarity}★ ${topPull.nameZh}`,
			count === 10 ? `10× pull complete (best: ${topPull.rarity}★ ${topPull.nameEn})` : `Pulled: ${topPull.rarity}★ ${topPull.nameEn}`,
		);
		host.requestRender();
	}
}

/* ============================================================================
 * 6. SECTION 2 — 自动战斗 (AutoBattlePanel.kt + CopilotSearchSheet.kt)
 * ========================================================================== */

function getFilteredCopilotItems(state: OtherPanelsState): CopilotItemSpec[] {
	const cs = state.copilotSearch;
	const q = cs.query.trim().toLowerCase();

	const filtered = COPILOT_ITEMS.filter((item) => {
		if (cs.filterE2 && item.opers.length === 0) return false;
		if (cs.filterMod && !item.groupZh) return false;
		if (
			q &&
			!item.stage.toLowerCase().includes(q) &&
			!item.titleZh.toLowerCase().includes(q) &&
			!item.titleEn.toLowerCase().includes(q) &&
			!item.authorZh.toLowerCase().includes(q) &&
			!item.authorEn.toLowerCase().includes(q) &&
			!item.id.includes(q)
		) {
			return false;
		}
		return true;
	});

	return [...filtered].sort((a, b) => {
		if (cs.sortTab === 'new') return b.timeOrder - a.timeOrder;
		return b.hotScore - a.hotScore;
	});
}

export function renderCopilotResultsListOnly(state: OtherPanelsState, host: SimHost): string {
	const isEn = host.locale === 'en';
	const items = getFilteredCopilotItems(state);
	if (items.length === 0) {
		return `<div style="padding:20px 8px;text-align:center;font-size:13px;color:var(--m3-on-surface-variant);">${isEn ? 'No matching copilots found' : '未找到匹配的作业'}</div>`;
	}

	return items
		.map((item) => {
			const avatars = item.opers
				.map(
					(idx) =>
						`<img decoding="sync" class="msim-oper-av" src="${escapeHtml(host.assets.opers[idx - 1] || host.assets.appIcon)}" alt="Operator" />`,
				)
				.join('');
			const group = item.groupZh
				? `<span class="msim-group-chip">${escapeHtml(isEn ? item.groupEn || item.groupZh : item.groupZh)}</span>`
				: '';

			return `
				<div class="msim-cs-card">
					<div class="msim-cs-card-main">
						<div class="msim-cs-title-row">
							<span class="msim-stage-badge">${escapeHtml(item.stage)}</span>
							<span class="msim-cs-title">${escapeHtml(isEn ? item.titleEn : item.titleZh)}</span>
						</div>
						<div class="msim-cs-meta-row">
							<div class="msim-oper-strip">${avatars}${group}</div>
							<span class="msim-cs-stat">${escapeHtml(isEn ? item.authorEn : item.authorZh)}</span>
							<span class="msim-cs-stat">${SIM_ICONS.eye} ${escapeHtml(isEn ? item.viewsEn : item.viewsZh)}</span>
							<span class="msim-cs-stat">${SIM_ICONS.thumbUp} ${escapeHtml(isEn ? item.likesEn : item.likesZh)}</span>
						</div>
					</div>
					<button type="button" class="msim-tonal-use-btn" data-act="op-cs-use" data-val="${escapeHtml(item.id)}">${isEn ? 'Use' : '使用'}</button>
				</div>
			`;
		})
		.join('');
}

function renderCopilotSearchSheet(state: OtherPanelsState, host: SimHost): string {
	const isEn = host.locale === 'en';
	const cs = state.copilotSearch;

	return `
		<div class="msim-copilot-sheet">
			<div class="msim-cs-head">
				<button type="button" class="msim-cs-back" data-act="op-cs-close">
					${SIM_ICONS.arrowBack}
					<span>${isEn ? 'Search Copilots' : '搜索作业'}</span>
				</button>
				<a href="https://prts.plus" target="_blank" rel="noopener" class="msim-text-btn" style="font-size:13px;padding:2px 6px;">
					${SIM_ICONS.openInNew}
					<span>${isEn ? 'PRTS Plus' : '打开作业站'}</span>
				</a>
			</div>

			<div class="msim-cs-banner">
				${SIM_ICONS.infoOutline}
				<span>${
					state.autoBattle.multiJobMode
						? isEn
							? 'Multi-Job mode is on; picking adds directly to the Job List'
							: '已开启「多作业模式」，选择后自动添加到「作业列表」'
						: isEn
							? 'Multi-Job mode is off; picking loads as a single copilot'
							: '未开启「多作业模式」，选择后作为单个作业载入'
				}</span>
			</div>

			<div class="msim-cs-tabs">
				<button type="button" class="msim-cs-tab" data-act="op-cs-tab" data-val="hot" data-active="${cs.sortTab === 'hot'}">
					${SIM_ICONS.flame}
					<span>${isEn ? 'Hot' : '热门作业'}</span>
				</button>
				<button type="button" class="msim-cs-tab" data-act="op-cs-tab" data-val="new" data-active="${cs.sortTab === 'new'}">
					${SIM_ICONS.clock}
					<span>${isEn ? 'Latest' : '最新作业'}</span>
				</button>
			</div>

			<div class="msim-cs-bar">
				<div class="msim-cs-input-wrap">
					${SIM_ICONS.search}
					<input
						type="text"
						class="msim-cs-input"
						data-field-id="cs-query"
						data-input-act="opi-cs-query"
						value="${escapeHtml(cs.query)}"
						placeholder="${isEn ? 'Stage, title or author (e.g. DS-8)' : '搜索关卡、标题或作者（如 DS-8）'}"
					/>
					${
						cs.query
							? `<button type="button" class="msim-tf-icon-btn" style="width:20px;height:20px;" data-act="op-cs-clear">${SIM_ICONS.close}</button>`
							: ''
					}
				</div>
				<button type="button" class="msim-cs-btn" data-act="op-cs-submit">${isEn ? 'Search' : '搜索'}</button>
			</div>

			<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
				<button type="button" class="msim-filter-chip" data-selected="${cs.filterE2}" data-act="op-cs-e2">
					${cs.filterE2 ? SIM_ICONS.checkFill : ''}
					<span>${isEn ? 'Elite 2' : '精二'}</span>
				</button>
				<button type="button" class="msim-filter-chip" data-selected="${cs.filterMod}" data-act="op-cs-mod">
					${cs.filterMod ? SIM_ICONS.checkFill : ''}
					<span>${isEn ? 'Module' : '模组'}</span>
				</button>
			</div>

			<div class="msim-cs-list msim-scroll" data-scroll-key="cs-list" data-cs-results>
				${renderCopilotResultsListOnly(state, host)}
			</div>
		</div>
	`;
}

export function renderAutoBattlePanel(
	state: OtherPanelsState,
	copilotSearchOpen: boolean,
	host: SimHost,
): string {
	if (copilotSearchOpen) {
		return renderCopilotSearchSheet(state, host);
	}

	const isEn = host.locale === 'en';
	const ab = state.autoBattle;

	const stageTabs = [
		{ idx: 0 as const, zh: '主线 / 故事集 / SideStory', en: 'Main / Story / Side Story' },
		{ idx: 1 as const, zh: '保全派驻', en: 'SSS' },
		{ idx: 2 as const, zh: '悖论模拟', en: 'Paradox Simulation' },
		{ idx: 3 as const, zh: '其他活动', en: 'Other Activities' },
	];
	const currentTab = stageTabs[ab.stageTabIndex] || stageTabs[0];

	const regularCopilotTab = ab.stageTabIndex === 0 || ab.stageTabIndex === 3;
	const battleListSupportedTab = ab.stageTabIndex === 0 || ab.stageTabIndex === 2;
	const listModeActive = battleListSupportedTab && ab.multiJobMode;
	const loopSupported = !listModeActive && (ab.stageTabIndex === 1 || ab.stageTabIndex === 3);

	const loadedSpec = ab.loadedId ? COPILOT_ITEMS.find((c) => c.id === ab.loadedId) || null : null;

	const detailCardHtml = ab.loadedTitleZh
		? `
			<div style="border-radius:12px;background:var(--m3-surface-variant);padding:10px;display:flex;flex-direction:column;gap:8px;">
				<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;cursor:pointer;" data-act="op-ab-toggle-detail">
					<strong style="font-size:14.5px;line-height:20px;color:var(--m3-on-surface);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
						${escapeHtml(isEn ? ab.loadedTitleEn : ab.loadedTitleZh)}
					</strong>
					<span style="color:var(--m3-on-surface-variant);display:inline-flex;flex-shrink:0;">
						${ab.detailExpanded ? SIM_ICONS.chevronUp : SIM_ICONS.chevronDown}
					</span>
				</div>
				<div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;">
					${ab.loadedStage ? `<span class="msim-stage-badge">${escapeHtml(ab.loadedStage)}</span>` : ''}
					<span style="padding:2px 7px;border-radius:4px;background:var(--m3-surface);color:var(--m3-on-surface-variant);font-size:11px;line-height:15px;">
						${
							ab.loadedLocal
								? isEn
									? 'Local homework'
									: '本地作业'
								: ab.loadedId
									? isEn
										? `PRTS Plus #${ab.loadedId}`
										: `作业站 #${ab.loadedId}`
									: isEn
										? 'PRTS Plus'
										: '作业站'
						}
					</span>
				</div>
				${
					loadedSpec && loadedSpec.opers.length > 0
						? `<div class="msim-oper-strip">
							${loadedSpec.opers
								.map(
									(idx) =>
										`<img decoding="sync" class="msim-oper-av" src="${escapeHtml(host.assets.opers[idx - 1] || host.assets.appIcon)}" alt="Operator" />`,
								)
								.join('')}
							${
								loadedSpec.groupZh
									? `<span class="msim-group-chip">${escapeHtml(isEn ? loadedSpec.groupEn || loadedSpec.groupZh : loadedSpec.groupZh)}</span>`
									: ''
							}
						</div>`
						: ''
				}
				${
					ab.detailExpanded
						? `<div style="padding-left:8px;border-left:3px solid var(--m3-primary);font-size:12px;line-height:17px;color:var(--m3-on-surface-variant);">
							${
								isEn
									? "Core squad: Wiš'adel (E2 · Skill 3 M3 · Mod Δ), Młynar (E2 · Skill 3 M3), Shu (E2 · Skill 3 M3) + 1 Healing Defender."
									: '核心干员：维什戴尔 (精二 · 技能 3 专三 · 模组 Δ)、玛恩纳 (精二 · 技能 3 专三)、黍 (精二 · 技能 3 专三) + 干员组 · 奶盾。'
							}
						</div>`
						: ''
				}
			</div>
		`
		: `<div style="padding:9px 10px;border-radius:6px;background:var(--m3-surface-variant);font-size:13px;color:var(--m3-on-surface-variant);">
				${isEn ? 'Waiting for input…' : '等待操作…'}
			</div>`;

	const yituliuAvailable = state.settings.yituliuFetchOper && state.settings.yituliuToken.trim().length > 0;

	const userAddQuery = ab.userAdditionalQuery.trim().toLowerCase();
	const userSuggestions = EXTRA_OPER_SUGGESTIONS.filter(
		(s) =>
			!ab.userAdditionalList.some((u) => u.id === s.id) &&
			(!userAddQuery || s.zh.toLowerCase().includes(userAddQuery) || s.en.toLowerCase().includes(userAddQuery)),
	);

	const groupAHtml = regularCopilotTab
		? `
			<div style="display:flex;flex-direction:column;gap:8px;">
				${renderCheckRow({
					checked: ab.autoSquad,
					label: isEn ? 'Auto Squad' : '自动编队',
					act: 'op-ab-toggle-autosquad',
					tipKey: 'ab-auto-squad',
					tipOpen: Boolean(host.tips['ab-auto-squad']),
					tipText: isEn
						? '"Favorite" marked operators may not be recognized'
						: '自动编队可能无法识别带有 ｢特别关注｣ 标记的干员',
				})}

				${
					ab.autoSquad
						? `
							${renderCheckRow({
								checked: ab.useFormation,
								label: isEn ? 'Use formation' : '使用编队',
								act: 'op-ab-toggle-formation',
							})}
							${
								ab.useFormation
									? `<div class="msim-radio-flow" style="padding-left:26px;">
										${([1, 2, 3, 4] as const)
											.map(
												(n) =>
													`<button type="button" class="msim-radio-item" data-act="op-ab-formation-idx" data-val="${n}">
														${renderRadio(ab.formationIndex === n)}
														<span>${n}</span>
													</button>`,
											)
											.join('')}
									</div>`
									: ''
							}

							${renderCheckRow({
								checked: ab.ignoreRequirements,
								label: isEn ? 'Ignore operator requirements' : '忽略干员属性要求',
								act: 'op-ab-toggle-ignore',
								tipKey: 'ab-ignore-req',
								tipOpen: Boolean(host.tips['ab-ignore-req']),
								tipText: isEn
									? 'Some homework requires specific modules or other prerequisites.\nEnabling this option skips those checks, but may cause the homework to fail.'
									: '某些作业需要特定模组等作为前置条件\n勾选此项将跳过这些检查，但可能导致作业无法正常运行',
							})}

							${renderCheckRow({
								checked: ab.useSupportUnit,
								label: isEn ? 'Use Support Unit' : '借助战',
								act: 'op-ab-toggle-support',
								tipKey: 'ab-support',
								tipOpen: Boolean(host.tips['ab-support']),
								tipText: isEn
									? 'Missing one operator is manageable, but if two or more are missing, consider switching to a different job.'
									: '缺一个还能用用，缺两个以上还是换份作业吧',
							})}
							${
								ab.useSupportUnit
									? `<div class="msim-radio-flow" style="padding-left:26px;">
										<button type="button" class="msim-radio-item" data-act="op-ab-support-mode" data-val="1">
											${renderRadio(ab.supportMode === 1)}
											<span>${isEn ? 'When Needed' : '补漏'}</span>
										</button>
										<button type="button" class="msim-radio-item" data-act="op-ab-support-mode" data-val="3">
											${renderRadio(ab.supportMode === 3)}
											<span>${isEn ? 'Random' : '随机'}</span>
										</button>
									</div>`
									: ''
							}

							${renderCheckRow({
								checked: ab.addLowTrust,
								label: isEn ? 'Add low-trust operators' : '补充低信赖干员',
								act: 'op-ab-toggle-trust',
							})}

							${renderCheckRow({
								checked: ab.addUserAdditional,
								label: isEn ? 'Add custom operators' : '追加自定干员',
								act: 'op-ab-toggle-useradd',
								tipKey: 'ab-user-add',
								tipOpen: Boolean(host.tips['ab-user-add']),
								tipText: isEn
									? 'After auto formation, these operators are added in list order. Ones already in the squad are skipped, and nothing more is added once the squad is full. Drag the handle on the left to reorder. With skill set to Default, the in-game skill selection is kept'
									: '自动编队完成后按列表顺序追加这些干员，已在编队中的会跳过，编队满员后不再追加。按住左侧把手可调整顺序；技能选「默认」时沿用游戏内的技能选择',
							})}
							${
								ab.addUserAdditional
									? `<div style="display:flex;flex-direction:column;gap:6px;">
										${ab.userAdditionalList
											.map(
												(uo) => `
												<div style="border-radius:6px;background:var(--m3-surface-variant);padding:5px 6px;display:flex;align-items:center;gap:5px;">
													<span style="color:var(--m3-on-surface-variant);display:inline-flex;">${SIM_ICONS.dragIndicator}</span>
													<img decoding="sync" src="${escapeHtml(host.assets.opers[uo.operAssetIdx] || host.assets.appIcon)}" alt="" style="width:26px;height:26px;border-radius:4px;object-fit:cover;flex-shrink:0;" />
													<span style="font-size:12.5px;font-weight:500;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(isEn ? uo.nameEn : uo.nameZh)}</span>
													<div style="display:flex;gap:3px;">
														${([0, 1, 2, 3] as const)
															.map((sk) => {
																const lbl = sk === 0 ? (isEn ? 'Def' : '默认') : String(sk);
																return `<button type="button" class="msim-chip" style="height:22px;min-width:22px;padding:0 6px;font-size:11px;" data-selected="${uo.skill === sk}" data-act="op-ab-user-skill" data-val="${uo.id}:${sk}">${lbl}</button>`;
															})
															.join('')}
													</div>
													<button type="button" class="msim-item-del" data-act="op-ab-user-del" data-val="${uo.id}">${SIM_ICONS.delete}</button>
												</div>
											`,
											)
											.join('')}
										${renderOutlinedField({
											fieldId: 'ab-user-search',
											value: ab.userAdditionalQuery,
											inputAct: 'opi-ab-user-search',
											placeholder: isEn ? 'Search operators to add' : '搜索干员以追加',
										})}
										${
											userSuggestions.length > 0
												? `<div style="display:flex;flex-wrap:wrap;gap:4px;">
													${userSuggestions
														.map(
															(sg) =>
																`<button type="button" class="msim-filter-chip" data-act="op-ab-user-pick" data-val="${sg.id}">+ ${escapeHtml(isEn ? sg.en : sg.zh)}</button>`,
														)
														.join('')}
												</div>`
												: `<div style="font-size:12px;color:var(--m3-on-surface-variant);">${isEn ? 'No matching operators' : '未找到匹配的干员'}</div>`
										}
									</div>`
									: ''
							}

							${renderCheckRow({
								checked: yituliuAvailable && ab.yituliuAssist,
								disabled: !yituliuAvailable,
								label: isEn ? 'Use Yituliu data to assist formation' : '使用一图流数据辅助编队',
								act: 'op-ab-toggle-yituliu',
								tipKey: 'ab-yituliu-assist',
								tipOpen: Boolean(host.tips['ab-yituliu-assist']),
								tipText: isEn
									? 'Before auto formation, pre-match the squad against your Yituliu operator data (including skills and modules); the run won\'t start if it can\'t be filled\nFirst enter a Yituliu token in Settings → Third-party services → Yituliu, turn on "Fetch operator data from Yituliu" and sync once'
									: '自动编队前，按一图流干员练度（含技能与模组）预匹配作业编队，配不齐时不开打\n需先在「设置 → 三方服务 → 一图流」填写 Token、开启「干员识别从一图流获取」，并同步一次数据',
							})}
						`
						: ''
				}
			</div>
		`
		: '';

	const totalJobs = ab.jobList.length;
	const checkedJobs = ab.jobList.filter((j) => j.checked).length;
	const showBattleListSection = battleListSupportedTab && (ab.multiJobMode || totalJobs > 0);

	const battleListHtml = showBattleListSection
		? `
			<div style="display:flex;flex-direction:column;gap:6px;">
				<div style="border-radius:8px;background:var(--m3-surface);border:1px solid var(--m3-outline-variant);padding:4px 6px 4px 10px;display:flex;flex-direction:column;gap:4px;">
					<div style="display:flex;align-items:center;gap:5px;">
						<span style="font-size:14.5px;font-weight:500;color:var(--m3-on-surface);white-space:nowrap;">${isEn ? 'Job List' : '作业列表'}</span>
						${
							totalJobs > 0
								? `<span style="font-size:12px;color:var(--m3-on-surface-variant);">${checkedJobs}/${totalJobs}</span>`
								: ''
						}
						${renderTipIcon('ab-seq-tip', Boolean(host.tips['ab-seq-tip']))}
						<div style="flex:1;min-width:0;">
							${
								ab.loadedStage
									? `<span style="padding:2px 6px;border-radius:6px;background:var(--m3-primary-container);color:var(--m3-on-primary-container);font-size:11px;font-weight:700;">${escapeHtml(ab.stageTabIndex === 0 ? `${ab.loadedStage} · ${isEn ? 'Normal' : '普通'}` : ab.loadedStage)}</span>`
									: ''
							}
						</div>
						<button type="button" class="msim-tf-icon-btn" style="opacity:${checkedJobs < totalJobs ? '1' : '0.38'};" ${checkedJobs < totalJobs ? 'data-act="op-ab-clean-unchecked"' : 'disabled'} title="${isEn ? 'Remove Unchecked' : '清除未勾选'}">${SIM_ICONS.remove}</button>
						<button type="button" class="msim-tf-icon-btn" style="color:${totalJobs > 0 ? 'var(--m3-error)' : 'var(--m3-on-surface-38)'};" ${totalJobs > 0 ? 'data-act="op-ab-clear-list"' : 'disabled'} title="${isEn ? 'Clear List' : '清空列表'}">${SIM_ICONS.deleteSweep}</button>
					</div>
					${renderTipContent(isEn ? 'Jobs can be dragged' : '标签顺序可拖动', Boolean(host.tips['ab-seq-tip']))}
					${
						!ab.multiJobMode && totalJobs > 0
							? `<div style="font-size:12px;color:var(--m3-error);">${isEn ? 'Disabled, only the current task runs' : '未启用，仅执行当前作业'}</div>`
							: ''
					}
					${
						ab.confirmClearOpen && totalJobs > 0
							? `<div class="msim-error-banner" style="border:1px solid var(--m3-error);border-radius:6px;display:flex;align-items:center;justify-content:space-between;gap:6px;">
								<span>${isEn ? `Remove every job from the list (${totalJobs} in total)` : `将移除列表中全部 ${totalJobs} 个作业`}</span>
								<button type="button" class="msim-btn-filled is-danger" style="height:26px;font-size:12px;padding:0 8px;" data-act="op-ab-confirm-clear">${isEn ? 'Confirm' : '确定'}</button>
							</div>`
							: ''
					}
				</div>

				${
					totalJobs === 0
						? `<div style="border-radius:6px;background:var(--m3-surface-variant);padding:8px;font-size:12.5px;color:var(--m3-on-surface-variant);">
							${isEn ? 'No entries yet' : '暂无条目'}
						</div>`
						: ab.jobList
								.map(
									(job) => `
									<div style="border-radius:6px;background:var(--m3-surface-variant);padding:4px 6px;display:flex;align-items:center;gap:5px;">
										<span style="color:var(--m3-on-surface-variant);display:inline-flex;">${SIM_ICONS.dragIndicator}</span>
										<span data-act="op-ab-job-check" data-val="${escapeHtml(job.uid)}">${renderCheckbox(job.checked)}</span>
										<span style="flex:1;min-width:0;font-size:13.5px;color:var(--m3-on-surface);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(job.name)}</span>
										${
											ab.stageTabIndex !== 2
												? `
													<div style="display:inline-flex;border-radius:6px;border:1px solid var(--m3-outline-variant);overflow:hidden;flex-shrink:0;">
														<button type="button" data-act="op-ab-job-diff" data-val="${escapeHtml(job.uid)}:normal" style="border:0;padding:3px 7px;font-size:11.5px;cursor:pointer;background:${job.difficulty === 'normal' ? 'var(--m3-primary)' : 'transparent'};color:${job.difficulty === 'normal' ? 'var(--m3-on-primary)' : 'var(--m3-on-surface-variant)'};font-weight:${job.difficulty === 'normal' ? '700' : '400'};">${isEn ? 'Normal' : '普通'}</button>
														<button type="button" data-act="op-ab-job-diff" data-val="${escapeHtml(job.uid)}:raid" style="border:0;padding:3px 7px;font-size:11.5px;cursor:pointer;background:${job.difficulty === 'raid' ? 'var(--m3-primary)' : 'transparent'};color:${job.difficulty === 'raid' ? 'var(--m3-on-primary)' : 'var(--m3-on-surface-variant)'};font-weight:${job.difficulty === 'raid' ? '700' : '400'};">${isEn ? 'Challenge' : '突袭'}</button>
													</div>
													<button type="button" class="msim-tf-icon-btn" data-act="op-ab-job-dup" data-val="${escapeHtml(job.uid)}" title="${isEn ? 'Duplicate as the other difficulty' : '复制为另一难度'}">${SIM_ICONS.copy}</button>
												`
												: ''
										}
										<button type="button" class="msim-item-del" data-act="op-ab-job-del" data-val="${escapeHtml(job.uid)}">${SIM_ICONS.delete}</button>
									</div>
								`,
								)
								.join('')
				}
			</div>
		`
		: '';

	return `
		<div class="msim-scroll" data-scroll-key="autobattle" style="flex:1;min-height:0;display:flex;flex-direction:column;gap:8px;padding:2px 0 6px;">
			<button
				type="button"
				data-act="op-ab-toggle-tabs"
				style="width:100%;min-height:36px;border-radius:8px;background:var(--m3-surface);border:1px solid var(--m3-outline-variant);padding:4px 10px 4px 12px;display:flex;align-items:center;justify-content:space-between;color:var(--m3-on-surface);font-size:12.5px;font-weight:700;cursor:pointer;"
			>
				<span>${escapeHtml(isEn ? currentTab.en : currentTab.zh)}</span>
				<span style="color:var(--m3-on-surface-variant);display:inline-flex;">${ab.stageCatExpanded ? SIM_ICONS.chevronUp : SIM_ICONS.chevronDown}</span>
			</button>

			${
				ab.stageCatExpanded
					? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
						${stageTabs
							.map((st) => {
								const sel = st.idx === ab.stageTabIndex;
								return `<button type="button" class="msim-card-btn" style="border-radius:8px;min-height:36px;" data-selected="${sel}" data-act="op-ab-tab" data-val="${st.idx}">${escapeHtml(isEn ? st.en : st.zh)}</button>`;
							})
							.join('')}
					</div>`
					: ''
			}

			<div style="margin-top:4px;">
				${renderOutlinedField({
					fieldId: 'ab-code',
					value: ab.code,
					inputAct: 'opi-ab-code',
					label: isEn ? 'Copilot Code' : '作业站神秘代码',
					placeholder: 'maa://...',
					trailingHtml: `
						<button type="button" class="msim-tf-icon-btn" data-act="op-ab-paste" title="${isEn ? 'Paste and load' : '粘贴并读取'}">${SIM_ICONS.copy}</button>
						<button type="button" class="msim-tf-icon-btn" data-act="op-ab-load" title="${isEn ? 'Load Copilot' : '读取作业'}">${SIM_ICONS.search}</button>
					`,
				})}
			</div>

			<div class="msim-btn-row">
				<button type="button" class="msim-btn-outlined is-on-surface" style="flex:1;" data-act="op-ab-local">
					${SIM_ICONS.folder}
					<span>${isEn ? 'Select Local' : '选择本地作业'}</span>
				</button>
				<button type="button" class="msim-btn-filled" style="flex:1;" data-act="op-ab-open-search">
					${SIM_ICONS.search}
					<span>${isEn ? 'Search' : '搜索作业'}</span>
				</button>
			</div>

			${detailCardHtml}

			${groupAHtml}

			<div style="display:flex;flex-direction:column;gap:8px;">
				${
					battleListSupportedTab
						? renderCheckRow({
								checked: ab.multiJobMode,
								label: isEn ? 'Multi-Job mode' : '多作业模式',
								act: 'op-ab-toggle-multijob',
								tipKey: 'ab-battle-list',
								tipOpen: Boolean(host.tips['ab-battle-list']),
								tipText: isEn
									? 'Only supported in the following modes:\n  1. Main Theme: Navigate within the same chapter\n  2. Side Story: Navigate within the current page (Normal / EX / S cannot jump across pages)\n  3. Story Collection: Navigate within the current page\n  4. Paradox Simulation: Start from the operator list\nPlease start from the corresponding screen. Cross-chapter navigation is not supported.\n\nWhen ｢Multi-Job mode｣ is enabled, individual jobs will be automatically added to the ｢Job List｣.'
									: '仅支持以下模式:\n  1. 主线: 同一章节内导航\n  2. SideStory: 当前页面内导航（普通/EX/S 不能互跳）\n  3. 故事集: 当前页面内导航\n  4. 悖论模拟: 从干员列表启动\n请在对应界面启动，不支持跨章节导航\n\n当 ｢多作业模式｣ 启用后, 选择单个作业时会自动添加到 ｢作业列表｣',
							})
						: ''
				}

				${
					listModeActive && ab.stageTabIndex === 0
						? renderCheckRow({
								checked: ab.useSanityPotion,
								label: isEn ? 'Use Sanity Potion' : '使用理智药',
								act: 'op-ab-toggle-potion',
							})
						: ''
				}

				${
					loopSupported
						? `
							${renderCheckRow({
								checked: ab.loopEnabled,
								label: isEn ? 'Loop Times' : '循环次数',
								act: 'op-ab-toggle-loop',
							})}
							${
								ab.loopEnabled
									? `<div style="margin-top:2px;">
										${renderOutlinedField({
											fieldId: 'ab-loop-times',
											value: ab.loopTimes,
											inputAct: 'opi-ab-loop',
											label: isEn ? 'Loop Times' : '循环次数',
											placeholder: '1',
											numeric: true,
											halfWidth: true,
										})}
									</div>`
									: ''
							}
						`
						: ''
				}
			</div>

			${battleListHtml}

			<div style="display:flex;flex-direction:column;gap:4px;padding-top:2px;">
				<div style="display:flex;align-items:center;gap:4px;">
					<span style="font-size:13px;color:var(--m3-on-surface-variant);">${isEn ? 'Tips' : '小提示'}</span>
					<button type="button" class="msim-info-btn" data-open="${ab.footerTipsExpanded}" data-act="op-ab-toggle-footer-tips" aria-label="Tips">${SIM_ICONS.info}</button>
				</div>
				${ab.footerTipsExpanded ? `<div class="msim-tip-surface">${escapeHtml(isEn ? AUTOBATTLE_FOOTER_TIPS.en : AUTOBATTLE_FOOTER_TIPS.zh)}</div>` : ''}
			</div>
		</div>
	`;
}

/* ============================================================================
 * 7. SECTION 3 — 日志 (LogPanel.kt + LogGroups.kt + LogColors.kt)
 * ========================================================================== */

export function appendSimLog(
	state: OtherPanelsState,
	titleZh: string,
	titleEn: string,
	lineZh: string,
	lineEn: string,
): void {
	const ts = nowTimeStr();
	const last = state.logs.groups[state.logs.groups.length - 1];
	if (last && last.titleZh === titleZh && last.lines.length < 8) {
		last.lines.push({ time: ts, level: 'info', zh: lineZh, en: lineEn });
		last.expanded = true;
		return;
	}
	for (const g of state.logs.groups) {
		if (g.status === 'done') g.expanded = false;
	}
	state.logs.groups.push({
		id: `lg-${Date.now()}-${state.logs.groups.length + 1}`,
		status: 'done',
		titleZh,
		titleEn,
		duration: '3s',
		warnings: 0,
		expanded: true,
		lines: [
			{
				time: ts,
				level: 'info',
				zh: lineZh || `开始任务: ${titleZh}`,
				en: lineEn || `Start task: ${titleEn}`,
			},
		],
	});
	state.logs.showSummary = true;
}

export function appendLogEntry(
	state: OtherPanelsState,
	titleZh: string,
	titleEn: string,
	lineZh = '',
	lineEn = '',
): void {
	appendSimLog(state, titleZh, titleEn, lineZh || `完成任务: ${titleZh}`, lineEn || `Complete task: ${titleEn}`);
}

function renderLogLineRow(line: SimLogLineItem, locale: SimLocale): string {
	const isEn = locale === 'en';
	let rowBg = 'transparent';
	let textColor = 'var(--m3-on-surface)';
	let leadHtml = '';

	switch (line.level) {
		case 'trace':
			textColor = 'var(--m3-on-surface-variant)';
			break;
		case 'success':
			leadHtml = `<span style="display:inline-flex;margin-top:2px;margin-right:4px;">${renderStatusCircleSvg('done', 13)}</span>`;
			break;
		case 'warning':
			rowBg = 'rgba(240, 176, 80, 0.14)';
			leadHtml = `<span style="color:#f0b050;display:inline-flex;margin-top:2px;margin-right:4px;">${SIM_ICONS.warning.replace('width="18" height="18"', 'width="13" height="13"')}</span>`;
			break;
		case 'error':
			rowBg = 'rgba(255, 69, 58, 0.11)';
			textColor = 'var(--m3-error)';
			leadHtml = `<span style="color:var(--m3-error);display:inline-flex;margin-top:2px;margin-right:4px;">${SIM_ICONS.cancel.replace('width="16" height="16"', 'width="13" height="13"')}</span>`;
			break;
		case 'roguelike_combat':
			leadHtml = `<span style="padding:1px 4px;border-radius:3px;background:var(--m3-primary-alpha-12);color:var(--m3-primary);font-size:10px;font-weight:600;margin-right:5px;flex-shrink:0;">${isEn ? 'Combat' : '作战'}</span>`;
			break;
		case 'roguelike_win':
			leadHtml = `<span style="padding:1px 4px;border-radius:3px;background:rgba(115, 209, 61, 0.15);color:#73d13d;font-size:10px;font-weight:600;margin-right:5px;flex-shrink:0;">${isEn ? 'Win' : '战斗成功'}</span>`;
			break;
		case 'roguelike_emergency':
			leadHtml = `<span style="padding:1px 4px;border-radius:3px;background:rgba(255, 176, 112, 0.15);color:#ffb070;font-size:10px;font-weight:600;margin-right:5px;flex-shrink:0;">${isEn ? 'Emergency' : '紧急'}</span>`;
			break;
		case 'roguelike_boss':
			leadHtml = `<span style="padding:1px 4px;border-radius:3px;background:rgba(255, 111, 186, 0.15);color:#ff6fba;font-size:10px;font-weight:600;margin-right:5px;flex-shrink:0;">${isEn ? 'Boss' : '领袖'}</span>`;
			break;
		case 'rare':
			leadHtml = `<span style="padding:1px 4px;border-radius:3px;background:rgba(255, 192, 66, 0.16);color:#ffc042;font-size:10px;font-weight:600;margin-right:5px;flex-shrink:0;">${isEn ? 'Rare' : '稀有'}</span>`;
			break;
	}

	return `
		<div style="border-radius:6px;background:${rowBg};padding:3px 6px;display:flex;align-items:flex-start;gap:7px;">
			<span style="font-family:ui-monospace,Consolas,monospace;font-size:11px;line-height:17px;color:var(--m3-on-surface-variant-70);flex-shrink:0;">${escapeHtml(line.time)}</span>
			<div style="flex:1;min-width:0;display:flex;align-items:baseline;flex-wrap:wrap;font-size:12.5px;line-height:17.5px;color:${textColor};">
				${leadHtml}
				<span style="flex:1;min-width:120px;">${escapeHtml(isEn ? line.en : line.zh)}</span>
			</div>
		</div>
	`;
}

export function renderLogPanel(state: OtherPanelsState, host: SimHost): string {
	const isEn = host.locale === 'en';
	const lg = state.logs;

	const headerHtml = `
		<div style="height:36px;display:flex;align-items:center;justify-content:space-between;flex-shrink:0;margin-bottom:2px;">
			<div style="display:flex;align-items:center;gap:8px;">
				<span style="color:var(--m3-primary);display:inline-flex;line-height:0;">${SIM_ICONS.list}</span>
				<strong style="font-size:16px;font-weight:700;color:var(--m3-on-surface);">${isEn ? 'Task Logs' : '任务日志'}</strong>
			</div>
			<div style="display:flex;align-items:center;gap:0;">
				<button
					type="button"
					class="msim-icon-btn"
					style="color:var(--m3-on-surface-variant);"
					data-act="op-log-export"
					data-sim-tip="${isEn ? 'Export Log Archive' : '导出日志压缩包'}"
					aria-label="${isEn ? 'Export Log Archive' : '导出日志压缩包'}"
				>${SIM_ICONS.folderZipRounded}</button>
				<button
					type="button"
					class="msim-icon-btn is-tip-end"
					style="color:var(--m3-on-surface-variant);"
					data-act="op-log-clear"
					data-sim-tip="${isEn ? 'Clear' : '清除'}"
					aria-label="${isEn ? 'Clear' : '清除'}"
				>${SIM_ICONS.deleteRounded}</button>
			</div>
		</div>
	`;

	const visibleGroups = lg.filterWarnOnly
		? lg.groups.filter((g) => g.warnings > 0 || g.lines.some((ln) => ln.level === 'warning' || ln.level === 'error' || ln.level === 'rare'))
		: lg.groups;

	if (visibleGroups.length === 0) {
		return `
			<div style="flex:1;min-height:0;display:flex;flex-direction:column;">
				${headerHtml}
				<div style="flex:1;display:flex;align-items:center;justify-content:center;font-size:14.5px;color:var(--m3-on-surface-variant);">
					${isEn ? 'No logs yet' : '暂无日志'}
				</div>
			</div>
		`;
	}

	const groupsHtml = visibleGroups
		.map((g, idx) => {
			const isLast = idx === visibleGroups.length - 1;
			const statusKind = isLast && host.isTaskRunning ? 'running' : g.status;
			const lines = lg.filterWarnOnly
				? g.lines.filter((ln) => ln.level === 'warning' || ln.level === 'error' || ln.level === 'rare')
				: g.lines;

			return `
				<div style="border-radius:12px;background:var(--m3-surface);border:1px solid var(--m3-outline-variant);overflow:hidden;flex-shrink:0;">
					<div
						data-act="op-log-toggle"
						data-val="${escapeHtml(g.id)}"
						style="padding:9px 11px;display:flex;align-items:center;gap:9px;cursor:pointer;"
					>
						${renderStatusCircleSvg(statusKind, 18)}
						<div style="flex:1;min-width:0;display:flex;align-items:center;gap:6px;">
							<span style="font-size:14.5px;font-weight:600;color:var(--m3-on-surface);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
								${escapeHtml(isEn ? g.titleEn : g.titleZh)}
							</span>
							${
								g.warnings > 0
									? `<span style="display:inline-flex;align-items:center;gap:2px;color:#f0b050;font-size:11.5px;flex-shrink:0;">${SIM_ICONS.warning.replace('width="18" height="18"', 'width="13" height="13"')}<span style="color:var(--m3-on-surface-variant);">${g.warnings}</span></span>`
									: ''
							}
						</div>
						<span style="font-size:12px;color:var(--m3-on-surface-variant);flex-shrink:0;">
							${statusKind === 'running' ? (isEn ? 'Running' : '运行中') : escapeHtml(g.duration)}
						</span>
						<span style="color:var(--m3-on-surface-variant);display:inline-flex;flex-shrink:0;">
							${g.expanded ? SIM_ICONS.chevronUp : SIM_ICONS.chevronDown}
						</span>
					</div>
					${
						g.expanded && lines.length > 0
							? `<div style="padding:0 6px 7px;display:flex;flex-direction:column;gap:2px;">
								${lines.map((ln) => renderLogLineRow(ln, host.locale)).join('')}
							</div>`
							: ''
					}
				</div>
			`;
		})
		.join('');

	const summaryHtml =
		lg.showSummary && !lg.filterWarnOnly && !host.isTaskRunning
			? `
				<div style="border-radius:12px;background:color-mix(in srgb, #67c23a 13%, var(--m3-surface));padding:11px 12px;display:flex;align-items:flex-start;gap:10px;flex-shrink:0;">
					${renderStatusCircleSvg('done', 20)}
					<div style="display:flex;flex-direction:column;gap:2px;min-width:0;">
						<strong style="font-size:14.5px;font-weight:600;color:var(--m3-on-surface);">
							${isEn ? 'All task(s) completed! (3m 05s)' : '任务已全部完成！ (3m 05s)'}
						</strong>
						<div style="font-size:12.5px;line-height:17.5px;color:var(--m3-on-surface-variant);white-space:pre-line;">${
							isEn
								? 'Sanity: 12/135\nSanity will be full at 2026-04-20 00:00 (in 12h 18m)'
								: '理智: 12/135\n理智将在 2026-04-20 00:00 回满。(12h 18m 后)'
						}</div>
						<span style="font-family:ui-monospace,Consolas,monospace;font-size:11px;color:var(--m3-on-surface-variant-70);">11:45:00</span>
					</div>
				</div>
			`
			: '';

	return `
		<div style="flex:1;min-height:0;display:flex;flex-direction:column;">
			${headerHtml}
			<div class="msim-scroll" data-scroll-key="logs" style="flex:1;min-height:0;display:flex;flex-direction:column;gap:8px;padding:2px 0 8px;">
				${groupsHtml}
				${summaryHtml}
			</div>
		</div>
	`;
}

/* ============================================================================
 * 8. SECTION 4 — 设置 (SettingsView.kt — ALL 11 SECTIONS & 4 DRILL-DOWNS)
 * ========================================================================== */

function renderSettingQuestionBtn(key: string, open: boolean): string {
	return `<button
		type="button"
		data-act="op-set-tip"
		data-val="${escapeHtml(key)}"
		aria-label="Info"
		style="width:24px;height:24px;border-radius:50%;border:0;padding:0;background:transparent;color:${open ? 'var(--m3-primary)' : 'var(--m3-on-surface-variant)'};display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;"
	>${SIM_ICONS.question}</button>`;
}

function renderSettingSwitchRow(opts: {
	icon: string;
	title: string;
	desc?: string;
	checked: boolean;
	act: string;
	val?: string;
	infoKey?: string;
	infoText?: string;
	infoOpen?: boolean;
	disabled?: boolean;
	extraBelowHtml?: string;
}): string {
	const dis = Boolean(opts.disabled);
	const valAttr = opts.val !== undefined ? ` data-val="${escapeHtml(opts.val)}"` : '';
	return `
		<div style="border-bottom:0.5px solid var(--m3-outline-variant-50);${dis ? 'opacity:0.45;pointer-events:none;' : ''}">
			<div class="msim-set-row" style="border-bottom:0;" ${dis ? '' : `data-act="${opts.act}"${valAttr}`}>
				<span class="msim-set-ico">${opts.icon}</span>
				<div class="msim-set-text">
					<div style="display:flex;align-items:center;gap:2px;">
						<span class="msim-set-title">${escapeHtml(opts.title)}</span>
						${opts.infoKey ? renderSettingQuestionBtn(opts.infoKey, Boolean(opts.infoOpen)) : ''}
					</div>
					${opts.desc ? `<span class="msim-set-desc">${escapeHtml(opts.desc)}</span>` : ''}
				</div>
				${renderSwitch(opts.checked, opts.act, opts.val, dis)}
			</div>
			${
				opts.infoText && opts.infoOpen
					? `<div style="padding:0 0 10px 34px;font-size:12.5px;line-height:17.5px;color:var(--m3-on-surface-variant);">${escapeHtml(opts.infoText)}</div>`
					: ''
			}
			${opts.extraBelowHtml ?? ''}
		</div>
	`;
}

function renderSettingClickRow(opts: {
	icon: string;
	title: string;
	desc?: string;
	act: string;
	val?: string;
	trailing?: 'chevron' | 'external' | 'none';
	customTrailingHtml?: string;
	infoKey?: string;
	infoText?: string;
	infoOpen?: boolean;
}): string {
	const valAttr = opts.val !== undefined ? ` data-val="${escapeHtml(opts.val)}"` : '';
	const trail =
		opts.customTrailingHtml !== undefined
			? opts.customTrailingHtml
			: opts.trailing === 'external'
				? `<span style="color:var(--m3-on-surface-variant);display:inline-flex;">${SIM_ICONS.openInNew}</span>`
				: opts.trailing === 'none'
					? ''
					: `<span style="color:var(--m3-on-surface-variant);display:inline-flex;">${SIM_ICONS.chevronRight}</span>`;

	return `
		<div style="border-bottom:0.5px solid var(--m3-outline-variant-50);">
			<div class="msim-set-row" style="border-bottom:0;" data-act="${opts.act}"${valAttr}>
				<span class="msim-set-ico">${opts.icon}</span>
				<div class="msim-set-text">
					<div style="display:flex;align-items:center;gap:2px;">
						<span class="msim-set-title">${escapeHtml(opts.title)}</span>
						${opts.infoKey ? renderSettingQuestionBtn(opts.infoKey, Boolean(opts.infoOpen)) : ''}
					</div>
					${opts.desc ? `<span class="msim-set-desc">${escapeHtml(opts.desc)}</span>` : ''}
				</div>
				${trail}
			</div>
			${
				opts.infoText && opts.infoOpen
					? `<div style="padding:0 0 10px 34px;font-size:12.5px;line-height:17.5px;color:var(--m3-on-surface-variant);">${escapeHtml(opts.infoText)}</div>`
					: ''
			}
		</div>
	`;
}

function renderSettingChoiceRow(opts: {
	icon: string;
	title: string;
	act: string;
	selected: string;
	options: Array<{ value: string; label: string }>;
	inline?: boolean;
	disabled?: boolean;
	infoKey?: string;
	infoText?: string;
	infoOpen?: boolean;
}): string {
	const dis = Boolean(opts.disabled);
	const radiosHtml = opts.options
		.map(
			(o) => `
			<button type="button" class="msim-radio-item" ${dis ? 'disabled' : `data-act="${opts.act}" data-val="${escapeHtml(o.value)}"`}>
				${renderRadio(opts.selected === o.value, dis)}
				<span>${escapeHtml(o.label)}</span>
			</button>
		`,
		)
		.join('');

	return `
		<div style="border-bottom:0.5px solid var(--m3-outline-variant-50);${dis ? 'opacity:0.42;pointer-events:none;' : ''}">
			${
				opts.inline
					? `<div class="msim-set-row" style="border-bottom:0;cursor:default;">
							<span class="msim-set-ico">${opts.icon}</span>
							<div class="msim-set-text">
								<div style="display:flex;align-items:center;gap:2px;">
									<span class="msim-set-title">${escapeHtml(opts.title)}</span>
									${opts.infoKey ? renderSettingQuestionBtn(opts.infoKey, Boolean(opts.infoOpen)) : ''}
								</div>
							</div>
							<div style="display:flex;align-items:center;gap:10px;flex-shrink:0;">${radiosHtml}</div>
						</div>`
					: `<div style="padding:10px 0 8px;display:flex;flex-direction:column;gap:6px;">
							<div style="display:flex;align-items:center;gap:13px;">
								<span class="msim-set-ico">${opts.icon}</span>
								<div style="display:flex;align-items:center;gap:2px;flex:1;">
									<span class="msim-set-title">${escapeHtml(opts.title)}</span>
									${opts.infoKey ? renderSettingQuestionBtn(opts.infoKey, Boolean(opts.infoOpen)) : ''}
								</div>
							</div>
							${
								opts.infoText && opts.infoOpen
									? `<div style="padding:0 0 2px 34px;font-size:12.5px;line-height:17.5px;color:var(--m3-on-surface-variant);">${escapeHtml(opts.infoText)}</div>`
									: ''
							}
							<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px 18px;padding-left:34px;">${radiosHtml}</div>
						</div>`
			}
			${
				opts.inline && opts.infoText && opts.infoOpen
					? `<div style="padding:0 0 10px 34px;font-size:12.5px;line-height:17.5px;color:var(--m3-on-surface-variant);">${escapeHtml(opts.infoText)}</div>`
					: ''
			}
		</div>
	`;
}

function renderCollapsibleSettingsSection(
	secKey: string,
	title: string,
	collapsed: boolean,
	innerCardHtml: string,
): string {
	return `
		<div class="msim-set-group">
			<button type="button" class="msim-set-sec-btn" data-act="op-set-sec" data-val="${escapeHtml(secKey)}">
				<span>${escapeHtml(title)}</span>
				<span style="color:var(--m3-on-surface-variant);display:inline-flex;">${collapsed ? SIM_ICONS.chevronDown : SIM_ICONS.chevronUp}</span>
			</button>
			${
				collapsed
					? ''
					: `<div class="msim-set-card">${innerCardHtml}</div>`
			}
		</div>
	`;
}

function renderMiniThemeTile(
	mode: 'system' | 'white' | 'dark' | 'pure',
	label: string,
	active: boolean,
): string {
	const bgCss =
		mode === 'system'
			? 'linear-gradient(90deg, #F4F4F7 50%, #1E1E22 50%)'
			: mode === 'white'
				? '#F4F4F7'
				: mode === 'dark'
					? '#1E1E22'
					: '#000000';
	const cardBg =
		mode === 'white'
			? '#FFFFFF'
			: mode === 'pure'
				? '#1A1A1A'
				: mode === 'dark'
					? '#2E2E34'
					: 'rgba(128,128,136,0.22)';
	const barBg = mode === 'white' ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.20)';

	return `
		<button type="button" class="msim-theme-tile" data-act="op-set-theme-mode" data-val="${mode}" data-active="${active}">
			<div class="msim-theme-mini" style="background:${bgCss};">
				<span style="width:55%;height:5px;border-radius:2.5px;background:var(--m3-primary);flex-shrink:0;"></span>
				<div style="width:100%;border-radius:3px;background:${cardBg};padding:4px;display:flex;flex-direction:column;gap:3px;">
					<span style="width:100%;height:3px;border-radius:1.5px;background:${barBg};"></span>
					<span style="width:60%;height:3px;border-radius:1.5px;background:${barBg};"></span>
				</div>
				<div style="width:100%;border-radius:3px;background:${cardBg};padding:4px;display:flex;flex-direction:column;gap:3px;">
					<span style="width:100%;height:3px;border-radius:1.5px;background:${barBg};"></span>
					<span style="width:60%;height:3px;border-radius:1.5px;background:${barBg};"></span>
				</div>
				${
					active
						? `<span style="position:absolute;right:5px;bottom:5px;width:17px;height:17px;border-radius:50%;background:var(--m3-primary);color:var(--m3-on-primary);display:inline-flex;align-items:center;justify-content:center;">${SIM_ICONS.checkFill.replace('width="14" height="14"', 'width="11" height="11"')}</span>`
						: ''
				}
			</div>
			<span class="msim-theme-tile-lbl">${escapeHtml(label)}</span>
		</button>
	`;
}

interface SearchableSettingEntry {
	titleZh: string;
	titleEn: string;
	secZh: string;
	secEn: string;
	keywords: string;
	act: string;
	val: string;
	icon: string;
}

function getSearchableSettingsCatalog(): SearchableSettingEntry[] {
	// Section 7 includes only Pause Trick & MAA Task Override
	return [
		{ titleZh: '启动时检查更新', titleEn: 'Check for updates on startup', secZh: '更新管理', secEn: 'Updates', keywords: 'update startup check', act: 'op-set-bool', val: 'autoCheckUpdate', icon: SIM_ICONS.update },
		{ titleZh: '自动下载更新', titleEn: 'Auto-download updates', secZh: '更新管理', secEn: 'Updates', keywords: 'wifi always off download', act: 'op-set-jump-sec', val: 's1', icon: SIM_ICONS.download },
		{ titleZh: '更新渠道', titleEn: 'Update Channel', secZh: '更新管理', secEn: 'Updates', keywords: 'stable beta channel 稳定版 公测版', act: 'op-set-jump-sec', val: 's1', icon: SIM_ICONS.science },
		{ titleZh: '重新初始化资源', titleEn: 'Reinitialize Resources', secZh: '更新管理', secEn: 'Updates', keywords: 'reinit resource bundle', act: 'op-set-toast-reinit', val: '', icon: SIM_ICONS.restartAlt },
		{ titleZh: '历史日志', titleEn: 'Task History', secZh: '日志', secEn: 'Logs', keywords: 'history log', act: 'op-set-toast-history', val: '', icon: SIM_ICONS.history },
		{ titleZh: '错误日志', titleEn: 'Error Logs', secZh: '日志', secEn: 'Logs', keywords: 'error log crash', act: 'op-set-toast-errlog', val: '', icon: SIM_ICONS.errorOutline },
		{ titleZh: '导出日志压缩包', titleEn: 'Export Log Archive', secZh: '日志', secEn: 'Logs', keywords: 'zip export log', act: 'op-set-toast-exportlog', val: '', icon: SIM_ICONS.iosShare },
		{ titleZh: '调试模式', titleEn: 'Debug Mode', secZh: '日志', secEn: 'Logs', keywords: 'debug verbose', act: 'op-set-bool', val: 'debugMode', icon: SIM_ICONS.bugReport },
		{ titleZh: '语言', titleEn: 'Language', secZh: '显示设置', secEn: 'Display', keywords: 'language locale 中文 english', act: 'op-set-jump-sec', val: 's3', icon: SIM_ICONS.translate },
		{ titleZh: '主题模式', titleEn: 'Theme', secZh: '显示设置', secEn: 'Display', keywords: 'dark light pure black system 随系统 白色 暗色 纯黑', act: 'op-set-jump-sec', val: 's3', icon: SIM_ICONS.palette },
		{ titleZh: '主题色', titleEn: 'Theme color', secZh: '显示设置 › 主题色', secEn: 'Display › Theme color', keywords: 'color palette seed Built-in System Custom 内置 系统取色 自定义', act: 'op-set-subpage', val: 'themeColor', icon: SIM_ICONS.colorLens },
		{ titleZh: '页面缩放', titleEn: 'Page Scale', secZh: '显示设置', secEn: 'Display', keywords: 'font size zoom scale 牛牛 pallas', act: 'op-set-jump-sec', val: 's3', icon: SIM_ICONS.formatSize },
		{ titleZh: '自定义背景', titleEn: 'Custom Background', secZh: '显示设置', secEn: 'Display', keywords: 'wallpaper background', act: 'op-set-toast-bg', val: '', icon: SIM_ICONS.wallpaper },
		{ titleZh: '启动模式', titleEn: 'Startup Mode', secZh: '运行环境', secEn: 'Runtime Environment', keywords: 'shizuku root backend', act: 'op-set-jump-sec', val: 's4', icon: SIM_ICONS.admin },
		{ titleZh: '打开快捷入口', titleEn: 'Enable Shortcut', secZh: '运行环境', secEn: 'Runtime Environment', keywords: 'shizuku shortcut home', act: 'op-set-bool', val: 'shizukuShortcut', icon: SIM_ICONS.rocket },
		{ titleZh: '跳过 Shizuku 检查', titleEn: 'Skip Shizuku Check', secZh: '运行环境', secEn: 'Runtime Environment', keywords: 'skip shizuku check', act: 'op-set-bool', val: 'skipShizukuCheck', icon: SIM_ICONS.factCheck },
		{ titleZh: '后台分辨率', titleEn: 'Background Resolution', secZh: '后台运行', secEn: 'Background Mode', keywords: '720p 1080p resolution', act: 'op-set-jump-sec', val: 's5', icon: SIM_ICONS.hq },
		{ titleZh: '后台模式强制全屏模式', titleEn: 'Force fullscreen in background mode', secZh: '后台运行', secEn: 'Background Mode', keywords: 'fullscreen virtual display', act: 'op-set-bool', val: 'forceFullscreen', icon: SIM_ICONS.fullscreen },
		{ titleZh: '后台运行时自动画中画', titleEn: 'Auto picture-in-picture on Home', secZh: '后台运行', secEn: 'Background Mode', keywords: 'pip floating window 画中画 小窗', act: 'op-set-bool', val: 'autoPipOnHome', icon: SIM_ICONS.pip },
		{ titleZh: '虚拟屏模式', titleEn: 'Virtual Display Mode', secZh: '后台运行', secEn: 'Background Mode', keywords: 'legacy vdm virtual display', act: 'op-set-jump-sec', val: 's5', icon: SIM_ICONS.desktopWindows },
		{ titleZh: '帮助改进本项目', titleEn: 'Help improve this project', secZh: '三方服务', secEn: 'Third-party services', keywords: 'telemetry analytics', act: 'op-set-bool', val: 'telemetry', icon: SIM_ICONS.insights },
		{ titleZh: '上报企鹅物流', titleEn: 'Report to Penguin Statistics', secZh: '三方服务', secEn: 'Third-party services', keywords: 'penguin stats drop id', act: 'op-set-bool', val: 'reportPenguin', icon: SIM_ICONS.cloudUpload },
		{ titleZh: '一图流', titleEn: 'Yituliu', secZh: '三方服务 › 一图流', secEn: 'Third-party services › Yituliu', keywords: 'yituliu openapi token operator data 干员数据', act: 'op-set-subpage', val: 'yituliu', icon: SIM_ICONS.leaderboard },
		{ titleZh: '划火柴模式', titleEn: 'Pause Trick', secZh: '任务设置', secEn: 'Task Settings', keywords: 'pause trick deploy copilot', act: 'op-set-bool', val: 'pauseTrick', icon: SIM_ICONS.pauseCircle },
		{ titleZh: 'MAA 任务覆盖', titleEn: 'MAA Task Override', secZh: '任务设置', secEn: 'Task Settings', keywords: 'override json task', act: 'op-set-bool', val: 'taskOverride', icon: SIM_ICONS.dataObject },
		{ titleZh: '导出配置', titleEn: 'Export Configuration', secZh: '数据管理', secEn: 'Data Management', keywords: 'export backup config', act: 'op-set-toast-exportcfg', val: '', icon: SIM_ICONS.fileUpload },
		{ titleZh: '导入配置', titleEn: 'Import Configuration', secZh: '数据管理', secEn: 'Data Management', keywords: 'import restore config', act: 'op-set-toast-importcfg', val: '', icon: SIM_ICONS.fileDownload },
		{ titleZh: '通知设置', titleEn: 'Notification Settings', secZh: '通知 › 通知设置', secEn: 'Notifications › Notifications', keywords: 'notification hyperos dynamic island telegram server酱 webhook 超级岛 实时更新 通知渠道', act: 'op-set-subpage', val: 'notifications', icon: SIM_ICONS.bell },
		{ titleZh: '运行通知样式', titleEn: 'Running Notification Style', secZh: '通知 › 运行通知样式', secEn: 'Notifications › Running Notification Style', keywords: 'dynamic island live update HyperOS 超级岛显示内容 合成玉 进度条颜色', act: 'op-set-subpage', val: 'liveUpdate', icon: SIM_ICONS.bolt },
		{ titleZh: '成就', titleEn: 'Achievements', secZh: '成就', secEn: 'Achievements', keywords: 'achievement medal pallas', act: 'op-set-toast-ach', val: '', icon: SIM_ICONS.trophy },
		{ titleZh: '成就提示', titleEn: 'Achievement Notifications', secZh: '成就', secEn: 'Achievements', keywords: 'achievement snackbar toast', act: 'op-set-bool', val: 'achievementToast', icon: SIM_ICONS.celebration },
		{ titleZh: '常见问题', titleEn: 'FAQ', secZh: '关于', secEn: 'About', keywords: 'faq help docs', act: 'op-set-toast-faq', val: '', icon: SIM_ICONS.helpOutline },
		{ titleZh: '问题反馈', titleEn: 'Report an Issue', secZh: '关于', secEn: 'About', keywords: 'issue github feedback', act: 'op-set-toast-feedback', val: '', icon: SIM_ICONS.feedback },
		{ titleZh: 'QQ 群', titleEn: 'QQ Group', secZh: '关于', secEn: 'About', keywords: 'qq group community', act: 'op-set-toast-qq', val: '', icon: SIM_ICONS.forum },
		{ titleZh: '更新日志', titleEn: 'Changelog', secZh: '关于', secEn: 'About', keywords: 'changelog release notes v1.9.2', act: 'op-set-toast-changelog', val: '', icon: SIM_ICONS.newReleases },
		{ titleZh: '查看公告', titleEn: 'View Announcement', secZh: '关于', secEn: 'About', keywords: 'announcement notice', act: 'op-set-toast-ann', val: '', icon: SIM_ICONS.campaign },
		{ titleZh: '新手引导', titleEn: 'Getting Started', secZh: '关于', secEn: 'About', keywords: 'onboarding guide tutorial', act: 'op-set-toast-onboard', val: '', icon: SIM_ICONS.school },
	];
}

function renderSettingsBodySectionsOnly(state: OtherPanelsState, host: SimHost): string {
	const isEn = host.locale === 'en';
	const st = state.settings;
	const q = st.searchQuery.trim().toLowerCase();

	if (q.length > 0) {
		const matches = getSearchableSettingsCatalog().filter(
			(item) =>
				item.titleZh.toLowerCase().includes(q) ||
				item.titleEn.toLowerCase().includes(q) ||
				item.secZh.toLowerCase().includes(q) ||
				item.secEn.toLowerCase().includes(q) ||
				item.keywords.toLowerCase().includes(q),
		);

		if (matches.length === 0) {
			return `<div style="padding:18px 4px;text-align:center;font-size:14.5px;color:var(--m3-on-surface-variant);">${isEn ? 'No matching settings' : '没有找到相关设置'}</div>`;
		}

		return `
			<div class="msim-set-card">
				${matches
					.map((m) =>
						renderSettingClickRow({
							icon: m.icon,
							title: isEn ? m.titleEn : m.titleZh,
							desc: isEn ? m.secEn : m.secZh,
							act: m.act,
							val: m.val,
							trailing: 'chevron',
						}),
					)
					.join('')}
			</div>
		`;
	}

	const themeMode = host.getThemeMode();
	const colorSrc = host.getThemeColorSource();
	const colorSrcLabel =
		colorSrc === 'builtin'
			? isEn
				? 'Built-in'
				: '内置'
			: colorSrc === 'system'
				? isEn
					? 'System'
					: '系统取色'
				: isEn
					? 'Custom'
					: '自定义';

	// 1. 更新管理 / Updates
	const sec1 = renderCollapsibleSettingsSection(
		's1',
		isEn ? 'Updates' : '更新管理',
		Boolean(st.collapsedSections['s1']),
		`
			${renderSettingSwitchRow({
				icon: SIM_ICONS.update,
				title: isEn ? 'Check for updates on startup' : '启动时检查更新',
				checked: st.autoCheckUpdate,
				act: 'op-set-bool',
				val: 'autoCheckUpdate',
			})}
			${renderSettingChoiceRow({
				icon: SIM_ICONS.download,
				title: isEn ? 'Auto-download updates' : '自动下载更新',
				act: 'op-set-autodl',
				selected: st.autoDownloadPolicy,
				disabled: !st.autoCheckUpdate,
				infoKey: 'autodl',
				infoOpen: Boolean(st.openInfoTips['autodl']),
				infoText: isEn
					? 'Automatically download detected updates based on network policy; prompts for confirmation otherwise'
					: '检测到更新后按网络策略自动下载，不满足条件时改为弹窗确认',
				options: [
					{ value: 'off', label: isEn ? 'Off' : '关闭' },
					{ value: 'wifi', label: isEn ? 'Wi-Fi only' : '仅 Wi-Fi' },
					{ value: 'always', label: isEn ? 'Always' : '始终' },
				],
			})}
			${renderSettingChoiceRow({
				icon: SIM_ICONS.science,
				title: isEn ? 'Update Channel' : '更新渠道',
				act: 'op-set-channel',
				selected: st.updateChannel,
				inline: true,
				options: [
					{ value: 'stable', label: isEn ? 'Stable' : '稳定版' },
					{ value: 'beta', label: isEn ? 'Beta' : '公测版' },
				],
			})}
			${renderSettingClickRow({
				icon: SIM_ICONS.restartAlt,
				title: isEn ? 'Reinitialize Resources' : '重新初始化资源',
				act: 'op-set-toast-reinit',
				trailing: 'none',
				infoKey: 'reinit',
				infoOpen: Boolean(st.openInfoTips['reinit']),
				infoText: isEn
					? 'Clear downloaded resource updates to restore bundled resources'
					: '清除已下载的资源更新，恢复内置资源',
			})}
		`,
	);

	// 2. 日志 / Logs
	const sec2 = renderCollapsibleSettingsSection(
		's2',
		isEn ? 'Logs' : '日志',
		Boolean(st.collapsedSections['s2']),
		`
			${renderSettingClickRow({
				icon: SIM_ICONS.history,
				title: isEn ? 'Task History' : '历史日志',
				act: 'op-set-toast-history',
				trailing: 'chevron',
			})}
			${renderSettingClickRow({
				icon: SIM_ICONS.errorOutline,
				title: isEn ? 'Error Logs' : '错误日志',
				act: 'op-set-toast-errlog',
				trailing: 'chevron',
			})}
			${renderSettingClickRow({
				icon: SIM_ICONS.iosShare,
				title: isEn ? 'Export Log Archive' : '导出日志压缩包',
				act: 'op-set-toast-exportlog',
				trailing: 'none',
			})}
			${renderSettingSwitchRow({
				icon: SIM_ICONS.bugReport,
				title: isEn ? 'Debug Mode' : '调试模式',
				checked: st.debugMode,
				act: 'op-set-bool',
				val: 'debugMode',
				infoKey: 'debug',
				infoOpen: Boolean(st.openInfoTips['debug']),
				infoText: isEn ? 'Record detailed log information when enabled' : '启用后记录详细日志信息',
			})}
		`,
	);

	// 3. 显示设置 / Display
	const scaleValText = st.pageScaleManual
		? String(st.pageScale)
		: isEn
			? 'Auto · 100'
			: '自动 · 100';
	const previewFontSize = ((14 * st.pageScale) / 100).toFixed(1);

	const sec3 = renderCollapsibleSettingsSection(
		's3',
		isEn ? 'Display' : '显示设置',
		Boolean(st.collapsedSections['s3']),
		`
			${renderSettingChoiceRow({
				icon: SIM_ICONS.translate,
				title: isEn ? 'Language' : '语言',
				act: 'op-set-lang',
				selected: host.locale,
				inline: true,
				options: [
					{ value: 'zh', label: '中文' },
					{ value: 'en', label: 'English' },
				],
			})}

			<div style="border-bottom:0.5px solid var(--m3-outline-variant-50);">
				<div class="msim-set-row" style="border-bottom:0;padding-bottom:6px;cursor:default;">
					<span class="msim-set-ico">${SIM_ICONS.palette}</span>
					<div class="msim-set-text">
						<span class="msim-set-title">${isEn ? 'Theme' : '主题模式'}</span>
					</div>
				</div>
				<div class="msim-theme-tiles">
					${renderMiniThemeTile('system', isEn ? 'System' : '随系统', themeMode === 'system')}
					${renderMiniThemeTile('white', isEn ? 'Light' : '白色', themeMode === 'white')}
					${renderMiniThemeTile('dark', isEn ? 'Dark' : '暗色', themeMode === 'dark')}
					${renderMiniThemeTile('pure', isEn ? 'Pure Black' : '纯黑', themeMode === 'pure')}
				</div>
			</div>

			${renderSettingClickRow({
				icon: SIM_ICONS.colorLens,
				title: isEn ? 'Theme color' : '主题色',
				desc: colorSrcLabel,
				act: 'op-set-subpage',
				val: 'themeColor',
				customTrailingHtml: `
					<div style="display:inline-flex;align-items:center;gap:8px;flex-shrink:0;">
						<span style="width:16px;height:16px;border-radius:50%;background:var(--m3-primary);border:1px solid var(--m3-outline-variant);"></span>
						<span style="color:var(--m3-on-surface-variant);display:inline-flex;">${SIM_ICONS.chevronRight}</span>
					</div>
				`,
			})}

			<div style="border-bottom:0.5px solid var(--m3-outline-variant-50);padding:10px 0 12px;display:flex;flex-direction:column;gap:8px;">
				<div style="display:flex;align-items:center;gap:13px;">
					<span class="msim-set-ico">${SIM_ICONS.formatSize}</span>
					<div style="display:flex;align-items:center;gap:2px;flex:1;">
						<span class="msim-set-title">${isEn ? 'Page Scale' : '页面缩放'}</span>
						${renderSettingQuestionBtn('scale', Boolean(st.openInfoTips['scale']))}
					</div>
					<span data-op-scale-val style="font-size:13.5px;color:var(--m3-on-surface-variant);font-variant-numeric:tabular-nums;">${escapeHtml(scaleValText)}</span>
				</div>
				${
					st.openInfoTips['scale']
						? `<div style="padding-left:34px;font-size:12.5px;color:var(--m3-on-surface-variant);">${isEn ? 'Adjust global UI scale across MaaMeow screens' : '调整应用内文字与控件的全局显示比例'}</div>`
						: ''
				}
				${
					st.pageScaleManual
						? `<div>
							<button type="button" class="msim-btn-outlined" style="width:100%;height:32px;font-size:13px;" data-act="op-set-scale-auto">
								${isEn ? 'Use recommended' : '使用推荐'}
							</button>
						</div>`
						: ''
				}
				<div style="display:flex;flex-direction:column;gap:2px;">
					${renderM3Slider({
						fieldId: 'page-scale',
						inputAct: 'opi-page-scale',
						min: 80,
						max: 110,
						step: 1,
						value: st.pageScale,
					})}
					<div style="display:flex;justify-content:space-between;font-size:11px;color:var(--m3-on-surface-variant);opacity:0.75;">
						<span>80</span><span>90</span><span>100</span><span>110</span>
					</div>
				</div>
				<div style="border-radius:12px;background:color-mix(in srgb, var(--m3-surface-variant) 52%, transparent);padding:12px 14px;">
					<span data-op-scale-preview style="font-size:${previewFontSize}px;line-height:1.45;color:var(--m3-on-surface);">
						${isEn ? "Who are you? Please support Pallas! ('- ' )" : "你是谁？请支持牛牛！('- ' )"}
					</span>
				</div>
			</div>

			${renderSettingClickRow({
				icon: SIM_ICONS.wallpaper,
				title: isEn ? 'Custom Background' : '自定义背景',
				act: 'op-set-toast-bg',
				trailing: 'chevron',
			})}
		`,
	);

	// 4. 运行环境 / Runtime Environment
	const shizukuSubRows =
		st.startupBackend === 'shizuku' && st.shizukuShortcut
			? `
				<div style="padding-left:20px;">
					${renderSettingClickRow({
						icon: SIM_ICONS.admin,
						title: isEn ? 'Custom Shizuku App' : '自选 Shizuku 应用',
						desc: isEn ? 'Using official Shizuku' : '当前使用官方 Shizuku',
						act: 'op-set-toast-shizuku-app',
						trailing: 'chevron',
					})}
					${renderSettingClickRow({
						icon: SIM_ICONS.restartAlt,
						title: isEn ? 'Restore Default Shortcut' : '恢复默认入口',
						act: 'op-set-toast-shizuku-reset',
						trailing: 'none',
					})}
				</div>
			`
			: '';

	const sec4 = renderCollapsibleSettingsSection(
		's4',
		isEn ? 'Runtime Environment' : '运行环境',
		Boolean(st.collapsedSections['s4']),
		`
			${renderSettingChoiceRow({
				icon: SIM_ICONS.admin,
				title: isEn ? 'Startup Mode' : '启动模式',
				act: 'op-set-backend',
				selected: st.startupBackend,
				inline: true,
				options: [
					{ value: 'shizuku', label: 'Shizuku' },
					{ value: 'root', label: 'Root' },
				],
			})}
			${
				st.startupBackend === 'shizuku'
					? renderSettingSwitchRow({
							icon: SIM_ICONS.rocket,
							title: isEn ? 'Enable Shortcut' : '打开快捷入口',
							checked: st.shizukuShortcut,
							act: 'op-set-bool',
							val: 'shizukuShortcut',
							infoKey: 'shizuku-sc',
							infoOpen: Boolean(st.openInfoTips['shizuku-sc']),
							infoText: isEn
								? 'Show a Shizuku launch button on Home for quick access'
								: '在首页显示 Shizuku 打开按钮，方便快速启动',
							extraBelowHtml: shizukuSubRows,
						})
					: ''
			}
			${renderSettingSwitchRow({
				icon: SIM_ICONS.factCheck,
				title: isEn ? 'Skip Shizuku Check' : '跳过 Shizuku 检查',
				checked: st.skipShizukuCheck,
				act: 'op-set-bool',
				val: 'skipShizukuCheck',
			})}
		`,
	);

	// 5. 后台运行 / Background Mode
	const sec5 = renderCollapsibleSettingsSection(
		's5',
		isEn ? 'Background Mode' : '后台运行',
		Boolean(st.collapsedSections['s5']),
		`
			${renderSettingChoiceRow({
				icon: SIM_ICONS.hq,
				title: isEn ? 'Background Resolution' : '后台分辨率',
				act: 'op-set-bgres',
				selected: st.bgResolution,
				inline: true,
				options: [
					{ value: '720p', label: '720p' },
					{ value: '1080p', label: '1080p' },
				],
			})}
			${renderSettingSwitchRow({
				icon: SIM_ICONS.fullscreen,
				title: isEn ? 'Force fullscreen in background mode' : '后台模式强制全屏模式',
				checked: st.forceFullscreen,
				act: 'op-set-bool',
				val: 'forceFullscreen',
				infoKey: 'force-fs',
				infoOpen: Boolean(st.openInfoTips['force-fs']),
				infoText: isEn
					? 'Applies to the background virtual display only. May not take effect on all devices and can cause extra issues'
					: '仅后台虚拟屏生效。效果因机型而异，不一定生效，也可能带来额外问题',
			})}
			${renderSettingSwitchRow({
				icon: SIM_ICONS.pip,
				title: isEn ? 'Auto picture-in-picture on Home' : '后台运行时自动画中画',
				checked: st.autoPipOnHome,
				act: 'op-set-bool',
				val: 'autoPipOnHome',
			})}
			${renderSettingChoiceRow({
				icon: SIM_ICONS.desktopWindows,
				title: isEn ? 'Virtual Display Mode' : '虚拟屏模式',
				act: 'op-set-vdm',
				selected: st.virtualDisplayMode,
				infoKey: 'vdm-mode',
				infoOpen: Boolean(st.openInfoTips['vdm-mode']),
				infoText: isEn
					? 'Auto tries Legacy first and upgrades to VDM if permissions are limited or an independent display group cannot be obtained. Legacy uses the classic path only. VDM requires an independent display group and never falls back.'
					: '自动优先使用 Legacy，在权限受限或无法获得独立显示组时自动升级为 VDM；Legacy 仅走旧接口；VDM 强制使用独立显示组且失败不回退',
				options: [
					{ value: 'auto', label: isEn ? 'Auto' : '自动' },
					{ value: 'legacy', label: 'Legacy' },
					{ value: 'vdm', label: isEn ? 'VDM (experimental)' : 'VDM（实验性）' },
				],
			})}
		`,
	);

	// 6. 三方服务 / Third-party services
	const penguinExtra = st.reportPenguin
		? `<div style="padding:4px 0 12px;">
				${renderOutlinedField({
					fieldId: 'penguin-id',
					value: st.penguinId,
					inputAct: 'opi-penguin-id',
					label: isEn ? 'Penguin Statistics ID' : '企鹅物流汇报 ID',
					placeholder: isEn ? 'Digits only; leave empty to let the server assign one' : '仅数字部分，可留空由服务器分配',
					numeric: true,
				})}
			</div>`
		: '';

	const sec6 = renderCollapsibleSettingsSection(
		's6',
		isEn ? 'Third-party services' : '三方服务',
		Boolean(st.collapsedSections['s6']),
		`
			${renderSettingSwitchRow({
				icon: SIM_ICONS.insights,
				title: isEn ? 'Help improve this project' : '帮助改进本项目',
				checked: st.telemetry,
				act: 'op-set-bool',
				val: 'telemetry',
			})}
			${renderSettingSwitchRow({
				icon: SIM_ICONS.cloudUpload,
				title: isEn ? 'Report to Penguin Statistics' : '上报企鹅物流',
				checked: st.reportPenguin,
				act: 'op-set-bool',
				val: 'reportPenguin',
				infoKey: 'penguin',
				infoOpen: Boolean(st.openInfoTips['penguin']),
				infoText: isEn
					? 'Upload battle drops and recruit tags to penguin-stats'
					: '战斗掉落与公招标签上传至 penguin-stats',
				extraBelowHtml: penguinExtra,
			})}
			${renderSettingClickRow({
				icon: SIM_ICONS.leaderboard,
				title: isEn ? 'Yituliu' : '一图流',
				desc: isEn
					? 'Operator data, OpenAPI token and drop reports'
					: '干员数据、OpenAPI Token 与掉落上报',
				act: 'op-set-subpage',
				val: 'yituliu',
				trailing: 'chevron',
			})}
		`,
	);

	// 7. 任务设置 / Task Settings (2 rows ONLY: Pause Trick & MAA Task Override)
	const overrideExtra = st.taskOverride
		? `
			<div style="padding-left:20px;">
				${renderSettingClickRow({
					icon: SIM_ICONS.edit,
					title: isEn ? 'Edit Config JSON' : '编辑配置 JSON',
					act: 'op-set-toggle-json',
					trailing: 'chevron',
				})}
				${
					st.taskOverrideJsonOpen
						? `<div style="padding:6px 0 10px;">
							${renderOutlinedField({
								fieldId: 'override-json',
								value: st.taskOverrideJson,
								inputAct: 'opi-override-json',
								label: 'JSON',
								placeholder: '{"Task": {}}',
							})}
						</div>`
						: ''
				}
			</div>
		`
		: '';

	const sec7 = renderCollapsibleSettingsSection(
		's7',
		isEn ? 'Task Settings' : '任务设置',
		Boolean(st.collapsedSections['s7']),
		`
			${renderSettingSwitchRow({
				icon: SIM_ICONS.pauseCircle,
				title: isEn ? 'Pause Trick' : '划火柴模式',
				checked: st.pauseTrick,
				act: 'op-set-bool',
				val: 'pauseTrick',
				infoKey: 'pause-trick',
				infoOpen: Boolean(st.openInfoTips['pause-trick']),
				infoText: isEn
					? 'Copilot only. Experimental, not recommended for now'
					: '自动战斗相关，不稳定，暂不推荐开启',
			})}
			${renderSettingSwitchRow({
				icon: SIM_ICONS.dataObject,
				title: isEn ? 'MAA Task Override' : 'MAA 任务覆盖',
				checked: st.taskOverride,
				act: 'op-set-bool',
				val: 'taskOverride',
				infoKey: 'task-override',
				infoOpen: Boolean(st.openInfoTips['task-override']),
				infoText: isEn
					? 'Do not modify unless you know what you are doing — incorrect values will break MAA'
					: '如果你不知道这是什么请不要修改，会导致 MAA 无法正常工作',
				extraBelowHtml: overrideExtra,
			})}
		`,
	);

	// 8. 数据管理 / Data Management
	const sec8 = renderCollapsibleSettingsSection(
		's8',
		isEn ? 'Data Management' : '数据管理',
		Boolean(st.collapsedSections['s8']),
		`
			${renderSettingClickRow({
				icon: SIM_ICONS.fileUpload,
				title: isEn ? 'Export Configuration' : '导出配置',
				act: 'op-set-toast-exportcfg',
				trailing: 'none',
			})}
			${renderSettingClickRow({
				icon: SIM_ICONS.fileDownload,
				title: isEn ? 'Import Configuration' : '导入配置',
				act: 'op-set-toast-importcfg',
				trailing: 'none',
			})}
		`,
	);

	// 9. 通知 / Notifications
	const sec9 = renderCollapsibleSettingsSection(
		's9',
		isEn ? 'Notifications' : '通知',
		Boolean(st.collapsedSections['s9']),
		`
			${renderSettingClickRow({
				icon: SIM_ICONS.bell,
				title: isEn ? 'Notification Settings' : '通知设置',
				act: 'op-set-subpage',
				val: 'notifications',
				trailing: 'chevron',
			})}
			${renderSettingClickRow({
				icon: SIM_ICONS.bolt,
				title: isEn ? 'Running Notification Style' : '运行通知样式',
				act: 'op-set-subpage',
				val: 'liveUpdate',
				trailing: 'chevron',
			})}
		`,
	);

	// 10. 成就 / Achievements
	const goldenRim = st.pallasTaps >= 5;
	const sec10 = renderCollapsibleSettingsSection(
		's10',
		isEn ? 'Achievements' : '成就',
		Boolean(st.collapsedSections['s10']),
		`
			<div style="padding:12px 0;display:flex;flex-direction:column;align-items:center;gap:8px;border-bottom:0.5px solid var(--m3-outline-variant-50);">
				<button
					type="button"
					data-act="op-set-pallas-medal"
					title="${isEn ? 'Tap Pallas Medal' : '点击牛牛勋章'}"
					style="width:128px;height:128px;border-radius:50%;background:color-mix(in srgb, var(--m3-surface-variant) 45%, transparent);border:1.5px solid ${goldenRim ? '#FFD700' : 'var(--m3-on-surface-variant)'};color:${goldenRim ? '#FFD700' : 'var(--m3-on-surface-variant)'};display:flex;align-items:center;justify-content:center;cursor:pointer;padding:4px;overflow:hidden;transition:border-color 180ms ease,color 180ms ease;"
				>
					${renderPallasSilhouetteSvg()}
				</button>
				${
					goldenRim
						? `<div style="display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;">
							<button type="button" class="msim-start-btn is-idle" style="flex:none;height:32px;padding:0 12px;font-size:12.5px;" data-act="op-ach-unlock-all">${isEn ? 'Unlock All Achievements' : '一键获得所有成就'}</button>
							<button type="button" class="msim-btn-outlined" style="height:32px;padding:0 12px;font-size:12.5px;" data-act="op-ach-clear-all">${isEn ? 'Delete All Achievement Records' : '删除所有成就记录'}</button>
						</div>`
						: ''
				}
			</div>
			${renderSettingClickRow({
				icon: SIM_ICONS.trophy,
				title: isEn ? 'Achievements' : '成就',
				act: 'op-set-toast-ach',
				trailing: 'chevron',
			})}
			${renderSettingSwitchRow({
				icon: SIM_ICONS.celebration,
				title: isEn ? 'Achievement Notifications' : '成就提示',
				checked: st.achievementToast,
				act: 'op-set-bool',
				val: 'achievementToast',
			})}
		`,
	);

	// 11. 关于 / About
	const sec11 = renderCollapsibleSettingsSection(
		's11',
		isEn ? 'About' : '关于',
		Boolean(st.collapsedSections['s11']),
		`
			<div style="padding:14px 0;display:flex;align-items:center;gap:16px;border-bottom:0.5px solid var(--m3-outline-variant-50);">
				<div style="width:56px;height:56px;border-radius:16px;background:#BEAAA0;overflow:hidden;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
					<img decoding="sync" src="${escapeHtml(host.assets.appIcon)}" alt="MaaMeow" style="width:100%;height:100%;object-fit:cover;" />
				</div>
				<div style="display:flex;flex-direction:column;gap:6px;">
					<strong style="font-size:17px;line-height:22px;font-weight:600;color:var(--m3-on-surface);">MaaMeow</strong>
					<span style="padding:3px 8px;border-radius:999px;background:var(--m3-primary-alpha-12);color:var(--m3-primary);font-size:11px;line-height:14px;font-weight:600;width:fit-content;">v1.9.2</span>
				</div>
			</div>
			${renderSettingClickRow({
				icon: SIM_ICONS.helpOutline,
				title: isEn ? 'FAQ' : '常见问题',
				act: 'op-set-toast-faq',
				trailing: 'external',
			})}
			${renderSettingClickRow({
				icon: SIM_ICONS.feedback,
				title: isEn ? 'Report an Issue' : '问题反馈',
				act: 'op-set-toast-feedback',
				trailing: 'external',
			})}
			${renderSettingClickRow({
				icon: SIM_ICONS.forum,
				title: isEn ? 'QQ Group' : 'QQ 群',
				act: 'op-set-toast-qq',
				trailing: 'external',
			})}
			${renderSettingClickRow({
				icon: SIM_ICONS.newReleases,
				title: isEn ? 'Changelog' : '更新日志',
				act: 'op-set-toast-changelog',
				trailing: 'chevron',
			})}
			${renderSettingClickRow({
				icon: SIM_ICONS.campaign,
				title: isEn ? 'View Announcement' : '查看公告',
				act: 'op-set-toast-ann',
				trailing: 'chevron',
			})}
			${renderSettingClickRow({
				icon: SIM_ICONS.school,
				title: isEn ? 'Getting Started' : '新手引导',
				act: 'op-set-toast-onboard',
				trailing: 'chevron',
			})}
			<a
				href="https://github.com/Aliothmoon/MAA-Meow"
				target="_blank"
				rel="noopener noreferrer"
				style="width:100%;padding:12px 0;display:flex;align-items:center;justify-content:center;gap:6px;font-size:15px;font-weight:500;color:var(--m3-on-surface);text-decoration:none;cursor:pointer;"
			>
				<span>${isEn ? '⭐ Star us if you like it' : '⭐ 喜欢就给个 Star 吧'}</span>
			</a>
		`,
	);

	return [sec1, sec2, sec3, sec4, sec5, sec6, sec7, sec8, sec9, sec10, sec11].join('');
}

function renderSettingsSubPage(state: OtherPanelsState, host: SimHost): string {
	const isEn = host.locale === 'en';
	const st = state.settings;
	const sub = st.subPage;

	if (sub === 'themeColor') {
		const src = host.getThemeColorSource();
		const seedIdx = host.getSeedIdx();
		const curMode = host.getThemeMode();
		const isDarkPreview = curMode === 'dark' || curMode === 'pure';
		const hsv = host.getCustomSeedHsv();
		const subtitleText =
			src === 'custom'
				? hsv.hex.toUpperCase()
				: src === 'system'
					? isEn
						? 'System'
						: '系统取色'
					: isEn
						? 'Built-in'
						: '内置';

		const sources: Array<{ id: 'builtin' | 'system' | 'custom'; zh: string; en: string; color: string }> = [
			{ id: 'builtin', zh: '内置', en: 'Built-in', color: '#2B6BCA' },
			{ id: 'system', zh: '系统取色', en: 'System', color: '#3F8FC0' },
			{ id: 'custom', zh: '自定义', en: 'Custom', color: hsv.hex },
		];

		const briRatio = Math.max(0, Math.min(1, (hsv.v - 0.18) / 0.82));

		return `
			<div class="msim-topbar">
				<div class="msim-topbar-left">
					<button type="button" class="msim-icon-btn" data-act="op-set-back" aria-label="Back">${SIM_ICONS.arrowBack}</button>
					<h3 class="msim-topbar-title">${isEn ? 'Theme color' : '主题色'}</h3>
				</div>
			</div>
			<div class="msim-settings-scroll msim-scroll" data-scroll-key="set-themecolor">
				<div style="border-radius:12px;background:var(--m3-bg);border:1px solid var(--m3-outline-variant);padding:12px;display:flex;flex-direction:column;gap:10px;">
					<div style="display:flex;align-items:center;gap:8px;">
						<span style="width:8px;height:8px;border-radius:50%;background:var(--m3-primary);"></span>
						<strong style="font-size:13px;font-weight:600;color:var(--m3-on-bg);">MaaMeow</strong>
						<span data-tc-hex-out style="font-size:11.5px;color:var(--m3-on-surface-variant);${src === 'custom' ? 'font-family:ui-monospace,Consolas,monospace;' : ''}">${escapeHtml(subtitleText)}</span>
						<span style="flex:1;"></span>
						<button
							type="button"
							data-act="op-tc-toggle-preview-mode"
							style="width:28px;height:28px;border-radius:50%;border:0;background:var(--m3-surface-high);color:var(--m3-on-surface);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;"
						>${isDarkPreview ? SIM_ICONS.lightMode : SIM_ICONS.darkMode}</button>
					</div>
					<div style="border-radius:10px;background:var(--m3-surface);padding:9px 10px;display:flex;align-items:center;gap:10px;">
						<span style="width:28px;height:28px;border-radius:8px;background:var(--m3-primary-container);color:var(--m3-on-primary-container);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${SIM_ICONS.colorLens.replace('width="21" height="21"', 'width="16" height="16"')}</span>
						<div style="flex:1;display:flex;flex-direction:column;gap:5px;">
							<span style="width:55%;height:6px;border-radius:3px;background:var(--m3-on-surface);opacity:0.85;"></span>
							<span style="width:82%;height:4.5px;border-radius:2.5px;background:var(--m3-on-surface-variant);opacity:0.5;"></span>
						</div>
						<span style="width:34px;height:20px;border-radius:10px;background:var(--m3-primary);padding:3px;display:inline-flex;justify-content:flex-end;align-items:center;">
							<span style="width:14px;height:14px;border-radius:50%;background:var(--m3-on-primary);"></span>
						</span>
					</div>
					<div style="display:flex;align-items:center;gap:8px;height:26px;">
						<span style="height:26px;border-radius:10px;background:var(--m3-primary);color:var(--m3-on-primary);padding:0 11px;display:inline-flex;align-items:center;gap:5px;">
							${SIM_ICONS.checkFill}
							<span style="width:24px;height:4.5px;border-radius:2.5px;background:currentColor;"></span>
						</span>
						<span style="height:26px;border-radius:999px;background:var(--m3-secondary-container);padding:0 12px;display:inline-flex;align-items:center;">
							<span style="width:26px;height:4.5px;border-radius:2.5px;background:var(--m3-on-secondary-container);opacity:0.85;"></span>
						</span>
						<span style="height:26px;border-radius:999px;background:var(--m3-tertiary-container);padding:0 10px;display:inline-flex;align-items:center;gap:5px;">
							<span style="width:8px;height:8px;border-radius:50%;background:var(--m3-tertiary);"></span>
							<span style="width:16px;height:4.5px;border-radius:2.5px;background:var(--m3-on-tertiary-container);opacity:0.85;"></span>
						</span>
					</div>
				</div>

				<div class="msim-set-card" style="padding:10px;">
					<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
						${sources
							.map((item) => {
								const sel = src === item.id;
								const swatchHtml =
									item.id === 'custom'
										? `<span style="width:24px;height:24px;border-radius:50%;padding:2.5px;background:conic-gradient(#ff4d4d,#ffa64d,#ffff4d,#4dff4d,#4dffff,#4d4dff,#ff4dff,#ff4d4d);display:inline-flex;align-items:center;justify-content:center;">
											<span data-tc-custom-dot style="width:19px;height:19px;border-radius:50%;background:${item.color};display:inline-flex;align-items:center;justify-content:center;color:#fff;">${sel ? SIM_ICONS.checkFill : ''}</span>
										</span>`
										: `<span style="width:24px;height:24px;border-radius:50%;background:${item.color};border:1px solid var(--m3-outline-variant);display:inline-flex;align-items:center;justify-content:center;color:#fff;">${sel ? SIM_ICONS.checkFill : ''}</span>`;
								return `
									<button
										type="button"
										data-act="op-tc-source"
										data-val="${item.id}"
										style="border-radius:10px;border:${sel ? '1.5px solid var(--m3-primary)' : '1px solid var(--m3-outline-variant)'};background:${sel ? 'color-mix(in srgb, var(--m3-primary-container) 65%, transparent)' : 'var(--m3-surface-container)'};color:${sel ? 'var(--m3-on-primary-container)' : 'var(--m3-on-surface)'};padding:10px 6px;display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;"
									>
										${swatchHtml}
										<span style="font-size:12px;font-weight:${sel ? '600' : '400'};">${escapeHtml(isEn ? item.en : item.zh)}</span>
									</button>
								`;
							})
							.join('')}
					</div>
				</div>

				${
					src === 'system'
						? `<div style="font-size:12.5px;color:var(--m3-on-surface-variant);padding:2px 4px;">${isEn ? 'Follows your system wallpaper colors (Material You)' : '跟随系统壁纸动态取色（Material You）'}</div>`
						: ''
				}

				${
					src === 'custom'
						? `<div class="msim-set-card" style="padding:14px;display:flex;flex-direction:column;align-items:center;gap:14px;">
							<canvas data-tc-wheel width="448" height="448" style="width:224px;height:224px;touch-action:none;cursor:crosshair;display:block;"></canvas>
							<div style="width:100%;display:flex;align-items:center;gap:10px;">
								<span style="color:var(--m3-on-surface-variant);display:inline-flex;">${SIM_ICONS.lightMode}</span>
								<div data-tc-bri-bar style="position:relative;flex:1;height:32px;display:flex;align-items:center;cursor:pointer;touch-action:none;">
									<div data-tc-bri-track style="width:100%;height:12px;border-radius:999px;border:0.5px solid var(--m3-outline-variant);background:linear-gradient(90deg, #111, ${hsv.hex});"></div>
									<span data-tc-bri-thumb style="position:absolute;left:calc(${(briRatio * 100).toFixed(2)}% - ${(briRatio * 22).toFixed(2)}px);width:22px;height:22px;border-radius:50%;background:#ffffff;border:0.5px solid rgba(0,0,0,0.18);box-shadow:0 1px 4px rgba(0,0,0,0.25);padding:2.5px;display:inline-flex;align-items:center;justify-content:center;pointer-events:none;">
										<span data-tc-bri-core style="width:100%;height:100%;border-radius:50%;background:${hsv.hex};"></span>
									</span>
								</div>
								<span data-tc-bri-out style="width:34px;text-align:right;font-size:11.5px;font-family:ui-monospace,Consolas,monospace;color:var(--m3-on-surface-variant);">${Math.round(hsv.v * 100)}%</span>
							</div>
							<div style="width:100%;border-top:0.5px solid var(--m3-outline-variant-50);"></div>
							<div style="width:100%;display:grid;grid-template-columns:repeat(5,1fr);gap:10px;justify-items:center;">
								${THEME_SEEDS.map((seed, idx) => {
									const active = hsv.hex.toUpperCase() === seed.seed.toUpperCase() || (idx === seedIdx && hsv.hex.toUpperCase() === seed.seed.toUpperCase());
									return `<button
										type="button"
										data-act="op-tc-seed"
										data-val="${idx}"
										aria-label="${escapeHtml(seed.id)}"
										style="width:38px;height:38px;border-radius:50%;border:${active ? `2px solid ${seed.seed}` : '0'};padding:${active ? '3px' : '3px'};background:transparent;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;"
									>
										<span style="width:100%;height:100%;border-radius:50%;background:${seed.seed};border:1px solid var(--m3-outline-variant);display:inline-flex;align-items:center;justify-content:center;color:#ffffff;">${active ? SIM_ICONS.checkFill : ''}</span>
									</button>`;
								}).join('')}
							</div>
						</div>`
						: ''
				}
			</div>
		`;
	}

	if (sub === 'notifications') {
		const liveStyle = host.getLiveStyle();
		const backendDesc =
			liveStyle === 'island'
				? isEn
					? 'HyperOS Dynamic Island'
					: '小米超级岛 (HyperOS)'
				: liveStyle === 'aosp'
					? isEn
						? 'Android 16 Live Updates'
						: 'Android 16 实时更新'
					: isEn
						? 'Standard notification shade'
						: '标准系统通知栏';

		return `
			<div class="msim-topbar">
				<div class="msim-topbar-left">
					<button type="button" class="msim-icon-btn" data-act="op-set-back" aria-label="Back">${SIM_ICONS.arrowBack}</button>
					<h3 class="msim-topbar-title">${isEn ? 'Notifications' : '通知设置'}</h3>
				</div>
			</div>
			<div class="msim-settings-scroll msim-scroll" data-scroll-key="set-notifs">
				<div>
					<div class="msim-sec-head">${isEn ? 'Running notifications' : '运行通知'}</div>
					<div class="msim-set-card" style="padding:12px 14px;gap:10px;">
						<div style="display:flex;flex-direction:column;gap:2px;">
							<span class="msim-set-title">${isEn ? 'Presentation' : '展示方式'}</span>
							<span class="msim-set-desc">${escapeHtml(backendDesc)}</span>
						</div>
						<div class="msim-chip-flow">
							<button type="button" class="msim-chip" style="border-radius:8px;" data-selected="${liveStyle === 'island'}" data-act="op-notif-style" data-val="island">${isEn ? 'Dynamic Island' : '超级岛'}</button>
							<button type="button" class="msim-chip" style="border-radius:8px;" data-selected="${liveStyle === 'aosp'}" data-act="op-notif-style" data-val="aosp">${isEn ? 'Live Updates' : '实时更新'}</button>
							<button type="button" class="msim-chip" style="border-radius:8px;" data-selected="${liveStyle === 'plain'}" data-act="op-notif-style" data-val="plain">${isEn ? 'Notification shade' : '标准通知栏'}</button>
						</div>
						${
							liveStyle === 'island'
								? `<div class="msim-variant-banner is-muted">${
										isEn
											? 'Dynamic Island is experimental; if it does not display correctly, switch to another option. Xiaomi push networking is briefly restricted while it is active'
											: '超级岛为实验性方案，如无法正常显示请切换到其他方式；运行期间会临时限制小米推送联网'
									}</div>`
								: ''
						}
						<button type="button" class="msim-btn-filled" style="border-radius:10px;width:fit-content;" data-act="op-notif-live-test">
							${isEn ? 'Send live test' : '发送实况测试'}
						</button>
					</div>
				</div>

				<div>
					<div class="msim-sec-head">${isEn ? 'Internal notifications' : '内部通知'}</div>
					<div class="msim-set-card">
						${renderSettingSwitchRow({
							icon: SIM_ICONS.bell,
							title: isEn ? 'Enable notifications' : '通知提醒',
							checked: st.internalNotifEnable,
							act: 'op-set-bool',
							val: 'internalNotifEnable',
						})}
						${renderSettingSwitchRow({
							icon: SIM_ICONS.campaign,
							title: isEn ? 'Pop-up alerts' : '弹出提示',
							checked: st.internalNotifPopup,
							act: 'op-set-bool',
							val: 'internalNotifPopup',
						})}
						${renderSettingClickRow({
							icon: SIM_ICONS.bolt,
							title: isEn ? 'Send test notification' : '发送测试通知',
							act: 'op-notif-internal-test',
							trailing: 'none',
						})}
					</div>
				</div>

				<div>
					<div class="msim-sec-head">${isEn ? 'External notifications' : '外部通知'}</div>
					<div class="msim-set-card">
						${renderSettingSwitchRow({
							icon: SIM_ICONS.bell,
							title: isEn ? 'Send notification when complete' : '任务完成时通知',
							checked: st.extOnComplete,
							act: 'op-set-bool',
							val: 'extOnComplete',
						})}
						${renderSettingSwitchRow({
							icon: SIM_ICONS.errorOutline,
							title: isEn ? 'Send notification when task fails' : '任务出错时通知',
							checked: st.extOnError,
							act: 'op-set-bool',
							val: 'extOnError',
						})}
						${renderSettingSwitchRow({
							icon: SIM_ICONS.warning,
							title: isEn ? 'Send notification when service dies' : '服务异常终止时通知',
							checked: st.extOnServiceDied,
							act: 'op-set-bool',
							val: 'extOnServiceDied',
						})}
						${renderSettingSwitchRow({
							icon: SIM_ICONS.list,
							title: isEn ? 'Include log details' : '附带日志详情',
							checked: st.extIncludeLogs,
							act: 'op-set-bool',
							val: 'extIncludeLogs',
						})}
						${renderSettingSwitchRow({
							icon: SIM_ICONS.screenshot,
							title: isEn ? 'Attach screenshot to completion notice' : '完成通知附带截图',
							desc: isEn
								? 'Captures the game screen when tasks finish. Only Telegram, Discord, SMTP and KOOK support images'
								: '截取任务结束时的游戏画面，仅 Telegram、Discord、SMTP、KOOK 支持',
							checked: st.extAttachScreenshot,
							act: 'op-set-bool',
							val: 'extAttachScreenshot',
						})}
					</div>
				</div>

				<div>
					<div class="msim-sec-head">${isEn ? 'Channels' : '通知渠道'}</div>
					<div style="display:flex;flex-direction:column;gap:8px;">
						${NOTIFICATION_CHANNELS.map((ch) => {
							const on = Boolean(st.channelsEnabled[ch.id]);
							return `
								<div class="msim-set-card">
									<div class="msim-set-row" style="border-bottom:0;" data-act="op-notif-channel" data-val="${ch.id}">
										<div class="msim-set-text">
											<span class="msim-set-title">${escapeHtml(isEn ? ch.en : ch.zh)}</span>
										</div>
										${renderSwitch(on, 'op-notif-channel', ch.id)}
									</div>
								</div>
							`;
						}).join('')}
					</div>
				</div>
			</div>
		`;
	}

	if (sub === 'liveUpdate') {
		const isAosp = host.getLiveStyle() === 'aosp';
		const barColors: Array<{ id: OtherPanelsState['settings']['liveBarColor']; zh: string; en: string; dot: string }> = [
			{ id: 'semantic', zh: '默认（状态语义色）', en: 'Default (semantic)', dot: '#3482ff' },
			{ id: 'blue', zh: '蓝色', en: 'Blue', dot: '#2B6BCA' },
			{ id: 'green', zh: '绿色', en: 'Green', dot: '#3B8F4A' },
			{ id: 'teal', zh: '青色', en: 'Teal', dot: '#14897D' },
			{ id: 'orange', zh: '橙色', en: 'Orange', dot: '#E07A1F' },
			{ id: 'pink', zh: '粉色', en: 'Pink', dot: '#B4387A' },
			{ id: 'purple', zh: '紫色', en: 'Purple', dot: '#6750A4' },
			{ id: 'custom', zh: '自定义', en: 'Custom', dot: '#C9A227' },
		];
		const statusIcons: Array<{ id: OtherPanelsState['settings']['liveStatusIcon']; zh: string; en: string }> = [
			{ id: 'orundum', zh: '合成玉', en: 'Orundum' },
			{ id: 'maa', zh: 'MAA 图标', en: 'MAA logo' },
			{ id: 'dot', zh: '圆点', en: 'Dot' },
			{ id: 'custom', zh: '自定义图片', en: 'Custom image' },
		];

		return `
			<div class="msim-topbar">
				<div class="msim-topbar-left">
					<button type="button" class="msim-icon-btn" data-act="op-set-back" aria-label="Back">${SIM_ICONS.arrowBack}</button>
					<h3 class="msim-topbar-title">${isEn ? 'Running Notification Style' : '运行通知样式'}</h3>
				</div>
			</div>
			<div class="msim-settings-scroll msim-scroll" data-scroll-key="set-liveupdate">
				<div>
					<div class="msim-sec-head">
						${isAosp ? (isEn ? 'Status bar content' : '状态栏显示内容') : isEn ? 'Dynamic Island content' : '超级岛显示内容'}
					</div>
					<div class="msim-set-card" style="padding:12px 14px;">
						${renderSelectableChipGroup({
							selected: st.islandContent,
							act: 'op-lu-content',
							options: [
								{ value: 'task_prog', label: isEn ? 'Task + progress' : '任务名 + 进度' },
								{ value: 'task_only', label: isEn ? 'Task only' : '仅任务名' },
								{ value: 'prog_only', label: isEn ? 'Progress only' : '仅进度' },
								{ value: 'latest_log', label: isEn ? 'Latest log' : '最新日志' },
								{ value: 'none', label: isEn ? 'None' : '不显示' },
							],
						})}
					</div>
				</div>

				<div>
					<div class="msim-sec-head">${isEn ? 'Progress bar color' : '进度条颜色'}</div>
					<div class="msim-set-card" style="padding:12px 14px;">
						<div style="display:flex;flex-wrap:wrap;gap:6px;">
							${barColors
								.map((c) => {
									const sel = st.liveBarColor === c.id;
									return `
										<button
											type="button"
											data-act="op-lu-color"
											data-val="${c.id}"
											style="height:32px;padding:0 11px;border-radius:12px;border:0;background:${sel ? 'var(--m3-primary-container)' : 'color-mix(in srgb, var(--m3-surface-variant) 55%, transparent)'};color:${sel ? 'var(--m3-on-primary-container)' : 'var(--m3-on-surface)'};font-size:12.5px;font-weight:${sel ? '600' : '400'};display:inline-flex;align-items:center;gap:6px;cursor:pointer;"
										>
											<span style="width:9px;height:9px;border-radius:50%;background:${c.dot};"></span>
											<span>${escapeHtml(isEn ? c.en : c.zh)}</span>
										</button>
									`;
								})
								.join('')}
						</div>
					</div>
				</div>

				<div>
					<div class="msim-sec-head">${isEn ? 'Status bar icon' : '状态栏显示图标'}</div>
					<div class="msim-set-card" style="padding:12px 14px;">
						<div style="display:flex;flex-wrap:wrap;gap:6px;">
							${statusIcons
								.map((ic) => {
									const sel = st.liveStatusIcon === ic.id;
									return `
										<button
											type="button"
											data-act="op-lu-icon"
											data-val="${ic.id}"
											style="height:32px;padding:0 11px;border-radius:12px;border:0;background:${sel ? 'var(--m3-primary-container)' : 'color-mix(in srgb, var(--m3-surface-variant) 55%, transparent)'};color:${sel ? 'var(--m3-on-primary-container)' : 'var(--m3-on-surface)'};font-size:12.5px;font-weight:${sel ? '600' : '400'};cursor:pointer;"
										>
											${escapeHtml(isEn ? ic.en : ic.zh)}
										</button>
									`;
								})
								.join('')}
						</div>
					</div>
				</div>
			</div>
		`;
	}

	// sub === 'yituliu'
	return `
		<div class="msim-topbar">
			<div class="msim-topbar-left">
				<button type="button" class="msim-icon-btn" data-act="op-set-back" aria-label="Back">${SIM_ICONS.arrowBack}</button>
				<h3 class="msim-topbar-title">${isEn ? 'Yituliu' : '一图流'}</h3>
			</div>
		</div>
		<div class="msim-settings-scroll msim-scroll" data-scroll-key="set-yituliu">
			<div>
				<div class="msim-sec-head">${isEn ? 'Operator data' : '干员数据'}</div>
				<div class="msim-set-card">
					${renderSettingSwitchRow({
						icon: SIM_ICONS.folder,
						title: isEn ? 'Fetch operator data from Yituliu' : '干员识别从一图流获取',
						checked: st.yituliuFetchOper,
						act: 'op-set-bool',
						val: 'yituliuFetchOper',
					})}
					${renderSettingSwitchRow({
						icon: SIM_ICONS.factCheck,
						title: isEn ? 'Use Yituliu data to assist formation' : '使用一图流数据辅助编队',
						checked: st.yituliuAssistSquad,
						act: 'op-set-bool',
						val: 'yituliuAssistSquad',
					})}
				</div>
			</div>

			<div>
				<div class="msim-sec-head">${isEn ? 'OpenAPI token' : 'OpenAPI Token'}</div>
				<div class="msim-set-card">
					${renderSettingSwitchRow({
						icon: SIM_ICONS.admin,
						title: isEn ? 'Set token per configuration' : '按配置分别设置 Token',
						checked: st.yituliuPerProfileToken,
						act: 'op-set-bool',
						val: 'yituliuPerProfileToken',
					})}
					<div style="padding:10px 0;border-bottom:0.5px solid var(--m3-outline-variant-50);display:flex;flex-direction:column;gap:8px;">
						<div style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;" data-act="op-ytl-toggle-token">
							<span class="msim-set-title">OpenAPI Token</span>
							<div style="display:inline-flex;align-items:center;gap:6px;color:var(--m3-on-surface-variant);font-size:12.5px;">
								<span>${st.yituliuToken.trim() ? (isEn ? 'Saved' : '已填写') : isEn ? 'Not set' : '未填写'}</span>
								${st.yituliuTokenExpanded ? SIM_ICONS.chevronUp : SIM_ICONS.chevronDown}
							</div>
						</div>
						${
							st.yituliuTokenExpanded
								? `<div style="display:flex;align-items:center;gap:6px;">
									<div style="flex:1;">
										${renderOutlinedField({
											fieldId: 'ytl-token',
											value: st.yituliuToken,
											inputAct: 'opi-yituliu-token',
											placeholder: isEn ? 'Paste Yituliu OpenAPI Token' : '粘贴一图流 OpenAPI Token',
										})}
									</div>
									<button type="button" class="msim-text-btn" data-act="op-ytl-verify">${isEn ? 'Verify' : '验证'}</button>
								</div>`
								: ''
						}
					</div>
					${renderSettingClickRow({
						icon: SIM_ICONS.openInNew,
						title: isEn ? 'Get token' : '获取 Token',
						desc: isEn
							? 'Generated in your Yituliu account; read-only is enough'
							: '一图流个人中心生成，建议只给读取权限',
						act: 'op-ytl-get-token',
						trailing: 'external',
					})}
				</div>
			</div>

			<div>
				<div class="msim-sec-head">${isEn ? 'Data reporting' : '数据上报'}</div>
				<div class="msim-set-card">
					${renderSettingSwitchRow({
						icon: SIM_ICONS.leaderboard,
						title: isEn ? 'Report to Yituliu' : '上报一图流',
						checked: st.yituliuReportDrops,
						act: 'op-set-bool',
						val: 'yituliuReportDrops',
						infoKey: 'ytl-report',
						infoOpen: Boolean(st.openInfoTips['ytl-report']),
						infoText: isEn
							? 'Upload drops and recruit results to Yituliu'
							: '掉落与公招结果上传至一图流',
					})}
				</div>
			</div>
		</div>
	`;
}

export function renderSettingsPanel(state: OtherPanelsState, host: SimHost): string {
	if (state.settings.subPage !== null) {
		return renderSettingsSubPage(state, host);
	}

	const isEn = host.locale === 'en';
	const q = state.settings.searchQuery;

	return `
		<div class="msim-topbar">
			<h3 class="msim-topbar-title">${isEn ? 'Settings' : '设置'}</h3>
		</div>
		<div class="msim-settings-scroll msim-scroll" data-scroll-key="settings">
			<div class="msim-cs-input-wrap" style="height:48px;flex:none;background:transparent;padding:0 12px;">
				<input
					type="text"
					class="msim-cs-input"
					style="font-size:15px;"
					data-field-id="settings-search"
					data-input-act="opi-settings-search"
					value="${escapeHtml(q)}"
					placeholder="${isEn ? 'Search settings' : '搜索设置'}"
				/>
				<span data-op-settings-search-trail style="display:inline-flex;align-items:center;">
					${
						q.length > 0
							? `<button type="button" class="msim-tf-icon-btn" data-act="op-set-clear-search" aria-label="${isEn ? 'Clear search' : '清空搜索'}">${SIM_ICONS.close}</button>`
							: `<span style="color:var(--m3-on-surface-variant);display:inline-flex;">${SIM_ICONS.search}</span>`
					}
				</span>
			</div>
			<div data-op-settings-body style="display:flex;flex-direction:column;gap:18px;">
				${renderSettingsBodySectionsOnly(state, host)}
			</div>
		</div>
	`;
}

/* ============================================================================
 * 9. ACTION & INPUT DISPATCHERS
 * ========================================================================== */

function addCopilotJobToList(state: OtherPanelsState, item: CopilotItemSpec): void {
	state.autoBattle.jobList.push({
		uid: `job-${Date.now()}-${state.autoBattle.jobList.length + 1}`,
		id: item.id,
		name: item.stage,
		checked: true,
		difficulty: 'normal',
	});
}

export function handleOtherPanelsAction(
	act: string,
	val: string,
	_el: HTMLElement,
	state: OtherPanelsState,
	host: SimHost,
): boolean {
	if (!act.startsWith('op-')) return false;

	switch (act) {
		// Toolbox Sub-Tabs & MiniGame
		case 'op-tb-tab':
			state.toolboxTab = val as ToolboxSubTab;
			host.requestRender();
			return true;
		case 'op-mg-select':
			state.miniGame.selectedTask = val;
			host.requestRender();
			return true;
		case 'op-mg-shop-bl':
			state.miniGame.shopBlacklist[val] = !state.miniGame.shopBlacklist[val];
			host.requestRender();
			return true;
		case 'op-mg-normal-token':
			state.miniGame.useNormalToken = !state.miniGame.useNormalToken;
			host.requestRender();
			return true;
		case 'op-mg-ending':
			state.miniGame.secretFrontEnding = val as OtherPanelsState['miniGame']['secretFrontEnding'];
			host.requestRender();
			return true;
		case 'op-mg-event':
			state.miniGame.secretFrontEvent = val;
			host.requestRender();
			return true;
		case 'op-ra-theme': {
			const nextTheme = val as OtherPanelsState['miniGame']['raTheme'];
			state.miniGame.raTheme = nextTheme;
			if (nextTheme === 'RelaunchAnchor') {
				state.miniGame.raMode = 16;
				state.miniGame.raClearStore = false;
			} else {
				state.miniGame.raMode = 0;
			}
			host.requestRender();
			return true;
		}
		case 'op-ra-mode':
			state.miniGame.raMode = Number(val) as OtherPanelsState['miniGame']['raMode'];
			host.requestRender();
			return true;
		case 'op-ra-inc':
			state.miniGame.raIncrementMode = Number(val) as 0 | 1;
			host.requestRender();
			return true;
		case 'op-ra-clear-store':
			state.miniGame.raClearStore = !state.miniGame.raClearStore;
			host.requestRender();
			return true;
		case 'op-sp-mode':
			state.miniGame.spMode = val as 'badge' | 'score';
			host.requestRender();
			return true;
		case 'op-sp-target':
			state.miniGame.spTarget = Number(val) as 3 | 6;
			host.requestRender();
			return true;

		// Recruit Calc
		case 'op-rec-autotime':
			state.recruit.autoSetTime = !state.recruit.autoSetTime;
			host.requestRender();
			return true;
		case 'op-rec-star':
			if (val === '3') state.recruit.choose3 = !state.recruit.choose3;
			else if (val === '4') state.recruit.choose4 = !state.recruit.choose4;
			else if (val === '5') state.recruit.choose5 = !state.recruit.choose5;
			else if (val === '6') state.recruit.choose6 = !state.recruit.choose6;
			host.requestRender();
			return true;
		case 'op-rec-reset':
			state.recruit.synced = false;
			host.requestRender();
			return true;

		// Depot Recognition
		case 'op-depot-reset':
			state.depot.synced = false;
			state.depot.searchQuery = '';
			host.requestRender();
			return true;
		case 'op-depot-delta':
			state.depot.onlyChanged = !state.depot.onlyChanged;
			host.requestRender();
			return true;
		case 'op-depot-cat':
			state.depot.category = val as OtherPanelsState['depot']['category'];
			host.requestRender();
			return true;
		case 'op-depot-copy':
			if (val === 'penguin') {
				host.showToast('已复制企鹅物流刷图规划格式', 'Penguin Stats planner format copied');
			} else {
				host.showToast('已复制明日方舟工具箱格式', 'Arknights Toolbox format copied');
			}
			return true;
		case 'op-depot-export':
			host.showToast('已导出仓库数据文件', 'Depot data file exported');
			return true;

		// Operator Box
		case 'op-ob-tab':
			state.operBox.tab = val as 'owned' | 'unowned';
			state.operBox.selectedOperId = null;
			host.requestRender();
			return true;
		case 'op-ob-copy':
			host.showToast('已复制干员数据', 'Operator data copied');
			return true;
		case 'op-ob-toggle-export':
			state.operBox.exportOpen = !state.operBox.exportOpen;
			host.requestRender();
			return true;
		case 'op-ob-export-fmt':
			state.operBox.exportOpen = false;
			host.showToast(`已导出 ${val} 文件`, `Exported ${val} file`);
			host.requestRender();
			return true;
		case 'op-ob-reset':
			state.operBox.synced = false;
			state.operBox.selectedOperId = null;
			host.requestRender();
			return true;
		case 'op-ob-rarity': {
			const r = Number(val) as 6 | 5;
			state.operBox.rarityFilter = state.operBox.rarityFilter === r ? 0 : r;
			host.requestRender();
			return true;
		}
		case 'op-ob-class':
			state.operBox.classFilter = val;
			host.requestRender();
			return true;
		case 'op-ob-select':
			state.operBox.selectedOperId = state.operBox.selectedOperId === val ? null : val;
			host.requestRender();
			return true;

		// Gacha
		case 'op-gacha-accept':
			state.gacha.disclaimerAccepted = true;
			host.requestRender();
			return true;
		case 'op-gacha-next-quote':
			state.gacha.quoteIdx = (state.gacha.quoteIdx + 1) % GACHA_RUNNING_TIPS.length;
			host.requestRender();
			return true;
		case 'op-gacha-clear':
			state.gacha.pulls = [];
			host.requestRender();
			return true;

		// Copilot Search Sheet
		case 'op-cs-close':
			if (state.autoBattle.loadedId) {
				const cur = COPILOT_ITEMS.find((c) => c.id === state.autoBattle.loadedId) || COPILOT_ITEMS[1];
				host.setAutoBattleCode(state.autoBattle.code || `maa://${cur.id}`, state.autoBattle.loadedTitleZh, state.autoBattle.loadedTitleEn);
			} else {
				host.setAutoBattleCode(state.autoBattle.code, state.autoBattle.loadedTitleZh, state.autoBattle.loadedTitleEn);
			}
			return true;
		case 'op-cs-tab':
			state.copilotSearch.sortTab = val as 'hot' | 'new';
			host.requestRender();
			return true;
		case 'op-cs-clear':
			state.copilotSearch.query = '';
			host.requestRender();
			return true;
		case 'op-cs-submit':
			host.requestRender();
			return true;
		case 'op-cs-e2':
			state.copilotSearch.filterE2 = !state.copilotSearch.filterE2;
			host.requestRender();
			return true;
		case 'op-cs-mod':
			state.copilotSearch.filterMod = !state.copilotSearch.filterMod;
			host.requestRender();
			return true;
		case 'op-cs-use': {
			const picked = COPILOT_ITEMS.find((c) => c.id === val) || COPILOT_ITEMS[1];
			const code = `maa://${picked.id}`;
			state.autoBattle.code = code;
			state.autoBattle.loadedId = picked.id;
			state.autoBattle.loadedTitleZh = picked.titleZh;
			state.autoBattle.loadedTitleEn = picked.titleEn;
			state.autoBattle.loadedStage = picked.stage;
			state.autoBattle.loadedLocal = false;
			if (state.autoBattle.multiJobMode && (state.autoBattle.stageTabIndex === 0 || state.autoBattle.stageTabIndex === 2)) {
				addCopilotJobToList(state, picked);
			}
			host.setAutoBattleCode(code, picked.titleZh, picked.titleEn);
			return true;
		}

		// AutoBattle Main Panel
		case 'op-ab-toggle-tabs':
			state.autoBattle.stageCatExpanded = !state.autoBattle.stageCatExpanded;
			host.requestRender();
			return true;
		case 'op-ab-tab':
			state.autoBattle.stageTabIndex = Number(val) as 0 | 1 | 2 | 3;
			state.autoBattle.stageCatExpanded = false;
			host.requestRender();
			return true;
		case 'op-ab-paste': {
			const sample = COPILOT_ITEMS[2] || COPILOT_ITEMS[0];
			state.autoBattle.code = `maa://${sample.id}`;
			state.autoBattle.loadedId = sample.id;
			state.autoBattle.loadedTitleZh = sample.titleZh;
			state.autoBattle.loadedTitleEn = sample.titleEn;
			state.autoBattle.loadedStage = sample.stage;
			state.autoBattle.loadedLocal = false;
			if (state.autoBattle.multiJobMode && (state.autoBattle.stageTabIndex === 0 || state.autoBattle.stageTabIndex === 2)) {
				addCopilotJobToList(state, sample);
			}
			host.showToast(`作业加载成功: ${sample.stage}`, `Copilot loaded: ${sample.stage}`);
			host.requestRender();
			return true;
		}
		case 'op-ab-load': {
			const digits = state.autoBattle.code.replace(/\D+/g, '');
			const matched = COPILOT_ITEMS.find((c) => c.id === digits) || COPILOT_ITEMS[1];
			state.autoBattle.code = state.autoBattle.code.trim() || `maa://${matched.id}`;
			state.autoBattle.loadedId = matched.id;
			state.autoBattle.loadedTitleZh = matched.titleZh;
			state.autoBattle.loadedTitleEn = matched.titleEn;
			state.autoBattle.loadedStage = matched.stage;
			state.autoBattle.loadedLocal = false;
			if (state.autoBattle.multiJobMode && (state.autoBattle.stageTabIndex === 0 || state.autoBattle.stageTabIndex === 2)) {
				addCopilotJobToList(state, matched);
			}
			host.showToast(`作业加载成功: ${matched.stage}`, `Copilot loaded: ${matched.stage}`);
			host.requestRender();
			return true;
		}
		case 'op-ab-local': {
			state.autoBattle.loadedId = null;
			state.autoBattle.loadedTitleZh = '1-7 固源岩 低配高信赖稳定代理.json';
			state.autoBattle.loadedTitleEn = '1-7 Orirock High-Trust Auto.json';
			state.autoBattle.loadedStage = '1-7';
			state.autoBattle.loadedLocal = true;
			if (state.autoBattle.multiJobMode && (state.autoBattle.stageTabIndex === 0 || state.autoBattle.stageTabIndex === 2)) {
				state.autoBattle.jobList.push({
					uid: `job-${Date.now()}`,
					id: 'local-1-7',
					name: '1-7',
					checked: true,
					difficulty: 'normal',
				});
			}
			host.showToast('已导入本地作业: 1-7', 'Loaded local copilot: 1-7');
			host.requestRender();
			return true;
		}
		case 'op-ab-open-search':
			host.openCopilotSearch();
			return true;
		case 'op-ab-toggle-detail':
			state.autoBattle.detailExpanded = !state.autoBattle.detailExpanded;
			host.requestRender();
			return true;
		case 'op-ab-toggle-autosquad':
			state.autoBattle.autoSquad = !state.autoBattle.autoSquad;
			host.requestRender();
			return true;
		case 'op-ab-toggle-formation':
			state.autoBattle.useFormation = !state.autoBattle.useFormation;
			host.requestRender();
			return true;
		case 'op-ab-formation-idx':
			state.autoBattle.formationIndex = Number(val) as 1 | 2 | 3 | 4;
			host.requestRender();
			return true;
		case 'op-ab-toggle-ignore':
			state.autoBattle.ignoreRequirements = !state.autoBattle.ignoreRequirements;
			host.requestRender();
			return true;
		case 'op-ab-toggle-support':
			state.autoBattle.useSupportUnit = !state.autoBattle.useSupportUnit;
			host.requestRender();
			return true;
		case 'op-ab-support-mode':
			state.autoBattle.supportMode = Number(val) as 1 | 3;
			host.requestRender();
			return true;
		case 'op-ab-toggle-trust':
			state.autoBattle.addLowTrust = !state.autoBattle.addLowTrust;
			host.requestRender();
			return true;
		case 'op-ab-toggle-useradd':
			state.autoBattle.addUserAdditional = !state.autoBattle.addUserAdditional;
			host.requestRender();
			return true;
		case 'op-ab-user-skill': {
			const [id, sk] = val.split(':');
			const row = state.autoBattle.userAdditionalList.find((u) => u.id === id);
			if (row) row.skill = Number(sk) as 0 | 1 | 2 | 3;
			host.requestRender();
			return true;
		}
		case 'op-ab-user-del':
			state.autoBattle.userAdditionalList = state.autoBattle.userAdditionalList.filter((u) => u.id !== val);
			host.requestRender();
			return true;
		case 'op-ab-user-pick': {
			const found = EXTRA_OPER_SUGGESTIONS.find((s) => s.id === val);
			if (found && !state.autoBattle.userAdditionalList.some((u) => u.id === found.id)) {
				state.autoBattle.userAdditionalList.push({
					id: found.id,
					nameZh: found.zh,
					nameEn: found.en,
					operAssetIdx: found.idx,
					skill: 0,
				});
				state.autoBattle.userAdditionalQuery = '';
			}
			host.requestRender();
			return true;
		}
		case 'op-ab-toggle-yituliu':
			state.autoBattle.yituliuAssist = !state.autoBattle.yituliuAssist;
			host.requestRender();
			return true;
		case 'op-ab-toggle-multijob':
			state.autoBattle.multiJobMode = !state.autoBattle.multiJobMode;
			host.requestRender();
			return true;
		case 'op-ab-toggle-potion':
			state.autoBattle.useSanityPotion = !state.autoBattle.useSanityPotion;
			host.requestRender();
			return true;
		case 'op-ab-toggle-loop':
			state.autoBattle.loopEnabled = !state.autoBattle.loopEnabled;
			host.requestRender();
			return true;
		case 'op-ab-clean-unchecked':
			state.autoBattle.jobList = state.autoBattle.jobList.filter((j) => j.checked);
			host.requestRender();
			return true;
		case 'op-ab-clear-list':
			state.autoBattle.confirmClearOpen = !state.autoBattle.confirmClearOpen;
			host.requestRender();
			return true;
		case 'op-ab-confirm-clear':
			state.autoBattle.jobList = [];
			state.autoBattle.confirmClearOpen = false;
			host.requestRender();
			return true;
		case 'op-ab-job-check': {
			const job = state.autoBattle.jobList.find((j) => j.uid === val);
			if (job) job.checked = !job.checked;
			host.requestRender();
			return true;
		}
		case 'op-ab-job-diff': {
			const [uid, diff] = val.split(':');
			const job = state.autoBattle.jobList.find((j) => j.uid === uid);
			if (job) job.difficulty = diff as 'normal' | 'raid';
			host.requestRender();
			return true;
		}
		case 'op-ab-job-dup': {
			const idx = state.autoBattle.jobList.findIndex((j) => j.uid === val);
			if (idx >= 0) {
				const orig = state.autoBattle.jobList[idx];
				state.autoBattle.jobList.splice(idx + 1, 0, {
					uid: `job-${Date.now()}-dup`,
					id: orig.id,
					name: orig.name,
					checked: orig.checked,
					difficulty: orig.difficulty === 'normal' ? 'raid' : 'normal',
				});
			}
			host.requestRender();
			return true;
		}
		case 'op-ab-job-del':
			state.autoBattle.jobList = state.autoBattle.jobList.filter((j) => j.uid !== val);
			host.requestRender();
			return true;
		case 'op-ab-toggle-footer-tips':
			state.autoBattle.footerTipsExpanded = !state.autoBattle.footerTipsExpanded;
			host.requestRender();
			return true;

		// Task Logs (LogPanel.kt + LogExportBottomSheet.kt)
		case 'op-log-export':
			host.openLogExportSheet();
			return true;
		case 'op-log-clear':
			state.logs.groups = [];
			state.logs.showSummary = false;
			host.requestRender();
			return true;
		case 'op-log-toggle': {
			const g = state.logs.groups.find((x) => x.id === val);
			if (g) g.expanded = !g.expanded;
			host.requestRender();
			return true;
		}

		// Settings & Sub-Pages
		case 'op-set-sec':
			state.settings.collapsedSections[val] = !state.settings.collapsedSections[val];
			host.requestRender();
			return true;
		case 'op-set-jump-sec':
			state.settings.searchQuery = '';
			state.settings.collapsedSections[val] = false;
			host.requestRender();
			return true;
		case 'op-set-clear-search':
			state.settings.searchQuery = '';
			host.requestRender();
			return true;
		case 'op-set-tip':
			state.settings.openInfoTips[val] = !state.settings.openInfoTips[val];
			host.requestRender();
			return true;
		case 'op-set-subpage':
			state.settings.searchQuery = '';
			state.settings.subPage = val as SettingsSubPage;
			host.requestRender('page-fwd');
			return true;
		case 'op-set-back':
			state.settings.subPage = null;
			host.requestRender('page-back');
			return true;
		case 'op-set-bool': {
			const stRec = state.settings as unknown as Record<string, boolean>;
			stRec[val] = !stRec[val];
			host.requestRender();
			return true;
		}
		case 'op-set-autodl':
			state.settings.autoDownloadPolicy = val as 'off' | 'wifi' | 'always';
			host.requestRender();
			return true;
		case 'op-set-channel':
			state.settings.updateChannel = val as 'stable' | 'beta';
			host.requestRender();
			return true;
		case 'op-set-lang':
			host.setLocaleOverride(val as SimLocale);
			host.requestRender();
			return true;
		case 'op-set-theme-mode':
			host.setThemeMode(val as 'system' | 'white' | 'dark' | 'pure');
			host.requestRender();
			return true;
		case 'op-set-scale-auto':
			state.settings.pageScale = 100;
			state.settings.pageScaleManual = false;
			host.requestRender();
			return true;
		case 'op-set-backend':
			state.settings.startupBackend = val as 'shizuku' | 'root';
			host.requestRender();
			return true;
		case 'op-set-bgres':
			state.settings.bgResolution = val as '720p' | '1080p';
			host.requestRender();
			return true;
		case 'op-set-vdm':
			state.settings.virtualDisplayMode = val as 'auto' | 'legacy' | 'vdm';
			host.requestRender();
			return true;
		case 'op-set-toggle-json':
			state.settings.taskOverrideJsonOpen = !state.settings.taskOverrideJsonOpen;
			host.requestRender();
			return true;
		case 'op-set-pallas-medal':
			host.spawnPallasCheer(_el);
			state.settings.pallasTaps += 1;
			if (state.settings.pallasTaps === 5) {
				host.showToast('呃……咳嗯 · 呀，博士，怎么看着摇摇晃晃的？', 'Ugh… cough · Why are you walking unsteadily, Doctor?');
			} else if (state.settings.pallasTaps > 6) {
				state.settings.pallasTaps = 0;
				host.showToast('下次不能喝、喝这么多了……', "I won't drink so much next time…");
			}
			host.requestRender();
			return true;
		case 'op-ach-unlock-all':
			host.showToast('已解锁全部成就 (24 / 24)', 'Unlocked all achievements (24 / 24)');
			return true;
		case 'op-ach-clear-all':
			state.settings.pallasTaps = 0;
			host.showToast('已删除所有成就记录', 'All achievement records deleted');
			host.requestRender();
			return true;

		// Theme Color Sub-Page
		case 'op-tc-toggle-preview-mode': {
			const cur = host.getThemeMode();
			const next = cur === 'dark' || cur === 'pure' ? 'white' : 'dark';
			host.setThemeMode(next);
			host.requestRender();
			return true;
		}
		case 'op-tc-source':
			host.setThemeColorSource(val as 'builtin' | 'system' | 'custom');
			if (val === 'builtin') {
				host.setCustomSeedHex(null);
				host.setSeedIdx(0);
			}
			host.requestRender();
			return true;
		case 'op-tc-seed': {
			const idx = Number(val);
			const picked = THEME_SEEDS[idx];
			host.setThemeColorSource('custom');
			host.setCustomSeedHex(picked ? picked.seed : null);
			host.setSeedIdx(idx);
			host.requestRender();
			return true;
		}

		// Notification Settings Sub-Page
		case 'op-notif-style':
			host.setLiveStyle(val as 'island' | 'aosp' | 'plain');
			host.requestRender();
			return true;
		case 'op-notif-live-test':
			host.showToast('已发送实况通知测试（超级岛 / 实时更新）', 'Sent live notification test');
			return true;
		case 'op-notif-internal-test':
			host.showToast('测试通知发送成功', 'Test notification sent');
			return true;
		case 'op-notif-channel':
			state.settings.channelsEnabled[val] = !state.settings.channelsEnabled[val];
			host.requestRender();
			return true;

		// Live Update Style Sub-Page
		case 'op-lu-content':
			state.settings.islandContent = val as OtherPanelsState['settings']['islandContent'];
			host.requestRender();
			return true;
		case 'op-lu-color':
			state.settings.liveBarColor = val as OtherPanelsState['settings']['liveBarColor'];
			host.requestRender();
			return true;
		case 'op-lu-icon':
			state.settings.liveStatusIcon = val as OtherPanelsState['settings']['liveStatusIcon'];
			host.requestRender();
			return true;

		// Yituliu Sub-Page
		case 'op-ytl-toggle-token':
			state.settings.yituliuTokenExpanded = !state.settings.yituliuTokenExpanded;
			host.requestRender();
			return true;
		case 'op-ytl-verify':
			if (state.settings.yituliuToken.trim()) {
				host.showToast('一图流 OpenAPI Token 验证通过', 'Yituliu OpenAPI Token verified');
			} else {
				host.showToast('请先输入 OpenAPI Token', 'Please enter an OpenAPI Token first');
			}
			return true;
		case 'op-ytl-get-token':
			host.showToast('可前往 ark.yituliu.cn 个人中心生成只读 Token', 'Visit ark.yituliu.cn account center to generate a read-only token');
			return true;

		// Settings informational toasts
		case 'op-set-toast-reinit':
			host.showToast('内置 MAA 资源已重新初始化', 'Bundled MAA resources reinitialized');
			return true;
		case 'op-set-toast-history':
			host.showToast('最近 7 天共 14 条已完成任务记录', '14 completed task runs in the last 7 days');
			return true;
		case 'op-set-toast-errlog':
			host.showToast('当前无未处理错误日志', 'No unhandled error logs');
			return true;
		case 'op-set-toast-exportlog':
			host.showToast('已打包导出 logs-20260419.zip', 'Exported logs-20260419.zip');
			return true;
		case 'op-set-toast-bg':
			host.showToast('支持导入自定义壁纸与高斯模糊度调节', 'Supports custom wallpaper & blur radius');
			return true;
		case 'op-set-toast-shizuku-app':
			host.showToast('当前绑定：moe.shizuku.privileged.api', 'Bound to moe.shizuku.privileged.api');
			return true;
		case 'op-set-toast-shizuku-reset':
			host.showToast('已恢复默认 Shizuku 快捷入口', 'Restored default Shizuku shortcut');
			return true;
		case 'op-set-toast-exportcfg':
			host.showToast('配置已导出至 Download/maameow-config.json', 'Exported to Download/maameow-config.json');
			return true;
		case 'op-set-toast-importcfg':
			host.showToast('已读取并校验本地配置文件', 'Configuration file validated & imported');
			return true;
		case 'op-set-toast-ach':
			host.showToast('已解锁成就 12 / 24', 'Achievements unlocked: 12 / 24');
			return true;
		case 'op-set-toast-faq':
			host.showToast('已在文档站展示全部常见问题指南', 'Full FAQ guides available on this docs site');
			return true;
		case 'op-set-toast-feedback':
			host.showToast('请附上导出日志压缩包前往 GitHub Issues 反馈', 'Attach exported log archive when filing a GitHub Issue');
			return true;
		case 'op-set-toast-qq':
			host.showToast('官方交流群号已复制', 'Official QQ group number copied');
			return true;
		case 'op-set-toast-changelog':
			host.showToast('MaaMeow v1.9.2：HyperOS 超级岛与后台 60FPS 虚拟屏优化', 'MaaMeow v1.9.2: HyperOS Dynamic Island & 60FPS virtual display');
			return true;
		case 'op-set-toast-ann':
			host.showToast('当前暂无新系统公告', 'No new announcements');
			return true;
		case 'op-set-toast-onboard':
			host.showToast('可在首页查看权限引导与 Shizuku 激活步骤', 'See Home tab for permissions & Shizuku setup');
			return true;
	}

	return false;
}

export function handleOtherPanelsInput(
	inputAct: string,
	value: string,
	el: HTMLInputElement,
	state: OtherPanelsState,
	host: SimHost,
): boolean {
	if (!inputAct.startsWith('opi-')) return false;

	const root = el.closest('.msim-viewport') || document;

	switch (inputAct) {
		case 'opi-shop-custom':
			state.miniGame.shopCustomBlacklist = value;
			return true;
		case 'opi-ra-tool':
			state.miniGame.raToolToCraft = value;
			return true;
		case 'opi-ra-max-craft':
			state.miniGame.raMaxCraftCount = value.replace(/[^\d]/g, '').slice(0, 3);
			return true;
		case 'opi-sp-runs': {
			const cleaned = value.replace(/[^\d]/g, '');
			if (!cleaned) {
				state.miniGame.spRuns = '';
			} else {
				const num = Math.max(1, Math.min(999, parseInt(cleaned, 10) || 1));
				state.miniGame.spRuns = String(num);
			}
			return true;
		}
		case 'opi-rec-3-h':
			state.recruit.time3H = Math.max(1, Math.min(9, parseInt(value, 10) || 9));
			return true;
		case 'opi-rec-3-m':
			state.recruit.time3M = Math.max(0, Math.min(50, parseInt(value, 10) || 0));
			return true;
		case 'opi-rec-4-h':
			state.recruit.time4H = Math.max(1, Math.min(9, parseInt(value, 10) || 9));
			return true;
		case 'opi-rec-4-m':
			state.recruit.time4M = Math.max(0, Math.min(50, parseInt(value, 10) || 0));
			return true;

		case 'opi-depot-search': {
			state.depot.searchQuery = value;
			const grid = root.querySelector<HTMLElement>('[data-op-depot-grid]');
			if (grid) {
				grid.innerHTML = renderDepotMaterialCells(state, host.locale);
			} else {
				host.requestRender();
			}
			return true;
		}

		case 'opi-cs-query': {
			state.copilotSearch.query = value;
			const listEl = root.querySelector<HTMLElement>('.msim-cs-list');
			if (listEl) {
				listEl.innerHTML = renderCopilotResultsListOnly(state, host);
			} else {
				host.requestRender();
			}
			return true;
		}

		case 'opi-ab-code':
			state.autoBattle.code = value;
			return true;
		case 'opi-ab-loop':
			state.autoBattle.loopTimes = value.replace(/[^\d]/g, '').slice(0, 3) || '1';
			return true;
		case 'opi-ab-user-search':
			state.autoBattle.userAdditionalQuery = value;
			host.requestRender();
			return true;

		case 'opi-settings-search': {
			state.settings.searchQuery = value;
			const bodyEl = root.querySelector<HTMLElement>('[data-op-settings-body]');
			const trailEl = root.querySelector<HTMLElement>('[data-op-settings-search-trail]');
			if (bodyEl) {
				bodyEl.innerHTML = renderSettingsBodySectionsOnly(state, host);
				if (trailEl) {
					trailEl.innerHTML =
						value.length > 0
							? `<button type="button" class="msim-tf-icon-btn" data-act="op-set-clear-search" aria-label="${host.locale === 'en' ? 'Clear search' : '清空搜索'}">${SIM_ICONS.close}</button>`
							: `<span style="color:var(--m3-on-surface-variant);display:inline-flex;">${SIM_ICONS.search}</span>`;
				}
			} else {
				host.requestRender();
			}
			return true;
		}

		case 'opi-page-scale': {
			const num = Math.max(80, Math.min(110, parseInt(value, 10) || 100));
			const wasManual = state.settings.pageScaleManual;
			state.settings.pageScale = num;
			state.settings.pageScaleManual = true;
			updateM3SliderVisual(el);
			if (!wasManual) {
				host.requestRender();
				return true;
			}
			const valOut = root.querySelector<HTMLElement>('[data-op-scale-val]');
			const prevOut = root.querySelector<HTMLElement>('[data-op-scale-preview]');
			if (valOut && prevOut) {
				valOut.textContent = String(num);
				prevOut.style.fontSize = `${((14 * num) / 100).toFixed(1)}px`;
			} else {
				host.requestRender();
			}
			return true;
		}

		case 'opi-penguin-id':
			state.settings.penguinId = value.replace(/[^\d]/g, '');
			return true;
		case 'opi-override-json':
			state.settings.taskOverrideJson = value;
			return true;
		case 'opi-yituliu-token':
			state.settings.yituliuToken = value;
			return true;
	}

	return false;
}
