// 1:1 Verbatim Jetpack Compose UI & Interactivity for Auto Roguelike, Profile Management,
// Task Gallery / Edit Mode, and Optional Tasks (Depot Maintain, Switch Theme, Operator Training).
// Zero Unicode emoji icons — exclusively uses SIM_ICONS vector SVGs.

import { SIM_ICONS } from './simIcons';
import {
	escapeHtml,
	renderCheckbox,
	renderCheckRow,
	renderDivider,
	renderOutlinedField,
	renderRadio,
	renderSelectableChipGroup,
	renderStageBadge,
	renderSubTabs,
	renderTipContent,
	renderTipIcon,
} from './simPrimitives';
import type { ProfileItem, SimHost, SimLocale, TaskChainItem, TaskTypeEnum } from './simTypes';

export type RogueThemeKey = 'Phantom' | 'Mizuki' | 'Sami' | 'Sarkaz' | 'JieGarden' | 'BlackFlow';

export type RogueModeKey =
	| 'Exp'
	| 'Investment'
	| 'Collectible'
	| 'Squad'
	| 'Exploration'
	| 'CLP_PDS'
	| 'FindPlaytime'
	| 'BlackFlowStartRun';

export interface RoguePanelState {
	subTab: 0 | 1;
	theme: RogueThemeKey;
	difficulty: number; // -1 = Don't Switch, 999 = MAX, 0..maxDiff
	mode: RogueModeKey;
	squad: string; // '' = untouched default (highlights first squad in theme list)
	roles: string;
	startingOpers: [string, string, string];
	openOperDropdown: 0 | 1 | 2 | null;
	// Advanced: Investment
	investmentEnabled: boolean;
	investCountText: string;
	stopWhenInvestmentFull: boolean;
	investmentWithMoreScore: boolean;
	// Advanced: Support
	useAdditionalStartingOpers: boolean;
	operSupport: [boolean, boolean, boolean];
	enableNonfriendSupport: boolean;
	// Advanced: Exploration count
	startsCountText: string;
	// ModeSpecific: Exp
	stopAtFinalBoss: boolean;
	stopAtMaxLevel: boolean;
	blackFlowFastFlight: boolean;
	blackFlowEnding: 'Ending1';
	// ModeSpecific: Collectible
	collectibleModeSquad: string;
	collectibleModeShopping: boolean;
	startWithEliteTwo: boolean;
	onlyStartWithEliteTwo: boolean;
	collectibleStartAwards: string[];
	// ModeSpecific: Squad
	monthlySquadAutoIterate: boolean;
	monthlySquadCheckComms: boolean;
	// ModeSpecific: Exploration
	deepExplorationAutoIterate: boolean;
	// ModeSpecific: CLP_PDS (Sami)
	expectedCollapsalParadigms: string;
	// ModeSpecific: FindPlaytime (JieGarden)
	playtimeTarget: 'Ling' | 'Shu' | 'Nian';
	// ModeSpecific: BlackFlowStartRun
	blackFlowAnimal1: string;
	blackFlowAnimal2: string;
	blackFlowStartRewards: string[];
	blackFlowSerpentRewards: string[];
	blackFlowStartUtopia: boolean;
	blackFlowRewardPriority: string[];
	blackFlowStartRunFastFlight: boolean;
	// ThemeSpecific
	refreshTraderWithDice: boolean; // Mizuki
	firstFloorFoldartal: boolean; // Sami Collectible
	firstFloorFoldartals: string;
	newSquad2StartingFoldartal: boolean; // Sami Collectible + Life Prioritizing Squad
	newSquad2StartingFoldartals: string;
	startWithSeed: boolean; // JieGarden
	seed: string;
}

export interface ExtendedProfileItem extends ProfileItem {
	defaultNum?: number;
}

export interface DepotPlanItem {
	id: string;
	dropId: string;
	stage: string;
	dropCount: number;
	useMedicine: boolean;
	medicineCount: number;
	useStone: boolean;
	stoneCount: number;
}

export interface DepotPlanDraft {
	id: string;
	isNew: boolean;
	dropId: string;
	stage: string;
	customStageMode: boolean;
	customStageInput: string;
	dropCountText: string;
	useMedicine: boolean;
	medicineCountText: string;
	useStone: boolean;
	stoneCountText: string;
}

export interface DepotPanelState {
	subTab: 0 | 1;
	// Advanced options (verbatim defaults from DepotMaintainConfig.kt)
	updateDepot: boolean;
	skipDuringActivity: boolean;
	onlyFirstInsufficientPlan: boolean;
	sortByProgress: boolean;
	countDualChipAsChipPack: boolean;
	skipDuringResourceCollection: boolean;
	useAutoSeries: boolean;
	useMedicine: boolean;
	useStone: boolean;
	useExpiringMedicine: boolean;
	// General plans & UI state
	plans: DepotPlanItem[];
	presetOpen: boolean;
	selectedPreset: string | null;
	confirmClearOpen: boolean;
	undoPlan: { plan: DepotPlanItem; index: number } | null;
	editorMode: 'pickItem' | 'editPlan' | null;
	stagePickerOpen: boolean;
	draft: DepotPlanDraft;
}

export interface OperProgressPlan {
	operId: string;
	rarity: 3 | 4 | 5 | 6;
	elite: number;
	skillLevel: number;
	skillMastery: [number, number, number];
}

export interface OperProgressPanelState {
	plans: OperProgressPlan[];
	expandedIds: string[];
	pickerOpen: boolean;
	searchQuery: string;
	confirmClearOpen: boolean;
	importOpen: boolean;
	importDraft: string;
}

export interface RogueOptState {
	rogue: RoguePanelState;
	profiles: ExtendedProfileItem[];
	activeProfileId: string;
	editingProfileId: string | null;
	editingProfileName: string;
	editingDurationProfileId: string | null;
	editingDurationDraft: string;
	confirmDeleteProfileId: string | null;
	profileTaskChains: Record<string, TaskChainItem[]>;
	taskNameDrafts: Record<string, string>;
	nextSeq: number;
	depot: DepotPanelState;
	switchThemes: string[];
	operProg: OperProgressPanelState;
}

export type RightPaneMode =
	| { mode: 'profile' }
	| { mode: 'addingTask' }
	| { mode: 'editTask'; selectedTask: TaskChainItem | null }
	| { mode: 'normal'; selectedTask: TaskChainItem | null };

const BASIC_TASK_TYPES = new Set<TaskTypeEnum>([
	'WAKE_UP',
	'RECRUITING',
	'BASE',
	'COMBAT',
	'MALL',
	'MISSION',
	'USER_DATA_UPDATE',
]);

/* =========================================================================
 * 1. VERBATIM CONSTANTS & DATA TABLES (from MaaMeow Jetpack Compose & strings.xml)
 * ========================================================================= */

interface TaskTypeSpec {
	type: TaskTypeEnum;
	galleryZh: string;
	galleryEn: string;
	nodeZh: string;
	nodeEn: string;
	inDefaultChain: boolean;
	defaultEnabled: boolean;
}

const ALL_TASK_TYPES: TaskTypeSpec[] = [
	{ type: 'WAKE_UP', galleryZh: '开始唤醒', galleryEn: 'Login', nodeZh: '开始唤醒', nodeEn: 'Login', inDefaultChain: true, defaultEnabled: true },
	{ type: 'RECRUITING', galleryZh: '自动公招', galleryEn: 'Auto Recruit', nodeZh: '自动公招', nodeEn: 'Recruit', inDefaultChain: true, defaultEnabled: true },
	{ type: 'BASE', galleryZh: '基建换班', galleryEn: 'Base', nodeZh: '基建换班', nodeEn: 'Base', inDefaultChain: true, defaultEnabled: true },
	{ type: 'COMBAT', galleryZh: '理智作战', galleryEn: 'Combat', nodeZh: '理智作战', nodeEn: 'Combat', inDefaultChain: true, defaultEnabled: false },
	{ type: 'MALL', galleryZh: '信用收支', galleryEn: 'Credit Store', nodeZh: '信用收支', nodeEn: 'Credit', inDefaultChain: true, defaultEnabled: false },
	{ type: 'MISSION', galleryZh: '领取奖励', galleryEn: 'Collect Rewards', nodeZh: '领取奖励', nodeEn: 'Rewards', inDefaultChain: true, defaultEnabled: false },
	{ type: 'AUTO_ROGUELIKE', galleryZh: '自动肉鸽', galleryEn: 'Auto I.S.', nodeZh: '自动肉鸽', nodeEn: 'Auto I.S.', inDefaultChain: true, defaultEnabled: false },
	{ type: 'USER_DATA_UPDATE', galleryZh: '更新数据', galleryEn: 'Update doctor data', nodeZh: '更新数据', nodeEn: 'Update doctor data', inDefaultChain: true, defaultEnabled: false },
	{ type: 'DEPOT_MAINTAIN', galleryZh: '库存保持', galleryEn: 'Depot Maintain', nodeZh: '库存保持', nodeEn: 'Depot Maintain', inDefaultChain: false, defaultEnabled: true },
	{ type: 'SWITCH_THEME', galleryZh: '更换主题', galleryEn: 'Switch Theme', nodeZh: '更换主题', nodeEn: 'Switch Theme', inDefaultChain: false, defaultEnabled: true },
	{ type: 'OPER_PROGRESS', galleryZh: '干员培养', galleryEn: 'Operator Training', nodeZh: '干员培养', nodeEn: 'Operator Training', inDefaultChain: false, defaultEnabled: true },
];

const ROGUE_THEMES: Array<{ key: RogueThemeKey; zh: string; en: string; maxDiff: number }> = [
	{ key: 'Phantom', zh: '傀影', en: 'Phantom', maxDiff: 15 },
	{ key: 'Mizuki', zh: '水月', en: 'Mizuki', maxDiff: 18 },
	{ key: 'Sami', zh: '萨米', en: 'Sami', maxDiff: 15 },
	{ key: 'Sarkaz', zh: '萨卡兹', en: 'Sarkaz', maxDiff: 18 },
	{ key: 'JieGarden', zh: '界园', en: "Sui's Garden", maxDiff: 18 },
	{ key: 'BlackFlow', zh: '黑流树海', en: 'BlackFlow', maxDiff: 16 },
];

const NON_CN_CLIENTS = new Set(['YoStarEN', 'YoStarJP', 'YoStarKR', 'txwy']);

const ROGUE_MODES_META: Record<
	RogueModeKey,
	{ zh: string; en: string; bannerZh: string; bannerEn: string }
> = {
	Exp: {
		zh: '刷等级',
		en: 'Gain XP',
		bannerZh: '刷等级，尽可能稳定地打更多层数',
		bannerEn: 'Gain Experience Points, clear as many nodes as possible',
	},
	Investment: {
		zh: '刷源石锭',
		en: 'Invest Ingots',
		bannerZh: '刷源石锭，投资完成后自动退出',
		bannerEn: 'Invests ingots, exits automatically after investment completes',
	},
	Collectible: {
		zh: '刷开局',
		en: 'Collectible Start',
		bannerZh: '刷开局，刷取热水壶或精二干员开局',
		bannerEn: 'Grind to obtain Hot Water Kettle or an Elite 2 starting operator',
	},
	Squad: {
		zh: '月度小队',
		en: 'Monthly Squad',
		bannerZh: '刷月度小队，按小队任务提前结束探索',
		bannerEn: 'Grind Monthly Squad, end runs early per squad task',
	},
	Exploration: {
		zh: '深入调查',
		en: 'Deep Investigation',
		bannerZh: '刷深入调查，尽可能稳定地打更多层数',
		bannerEn: 'Grind Deep Investigation, clear as far as possible',
	},
	CLP_PDS: {
		zh: '刷坍缩',
		en: 'Collapse Paradigm',
		bannerZh: '刷坍缩范式，遇到非稀有坍缩范式后直接重开',
		bannerEn: 'Farm collapse paradigms, restart immediately after encountering a non-rare collapse paradigm',
	},
	FindPlaytime: {
		zh: '刷常乐',
		en: 'Playtime Node',
		bannerZh: '刷常乐节点，第一层进洞，找不到需要的节点就重开',
		bannerEn: 'Farm Playtime nodes, enter the cave on the first floor, restart if target node not found',
	},
	BlackFlowStartRun: {
		zh: '刷开局',
		en: 'Start Rewards',
		bannerZh: '刷开局，刷到目标后退出并保留这一局',
		bannerEn: 'Farm starting rewards, exit and keep the run once a target is met',
	},
};

function getModesForTheme(theme: RogueThemeKey): RogueModeKey[] {
	switch (theme) {
		case 'Sami':
			return ['Exp', 'Investment', 'Collectible', 'Squad', 'Exploration', 'CLP_PDS'];
		case 'JieGarden':
			return ['Exp', 'Investment', 'Collectible', 'Squad', 'Exploration', 'FindPlaytime'];
		case 'BlackFlow':
			return ['Exp', 'Investment', 'BlackFlowStartRun'];
		default:
			return ['Exp', 'Investment', 'Collectible', 'Squad', 'Exploration'];
	}
}

interface SquadOption {
	key: string;
	zh: string;
	en: string;
}

const SQUAD_LABELS: Record<string, { zh: string; en: string }> = {
	集群分队: { zh: '集群分队', en: 'Gathering Squad' },
	矛头分队: { zh: '矛头分队', en: 'Spearhead Squad' },
	研究分队: { zh: '研究分队', en: 'Research Squad' },
	心胜于物分队: { zh: '心胜于物分队', en: 'Mind Over Matter Squad' },
	物尽其用分队: { zh: '物尽其用分队', en: 'Resourceful Squad' },
	以人为本分队: { zh: '以人为本分队', en: 'People-Oriented Squad' },
	永恒狩猎分队: { zh: '永恒狩猎分队', en: 'Eternal Hunting Squad' },
	生活至上分队: { zh: '生活至上分队', en: 'Life Prioritizing Squad' },
	科学主义分队: { zh: '科学主义分队', en: 'Scientific Thinking Squad' },
	特训分队: { zh: '特训分队', en: 'Special Training Squad' },
	魂灵护送分队: { zh: '魂灵护送分队', en: 'Soul Escort Squad' },
	博闻广记分队: { zh: '博闻广记分队', en: 'Erudite Squad' },
	蓝图测绘分队: { zh: '蓝图测绘分队', en: 'Blueprint Squad' },
	因地制宜分队: { zh: '因地制宜分队', en: 'Improvisation Squad' },
	异想天开分队: { zh: '异想天开分队', en: 'Mimic Squad' },
	点刺成锭分队: { zh: '点刺成锭分队', en: 'Ingots Squad' },
	拟态学者分队: { zh: '拟态学者分队', en: 'Collection Squad' },
	专业人士分队: { zh: '专业人士分队', en: 'Top Gun Squad' },
	特勤分队: { zh: '特勤分队', en: 'Special Squad' },
	高台突破分队: { zh: '高台突破分队', en: 'High Ground Breaching Squad' },
	地面突破分队: { zh: '地面突破分队', en: 'Ground Breaching Squad' },
	游客分队: { zh: '游客分队', en: 'Tourist Squad' },
	司岁台分队: { zh: '司岁台分队', en: 'Sui Regulator Squad' },
	天师府分队: { zh: '天师府分队', en: 'Tianshi Bureau Squad' },
	花团锦簇分队: { zh: '花团锦簇分队', en: 'Blooming Flowers Squad' },
	棋行险着分队: { zh: '棋行险着分队', en: 'Perilous Game Squad' },
	岁影回音分队: { zh: '岁影回音分队', en: "Sui's Shadow Squad" },
	代理人分队: { zh: '代理人分队（不支持）', en: 'Proxy Squad (Not Supported)' },
	知学分队: { zh: '知学分队', en: 'Knowledge Squad' },
	商贾分队: { zh: '商贾分队', en: 'Merchant Squad' },
	本源研修分队: { zh: '本源研修分队', en: 'Origin Study Squad' },
	文明开化分队: { zh: '文明开化分队', en: 'Civilization Squad' },
	开拓者分队: { zh: '开拓者分队', en: 'Pioneer Squad' },
	多边贸易分队: { zh: '多边贸易分队', en: 'Multilateral Trade Squad' },
	地质调查分队: { zh: '地质调查分队', en: 'Geological Survey Squad' },
	团结阵线分队: { zh: '团结阵线分队', en: 'United Front Squad' },
	踏足遍历分队: { zh: '踏足遍历分队', en: 'Traversal Squad' },
	指挥分队: { zh: '指挥分队', en: 'Leader Squad' },
	后勤分队: { zh: '后勤分队', en: 'Support Squad' },
	突击战术分队: { zh: '突击战术分队', en: 'Tactical Assault Squad' },
	堡垒战术分队: { zh: '堡垒战术分队', en: 'Tactical Fortification Squad' },
	远程战术分队: { zh: '远程战术分队', en: 'Tactical Ranged Squad' },
	破坏战术分队: { zh: '破坏战术分队', en: 'Tactical Destruction Squad' },
	高规格分队: { zh: '高规格分队', en: 'First-Class Squad' },
};

const COMMON_TAIL_7 = [
	'指挥分队',
	'后勤分队',
	'突击战术分队',
	'堡垒战术分队',
	'远程战术分队',
	'破坏战术分队',
	'高规格分队',
];

const COMMON_TAIL_6_BLACKFLOW = [
	'指挥分队',
	'后勤分队',
	'突击战术分队',
	'堡垒战术分队',
	'远程战术分队',
	'破坏战术分队',
];

function getSquadKeysForTheme(theme: RogueThemeKey, mode: RogueModeKey): string[] {
	switch (theme) {
		case 'Phantom':
			return ['集群分队', '矛头分队', '研究分队', ...COMMON_TAIL_7];
		case 'Mizuki':
			return ['集群分队', '矛头分队', '心胜于物分队', '物尽其用分队', '以人为本分队', '研究分队', ...COMMON_TAIL_7];
		case 'Sami':
			return ['集群分队', '矛头分队', '永恒狩猎分队', '生活至上分队', '科学主义分队', '特训分队', ...COMMON_TAIL_7];
		case 'Sarkaz':
			if (mode === 'Investment') {
				return ['集群分队', '矛头分队', '博闻广记分队', '蓝图测绘分队', '点刺成锭分队', '拟态学者分队', ...COMMON_TAIL_7];
			}
			return [
				'集群分队',
				'矛头分队',
				'魂灵护送分队',
				'博闻广记分队',
				'蓝图测绘分队',
				'因地制宜分队',
				'异想天开分队',
				'点刺成锭分队',
				'拟态学者分队',
				'专业人士分队',
				...COMMON_TAIL_7,
			];
		case 'JieGarden':
			return [
				'特勤分队',
				'高台突破分队',
				'地面突破分队',
				'游客分队',
				'司岁台分队',
				'天师府分队',
				'花团锦簇分队',
				'棋行险着分队',
				'岁影回音分队',
				'代理人分队',
				'知学分队',
				'商贾分队',
				...COMMON_TAIL_7,
			];
		case 'BlackFlow':
			return [
				'特勤分队',
				'矛头分队',
				'高台突破分队',
				'地面突破分队',
				'本源研修分队',
				'文明开化分队',
				'开拓者分队',
				'多边贸易分队',
				'地质调查分队',
				'团结阵线分队',
				'踏足遍历分队',
				...COMMON_TAIL_6_BLACKFLOW,
			];
	}
}

function getSquadOptionsForTheme(theme: RogueThemeKey, mode: RogueModeKey): SquadOption[] {
	return getSquadKeysForTheme(theme, mode).map((key) => ({
		key,
		zh: SQUAD_LABELS[key]?.zh ?? key,
		en: SQUAD_LABELS[key]?.en ?? key,
	}));
}

const PROFESSIONAL_SQUADS = new Set(['突击战术分队', '堡垒战术分队', '远程战术分队', '破坏战术分队']);

const ROLE_LABELS: Record<string, { zh: string; en: string }> = {
	先手必胜: { zh: '先手必胜（先锋、狙击、特种）', en: 'First Move Advantage (Vanguard, Sniper, Specialist)' },
	稳扎稳打: { zh: '稳扎稳打（重装、术师、狙击）', en: 'Slow and Steady Wins the Race (Defender, Caster, Sniper)' },
	取长补短: { zh: '取长补短（近卫、辅助、医疗）', en: 'Overcoming Your Weaknesses (Guard, Supporter, Medic)' },
	灵活部署: { zh: '灵活部署（先锋、辅助、特种）', en: 'Flexible Deployment (Vanguard, Supporter, Specialist)' },
	坚不可摧: { zh: '坚不可摧（重装、术师、医疗）', en: 'Indestructible (Defender, Caster, Medic)' },
	随心所欲: { zh: '随心所欲（三张随机）', en: 'As Your Heart Desires (Random)' },
};

function getRoleKeysForTheme(theme: RogueThemeKey): string[] {
	if (theme === 'JieGarden' || theme === 'BlackFlow') {
		return ['先手必胜', '稳扎稳打', '取长补短', '灵活部署', '坚不可摧', '随心所欲'];
	}
	return ['先手必胜', '稳扎稳打', '取长补短', '随心所欲'];
}

const THEME_TIPS: Record<RogueThemeKey, { zh: string; en: string }> = {
	Phantom: {
		zh: `傀影推荐配置：

开局分队: 指挥分队 / 突击战术分队
开局职业组: 取长补短（近卫、辅助、医疗）
开局干员: 丰川祥子 / 棘刺

当前难度 ≥3 时，可能无法在开局招募 6★ 干员，导致出错或失败`,
		en: `Phantom recommended configuration:

Starting Squad: Leader Squad / Tactical Assault Squad
Starting Roles: Overcoming Your Weaknesses (Guard, Supporter, Medic)
Starting Operator: Togawa Sakiko / Thorns

When difficulty ≥ N3, you may be unable to recruit a 6★ operator at the start, which can cause errors or failures`,
	},
	Mizuki: {
		zh: `水月推荐配置：

开局分队: 以人为本分队 / 心胜于物分队
开局职业组: 稳扎稳打（重装、术师、狙击）
开局干员: 维什戴尔

1. box 里强力 6★ 干员较多时推荐选择 ｢以人为本分队｣
2. 当前难度 ≥4 时，6★ 干员希望消耗 +1，使用部分分队时可能无法在开局招募 6★ 干员，导致出错或失败`,
		en: `Mizuki recommended configuration:

Starting Squad: People-Oriented Squad / Mind Over Matter Squad
Starting Roles: Slow and Steady Wins the Race (Defender, Caster, Sniper)
Starting Operator: Wiš'adel

1. People-Oriented Squad is recommended when your box has many strong 6★ operators
2. When difficulty ≥ N4, 6★ Hope cost +1; some squads may be unable to recruit a 6★ operator at the start, which can cause errors or failures`,
	},
	Sami: {
		zh: `萨米推荐配置：

开局分队: 特训分队 / 远程战术分队
开局职业组: 稳扎稳打（重装、术师、狙击）
开局干员: 维什戴尔

当前难度 ≥6 时，6★ 干员希望消耗 +1，使用部分分队时可能无法在开局招募 6★ 干员，导致出错或失败`,
		en: `Sami recommended configuration:

Starting Squad: Special Training Squad / Tactical Ranged Squad
Starting Roles: Slow and Steady Wins the Race (Defender, Caster, Sniper)
Starting Operator: Wiš'adel

When difficulty ≥ N6, 6★ Hope cost +1; some squads may be unable to recruit a 6★ operator at the start, which can cause errors or failures`,
	},
	Sarkaz: {
		zh: `萨卡兹推荐配置：

开局分队: 蓝图测绘分队 / 远程战术分队
开局职业组: 稳扎稳打（重装、术师、狙击）
开局干员: 维什戴尔

1. 使用 ｢蓝图测绘分队｣ 时将完全采用避战策略，适合快速刷等级，不追求通关
2. 使用 ｢点刺成锭分队｣ 可提升刷源石锭效率，但需要注意策略选择为 ｢刷源石锭｣
3. 当前难度 ≥15 时，6★ 干员希望消耗 +1，使用部分分队时可能无法招募开局 6★ 干员，导致出错或失败`,
		en: `Sarkaz recommended configuration:

Starting Squad: Blueprint Squad / Tactical Ranged Squad
Starting Roles: Slow and Steady Wins the Race (Defender, Caster, Sniper)
Starting Operator: Wiš'adel

1. Using ｢Blueprint Squad｣ fully avoids combat; suitable for quick leveling without aiming to clear
2. Using ｢Ingots Squad｣ can improve ingot farming efficiency, but note the strategy must be set to "Farm Originium Ingots"
3. When difficulty ≥ N15, 6★ Hope cost +1; some squads may be unable to recruit a 6★ operator at the start, which can cause errors or failures`,
	},
	JieGarden: {
		zh: `界园推荐配置：

开局分队: 指挥分队 / 远程战术分队
开局职业组: 稳扎稳打（重装、术师、狙击）
开局干员: 维什戴尔

1. 当策略选择 ｢刷源石锭｣，难度选择 ≥3 或 ｢MAX｣，开局分队选择 ｢指挥分队｣ 时将启用指挥避战策略
2. 使用指挥避战策略将大幅提高刷源石锭效率，也可用于快速刷等级（不追求通关），但需要注意策略选择为 ｢刷源石锭｣
3. 已解锁的最高难度 <3 或未解锁相关科技时，请不要使用指挥避战策略，否则会导致出错
4. 当前难度 ≥15 时，6★ 干员希望消耗 +1，使用部分分队时可能无法招募开局 6★ 干员，导致出错或失败`,
		en: `Sui's Garden recommended configuration:

Starting Squad: Leader Squad / Tactical Ranged Squad
Starting Roles: Slow and Steady Wins the Race (Defender, Caster, Sniper)
Starting Operator: Wiš'adel

1. When the strategy is "Farm Originium Ingots", difficulty is ≥ N3 or "MAX", and Starting Squad is ｢Leader Squad｣, the command-avoid-combat strategy will be enabled
2. The command-avoid-combat strategy greatly improves ingot farming efficiency and can also be used for quick leveling (without aiming to clear), but note the strategy must be set to "Farm Originium Ingots"
3. If the highest unlocked difficulty is < N3 or the relevant tech is not unlocked, do not use the command-avoid-combat strategy; otherwise, it may cause errors
4. When difficulty ≥ N15, 6★ Hope cost +1; using some squads may make it impossible to recruit a 6★ operator at the start, causing errors or failures`,
	},
	BlackFlow: {
		zh: `黑流树海推荐配置：

开局干员：机械师（要精二）
开局分队：｢特勤分队｣ / ｢堡垒战术分队｣
开局职业组：｢稳扎稳打｣ / ｢坚不可摧｣

1. 目前没有专用战斗策略，作战由招募评分自动决策；刷源石锭和快速飞三层目前围绕精二机械师的飞展开。按上述配置开局时，招募到机械师后为保证效率不再检查精英化状态，直接按精二执行策略；快速飞三层时机械师未满天赋会飞不起来，必须使用满天赋精二机械师（精二机械师只需通关一次 N1，相对简单）
2. 机械师精二后，完成 ｢招募精通 II｣ ｢效果提升 II｣ 科技，开局即可携带 ｢结构性原理｣（全图任意飞 3 次）；解锁很简单，精二后累计卖出 10 个零件即可，强烈推荐。未解锁时只能向周围 8 格飞 3 次，虽然也能刷，但效率会低不少
3. 刷等级只有勾选 ｢快速飞三层｣ 才会飞，勾选后分队、职业组和开局干员自动换成上述配置；不勾选时按目标结局打，按上述配置开局也不会飞。刷开局时，准备局也可以勾选 ｢快速飞三层｣
4. 没有满天赋精二机械师可以正常刷钱，但战斗大概率暴毙
5. 刷等级勾选 ｢快速飞三层｣ + 不勾选 ｢投资源石锭｣，即可跳过商店`,
		en: `BlackFlow recommended configuration:

Starting operator: Mechanic (Elite 2 required)
Starting Squad: ｢Special Squad｣ / ｢Tactical Fortification Squad｣
Starting Roles: ｢Slow and Steady Wins the Race｣ / ｢Indestructible｣

1. There is no dedicated battle strategy yet; combat is decided automatically by the recruitment scoring system. Ingot farming and the fast flight to Floor 3 currently revolve around the Elite 2 Mechanic's flight. When starting with the setup above, once the Mechanic is recruited, the promotion check is skipped and the strategy runs as if it were Elite 2 for efficiency; when flying to Floor 3 quickly, a Mechanic without the full talent cannot fly, so an Elite 2 Mechanic with the full talent is required (getting Elite 2 only requires clearing N1 once, which is fairly easy)
2. After Elite 2, unlock the ｢Recruitment Mastery II｣ and ｢Effect Improvement II｣ techs so ｢Structural Principle｣ is carried from the start (fly anywhere on the map 3 times). The unlock is easy, just sell 10 parts in total after Elite 2, and strongly recommended. Without it you can only fly to the 8 surrounding tiles 3 times; still farmable, but much less efficient
3. Level farming only flies when ｢Fly to Floor 3 quickly｣ is checked; the squad, roles and starting operator then switch to the setup above automatically. When unchecked, the run plays toward the target ending and does not fly even if it starts with the setup above. When farming starting rewards, the preparation run can also check ｢Fly to Floor 3 quickly｣
4. Without an Elite 2 Mechanic with the full talent, you can still farm money normally, but battles will most likely end in defeat
5. Farming levels with ｢Fly to Floor 3 quickly｣ checked and ｢Invest ingots｣ unchecked skips shops entirely`,
	},
};

const RECOMMENDED_OPERS_ZH: Record<RogueThemeKey, string[]> = {
	Phantom: [
		'维什戴尔', '丰川祥子', '棘刺', '新约能天使', '圣聆初雪', '蕾缪安', '假日威龙陈', '焰影苇草', '克莱门莎', '怒潮凛冬',
		'百炼嘉维尔', '锏', '乌尔比安', '佩佩', '休谟斯', '羽毛笔', '仇白', '山', '风丸', '海沫',
		'圣约送葬人', '煌', '帕拉斯', '艾丽妮', '斑点', '号角', '石棉', '克洛丝', '寒芒克洛丝', '安赛尔',
		'凯尔希', '芬', '提丰', '塔露拉', '予愿安洁莉娜', '银灰', '结城理', '夜半',
	],
	Mizuki: [
		'维什戴尔', '怒潮凛冬', '百炼嘉维尔', '山', '羽毛笔', '海沫', '休谟斯', '风丸', '幽灵鲨', '帕拉斯',
		'归溟幽灵鲨', '塔露拉', '予愿安洁莉娜', '号角', '新约能天使', '圣聆初雪', '蕾缪安', '克莱门莎', '丰川祥子', '棘刺',
		'仇白', '煌', '锏', '银灰', '艾丽妮', '阿米娅', '月见夜', '结城理', '寒芒克洛丝', '凯尔希',
		'安赛尔', '芬', '斑点', '石棉', '坚雷', '史都华德', '克洛丝', '梓兰', '乌尔比安', '佩佩', '歌蕾蒂娅',
	],
	Sami: [
		'维什戴尔', '焰影苇草', '凯尔希', '塔露拉', '予愿安洁莉娜', '银灰', '凛御银灰', '锏', '假日威龙陈', '克莱门莎',
		'赤刃明霄陈', '怒潮凛冬', '丰川祥子', '乌尔比安', '百炼嘉维尔', '佩佩', '休谟斯', '羽毛笔', '仇白', '山',
		'风丸', '海沫', '圣约送葬人', '煌', '帕拉斯', '医生', '艾丽妮', '号角', '石棉', '斑点',
		'新约能天使', '克洛丝', '安赛尔', '凯尔希·思衡托', '芬', '圣聆初雪', '荒芜拉普兰德', '澄闪', '林', '蕾缪安',
		'提丰', '阿米娅', '结城理',
	],
	Sarkaz: [
		'维什戴尔', '焰影苇草', '凯尔希', '塔露拉', '予愿安洁莉娜', '银灰', '凛御银灰', '锏', '假日威龙陈', '克莱门莎',
		'赤刃明霄陈', '怒潮凛冬', '丰川祥子', '乌尔比安', '百炼嘉维尔', '佩佩', '休谟斯', '羽毛笔', '仇白', '山',
		'风丸', '海沫', '圣约送葬人', '煌', '帕拉斯', '艾丽妮', '古米', '号角', '石棉', '斑点',
		'新约能天使', '梅', '流星', '克洛丝', '清流', '苏苏洛', '嘉维尔', '安赛尔', '凯尔希·思衡托', '讯使',
		'芬', '圣聆初雪', '荒芜拉普兰德', '澄闪', '林', '蕾缪安', '提丰', '铅踝', '白雪', '罗小黑',
		'锡人', '阿米娅', '跃跃', '结城理', '伊桑', '芳汀',
	],
	JieGarden: [
		'维什戴尔', '新约能天使', '电弧', '凯尔希', '塔露拉', '予愿安洁莉娜', '银灰', '凛御银灰', '假日威龙陈', '克莱门莎',
		'赤刃明霄陈', '怒潮凛冬', '丰川祥子', '乌尔比安', '百炼嘉维尔', '佩佩', '休谟斯', '羽毛笔', '仇白', '山',
		'风丸', '海沫', '圣约送葬人', '煌', '帕拉斯', '锏', '艾丽妮', '古米', '号角', '石棉',
		'斑点', '梅', '流星', '克洛丝', '清流', '苏苏洛', '嘉维尔', '安赛尔', '凯尔希·思衡托', '讯使',
		'芬', '圣聆初雪', '荒芜拉普兰德', '澄闪', '林', '蕾缪安', '提丰', '铅踝', '白雪', '罗小黑',
		'阿米娅', '跃跃', '结城理', '伊桑', '芳汀',
	],
	BlackFlow: [
		'机械师', '维什戴尔', '新约能天使', '凯尔希', '塔露拉', '予愿安洁莉娜', '银灰', '凛御银灰', '假日威龙陈', '克莱门莎',
		'赤刃明霄陈', '怒潮凛冬', '丰川祥子', '乌尔比安', '百炼嘉维尔', '佩佩', '休谟斯', '羽毛笔', '仇白', '山',
		'风丸', '海沫', '圣约送葬人', '煌', '帕拉斯', '锏', '艾丽妮', '古米', '号角', '石棉',
		'斑点', '梅', '流星', '克洛丝', '清流', '苏苏洛', '嘉维尔', '安赛尔', '凯尔希·思衡托', '讯使',
		'芬', '圣聆初雪', '荒芜拉普兰德', '澄闪', '林', '蕾缪安', '提丰', '铅踝', '白雪', '罗小黑',
		'阿米娅', '跃跃', '结城理', '伊桑', '芳汀',
	],
};

const RECOMMENDED_OPERS_EN: Record<RogueThemeKey, string[]> = {
	Phantom: [
		"Wiš'adel", 'Sakiko Togawa', 'Thorns', 'Exusiai the New Covenant', 'Pramanix the Prerita', 'Lemuen', "Ch'en the Holungday",
		'Reed the Flame Shadow', 'Zima the Raging Tide', 'Gavial the Invincible', 'Degenbrecher', 'Ulpianus', 'Pepe', 'Humus',
		'La Pluma', 'Qiubai', 'Mountain', 'Kazemaru', 'Highmore', 'Executor the Ex Foedere', 'Blaze', 'Pallas', 'Irene', 'Spot',
		'Horn', 'Asbestos', 'Kroos', 'Kroos the Keen Glint', 'Ansel', "Kal'tsit", 'Fang', 'Typhon', 'SilverAsh', 'Blacknight',
	],
	Mizuki: [
		"Wiš'adel", 'Zima the Raging Tide', 'Gavial the Invincible', 'Mountain', 'La Pluma', 'Highmore', 'Humus', 'Kazemaru',
		'Specter', 'Pallas', 'Specter the Unchained', 'Horn', 'Exusiai the New Covenant', 'Pramanix the Prerita', 'Lemuen',
		'Sakiko Togawa', 'Thorns', 'Qiubai', 'Blaze', 'Degenbrecher', 'SilverAsh', 'Irene', 'Amiya', 'Midnight',
		'Kroos the Keen Glint', "Kal'tsit", 'Ansel', 'Fang', 'Spot', 'Asbestos', 'Dur-nar', 'Steward', 'Kroos', 'Orchid',
		'Ulpianus', 'Pepe', 'Gladiia',
	],
	Sami: [
		"Wiš'adel", 'Reed the Flame Shadow', "Kal'tsit", 'SilverAsh', 'SilverAsh the Reignfrost', 'Degenbrecher', "Ch'en the Holungday",
		"Ch'en the Dawnstreak", 'Zima the Raging Tide', 'Sakiko Togawa', 'Ulpianus', 'Gavial the Invincible', 'Pepe', 'Humus',
		'La Pluma', 'Qiubai', 'Mountain', 'Kazemaru', 'Highmore', 'Executor the Ex Foedere', 'Blaze', 'Pallas', 'Doc', 'Irene',
		'Horn', 'Asbestos', 'Spot', 'Exusiai the New Covenant', 'Kroos', 'Ansel', "Kal'tsit Esperanta", 'Fang',
		'Pramanix the Prerita', 'Lappland the Decadenza', 'Goldenglow', 'Lin', 'Lemuen', 'Typhon', 'Amiya',
	],
	Sarkaz: [
		"Wiš'adel", 'Reed the Flame Shadow', "Kal'tsit", 'SilverAsh', 'SilverAsh the Reignfrost', 'Degenbrecher', "Ch'en the Holungday",
		"Ch'en the Dawnstreak", 'Zima the Raging Tide', 'Sakiko Togawa', 'Ulpianus', 'Gavial the Invincible', 'Pepe', 'Humus',
		'La Pluma', 'Qiubai', 'Mountain', 'Kazemaru', 'Highmore', 'Executor the Ex Foedere', 'Blaze', 'Pallas', 'Irene', 'Gummy',
		'Horn', 'Asbestos', 'Spot', 'Exusiai the New Covenant', 'May', 'Meteor', 'Kroos', 'Purestream', 'Sussurro', 'Gavial',
		'Ansel', "Kal'tsit Esperanta", 'Courier', 'Fang', 'Pramanix the Prerita', 'Lappland the Decadenza', 'Goldenglow', 'Lin',
		'Lemuen', 'Typhon', 'Totter', 'Shirayuki', 'Luo Xiaohei', 'Tin Man', 'Amiya', 'Caper', 'Ethan', 'Arene',
	],
	JieGarden: [
		"Wiš'adel", 'Exusiai the New Covenant', 'Raidian', "Kal'tsit", 'SilverAsh', 'SilverAsh the Reignfrost', "Ch'en the Holungday",
		"Ch'en the Dawnstreak", 'Zima the Raging Tide', 'Sakiko Togawa', 'Ulpianus', 'Gavial the Invincible', 'Pepe', 'Humus',
		'La Pluma', 'Qiubai', 'Mountain', 'Kazemaru', 'Highmore', 'Executor the Ex Foedere', 'Blaze', 'Pallas', 'Degenbrecher',
		'Irene', 'Gummy', 'Horn', 'Asbestos', 'Spot', 'May', 'Meteor', 'Kroos', 'Purestream', 'Sussurro', 'Gavial', 'Ansel',
		"Kal'tsit Esperanta", 'Courier', 'Fang', 'Pramanix the Prerita', 'Lappland the Decadenza', 'Goldenglow', 'Lin', 'Lemuen',
		'Typhon', 'Totter', 'Shirayuki', 'Luo Xiaohei', 'Amiya', 'Caper', 'Ethan', 'Arene',
	],
	BlackFlow: [
		"Wiš'adel", 'Exusiai the New Covenant', "Kal'tsit", 'SilverAsh', 'SilverAsh the Reignfrost', "Ch'en the Holungday",
		"Ch'en the Dawnstreak", 'Zima the Raging Tide', 'Sakiko Togawa', 'Ulpianus', 'Gavial the Invincible', 'Pepe', 'Humus',
		'La Pluma', 'Qiubai', 'Mountain', 'Kazemaru', 'Highmore', 'Executor the Ex Foedere', 'Blaze', 'Pallas', 'Degenbrecher',
		'Irene', 'Gummy', 'Horn', 'Asbestos', 'Spot', 'May', 'Meteor', 'Kroos', 'Purestream', 'Sussurro', 'Gavial', 'Ansel',
		"Kal'tsit Esperanta", 'Courier', 'Fang', 'Pramanix the Prerita', 'Lappland the Decadenza', 'Goldenglow', 'Lin', 'Lemuen',
		'Typhon', 'Totter', 'Shirayuki', 'Luo Xiaohei', 'Amiya', 'Caper', 'Ethan', 'Arene',
	],
};

// Operator catalog for OperProgress (excludes Amiya forms per OperProgressConfig.kt) and fallback operator search
interface OperCatalogEntry {
	id: string;
	zh: string;
	en: string;
	rarity: 3 | 4 | 5 | 6;
	role?: string;
}

const OPER_PROGRESS_CATALOG: OperCatalogEntry[] = [
	{ id: 'char_1035_wisdel', zh: '维什戴尔', en: "Wiš'adel", rarity: 6, role: 'sniper' },
	{ id: 'char_4133_logos', zh: '逻各斯', en: 'Logos', rarity: 6, role: 'caster' },
	{ id: 'char_2025_shu', zh: '黍', en: 'Shu', rarity: 6, role: 'defender' },
	{ id: 'char_4064_mlynar', zh: '玛恩纳', en: 'Młynar', rarity: 6, role: 'guard' },
	{ id: 'char_4087_ines', zh: '伊内丝', en: 'Ines', rarity: 6, role: 'vanguard' },
	{ id: 'char_4116_blkkgt', zh: '锏', en: 'Degenbrecher', rarity: 6, role: 'guard' },
	{ id: 'char_4145_ulpian', zh: '乌尔比安', en: 'Ulpianus', rarity: 6, role: 'guard' },
	{ id: 'char_1028_texas2', zh: '缄默德克萨斯', en: 'Texas the Omertosa', rarity: 6, role: 'specialist' },
	{ id: 'char_1029_yato2', zh: '麒麟R夜刀', en: 'Kirin R Yato', rarity: 6, role: 'specialist' },
	{ id: 'char_1016_agoat2', zh: '纯烬艾雅法拉', en: 'Eyjafjalla the Hvít Aska', rarity: 6, role: 'medic' },
	{ id: 'char_1026_gvial2', zh: '百炼嘉维尔', en: 'Gavial the Invincible', rarity: 6, role: 'guard' },
	{ id: 'char_1013_chen2', zh: '假日威龙陈', en: "Ch'en the Holungday", rarity: 6, role: 'sniper' },
	{ id: 'char_1020_reed2', zh: '焰影苇草', en: 'Reed the Flame Shadow', rarity: 6, role: 'medic' },
	{ id: 'char_293_thorns', zh: '棘刺', en: 'Thorns', rarity: 6, role: 'guard' },
	{ id: 'char_172_svrash', zh: '银灰', en: 'SilverAsh', rarity: 6, role: 'guard' },
	{ id: 'char_003_kalts', zh: '凯尔希', en: "Kal'tsit", rarity: 6, role: 'medic' },
	{ id: 'char_202_demkni', zh: '塞雷娅', en: 'Saria', rarity: 6, role: 'defender' },
	{ id: 'char_222_bpipe', zh: '风笛', en: 'Bagpipe', rarity: 6, role: 'vanguard' },
	{ id: 'char_264_f12yin', zh: '山', en: 'Mountain', rarity: 6, role: 'guard' },
	{ id: 'char_2012_typhon', zh: '提丰', en: 'Typhon', rarity: 6, role: 'sniper' },
	{ id: 'char_4146_nymph', zh: '妮芙', en: 'Nymph', rarity: 6, role: 'caster' },
	{ id: 'char_4132_ascln', zh: '阿斯卡纶', en: 'Ascalon', rarity: 6, role: 'specialist' },
	{ id: 'char_1038_whitw2', zh: '荒芜拉普兰德', en: 'Lappland the Decadenza', rarity: 6, role: 'caster' },
	{ id: 'char_4141_sakiko', zh: '丰川祥子', en: 'Sakiko Togawa', rarity: 6, role: 'guard' },
	{ id: 'char_421_crow', zh: '羽毛笔', en: 'La Pluma', rarity: 5, role: 'guard' },
	{ id: 'char_140_whitew', zh: '拉普兰德', en: 'Lappland', rarity: 5, role: 'guard' },
	{ id: 'char_128_plosis', zh: '白面鸮', en: 'Ptilopsis', rarity: 5, role: 'medic' },
	{ id: 'char_401_elysm', zh: '极境', en: 'Elysium', rarity: 5, role: 'vanguard' },
	{ id: 'char_1021_kroos2', zh: '寒芒克洛丝', en: 'Kroos the Keen Glint', rarity: 5, role: 'sniper' },
	{ id: 'char_151_myrtle', zh: '桃金娘', en: 'Myrtle', rarity: 4, role: 'vanguard' },
	{ id: 'char_237_gravel', zh: '砾', en: 'Gravel', rarity: 4, role: 'specialist' },
	{ id: 'char_4081_warmy', zh: '休谟斯', en: 'Humus', rarity: 4, role: 'guard' },
	{ id: 'char_196_sunbr', zh: '古米', en: 'Gummy', rarity: 4, role: 'defender' },
	{ id: 'char_298_susuro', zh: '苏苏洛', en: 'Sussurro', rarity: 4, role: 'medic' },
	{ id: 'char_124_kroos', zh: '克洛丝', en: 'Kroos', rarity: 3, role: 'sniper' },
	{ id: 'char_284_spot', zh: '斑点', en: 'Spot', rarity: 3, role: 'defender' },
	{ id: 'char_212_ansel', zh: '安赛尔', en: 'Ansel', rarity: 3, role: 'medic' },
	{ id: 'char_123_fang', zh: '芬', en: 'Fang', rarity: 3, role: 'vanguard' },
	{ id: 'char_208_melan', zh: '玫兰莎', en: 'Melantha', rarity: 3, role: 'guard' },
];

const ALL_KNOWN_OPERATOR_NAMES: string[] = (() => {
	const set = new Set<string>(['Mechanic', 'Togawa Sakiko', 'Wisadel', "Wis'adel"]);
	for (const list of Object.values(RECOMMENDED_OPERS_ZH)) {
		for (const n of list) set.add(n);
	}
	for (const list of Object.values(RECOMMENDED_OPERS_EN)) {
		for (const n of list) set.add(n);
	}
	for (const op of OPER_PROGRESS_CATALOG) {
		set.add(op.zh);
		set.add(op.en);
	}
	return Array.from(set);
})();

const KNOWN_OPER_LOWER_SET = new Set(ALL_KNOWN_OPERATOR_NAMES.map((n) => n.toLowerCase()));

function isKnownOperator(name: string): boolean {
	return KNOWN_OPER_LOWER_SET.has(name.trim().toLowerCase());
}

function hashAvatarIndex(str: string, mod: number): number {
	if (mod <= 0) return 0;
	let h = 0;
	for (let i = 0; i < str.length; i++) {
		h = (h * 31 + str.charCodeAt(i)) >>> 0;
	}
	return h % mod;
}

function getOperAvatar(nameOrId: string, host: SimHost): string {
	const list = host.assets.opers;
	if (!list || list.length === 0) return '';
	return list[hashAvatarIndex(nameOrId, list.length)];
}

// Collectible mode expected rewards
interface CollectibleRewardSpec {
	key: string;
	zh: string;
	en: string;
	themes: RogueThemeKey[];
}

const COLLECTIBLE_REWARDS: CollectibleRewardSpec[] = [
	{ key: 'hot_water', zh: '热水壶', en: 'Hot Water Kettle', themes: ['Phantom', 'Mizuki', 'Sami', 'Sarkaz', 'JieGarden'] },
	{ key: 'shield', zh: '盾', en: 'Shield', themes: ['Phantom', 'Mizuki', 'Sami', 'Sarkaz', 'JieGarden'] },
	{ key: 'ingot', zh: '锭', en: 'Ingot', themes: ['Phantom', 'Mizuki', 'Sami', 'Sarkaz', 'JieGarden'] },
	{ key: 'hope', zh: '希望', en: 'Hope', themes: ['Phantom', 'Mizuki', 'Sami', 'Sarkaz'] },
	{ key: 'random', zh: '随机奖励', en: 'Random Reward', themes: ['Phantom', 'Mizuki', 'Sami', 'Sarkaz', 'JieGarden'] },
	{ key: 'key', zh: '钥匙', en: 'Key', themes: ['Mizuki'] },
	{ key: 'dice', zh: '骰子', en: 'Dice', themes: ['Mizuki'] },
	{ key: 'ideas', zh: '构想', en: 'Plan', themes: ['Sarkaz'] },
	{ key: 'ticket', zh: '票券', en: 'Coupon', themes: ['JieGarden'] },
];

function getCollectibleAwardKeys(theme: RogueThemeKey): string[] {
	if (theme === 'BlackFlow') {
		return ['hot_water', 'shield', 'ingot', 'hope', 'random'];
	}
	return COLLECTIBLE_REWARDS.filter((r) => r.themes.includes(theme)).map((r) => r.key);
}

// BlackFlow StartRun options
interface BlackFlowAnimalSpec {
	key: string;
	zh: string;
	en: string;
	tipZh?: string;
	tipEn?: string;
}

const BLACKFLOW_ANIMALS: BlackFlowAnimalSpec[] = [
	{ key: '', zh: '不要求', en: 'No requirement' },
	{
		key: 'swaddled_cat',
		zh: '襁褓中的猫',
		en: 'Swaddled Cat',
		tipZh: '下一局开局额外获得 5 源石锭。',
		tipEn: 'Gain 5 extra Originium Ingots at the start of the next run.',
	},
	{
		key: 'swaddled_dog',
		zh: '襁褓中的狗',
		en: 'Swaddled Dog',
		tipZh: '下一局开局额外获得 1 希望。',
		tipEn: 'Gain 1 extra Hope at the start of the next run.',
	},
	{
		key: 'swaddled_cerberus',
		zh: '襁褓三头犬',
		en: 'Swaddled Cerberus',
		tipZh: '下一局多一次支援选择机会。培育所在的这一局须至少通过两层。',
		tipEn: 'Grants one extra support selection in the next run. The run in which it is cultivated must pass through at least two floors.',
	},
	{
		key: 'swaddled_feathered_serpent',
		zh: '襁褓羽蛇',
		en: 'Swaddled Feathered Serpent',
		tipZh: '下一局的支援选项里多一个随机的蓝色襁褓生灵。培育所在的这一局须至少通过两层。',
		tipEn: 'Adds a random blue swaddled creature to the support options in the next run. The run in which it is cultivated must pass through at least two floors.',
	},
];

interface BlackFlowRewardSpec {
	id: string;
	zh: string;
	en: string;
	subZh: string;
	subEn: string;
}

const BLACKFLOW_NORMAL_REWARDS: BlackFlowRewardSpec[] = [
	{ id: 'unnumbered_item', zh: '未编号物', en: 'Unnumbered Item', subZh: '获得 1 件普通收藏品。', subEn: 'Gain 1 normal collectible.' },
	{ id: 'survey_advance', zh: '调查预付款', en: 'Survey Advance', subZh: '获得 8 源石锭。', subEn: 'Gain 8 Originium Ingots.' },
	{ id: 'space_lease', zh: '空间租赁', en: 'Space Lease', subZh: '消耗 6 源石锭，零件箱容量 +2。', subEn: 'Spend 6 Originium Ingots; parts box capacity +2.' },
	{ id: 'regression_compensation', zh: '退行补偿', en: 'Regression Compensation', subZh: '消耗 2 目标生命值上限，获得 1 件随机收藏品。', subEn: 'Spend 2 max Life Points; gain 1 random collectible.' },
	{ id: 'forest_ride', zh: '林间代步', en: 'Forest Ride', subZh: '获得 1 件加工品。', subEn: 'Gain 1 processing item.' },
	{ id: 'nest_parasitism', zh: '巢寄生', en: 'Brood Parasitism', subZh: '零件箱容量 -1，获得 1 件稀有收藏品。', subEn: 'Parts box capacity -1; gain 1 rare collectible.' },
];

const BLACKFLOW_SERPENT_REWARDS: BlackFlowRewardSpec[] = [
	{ id: 'pegasus', zh: '襁褓天马', en: 'Swaddled Pegasus', subZh: '每一层额外获得 1 行动力。', subEn: 'Gain 1 extra AP on each floor.' },
	{ id: 'hippogriff', zh: '襁褓骏鹰', en: 'Swaddled Hippogriff', subZh: '初始额外获得 1 希望，前 2 层初始揭露全部视野。', subEn: 'Start with 1 extra Hope; the first 2 floors are fully revealed from the start.' },
	{ id: 'dragon', zh: '襁褓巨龙', en: 'Swaddled Dragon', subZh: '前 2 层中所有敌人的最大生命值 -50%。', subEn: 'All enemies on the first 2 floors have -50% max HP.' },
	{ id: 'hydra', zh: '襁褓九头蛇', en: 'Swaddled Hydra', subZh: '所有敌人的攻击和生命值 +30%；每次进入新层，我方单位攻击力和生命值 +10%。', subEn: 'All enemies gain +30% ATK and HP; each time a new floor is entered, friendly units gain +10% ATK and HP.' },
	{ id: 'bai_ze', zh: '襁褓白泽', en: 'Swaddled Bai Ze', subZh: '临时招募干员的出现概率提升。', subEn: 'Increases the chance of temporary recruitment operators appearing.' },
	{ id: 'golden_crow', zh: '襁褓金乌', en: 'Swaddled Golden Crow', subZh: '进入第三层血色空脉时获得 3 个随机收藏品。', subEn: 'Gain 3 random collectibles upon entering Floor 3.' },
];

const BLACKFLOW_DEFAULT_PRIORITY = [
	'pegasus',
	'space_lease',
	'forest_ride',
	'unnumbered_item',
	'regression_compensation',
	'survey_advance',
	'nest_parasitism',
	'hippogriff',
	'dragon',
	'hydra',
	'bai_ze',
	'golden_crow',
];

const BLACKFLOW_ALL_REWARD_MAP: Record<string, BlackFlowRewardSpec> = (() => {
	const m: Record<string, BlackFlowRewardSpec> = {};
	for (const r of BLACKFLOW_NORMAL_REWARDS) m[r.id] = r;
	for (const r of BLACKFLOW_SERPENT_REWARDS) m[r.id] = r;
	return m;
})();

// Depot Maintain Catalog & Presets
interface DepotCatalogItem {
	id: string;
	zh: string;
	en: string;
	badge: string;
	color: string;
	stock: number;
	dualExtra?: number; // extra packs when dual-chip conversion is enabled
	permStages: string[];
	eventStages?: string[];
}

const DEPOT_CATALOG: DepotCatalogItem[] = [
	{ id: '4001', zh: '龙门币', en: 'LMD', badge: 'LMD', color: '#0288d1', stock: 1284500, permStages: ['CE-6', 'CE-5'] },
	{ id: '4006', zh: '采购凭证', en: 'Purchase Certificate', badge: 'AP', color: '#d32f2f', stock: 1420, permStages: ['AP-5', 'AP-4'] },
	{ id: '3303', zh: '技巧概要·卷3', en: 'Skill Summary - 3', badge: 'CA3', color: '#1976d2', stock: 135, permStages: ['CA-5'] },
	{ id: '3261', zh: '医疗芯片', en: 'Medic Chip', badge: 'MED1', color: '#388e3c', stock: 8, permStages: ['PR-A-1'] },
	{ id: '3231', zh: '重装芯片', en: 'Defender Chip', badge: 'DEF1', color: '#5d4037', stock: 12, permStages: ['PR-A-1'] },
	{ id: '3251', zh: '术师芯片', en: 'Caster Chip', badge: 'CAS1', color: '#7b1fa2', stock: 6, permStages: ['PR-B-1'] },
	{ id: '3241', zh: '狙击芯片', en: 'Sniper Chip', badge: 'SNI1', color: '#e65100', stock: 14, permStages: ['PR-B-1'] },
	{ id: '3211', zh: '先锋芯片', en: 'Vanguard Chip', badge: 'VAN1', color: '#00796b', stock: 22, permStages: ['PR-C-1'] },
	{ id: '3271', zh: '辅助芯片', en: 'Supporter Chip', badge: 'SUP1', color: '#00838f', stock: 10, permStages: ['PR-C-1'] },
	{ id: '3221', zh: '近卫芯片', en: 'Guard Chip', badge: 'GRD1', color: '#c62828', stock: 5, permStages: ['PR-D-1'] },
	{ id: '3281', zh: '特种芯片', en: 'Specialist Chip', badge: 'SPC1', color: '#455a64', stock: 18, permStages: ['PR-D-1'] },
	{ id: '3262', zh: '医疗芯片组', en: 'Medic Chip Pack', badge: 'MED2', color: '#2e7d32', stock: 16, dualExtra: 8, permStages: ['PR-A-2'] },
	{ id: '3232', zh: '重装芯片组', en: 'Defender Chip Pack', badge: 'DEF2', color: '#4e342e', stock: 20, dualExtra: 12, permStages: ['PR-A-2'] },
	{ id: '3252', zh: '术师芯片组', en: 'Caster Chip Pack', badge: 'CAS2', color: '#6a1b9a', stock: 10, dualExtra: 6, permStages: ['PR-B-2'] },
	{ id: '3242', zh: '狙击芯片组', en: 'Sniper Chip Pack', badge: 'SNI2', color: '#ef6c00', stock: 28, dualExtra: 8, permStages: ['PR-B-2'] },
	{ id: '3212', zh: '先锋芯片组', en: 'Vanguard Chip Pack', badge: 'VAN2', color: '#00695c', stock: 12, dualExtra: 4, permStages: ['PR-C-2'] },
	{ id: '3272', zh: '辅助芯片组', en: 'Supporter Chip Pack', badge: 'SUP2', color: '#006064', stock: 14, dualExtra: 4, permStages: ['PR-C-2'] },
	{ id: '3222', zh: '近卫芯片组', en: 'Guard Chip Pack', badge: 'GRD2', color: '#b71c1c', stock: 8, dualExtra: 6, permStages: ['PR-D-2'] },
	{ id: '3282', zh: '特种芯片组', en: 'Specialist Chip Pack', badge: 'SPC2', color: '#37474f', stock: 24, dualExtra: 10, permStages: ['PR-D-2'] },
	{ id: '30013', zh: '固源岩组', en: 'Orirock Cluster', badge: 'T3', color: '#6d4c41', stock: 94, permStages: ['1-7', 'S2-12', '10-6'] },
	{ id: '30063', zh: '全新装置', en: 'Integrated Device', badge: 'T3', color: '#1565c0', stock: 42, permStages: ['9-10', '7-15'], eventStages: ['CW-8'] },
	{ id: '30033', zh: '聚酸酯组', en: 'Polyester Pack', badge: 'T3', color: '#2e7d32', stock: 68, permStages: ['7-4', '10-3'], eventStages: ['CW-9'] },
	{ id: '30093', zh: '研磨石', en: 'Grindstone', badge: 'T3', color: '#546e7a', stock: 51, permStages: ['10-17', '4-8'], eventStages: ['CW-10'] },
	{ id: '30043', zh: '异铁组', en: 'Oriron Cluster', badge: 'T3', color: '#37474f', stock: 63, permStages: ['S4-1', '9-4'] },
	{ id: '30073', zh: '扭转醇', en: 'Loxic Kohl', badge: 'T3', color: '#8e24aa', stock: 77, permStages: ['6-11', '4-4'] },
	{ id: '30083', zh: '轻锰矿', en: 'Manganese Ore', badge: 'T3', color: '#5e35b1', stock: 59, permStages: ['10-7', '4-7'] },
	{ id: '30103', zh: 'RMA70-12', en: 'RMA70-12', badge: 'T3', color: '#e65100', stock: 45, permStages: ['10-11', '4-9'] },
];

const DEPOT_ITEM_MAP: Record<string, DepotCatalogItem> = (() => {
	const m: Record<string, DepotCatalogItem> = {};
	for (const it of DEPOT_CATALOG) m[it.id] = it;
	return m;
})();

interface DepotPresetSpec {
	key: string;
	isActivity: boolean;
	zh: string;
	en: string;
	items: Array<{ stage: string; dropId: string; dropCount: number }>;
}

const DEPOT_PRESETS: DepotPresetSpec[] = [
	{
		key: 'CHIP_1',
		isActivity: false,
		zh: '低级芯片（全职业）',
		en: 'Chips (All Classes)',
		items: [
			{ stage: 'PR-A-1', dropId: '3261', dropCount: 20 },
			{ stage: 'PR-A-1', dropId: '3231', dropCount: 20 },
			{ stage: 'PR-B-1', dropId: '3251', dropCount: 20 },
			{ stage: 'PR-B-1', dropId: '3241', dropCount: 20 },
			{ stage: 'PR-C-1', dropId: '3211', dropCount: 20 },
			{ stage: 'PR-C-1', dropId: '3271', dropCount: 20 },
			{ stage: 'PR-D-1', dropId: '3221', dropCount: 20 },
			{ stage: 'PR-D-1', dropId: '3281', dropCount: 20 },
		],
	},
	{
		key: 'CHIP_2',
		isActivity: false,
		zh: '高级芯片组（全职业）',
		en: 'Chip Packs (All Classes)',
		items: [
			{ stage: 'PR-A-2', dropId: '3262', dropCount: 32 },
			{ stage: 'PR-A-2', dropId: '3232', dropCount: 32 },
			{ stage: 'PR-B-2', dropId: '3252', dropCount: 32 },
			{ stage: 'PR-B-2', dropId: '3242', dropCount: 32 },
			{ stage: 'PR-C-2', dropId: '3212', dropCount: 32 },
			{ stage: 'PR-C-2', dropId: '3272', dropCount: 32 },
			{ stage: 'PR-D-2', dropId: '3222', dropCount: 32 },
			{ stage: 'PR-D-2', dropId: '3282', dropCount: 32 },
		],
	},
	{
		key: 'LMD',
		isActivity: false,
		zh: '龙门币',
		en: 'LMD',
		items: [{ stage: 'CE-6', dropId: '4001', dropCount: 5000000 }],
	},
	{
		key: 'PURCHASE_CERTIFICATE',
		isActivity: false,
		zh: '采购凭证（红票）',
		en: 'Purchase Certificates',
		items: [{ stage: 'AP-5', dropId: '4006', dropCount: 8000 }],
	},
	{
		key: 'SKILL_SUMMARY_3',
		isActivity: false,
		zh: '技巧概要·卷3',
		en: 'Skill Summary - III',
		items: [{ stage: 'CA-5', dropId: '3303', dropCount: 400 }],
	},
	{
		key: 'ACT_LONE_TRAIL',
		isActivity: true,
		zh: '孤星',
		en: 'Lone Trail',
		items: [
			{ stage: 'CW-8', dropId: '30063', dropCount: 200 },
			{ stage: 'CW-9', dropId: '30033', dropCount: 200 },
			{ stage: 'CW-10', dropId: '30093', dropCount: 200 },
		],
	},
];

const STAGE_ALIASES: Record<string, string> = {
	龙门币: 'CE-6',
	钱: 'CE-6',
	'lungmen dollars': 'CE-6',
	lmd: 'CE-6',
	红票: 'AP-5',
	采购凭证: 'AP-5',
	技能书: 'CA-5',
	经验: 'LS-6',
	作战记录: 'LS-6',
	土: '1-7',
	搓玉: '1-7',
};

function resolveStageAlias(raw: string): { stage: string; converted: boolean } {
	const t = raw.trim();
	if (!t) return { stage: '', converted: false };
	const hit = STAGE_ALIASES[t.toLowerCase()] ?? STAGE_ALIASES[t];
	if (hit) return { stage: hit, converted: true };
	return { stage: t.toUpperCase(), converted: false };
}

/* =========================================================================
 * 2. DEFAULT STATE FACTORY & HELPERS
 * ========================================================================= */

export function createDefaultRogueOptState(defaultRogueTheme = 'BlackFlow'): RogueOptState {
	const validTheme = (ROGUE_THEMES.find((t) => t.key === defaultRogueTheme)?.key ?? 'BlackFlow') as RogueThemeKey;
	const defaultProfId = '7f3c9a12-4b8e-4d10-9c2a-81e50f4b6d01';

	return {
		rogue: {
			subTab: 0,
			theme: validTheme,
			difficulty: 999,
			mode: 'Exp',
			squad: '',
			roles: '稳扎稳打',
			startingOpers: ['', '', ''],
			openOperDropdown: null,
			investmentEnabled: true,
			investCountText: '999',
			stopWhenInvestmentFull: false,
			investmentWithMoreScore: false,
			useAdditionalStartingOpers: false,
			operSupport: [false, false, false],
			enableNonfriendSupport: false,
			startsCountText: '999999',
			stopAtFinalBoss: false,
			stopAtMaxLevel: false,
			blackFlowFastFlight: false,
			blackFlowEnding: 'Ending1',
			collectibleModeSquad: '',
			collectibleModeShopping: false,
			startWithEliteTwo: false,
			onlyStartWithEliteTwo: false,
			collectibleStartAwards: ['hot_water', 'hope', 'ideas'],
			monthlySquadAutoIterate: true,
			monthlySquadCheckComms: true,
			deepExplorationAutoIterate: true,
			expectedCollapsalParadigms: '',
			playtimeTarget: 'Ling',
			blackFlowAnimal1: '',
			blackFlowAnimal2: '',
			blackFlowStartRewards: [],
			blackFlowSerpentRewards: [],
			blackFlowStartUtopia: false,
			blackFlowRewardPriority: [...BLACKFLOW_DEFAULT_PRIORITY],
			blackFlowStartRunFastFlight: false,
			refreshTraderWithDice: false,
			firstFloorFoldartal: false,
			firstFloorFoldartals: '',
			newSquad2StartingFoldartal: false,
			newSquad2StartingFoldartals: '',
			startWithSeed: false,
			seed: '',
		},
		profiles: [
			{
				id: defaultProfId,
				name: '配置-1',
				runDurationLimitMinutes: null,
				defaultNum: 1,
			},
		],
		activeProfileId: defaultProfId,
		editingProfileId: null,
		editingProfileName: '',
		editingDurationProfileId: null,
		editingDurationDraft: '240',
		confirmDeleteProfileId: null,
		profileTaskChains: {},
		taskNameDrafts: {},
		nextSeq: 100,
		depot: {
			subTab: 0,
			updateDepot: true,
			skipDuringActivity: false,
			onlyFirstInsufficientPlan: false,
			sortByProgress: false,
			countDualChipAsChipPack: false,
			skipDuringResourceCollection: false,
			useAutoSeries: false,
			useMedicine: true,
			useStone: true,
			useExpiringMedicine: false,
			plans: [],
			presetOpen: false,
			selectedPreset: null,
			confirmClearOpen: false,
			undoPlan: null,
			editorMode: null,
			stagePickerOpen: false,
			draft: {
				id: '',
				isNew: true,
				dropId: '',
				stage: '',
				customStageMode: false,
				customStageInput: '',
				dropCountText: '20',
				useMedicine: false,
				medicineCountText: '0',
				useStone: false,
				stoneCountText: '0',
			},
		},
		switchThemes: [],
		operProg: {
			plans: [],
			expandedIds: [],
			pickerOpen: false,
			searchQuery: '',
			confirmClearOpen: false,
			importOpen: false,
			importDraft: '',
		},
	};
}

function getProfileDisplayName(p: ExtendedProfileItem, locale: SimLocale): string {
	if (p.defaultNum !== undefined) {
		return locale === 'en' ? `Profile ${p.defaultNum}` : `配置-${p.defaultNum}`;
	}
	return p.name;
}

function makeUuid(seq: number): string {
	const h1 = ((0x4a7c91e3 + seq * 0x13579bdf) >>> 0).toString(16).padStart(8, '0');
	const h2 = ((0x8b2d + seq * 73) & 0xffff).toString(16).padStart(4, '0');
	const h3 = (0x4000 | ((0x19f + seq * 37) & 0x0fff)).toString(16).padStart(4, '0');
	const h4 = (0x8000 | ((0x2c4 + seq * 53) & 0x3fff)).toString(16).padStart(4, '0');
	const h5 = ((0x5e19a4f02b11 + seq * 0x9e3779b9) % 0xffffffffffff).toString(16).padStart(12, '0');
	return `${h1}-${h2}-${h3}-${h4}-${h5}`;
}

function buildDefaultTaskChain(state: RogueOptState): TaskChainItem[] {
	return ALL_TASK_TYPES.filter((t) => t.inDefaultChain).map((t) => ({
		id: `task-p${++state.nextSeq}`,
		type: t.type,
		nameZh: t.nodeZh,
		nameEn: t.nodeEn,
		enabled: t.defaultEnabled,
	}));
}

function cloneTasks(tasks: TaskChainItem[], state: RogueOptState, keepIds = false): TaskChainItem[] {
	return tasks.map((t) => ({
		...t,
		id: keepIds ? t.id : `task-p${++state.nextSeq}`,
	}));
}

function nextDefaultProfileNum(profiles: ExtendedProfileItem[]): number {
	let maxNum = 0;
	for (const p of profiles) {
		if (p.defaultNum && p.defaultNum > maxNum) maxNum = p.defaultNum;
		const mZh = /^配置-(\d+)$/.exec(p.name);
		if (mZh) maxNum = Math.max(maxNum, parseInt(mZh[1], 10));
		const mEn = /^Profile (\d+)$/i.exec(p.name);
		if (mEn) maxNum = Math.max(maxNum, parseInt(mEn[1], 10));
	}
	return maxNum + 1;
}

/* =========================================================================
 * 3. MAIN DISPATCHER: renderRogueOrOptionalPanel
 * ========================================================================= */

export function renderRogueOrOptionalPanel(
	view: RightPaneMode,
	state: RogueOptState,
	tasks: TaskChainItem[],
	host: SimHost,
): string | null {
	if (view.mode === 'profile') {
		return renderProfileManagementPanel(state, host);
	}
	if (view.mode === 'addingTask') {
		return renderTaskGalleryView(host);
	}
	if (view.mode === 'editTask') {
		if (!view.selectedTask) {
			return renderEmptyStateHint('edit', host.locale);
		}
		return renderTaskManagementView(view.selectedTask, state, host);
	}
	// view.mode === 'normal'
	if (!view.selectedTask) {
		return renderEmptyStateHint('normal', host.locale);
	}
	if (BASIC_TASK_TYPES.has(view.selectedTask.type)) {
		return null;
	}
	switch (view.selectedTask.type) {
		case 'AUTO_ROGUELIKE':
			return renderRoguelikeConfigPanel(state.rogue, host);
		case 'DEPOT_MAINTAIN':
			return renderDepotMaintainPanel(state.depot, view.selectedTask, host);
		case 'SWITCH_THEME':
			return renderSwitchThemePanel(state.switchThemes, host);
		case 'OPER_PROGRESS':
			return renderOperProgressPanel(state.operProg, view.selectedTask, host);
		default:
			return null;
	}
}

/* =========================================================================
 * 4. PANEL RENDERERS
 * ========================================================================= */

/* --- 4.1 EmptyStateHint, TaskGalleryView, TaskManagementView --- */

function renderEmptyStateHint(variant: 'normal' | 'edit', locale: SimLocale): string {
	const isEn = locale === 'en';
	const reorderHint = isEn
		? 'Long-press and drag task items on the left to reorder them freely.'
		: '长按左侧任务项并拖拽，可自由调整执行顺序。';

	if (variant === 'normal') {
		const title = isEn ? 'Task Settings' : '配置任务';
		const hint1 = isEn
			? 'Select a task on the left to adjust its execution parameters here.'
			: '从左侧选择一个任务项，即可在此调整执行参数。';
		return `
			<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-empty-normal">
				<div class="msim-empty-hint">
					<h3 class="msim-empty-title">${escapeHtml(title)}</h3>
					<div class="msim-empty-row">${SIM_ICONS.info}<span>${escapeHtml(hint1)}</span></div>
					<div class="msim-empty-row">${SIM_ICONS.info}<span>${escapeHtml(reorderHint)}</span></div>
				</div>
			</div>
		`;
	}

	const title = isEn ? 'Edit Mode' : '编辑模式';
	const hint1 = isEn
		? 'Select a task on the left to rename it, delete it, and more.'
		: '选择左侧任务进行重命名、删除等操作。';
	const hint2 = isEn
		? 'Use "Add Task" on the left to append a new action to the end of the script.'
		: '点击左侧 ｢新增任务｣ 往脚本末尾添加新功能。';

	return `
		<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-empty-edit">
			<div class="msim-empty-hint">
				<h3 class="msim-empty-title">${escapeHtml(title)}</h3>
				<div class="msim-empty-row">${SIM_ICONS.info}<span>${escapeHtml(hint1)}</span></div>
				<div class="msim-empty-row">${SIM_ICONS.info}<span>${escapeHtml(hint2)}</span></div>
				<div class="msim-empty-row">${SIM_ICONS.info}<span>${escapeHtml(reorderHint)}</span></div>
			</div>
		</div>
	`;
}

function renderTaskGalleryView(host: SimHost): string {
	const isEn = host.locale === 'en';
	return `
		<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-task-gallery" style="padding:2px;">
			<div style="font-size:14.5px;line-height:20px;font-weight:500;color:var(--m3-primary);margin-bottom:4px;">
				${escapeHtml(isEn ? 'Select Task Type' : '选择任务类型')}
			</div>
			<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;padding-bottom:8px;">
				${ALL_TASK_TYPES.map(
					(t) => `
					<button
						type="button"
						data-act="ro-task-add"
						data-val="${t.type}"
						style="padding:11px 8px;border-radius:8px;border:1px solid var(--m3-outline-variant);background:var(--m3-surface-variant);color:var(--m3-on-surface);font-size:14px;line-height:19px;font-weight:500;text-align:center;cursor:pointer;"
					>${escapeHtml(isEn ? t.galleryEn : t.galleryZh)}</button>
				`,
				).join('')}
			</div>
		</div>
	`;
}

function getTaskNameValidation(raw: string, isEn: boolean): { isEmpty: boolean; isTooLong: boolean; errText: string } {
	const isEmpty = raw.trim().length === 0;
	const isTooLong = raw.length > 20;
	const errText = isEmpty
		? isEn
			? 'Name cannot be empty'
			: '名称不能为空'
		: isTooLong
			? isEn
				? 'Name must be at most 20 characters'
				: '名称长度不能超过 20 个字符'
			: '';
	return { isEmpty, isTooLong, errText };
}

function renderTaskManagementView(task: TaskChainItem, state: RogueOptState, host: SimHost): string {
	const isEn = host.locale === 'en';
	const spec = ALL_TASK_TYPES.find((t) => t.type === task.type);
	const typeLabel = spec ? (isEn ? spec.galleryEn : spec.galleryZh) : isEn ? 'Unknown Task' : '未知任务';
	const draftKey = `${task.id}:${host.locale}`;
	const currentVal =
		state.taskNameDrafts[draftKey] !== undefined
			? state.taskNameDrafts[draftKey]
			: (task.customName ?? (isEn ? task.nameEn : task.nameZh));
	const { isEmpty, isTooLong, errText } = getTaskNameValidation(currentVal, isEn);
	const isErr = isEmpty || isTooLong;
	const runBlocked = host.isTaskRunning;

	return `
		<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-task-manage" style="padding:4px 4px 8px;gap:0;">
			<div style="display:flex;align-items:center;gap:8px;">
				<span style="padding:2px 6px;border-radius:4px;background:var(--m3-secondary-container);color:var(--m3-on-secondary-container);font-size:13.5px;line-height:19px;font-weight:700;">
					${escapeHtml(isEn ? 'Editing' : '正在编辑')}
				</span>
				<span style="font-size:14.5px;line-height:20px;color:var(--m3-on-surface);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
					${escapeHtml(typeLabel)}
				</span>
			</div>

			<div style="height:18px;flex-shrink:0;"></div>

			<div data-task-name-box>
				${renderOutlinedField({
					fieldId: `task-edit-name-${task.id}`,
					value: currentVal,
					inputAct: 'roi-task-name',
					label: isEn ? 'Task Name' : '任务名称',
					error: isErr,
				})}
				<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:4px;min-height:15px;">
					<span data-task-name-err style="font-size:11.5px;line-height:15px;color:var(--m3-error);">${escapeHtml(errText)}</span>
					<span data-task-name-cnt style="font-size:11px;line-height:14px;color:${isTooLong ? 'var(--m3-error)' : 'var(--m3-on-surface-variant)'};margin-left:auto;">${currentVal.length}/20</span>
				</div>
			</div>

			<div style="height:14px;flex-shrink:0;"></div>

			<button
				type="button"
				class="msim-btn-outlined"
				style="width:100%;border-radius:4px;${runBlocked ? 'opacity:0.38;cursor:default;' : ''}"
				${runBlocked ? 'disabled' : 'data-act="ro-task-run-here"'}
			>
				${SIM_ICONS.play}
				<span>${escapeHtml(isEn ? 'Run from Here' : '从此处运行')}</span>
			</button>

			<div style="height:8px;flex-shrink:0;"></div>

			<button
				type="button"
				class="msim-btn-outlined"
				style="width:100%;border-radius:4px;"
				data-act="ro-task-dup"
			>
				${SIM_ICONS.copy}
				<span>${escapeHtml(isEn ? 'Duplicate Task' : '复制任务')}</span>
			</button>

			<div style="height:8px;flex-shrink:0;"></div>

			<button
				type="button"
				class="msim-btn-outlined is-danger"
				style="width:100%;border-radius:4px;"
				data-act="ro-task-del"
			>
				${SIM_ICONS.delete}
				<span>${escapeHtml(isEn ? 'Delete Task' : '删除该任务')}</span>
			</button>
		</div>
	`;
}

/* --- 4.2 ProfileManagementPanel (编辑配置) --- */

function renderProfileManagementPanel(state: RogueOptState, host: SimHost): string {
	const isEn = host.locale === 'en';
	const canDelete = state.profiles.length > 1;
	const durEditable = !host.isTaskRunning;

	return `
		<div style="display:flex;flex-direction:column;flex:1;min-height:0;padding:2px 4px 4px;gap:10px;">
			<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-shrink:0;">
				<span style="font-size:16.5px;line-height:22px;font-weight:700;color:var(--m3-on-surface);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
					${escapeHtml(isEn ? 'Profile Management' : '配置管理')}
				</span>
				<button
					type="button"
					class="msim-btn-outlined is-primary-border"
					style="height:30px;padding:0 10px;border-radius:4px;font-size:13px;flex-shrink:0;"
					data-act="ro-prof-new"
				>${escapeHtml(isEn ? 'New Profile' : '新建配置')}</button>
			</div>

			<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-profiles" style="gap:8px;">
				${state.profiles
					.map((p) => {
						const isActive = p.id === state.activeProfileId;
						const isEditing = p.id === state.editingProfileId;
						const isConfirmDel = p.id === state.confirmDeleteProfileId && canDelete;
						const dispName = getProfileDisplayName(p, host.locale);
						const mins = p.runDurationLimitMinutes;

						return `
							<div style="border-radius:4px;border:1px solid ${isActive ? 'var(--m3-primary-alpha-50)' : 'var(--m3-outline-variant)'};background:${isActive ? 'var(--m3-primary-alpha-12)' : 'var(--m3-surface)'};display:flex;flex-direction:column;">
								<div style="display:flex;align-items:center;padding:4px 4px 4px 6px;gap:2px;">
									<div
										data-act="ro-prof-select"
										data-val="${escapeHtml(p.id)}"
										style="flex:1;min-width:0;display:flex;align-items:center;gap:8px;padding:3px 0;cursor:pointer;"
									>
										${renderRadio(isActive)}
										<span style="font-size:14.5px;line-height:20px;font-weight:${isActive ? 500 : 400};color:${isActive ? 'var(--m3-on-primary-container)' : 'var(--m3-on-surface)'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
											${escapeHtml(dispName)}
										</span>
									</div>
									<button
										type="button"
										class="msim-tf-icon-btn"
										style="width:28px;height:28px;"
										data-act="ro-prof-edit-toggle"
										data-val="${escapeHtml(p.id)}"
										aria-label="${isEn ? 'Rename' : '重命名'}"
									>${SIM_ICONS.edit}</button>
									<button
										type="button"
										class="msim-tf-icon-btn"
										style="width:28px;height:28px;"
										data-act="ro-prof-copy"
										data-val="${escapeHtml(p.id)}"
										aria-label="${isEn ? 'Copy' : '复制'}"
									>${SIM_ICONS.copy}</button>
									<button
										type="button"
										class="msim-tf-icon-btn"
										style="width:28px;height:28px;color:${canDelete ? 'var(--m3-error-82)' : 'var(--m3-on-surface-38)'};${canDelete ? '' : 'cursor:default;'}"
										${canDelete ? `data-act="ro-prof-del-ask" data-val="${escapeHtml(p.id)}"` : 'disabled'}
										aria-label="${isEn ? 'Delete' : '删除'}"
									>${SIM_ICONS.delete}</button>
								</div>

								${
									isConfirmDel
										? `
										<div style="margin:0 8px 8px;padding:8px 10px;border-radius:6px;background:var(--m3-error-container);color:var(--m3-on-error-container);border:1px solid var(--m3-error-45);display:flex;flex-direction:column;gap:8px;">
											<div style="display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700;">
												${SIM_ICONS.warning}
												<span>${escapeHtml(isEn ? 'Confirm Delete' : '确认删除')}</span>
											</div>
											<div style="font-size:12.5px;line-height:17px;">
												${escapeHtml(isEn ? `Delete profile "${dispName}"? This action cannot be undone.` : `确定要删除配置「${dispName}」吗？此操作不可撤销。`)}
											</div>
											<div style="display:flex;justify-content:flex-end;gap:6px;">
												<button type="button" class="msim-btn-outlined is-on-surface" style="height:28px;padding:0 10px;font-size:12px;" data-act="ro-prof-del-cancel">${escapeHtml(isEn ? 'Cancel' : '取消')}</button>
												<button type="button" class="msim-btn-filled is-danger" style="height:28px;padding:0 10px;font-size:12px;" data-act="ro-prof-del-ok" data-val="${escapeHtml(p.id)}">${escapeHtml(isEn ? 'Delete' : '删除')}</button>
											</div>
										</div>
									`
										: ''
								}

								${
									isEditing
										? `
										<div style="padding:2px 8px 8px;display:flex;flex-direction:column;gap:6px;">
											<div style="display:flex;align-items:center;gap:6px;">
												<div style="flex:1;min-width:0;">
													${renderOutlinedField({
														fieldId: `prof-rename-${p.id}`,
														value: state.editingProfileName,
														inputAct: 'roi-prof-rename',
													})}
												</div>
												<button
													type="button"
													data-act="ro-prof-rename-ok"
													data-val="${escapeHtml(p.id)}"
													style="border:0;background:transparent;color:var(--m3-primary);font-size:12.5px;font-weight:600;padding:6px 6px;cursor:pointer;flex-shrink:0;"
												>${escapeHtml(isEn ? 'Confirm' : '确定')}</button>
											</div>

											<div style="display:flex;flex-direction:column;gap:4px;${durEditable ? '' : 'opacity:0.45;'}">
												<div
													${durEditable ? `data-act="ro-prof-dur-toggle" data-val="${escapeHtml(p.id)}"` : ''}
													style="min-height:30px;display:flex;align-items:center;gap:8px;border-radius:4px;cursor:${durEditable ? 'pointer' : 'default'};"
												>
													<span style="display:inline-flex;color:var(--m3-on-surface-variant);opacity:0.7;">${SIM_ICONS.timer}</span>
													<span style="flex:1;font-size:14px;line-height:19px;color:var(--m3-on-surface);">
														${escapeHtml(isEn ? 'Own run duration limit' : '单独设置运行时长上限')}
													</span>
													${renderCheckbox(mins !== null, undefined, undefined, !durEditable)}
												</div>

												${
													mins === null
														? `<div style="padding-left:24px;font-size:11px;line-height:14.5px;color:var(--m3-on-surface-variant);opacity:0.78;">
																${escapeHtml(
																	isEn
																		? 'When off, follows the global "Limit run duration" setting. When on, this limit applies regardless of the global switch.'
																		: '未开启时跟随全局「限制单次运行时长」；开启后不论全局开关，均按此时长计时',
																)}
															</div>`
														: state.editingDurationProfileId === p.id
															? `
																<div style="padding-left:24px;display:flex;flex-direction:column;gap:6px;">
																	<div style="font-size:12px;font-weight:600;color:var(--m3-on-surface);">
																		${escapeHtml(isEn ? 'Run duration limit' : '运行时长上限')}
																	</div>
																	${renderOutlinedField({
																		fieldId: `prof-dur-val-${p.id}`,
																		value: state.editingDurationDraft,
																		inputAct: 'roi-prof-dur-val',
																		label: isEn ? 'Minutes' : '分钟',
																		placeholder: isEn ? 'Range: 1–1440 min' : '范围 1–1440 分钟',
																		numeric: true,
																	})}
																	<div style="font-size:11px;color:var(--m3-on-surface-variant);">
																		${escapeHtml(isEn ? 'Range: 1–1440 min' : '范围 1–1440 分钟')}
																	</div>
																	<div style="display:flex;justify-content:flex-end;gap:6px;">
																		<button type="button" class="msim-btn-outlined" style="height:28px;padding:0 10px;font-size:12px;" data-act="ro-prof-dur-cancel">${escapeHtml(isEn ? 'Cancel' : '取消')}</button>
																		<button type="button" class="msim-btn-filled" style="height:28px;padding:0 10px;font-size:12px;" data-act="ro-prof-dur-save" data-val="${escapeHtml(p.id)}">${escapeHtml(isEn ? 'Confirm' : '确定')}</button>
																	</div>
																</div>
															`
															: `
																<div style="padding-left:24px;min-height:30px;display:flex;align-items:center;gap:2px;">
																	<button
																		type="button"
																		${durEditable ? `data-act="ro-prof-dur-edit" data-val="${escapeHtml(p.id)}"` : 'disabled'}
																		style="flex:1;display:inline-flex;align-items:center;gap:5px;border:0;background:transparent;padding:4px 0;color:var(--m3-primary);font-size:14px;font-weight:500;cursor:${durEditable ? 'pointer' : 'default'};text-align:left;"
																	>
																		<span>${escapeHtml(isEn ? `${mins} min` : `${mins} 分钟`)}</span>
																		<span style="display:inline-flex;transform:scale(0.88);">${SIM_ICONS.edit}</span>
																	</button>
																	<button
																		type="button"
																		class="msim-tf-icon-btn"
																		style="width:28px;height:28px;${mins <= 10 || !durEditable ? 'opacity:0.35;cursor:default;' : ''}"
																		${mins > 10 && durEditable ? `data-act="ro-prof-dur-step" data-val="${escapeHtml(p.id)}:-10"` : 'disabled'}
																		aria-label="${isEn ? 'Decrease duration' : '减少时长'}"
																	>${SIM_ICONS.remove}</button>
																	<button
																		type="button"
																		class="msim-tf-icon-btn"
																		style="width:28px;height:28px;${mins >= 1440 || !durEditable ? 'opacity:0.35;cursor:default;' : ''}"
																		${mins < 1440 && durEditable ? `data-act="ro-prof-dur-step" data-val="${escapeHtml(p.id)}:10"` : 'disabled'}
																		aria-label="${isEn ? 'Increase duration' : '增加时长'}"
																	>${SIM_ICONS.add}</button>
																</div>
															`
												}
											</div>

											<div style="display:flex;align-items:center;gap:4px;">
												<span style="flex:1;min-width:0;font-size:11px;line-height:14px;color:var(--m3-on-surface-variant);opacity:0.72;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
													ID: ${escapeHtml(p.id)}
												</span>
												<button
													type="button"
													class="msim-tf-icon-btn"
													style="width:26px;height:26px;"
													data-act="ro-prof-copy-id"
													data-val="${escapeHtml(p.id)}"
													aria-label="${isEn ? 'Copy Profile ID' : '复制 Profile ID'}"
												>${SIM_ICONS.copy}</button>
											</div>
										</div>
									`
										: ''
								}
							</div>
						`;
					})
					.join('')}
			</div>
		</div>
	`;
}

/* --- 4.3 AUTO_ROGUELIKE (自动肉鸽 / Auto I.S.) --- */

function getRecommendedOperatorsForSlot(theme: RogueThemeKey, host: SimHost): string[] {
	const useEn = host.locale === 'en' || host.clientType === 'YoStarEN';
	return useEn ? RECOMMENDED_OPERS_EN[theme] : RECOMMENDED_OPERS_ZH[theme];
}

function renderCoreCharFeedback(
	index: 0 | 1 | 2,
	val: string,
	editable: boolean,
	ddOpen: boolean,
	theme: RogueThemeKey,
	host: SimHost,
): { isInvalid: boolean; html: string } {
	const isEn = host.locale === 'en';
	const trimmed = val.trim();
	const isInvalid = trimmed !== '' && editable && !isKnownOperator(trimmed);
	const errHtml = isInvalid
		? `<div class="msim-error-banner">${escapeHtml(isEn ? 'Operator not found. This input will not take effect' : '未找到该干员，输入不会生效')}</div>`
		: '';

	let ddHtml = '';
	if (editable && ddOpen) {
		const recList = getRecommendedOperatorsForSlot(theme, host);
		const recSet = new Set(recList);
		const q = trimmed.toLowerCase();
		let suggestions = q ? recList.filter((c) => c.toLowerCase().includes(q)) : recList;
		if (suggestions.length === 0 && q) {
			suggestions = ALL_KNOWN_OPERATOR_NAMES.filter((c) => c.toLowerCase().includes(q)).slice(0, 15);
		}
		if (suggestions.length > 0) {
			ddHtml = `
				<div class="msim-scroll" style="max-height:146px;border-radius:8px;border:1px solid var(--m3-outline-variant);background:var(--m3-surface);display:flex;flex-direction:column;">
					${suggestions
						.map((name) => {
							const av = getOperAvatar(name, host);
							const isRec = recSet.has(name);
							return `
								<button
									type="button"
									data-act="ro-oper-pick"
									data-val="${index}:${escapeHtml(name)}"
									style="width:100%;border:0;background:transparent;padding:5px 10px;display:flex;align-items:center;gap:8px;cursor:pointer;text-align:left;"
								>
									${av ? `<img decoding="sync" src="${escapeHtml(av)}" alt="" style="width:26px;height:26px;border-radius:4px;object-fit:cover;flex-shrink:0;" />` : ''}
									<span style="font-size:13px;line-height:18px;color:${isRec ? 'var(--m3-primary)' : 'var(--m3-on-surface)'};">${escapeHtml(name)}</span>
								</button>
							`;
						})
						.join('')}
				</div>
			`;
		}
	}

	return { isInvalid, html: errHtml + ddHtml };
}

function renderCoreCharSelector(
	index: 0 | 1 | 2,
	r: RoguePanelState,
	flightLocked: boolean,
	host: SimHost,
): string {
	const isEn = host.locale === 'en';
	const op0Filled = r.startingOpers[0].trim() !== '';
	const op1Filled = r.startingOpers[1].trim() !== '';
	const editable =
		!flightLocked &&
		(index === 0 || (index === 1 && op0Filled) || (index === 2 && op0Filled && op1Filled));

	const val =
		index === 0 && flightLocked ? (isEn ? 'Mechanic' : '机械师') : r.startingOpers[index];
	const title =
		index === 0
			? isEn
				? 'Starting operator'
				: '开局干员'
			: isEn
				? `Starting operator ${index + 1}`
				: `第 ${index + 1} 位开局干员`;

	const showThemeTip = index === 0 && !flightLocked;
	const tipOpen = Boolean(host.tips['rogue-theme-tip']);
	const themeTipText = isEn ? THEME_TIPS[r.theme].en : THEME_TIPS[r.theme].zh;

	const ddOpen = editable && r.openOperDropdown === index;
	const recList = getRecommendedOperatorsForSlot(r.theme, host);
	const { isInvalid, html: feedbackHtml } = renderCoreCharFeedback(
		index,
		val,
		editable,
		ddOpen,
		r.theme,
		host,
	);

	const clearBtn =
		editable && val.length > 0
			? `<button type="button" class="msim-tf-icon-btn" data-act="ro-oper-clear" data-val="${index}" aria-label="${isEn ? 'Clear' : '清除'}">${SIM_ICONS.close}</button>`
			: '';
	const ddBtn =
		editable && recList.length > 0
			? `<button type="button" class="msim-tf-icon-btn" data-act="ro-oper-dd" data-val="${index}" aria-label="${ddOpen ? (isEn ? 'Collapse' : '收起') : isEn ? 'Recommended' : '推荐'}">${ddOpen ? SIM_ICONS.chevronUp : SIM_ICONS.chevronDown}</button>`
			: '';
	const trailingHtml = `<span data-core-clear style="display:inline-flex;">${clearBtn}</span>${ddBtn}`;

	const avUrl = val.trim() !== '' ? getOperAvatar(val.trim(), host) : '';
	const avHtml = avUrl
		? `<img decoding="sync" src="${escapeHtml(avUrl)}" alt="" style="width:28px;height:28px;border-radius:5px;object-fit:cover;flex-shrink:0;" />`
		: '';

	return `
		<div data-core-char="${index}" style="display:flex;flex-direction:column;gap:4px;">
			<span style="font-size:12.5px;line-height:17px;font-weight:500;color:${editable ? 'var(--m3-on-surface)' : 'var(--m3-on-surface-38)'};">
				${escapeHtml(title)}
			</span>
			${
				showThemeTip
					? `
					<div style="display:flex;align-items:center;gap:4px;">
						${renderTipIcon('rogue-theme-tip', tipOpen)}
						<button type="button" class="msim-rainbow-tip" data-act="toggle-tip" data-val="rogue-theme-tip">${escapeHtml(isEn ? '← Highly recommended reading' : '←强烈推荐看')}</button>
					</div>
					${renderTipContent(themeTipText, tipOpen)}
				`
					: ''
			}
			<div style="display:flex;align-items:center;gap:8px;">
				<span data-core-av style="display:inline-flex;align-items:center;">${avHtml}</span>
				<div style="flex:1;min-width:0;">
					${renderOutlinedField({
						fieldId: `rogue-oper-${index}`,
						value: val,
						inputAct: `roi-oper-${index}`,
						placeholder: isEn ? 'Operator name (optional)' : '干员名称（可选）',
						disabled: !editable,
						error: isInvalid,
						trailingHtml,
					})}
				</div>
			</div>
			<div data-core-feedback style="display:flex;flex-direction:column;gap:4px;">${feedbackHtml}</div>
		</div>
	`;
}

function renderRoguelikeConfigPanel(r: RoguePanelState, host: SimHost): string {
	const isEn = host.locale === 'en';
	const tabsHtml = renderSubTabs(host.locale, r.subTab, 'ro-rogue-tab');

	if (r.subTab === 0) {
		const isNonCn = NON_CN_CLIENTS.has(host.clientType);
		const themeOptions = ROGUE_THEMES.map((t) => {
			let label = isEn ? t.en : t.zh;
			if (t.key === 'BlackFlow' && isNonCn) {
				label = isEn ? `${label} (Not yet adapted)` : `${label}（未适配）`;
			}
			return { value: t.key, label };
		});

		const maxDiff = ROGUE_THEMES.find((t) => t.key === r.theme)?.maxDiff ?? 16;
		const diffOptions: Array<{ value: number; label: string }> = [
			{ value: -1, label: isEn ? "Don't Switch" : '不切换' },
			{ value: 999, label: `MAX (${maxDiff})` },
		];
		for (let d = maxDiff; d >= 1; d--) {
			diffOptions.push({ value: d, label: String(d) });
		}
		diffOptions.push({ value: 0, label: 'MIN (0)' });

		const modeKeys = getModesForTheme(r.theme);
		const modeOptions = modeKeys.map((k) => ({
			value: k,
			label: isEn ? ROGUE_MODES_META[k].en : ROGUE_MODES_META[k].zh,
		}));
		const activeModeMeta = ROGUE_MODES_META[r.mode] ?? ROGUE_MODES_META.Exp;

		const flightLocked = r.theme === 'BlackFlow' && r.mode === 'Exp' && r.blackFlowFastFlight;
		const usesStartingSetup = r.mode !== 'Squad';

		const squadOpts = getSquadOptionsForTheme(r.theme, r.mode).map((s) => ({
			value: s.key,
			label: isEn ? s.en : s.zh,
		}));
		const selectedSquad = flightLocked
			? '特勤分队'
			: r.squad || (squadOpts[0]?.value ?? '指挥分队');

		const roleOpts = getRoleKeysForTheme(r.theme).map((rk) => ({
			value: rk,
			label: isEn ? ROLE_LABELS[rk].en : ROLE_LABELS[rk].zh,
		}));
		const selectedRole = flightLocked ? '稳扎稳打' : r.roles;

		return `
			${tabsHtml}
			<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-rogue-0" style="gap:11px;">
				${renderSelectableChipGroup({
					label: isEn ? 'I.S. Theme' : '肉鸽主题',
					selected: r.theme,
					options: themeOptions,
					act: 'ro-rogue-theme',
					mediumLabel: true,
				})}

				${renderSelectableChipGroup({
					label: isEn ? 'Difficulty' : '难度',
					selected: r.difficulty,
					options: diffOptions,
					act: 'ro-rogue-diff',
					mediumLabel: true,
				})}

				<div style="display:flex;flex-direction:column;gap:4px;">
					${renderSelectableChipGroup({
						label: isEn ? 'Strategy' : '策略',
						selected: r.mode,
						options: modeOptions,
						act: 'ro-rogue-mode',
						mediumLabel: true,
					})}
					<div class="msim-rogue-banner">
						${escapeHtml(isEn ? activeModeMeta.bannerEn : activeModeMeta.bannerZh)}
					</div>
				</div>

				${
					flightLocked
						? `<div style="font-size:12.5px;line-height:17.5px;color:var(--m3-primary);">
								${escapeHtml(
									isEn
										? '｢Fly to Floor 3 quickly｣ is checked in Advanced; squad, roles and starting operator are fixed to Special Squad, Slow and Steady Wins the Race and Mechanic until it is unchecked'
										: '已勾选高级设置里的 ｢快速飞三层｣，分队、职业组和开局干员固定为特勤分队、稳扎稳打和机械师，取消勾选后恢复',
								)}
							</div>`
						: ''
				}

				${
					usesStartingSetup
						? `
						${renderSelectableChipGroup({
							label: isEn ? 'Starting Squad' : '开局分队',
							selected: selectedSquad,
							options: squadOpts,
							act: 'ro-rogue-squad',
							disabled: flightLocked,
							mediumLabel: true,
						})}

						${renderSelectableChipGroup({
							label: isEn ? 'Starting Roles' : '开局职业组',
							selected: selectedRole,
							options: roleOpts,
							act: 'ro-rogue-role',
							disabled: flightLocked,
							mediumLabel: true,
						})}

						${renderCoreCharSelector(0, r, flightLocked, host)}

						${
							r.useAdditionalStartingOpers
								? `
								<div style="display:flex;flex-direction:column;gap:8px;">
									${renderCoreCharSelector(1, r, flightLocked, host)}
									${renderCoreCharSelector(2, r, flightLocked, host)}
								</div>
							`
								: ''
						}
					`
						: ''
				}
			</div>
		`;
	}

	// Tab 1: Advanced Settings
	return `
		${tabsHtml}
		<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-rogue-1" style="gap:11px;">
			${renderRoguelikeAdvancedBody(r, host)}
		</div>
	`;
}

function renderRoguelikeAdvancedBody(r: RoguePanelState, host: SimHost): string {
	const isEn = host.locale === 'en';
	const invLocked = r.mode === 'Investment';
	const invActive = invLocked || r.investmentEnabled;
	const usesStartingSetup = r.mode !== 'Squad';

	const op0 = r.startingOpers[0].trim();
	const op1 = r.startingOpers[1].trim();
	const op2 = r.startingOpers[2].trim();
	const f0 = op0 !== '';
	const f1 = f0 && op1 !== '';
	const f2 = f1 && op2 !== '';
	const anyUsesSupport =
		(f0 && r.operSupport[0]) ||
		(r.useAdditionalStartingOpers && f1 && r.operSupport[1]) ||
		(r.useAdditionalStartingOpers && f2 && r.operSupport[2]);

	const addOpersTip = isEn
		? `Once enabled, the 2nd and 3rd starting operators can be set in the general settings, and they are recruited in that order.
The three positions must not share a profession.
Recruitment only scans the first few pages for the given operator, so a low-cost operator may not be found; that position then falls back to the default strategy.
Put the operators you want most first.`
		: `开启后可在常规设置中填写第 2、3 位开局干员，招募按位置顺序进行。
三个位置的职业不能相同。
招募只在前几页内翻找指定干员，希望消耗低的干员可能找不到，届时该位置会回退默认策略。
建议将希望消耗高的干员排在前面。`;

	return `
		<div style="display:flex;flex-direction:column;gap:8px;">
			<p class="msim-sec-title">${escapeHtml(isEn ? 'Investment Settings' : '投资设置')}</p>
			${renderCheckRow({
				checked: invActive,
				label: isEn ? 'Invest ingots' : '投资源石锭',
				act: 'ro-inv-enable',
				disabled: invLocked,
			})}
			${
				invActive
					? `
					<div style="display:flex;flex-direction:column;gap:8px;margin-top:2px;">
						${renderOutlinedField({
							fieldId: 'rogue-invest-count',
							value: r.investCountText,
							inputAct: 'roi-invest-count',
							label: isEn ? 'Stops after investing N times' : '投资 N 个源石锭后停止任务',
							placeholder: '999',
							numeric: true,
						})}
						${
							r.mode !== 'Collectible'
								? renderCheckRow({
										checked: r.stopWhenInvestmentFull,
										label: isEn ? 'Stops when invested ingots reach limit' : '储备源石锭达到上限时停止',
										act: 'ro-inv-full',
									})
								: ''
						}
						${
							r.mode === 'Investment'
								? renderCheckRow({
										checked: r.investmentWithMoreScore,
										label: isEn
											? 'Investment mode enables shopping, recruitment, and entering the second floor'
											: '投资模式启用购物、招募、进2层',
										act: 'ro-inv-more',
									})
								: ''
						}
					</div>
				`
					: ''
			}
		</div>

		${renderDivider(true)}

		${
			usesStartingSetup
				? `
				<div style="display:flex;flex-direction:column;gap:10px;">
					<p class="msim-sec-title">${escapeHtml(isEn ? 'Support Unit Settings' : '助战设置')}</p>
					${renderCheckRow({
						checked: r.useAdditionalStartingOpers,
						label: isEn ? 'Enable the 2nd and 3rd starting operators' : '启用第 2、3 位开局干员',
						act: 'ro-add-opers',
						tipKey: 'rogue-add-opers-tip',
						tipOpen: Boolean(host.tips['rogue-add-opers-tip']),
						tipText: addOpersTip,
					})}
					${renderCheckRow({
						checked: f0 && r.operSupport[0],
						label: isEn
							? `Use a support unit for ${op0 || 'operator 1'}`
							: `${op0 || '第 1 位干员'} 使用助战`,
						act: 'ro-oper-sup',
						val: '0',
						disabled: !f0,
						tipKey: 'rogue-use-sup-tip',
						tipOpen: Boolean(host.tips['rogue-use-sup-tip']),
						tipText: isEn ? 'Enter the starting operator first' : '需先填写「开局干员」',
					})}
					${
						r.useAdditionalStartingOpers
							? `
							${renderCheckRow({
								checked: f1 && r.operSupport[1],
								label: isEn
									? `Use a support unit for ${op1 || 'operator 2'}`
									: `${op1 || '第 2 位干员'} 使用助战`,
								act: 'ro-oper-sup',
								val: '1',
								disabled: !f1,
							})}
							${renderCheckRow({
								checked: f2 && r.operSupport[2],
								label: isEn
									? `Use a support unit for ${op2 || 'operator 3'}`
									: `${op2 || '第 3 位干员'} 使用助战`,
								act: 'ro-oper-sup',
								val: '2',
								disabled: !f2,
							})}
						`
							: ''
					}
					${
						anyUsesSupport
							? renderCheckRow({
									checked: r.enableNonfriendSupport,
									label: isEn ? 'Enable non-friend support' : '可以使用非好友助战',
									act: 'ro-nonfriend-sup',
									disabled: !f0,
								})
							: ''
					}
				</div>
				${renderDivider(true)}
			`
				: ''
		}

		<div style="margin-top:2px;">
			${renderOutlinedField({
				fieldId: 'rogue-starts-count',
				value: r.startsCountText,
				inputAct: 'roi-starts-count',
				label: isEn ? 'Stops after starting N times' : '开始探索 N 次后停止任务',
				placeholder: '99999',
				numeric: true,
			})}
		</div>

		${renderDivider(true)}

		${renderRogueModeSpecificSettings(r, host)}
		${renderRogueThemeSpecificSettings(r, host)}
	`;
}

function renderRogueModeSpecificSettings(r: RoguePanelState, host: SimHost): string {
	const isEn = host.locale === 'en';
	const squadOpts = getSquadOptionsForTheme(r.theme, r.mode).map((s) => ({
		value: s.key,
		label: isEn ? s.en : s.zh,
	}));
	const effSquad = r.squad || (squadOpts[0]?.value ?? '指挥分队');

	switch (r.mode) {
		case 'Exp': {
			const bfFlightTip = isEn
				? `Always starts with Special Squad, Slow and Steady Wins the Race and your own Mechanic, recruits only the Mechanic, flies straight from Floor 2 to Floor 3 with the built-in Structural Principle, and restarts on arrival.
The squad, roles and starting operator in General settings cannot be edited while this is checked; unchecking it makes them editable again. When unchecked, the run plays toward the target ending and does not fly even if the starting setup matches this combination.
Do not check this if your Mechanic's talent is not fully unlocked, as the flight will fail.`
				: `固定用特勤分队、稳扎稳打和自己的机械师开局，只招机械师，第二层用自带的结构性原理直接飞到第三层，到达后重开。
勾选后常规设置里的分队、职业组和开局干员不能修改，取消勾选后恢复。不勾选时按目标结局打，开局配置是这套组合也不会飞。
机械师天赋没点满会飞不起来，请不要勾选。`;

			return `
				<div style="display:flex;flex-direction:column;gap:9px;">
					<p class="msim-sec-title">${escapeHtml(isEn ? 'Experience Mode Settings' : '刷等级模式设置')}</p>
					${
						r.theme !== 'Phantom'
							? renderCheckRow({
									checked: r.stopAtFinalBoss,
									label: isEn ? 'Stop before final boss' : '在第五层 BOSS 前暂停',
									act: 'ro-exp-boss',
								})
							: ''
					}
					${renderCheckRow({
						checked: r.stopAtMaxLevel,
						label: isEn ? 'Stop when max level is achieved' : '满级后自动停止',
						act: 'ro-exp-max',
					})}
					${
						r.theme === 'BlackFlow'
							? `
							${renderCheckRow({
								checked: r.blackFlowFastFlight,
								label: isEn ? 'Fly to Floor 3 quickly' : '快速飞三层',
								subtitle: isEn ? 'Requires a Mechanic with talent fully unlocked' : '需满天赋机械师',
								act: 'ro-bf-flight',
								tipKey: 'rogue-bf-flight-tip',
								tipOpen: Boolean(host.tips['rogue-bf-flight-tip']),
								tipText: bfFlightTip,
							})}
							${renderSelectableChipGroup({
								label: isEn ? 'Target Ending' : '目标结局',
								selected: r.blackFlowEnding,
								options: [
									{
										value: 'Ending1',
										label: isEn ? 'Ending 1 · Forced Restart' : '一结局 · 强制重启',
									},
								],
								act: 'ro-bf-ending',
								disabled: r.blackFlowFastFlight,
								mediumLabel: true,
							})}
							${
								r.blackFlowFastFlight
									? `<p class="msim-sec-sub">${escapeHtml(
											isEn
												? 'The ending can only be selected when ｢Fly to Floor 3 quickly｣ is unchecked'
												: '只有取消勾选 ｢快速飞三层｣ 才能选择结局',
										)}</p>`
									: ''
							}
						`
							: ''
					}
				</div>
			`;
		}

		case 'Investment':
			return '';

		case 'Collectible': {
			const selectedCollSquad = r.collectibleModeSquad || (squadOpts[0]?.value ?? '指挥分队');
			const isProfSquad = PROFESSIONAL_SQUADS.has(effSquad);
			const showE2 = (r.theme === 'Mizuki' || r.theme === 'Sami') && isProfSquad;
			const hideRewards = showE2 && r.startWithEliteTwo && r.onlyStartWithEliteTwo;
			const themeAwards = COLLECTIBLE_REWARDS.filter((aw) => aw.themes.includes(r.theme));
			const awardSet = new Set(r.collectibleStartAwards);

			return `
				<div style="display:flex;flex-direction:column;gap:9px;">
					<p class="msim-sec-title">${escapeHtml(isEn ? 'Collectible Mode Settings' : '刷开局模式设置')}</p>
					${renderSelectableChipGroup({
						label: isEn ? 'Squad to get collectibles' : '刷开局使用分队',
						selected: selectedCollSquad,
						options: squadOpts,
						act: 'ro-coll-squad',
						mediumLabel: true,
					})}
					${renderCheckRow({
						checked: r.collectibleModeShopping,
						label: isEn ? 'Enable shopping in the grinding mode' : '刷开局模式启用购物',
						act: 'ro-coll-shop',
					})}
					${
						showE2
							? `
							${renderCheckRow({
								checked: r.startWithEliteTwo,
								label: isEn
									? 'Repeat for the starting operator to reach Elite 2'
									: '凹「开局干员」直升精二',
								act: 'ro-coll-e2',
							})}
							${
								r.startWithEliteTwo
									? renderCheckRow({
											checked: r.onlyStartWithEliteTwo,
											label: isEn
												? 'Only repeat for the starting operator to reach Elite 2, without battle'
												: '只凹「开局干员」直升精二，不进行作战',
											act: 'ro-coll-only-e2',
										})
									: ''
							}
						`
							: ''
					}
					${
						!hideRewards
							? `
							<div style="display:flex;flex-direction:column;gap:6px;">
								<span style="font-size:12.5px;line-height:17px;font-weight:500;color:var(--m3-on-surface);">
									${escapeHtml(isEn ? 'Grinding mode expected rewards' : '刷开局期望奖励')}
								</span>
								<div style="padding-left:8px;display:flex;flex-direction:column;gap:6px;">
									${themeAwards
										.map((aw) =>
											renderCheckRow({
												checked: awardSet.has(aw.key),
												label: isEn ? aw.en : aw.zh,
												act: 'ro-coll-award',
												val: aw.key,
											}),
										)
										.join('')}
								</div>
							</div>
						`
							: ''
					}
				</div>
			`;
		}

		case 'Squad': {
			const commsTip = isEn
				? `When checked, MAA verifies that every communication of the current squad is unlocked before moving on to the next monthly squad
Uncheck it to cut down on repeated runs if you only want the rewards
If the reward is claimed but not all communications are unlocked, MAA will not end the exploration early for the squad task`
				: `勾选后，MAA 会检查是否已解锁当前小队的全部通讯，全部解锁后才会切换下一个月度小队
若只需获取奖励，可取消勾选以减少重复探索
奖励已领取但通讯未全部解锁时，MAA 不按小队任务提前结束探索`;

			return `
				<div style="display:flex;flex-direction:column;gap:9px;">
					<p class="msim-sec-title">${escapeHtml(isEn ? 'Monthly Squad Mode Settings' : '月度小队模式设置')}</p>
					${renderCheckRow({
						checked: r.monthlySquadAutoIterate,
						label: isEn ? 'Monthly Squad Auto-Switch' : '月度小队自动切换',
						act: 'ro-ms-auto',
					})}
					${
						r.monthlySquadAutoIterate
							? renderCheckRow({
									checked: r.monthlySquadCheckComms,
									label: isEn ? 'Monthly Squad Communication' : '月度小队通讯',
									act: 'ro-ms-comms',
									tipKey: 'rogue-ms-comms-tip',
									tipOpen: Boolean(host.tips['rogue-ms-comms-tip']),
									tipText: commsTip,
								})
							: ''
					}
				</div>
			`;
		}

		case 'Exploration':
			return `
				<div style="display:flex;flex-direction:column;gap:9px;">
					<p class="msim-sec-title">${escapeHtml(isEn ? 'Deep Investigation Mode Settings' : '深入调查模式设置')}</p>
					${renderCheckRow({
						checked: r.deepExplorationAutoIterate,
						label: isEn ? 'Deep Investigation Auto-Switch' : '深入调查自动切换',
						act: 'ro-explore-auto',
					})}
				</div>
			`;

		case 'CLP_PDS':
			return `
				<div style="display:flex;flex-direction:column;gap:9px;">
					<p class="msim-sec-title">${escapeHtml(isEn ? 'Collapse Paradigm Mode Settings' : '刷坍缩范式设置')}</p>
					${renderOutlinedField({
						fieldId: 'rogue-clp-list',
						value: r.expectedCollapsalParadigms,
						inputAct: 'roi-clp-list',
						label: isEn ? 'Collapse Paradigm List' : '坍缩范式列表',
						placeholder: isEn
							? 'Separate with English semicolons (;). Leave blank to use the default list.'
							: '用英文分号 ; 隔开，留空将使用默认列表。',
					})}
				</div>
			`;

		case 'FindPlaytime':
			if (r.theme !== 'JieGarden') return '';
			return `
				<div style="display:flex;flex-direction:column;gap:9px;">
					<p class="msim-sec-title">${escapeHtml(isEn ? 'Playtime Node Mode Settings' : '刷常乐节点设置')}</p>
					${renderSelectableChipGroup({
						label: isEn ? 'Target Playtime Node' : '目标常乐节点',
						selected: r.playtimeTarget,
						options: [
							{ value: 'Ling', label: isEn ? 'Ling' : '令' },
							{ value: 'Shu', label: isEn ? 'Shu' : '黍' },
							{ value: 'Nian', label: isEn ? 'Nian' : '年' },
						],
						act: 'ro-playtime-target',
						mediumLabel: true,
					})}
				</div>
			`;

		case 'BlackFlowStartRun': {
			if (r.theme !== 'BlackFlow') return '';
			const animal1Spec = BLACKFLOW_ANIMALS.find((a) => a.key === r.blackFlowAnimal1);
			const animal2Spec = BLACKFLOW_ANIMALS.find((a) => a.key === r.blackFlowAnimal2);
			const hasSerpent =
				r.blackFlowAnimal1 === 'swaddled_feathered_serpent' ||
				r.blackFlowAnimal2 === 'swaddled_feathered_serpent';
			const normalRewardSet = new Set(r.blackFlowStartRewards);
			const serpentRewardSet = new Set(r.blackFlowSerpentRewards);
			const utopiaAvailable = r.difficulty === -1 || r.difficulty >= 6;
			const utopiaActive = r.blackFlowStartUtopia && utopiaAvailable;

			const utopiaTip = isEn
				? `Once a desired reward appears on the support screen, the target run picks cards by "Starting Reward Pick Priority" and enters Floor 1.
If Floor 1 is 实托邦, the task exits and keeps the run; otherwise it abandons the run and starts another preparation run.
The target run starts with the roles and starting operator from General settings.
Requires difficulty 6 or higher; difficulty is not checked when it is set not to switch.`
				: `目标局在支援页出现期望奖励后，按「开局奖励选择优先级」选卡并进入第一层。
第一层是实托邦就退出并保留这一局，不是就放弃这一局，重新进行准备局。
目标局用常规设置里的职业组和开局干员开局。
需难度 6 及以上；难度选择不切换时不检查难度。`;

			const priorityHint = isEn
				? `Drag to reorder. On the support screen, the first card in this list that is present is picked.
The order is independent of the animals and rewards selected above: a Swaddled Feathered Serpent may come along even when not required, so its rewards are listed too.`
				: `拖动调整顺序。支援页按从上到下的顺序，选在场的卡。
顺序和上面的动物、奖励勾选无关：没要求「襁褓羽蛇」时也可能带上它，所以羽蛇奖励也排在里面。`;

			const prepFlightTip = isEn
				? `The preparation run always starts with Special Squad, Slow and Steady Wins the Race and your own Mechanic, recruits only the Mechanic, and flies straight from Floor 2 to Floor 3 with the built-in Structural Principle.
When checked, ｢Squad to get collectibles｣ shows Special Squad and cannot be changed; unchecking restores the previous setting. The roles and starting operator in General settings are not affected.
Do not check this if your Mechanic's talent is not fully unlocked, as the flight will fail.`
				: `准备局固定用特勤分队、稳扎稳打和自己的机械师开局，只招机械师，第二层用自带的结构性原理直接飞到第三层。
勾选后 ｢刷开局使用分队｣ 显示为特勤分队且不能修改，取消勾选后恢复原来的设置；常规设置里的职业组和开局干员不受影响。
机械师天赋没点满会飞不起来，请不要勾选。`;

			const prepSquadSelected = r.blackFlowStartRunFastFlight
				? '特勤分队'
				: r.collectibleModeSquad || (squadOpts[0]?.value ?? '特勤分队');

			return `
				<div style="display:flex;flex-direction:column;gap:11px;">
					<div style="display:flex;flex-direction:column;gap:4px;">
						${renderSelectableChipGroup({
							label: isEn ? 'Swaddled Animal · 1st' : '襁褓动物 · 第一只',
							selected: r.blackFlowAnimal1,
							options: BLACKFLOW_ANIMALS.map((a) => ({
								value: a.key,
								label: isEn ? a.en : a.zh,
								disabled:
									a.key === 'swaddled_feathered_serpent' &&
									r.blackFlowAnimal2 === 'swaddled_feathered_serpent',
							})),
							act: 'ro-bf-animal1',
							mediumLabel: true,
						})}
						${
							animal1Spec?.tipZh
								? `<p class="msim-sec-sub">${escapeHtml(isEn ? animal1Spec.tipEn! : animal1Spec.tipZh)}</p>`
								: ''
						}
					</div>

					<div style="display:flex;flex-direction:column;gap:4px;">
						${renderSelectableChipGroup({
							label: isEn ? 'Swaddled Animal · 2nd' : '襁褓动物 · 第二只',
							selected: r.blackFlowAnimal2,
							options: BLACKFLOW_ANIMALS.map((a) => ({
								value: a.key,
								label: isEn ? a.en : a.zh,
								disabled:
									a.key === 'swaddled_feathered_serpent' &&
									r.blackFlowAnimal1 === 'swaddled_feathered_serpent',
							})),
							act: 'ro-bf-animal2',
							mediumLabel: true,
						})}
						${
							animal2Spec?.tipZh
								? `<p class="msim-sec-sub">${escapeHtml(isEn ? animal2Spec.tipEn! : animal2Spec.tipZh)}</p>`
								: ''
						}
					</div>

					<div style="display:flex;flex-direction:column;gap:6px;">
						<span style="font-size:12.5px;line-height:17px;font-weight:500;color:var(--m3-on-surface);">
							${escapeHtml(isEn ? 'Desired Rewards' : '期望奖励')}
						</span>
						<p class="msim-sec-sub">
							${escapeHtml(
								isEn
									? 'Everything checked in Desired Rewards and Feathered Serpent Rewards counts as a candidate; the task stops as soon as any one of them appears at the start'
									: '期望奖励和羽蛇奖励里勾选的全部算候选，开局出现任意一项就停下',
							)}
						</p>
						<div style="padding-left:8px;display:flex;flex-direction:column;gap:6px;">
							${BLACKFLOW_NORMAL_REWARDS.map((rw) =>
								renderCheckRow({
									checked: normalRewardSet.has(rw.id),
									label: isEn ? rw.en : rw.zh,
									subtitle: isEn ? rw.subEn : rw.subZh,
									act: 'ro-bf-reward',
									val: rw.id,
								}),
							).join('')}
						</div>
					</div>

					${
						hasSerpent
							? `
							<div style="display:flex;flex-direction:column;gap:6px;">
								<span style="font-size:12.5px;line-height:17px;font-weight:500;color:var(--m3-on-surface);">
									${escapeHtml(isEn ? 'Feathered Serpent Rewards' : '羽蛇奖励')}
								</span>
								<div style="padding-left:8px;display:flex;flex-direction:column;gap:6px;">
									${BLACKFLOW_SERPENT_REWARDS.map((rw) =>
										renderCheckRow({
											checked: serpentRewardSet.has(rw.id),
											label: isEn ? rw.en : rw.zh,
											subtitle: isEn ? rw.subEn : rw.subZh,
											act: 'ro-bf-serpent-reward',
											val: rw.id,
										}),
									).join('')}
								</div>
							</div>
						`
							: ''
					}

					${renderCheckRow({
						checked: r.blackFlowStartUtopia,
						label: isEn ? 'Reroll until Floor 1 is 实托邦 (a Floor 1 variant)' : '凹第一层实托邦',
						subtitle: !utopiaAvailable
							? isEn
								? 'Requires difficulty 6 or higher'
								: '需难度 6 及以上'
							: undefined,
						disabled: !utopiaAvailable,
						act: 'ro-bf-utopia',
						tipKey: 'rogue-bf-utopia-tip',
						tipOpen: Boolean(host.tips['rogue-bf-utopia-tip']),
						tipText: utopiaTip,
					})}

					${
						utopiaActive
							? `
							<div style="display:flex;flex-direction:column;gap:5px;">
								<span style="font-size:12.5px;line-height:17px;font-weight:500;color:var(--m3-on-surface);">
									${escapeHtml(isEn ? 'Starting Reward Pick Priority' : '开局奖励选择优先级')}
								</span>
								<p class="msim-sec-sub" style="white-space:pre-line;">${escapeHtml(priorityHint)}</p>
								<div class="msim-fac-box">
									${r.blackFlowRewardPriority
										.map((id, idx) => {
											const item = BLACKFLOW_ALL_REWARD_MAP[id];
											const lbl = item ? (isEn ? item.en : item.zh) : id;
											return `
												<div class="msim-fac-card" style="cursor:default;padding:4px 8px;">
													<span class="msim-fac-idx" style="width:20px;">${idx + 1}</span>
													<span class="msim-fac-name">${escapeHtml(lbl)}</span>
													${
														idx > 0
															? `<button type="button" class="msim-tf-icon-btn" style="width:22px;height:22px;" data-act="ro-bf-prio-move" data-val="${idx}:-1" aria-label="Move up">${SIM_ICONS.chevronUp}</button>`
															: ''
													}
													${
														idx < r.blackFlowRewardPriority.length - 1
															? `<button type="button" class="msim-tf-icon-btn" style="width:22px;height:22px;" data-act="ro-bf-prio-move" data-val="${idx}:1" aria-label="Move down">${SIM_ICONS.chevronDown}</button>`
															: ''
													}
													<span class="msim-fac-drag">${SIM_ICONS.menu}</span>
												</div>
											`;
										})
										.join('')}
								</div>
							</div>
						`
							: ''
					}

					${renderCheckRow({
						checked: r.blackFlowStartRunFastFlight,
						label: isEn ? 'Fly to Floor 3 quickly' : '快速飞三层',
						subtitle: isEn ? 'Requires a Mechanic with talent fully unlocked' : '需满天赋机械师',
						act: 'ro-bf-prep-flight',
						tipKey: 'rogue-bf-prep-flight-tip',
						tipOpen: Boolean(host.tips['rogue-bf-prep-flight-tip']),
						tipText: prepFlightTip,
					})}

					${renderSelectableChipGroup({
						label: isEn ? 'Squad to get collectibles' : '刷开局使用分队',
						selected: prepSquadSelected,
						options: squadOpts,
						act: 'ro-coll-squad',
						disabled: r.blackFlowStartRunFastFlight,
						mediumLabel: true,
					})}
				</div>
			`;
		}
	}
}

function renderRogueThemeSpecificSettings(r: RoguePanelState, host: SimHost): string {
	const isEn = host.locale === 'en';
	if (r.theme === 'Mizuki') {
		return `
			${renderDivider(true)}
			<div style="display:flex;flex-direction:column;gap:8px;">
				<p class="msim-sec-title">${escapeHtml(isEn ? 'Mizuki-Specific Settings' : '水月专用设置')}</p>
				${renderCheckRow({
					checked: r.refreshTraderWithDice,
					label: isEn ? 'Refresh Rogue Trader with Dice' : '刷新商店（指路鳞）',
					act: 'ro-mizuki-dice',
				})}
			</div>
		`;
	}

	if (r.theme === 'Sami' && r.mode === 'Collectible') {
		const squadOpts = getSquadKeysForTheme(r.theme, r.mode);
		const effSquad = r.squad || squadOpts[0] || '';
		const isLifeSquad = effSquad === '生活至上分队';

		return `
			${renderDivider(true)}
			<div style="display:flex;flex-direction:column;gap:8px;">
				<p class="msim-sec-title">${escapeHtml(isEn ? 'Sami-Specific Settings' : '萨米专用设置')}</p>
				${renderCheckRow({
					checked: r.firstFloorFoldartal,
					label: isEn
						? 'Repeat for foldartal foreseed first floor, No Battle'
						: '凹第一层远见密文板，不进行作战',
					act: 'ro-sami-ff',
				})}
				${
					r.firstFloorFoldartal
						? renderOutlinedField({
								fieldId: 'rogue-sami-ff',
								value: r.firstFloorFoldartals,
								inputAct: 'roi-sami-ff',
								placeholder: isEn
									? 'Enter the foldartal names, separated by English semicolons (;)'
									: '填写远见密文板名称，多个用英文分号 ; 隔开',
							})
						: ''
				}
				${
					isLifeSquad
						? `
						${renderCheckRow({
							checked: r.newSquad2StartingFoldartal,
							label: isEn
								? 'Start with ｢Life Prioritizing Squad｣ and acquire the cypherboard'
								: '生活队凹开局密文板',
							act: 'ro-sami-life',
						})}
						${
							r.newSquad2StartingFoldartal
								? renderOutlinedField({
										fieldId: 'rogue-sami-life',
										value: r.newSquad2StartingFoldartals,
										inputAct: 'roi-sami-life',
										placeholder: isEn
											? 'Write up to three items and separate them with English semicolons (;)'
											: '最多写三个，并用英文分号 ; 隔开',
									})
								: ''
						}
					`
						: ''
				}
			</div>
		`;
	}

	if (r.theme === 'JieGarden') {
		return `
			${renderDivider(true)}
			<div style="display:flex;flex-direction:column;gap:8px;">
				${renderCheckRow({
					checked: r.startWithSeed,
					label: isEn ? 'Start with seed' : '使用指定种子开局',
					act: 'ro-jg-seed',
				})}
				${
					r.startWithSeed
						? renderOutlinedField({
								fieldId: 'rogue-jg-seed',
								value: r.seed,
								inputAct: 'roi-jg-seed',
								placeholder: isEn ? 'Format: xxx,rogue_x,x' : '格式: xxx,rogue_x,x',
							})
						: ''
				}
			</div>
		`;
	}

	return '';
}

/* --- 4.4 Optional Task 1: DEPOT_MAINTAIN (库存保持 / Depot Maintain) --- */

function renderDepotItemBadge(item: DepotCatalogItem | undefined, size = 32): string {
	const bg = item?.color ?? '#546e7a';
	const txt = item?.badge ?? '?';
	return `<span style="width:${size}px;height:${size}px;border-radius:7px;background:${bg};color:#ffffff;font-size:${size >= 38 ? '11px' : '9.5px'};font-weight:700;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;letter-spacing:-0.02em;">${escapeHtml(txt)}</span>`;
}

function getDepotPlanStatus(
	plan: DepotPlanItem,
	d: DepotPanelState,
	isEn: boolean,
): {
	runnable: boolean;
	badgeText: string;
	badgeKind: 'ok' | 'err' | 'met';
	progressText: string;
	effectiveCurrent: number;
} {
	const item = DEPOT_ITEM_MAP[plan.dropId];
	const raw = item?.stock ?? 0;
	const extra = d.countDualChipAsChipPack && item?.dualExtra ? item.dualExtra : 0;
	const effectiveCurrent = raw + extra;
	const progressText =
		extra > 0 ? `${raw} (+${extra}) / ${plan.dropCount}` : `${raw} / ${plan.dropCount}`;

	if (!plan.dropId || !item) {
		return {
			runnable: false,
			badgeText: isEn ? 'No item selected' : '未选物品',
			badgeKind: 'err',
			progressText,
			effectiveCurrent,
		};
	}
	if (plan.dropCount <= 0) {
		return {
			runnable: false,
			badgeText: isEn ? 'Target is 0' : '目标为 0',
			badgeKind: 'err',
			progressText,
			effectiveCurrent,
		};
	}
	if (!plan.stage.trim()) {
		return {
			runnable: false,
			badgeText: isEn ? 'No stage selected' : '未选关卡',
			badgeKind: 'err',
			progressText,
			effectiveCurrent,
		};
	}
	if (effectiveCurrent >= plan.dropCount) {
		return {
			runnable: false,
			badgeText: isEn ? 'Sufficient' : '已达标',
			badgeKind: 'met',
			progressText,
			effectiveCurrent,
		};
	}
	return {
		runnable: true,
		badgeText: '',
		badgeKind: 'ok',
		progressText,
		effectiveCurrent,
	};
}

function renderDepotMaintainPanel(d: DepotPanelState, task: TaskChainItem, host: SimHost): string {
	const isEn = host.locale === 'en';
	const tabsHtml = renderSubTabs(host.locale, d.subTab, 'ro-depot-tab');

	if (d.subTab === 1) {
		return `
			${tabsHtml}
			<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-depot-1" style="gap:8px;">
				<p class="msim-sec-title" style="color:var(--m3-primary);font-size:13px;">${escapeHtml(isEn ? 'Task behavior' : '任务行为')}</p>
				${renderCheckRow({
					checked: d.updateDepot,
					label: isEn ? 'Update inventory before starting' : '任务开始前更新库存数据',
					act: 'ro-depot-opt',
					val: 'updateDepot',
					tipKey: 'depot-update-tip',
					tipOpen: Boolean(host.tips['depot-update-tip']),
					tipText: isEn
						? "Runs depot recognition first to refresh inventory data; queued plans recompute their deficit from the latest inventory when they start. Plans judged sufficient before the run aren't queued; if recognition shows they're actually short, it's only logged, and running again farms them"
						: '任务开始时先执行一次仓库识别刷新库存数据，已加入队列的计划开始时按最新库存重算缺口。开始前就判定已充足的计划不会加入队列，识别后若实际不足只在日志提示，重新运行即可刷取。',
				})}
				${renderCheckRow({
					checked: d.skipDuringActivity,
					label: isEn ? 'Skip during event' : '活动期间跳过',
					act: 'ro-depot-opt',
					val: 'skipDuringActivity',
				})}
				${renderCheckRow({
					checked: d.onlyFirstInsufficientPlan,
					label: isEn ? 'Only run the first insufficient plan' : '仅执行第一个库存不足的计划',
					act: 'ro-depot-opt',
					val: 'onlyFirstInsufficientPlan',
					tipKey: 'depot-first-tip',
					tipOpen: Boolean(host.tips['depot-first-tip']),
					tipText: isEn
						? 'Use the inventory saved at startup to select the first plan with insufficient stock and an available stage. Later plans are considered on the next run.'
						: '按启动时已有库存，选择第一个库存不足且关卡开放的计划。本次只执行此计划，后续计划留到下次运行。',
				})}
				${renderCheckRow({
					checked: d.sortByProgress,
					label: isEn ? 'Run in order of inventory progress' : '按库存达成率排序执行',
					act: 'ro-depot-opt',
					val: 'sortByProgress',
					tipKey: 'depot-sort-tip',
					tipOpen: Boolean(host.tips['depot-sort-tip']),
					tipText: isEn
						? 'Uses the inventory saved at startup to compute progress (current/target) and runs plans from lowest to highest, so the plan with the largest shortfall ratio gets sanity first. The list order shown here is unchanged. Combined with "Only run the first insufficient plan", only the open plan with the lowest progress runs.'
						: '按启动时已有库存计算达成率（当前/目标），从低到高执行，缺口比例最大的计划优先获得理智；列表显示顺序不变。与「仅执行第一个库存不足的计划」同时开启时，只执行达成率最低且关卡开放的计划。',
				})}
				${renderCheckRow({
					checked: d.countDualChipAsChipPack,
					label: isEn ? 'Count dual chips as chip packs' : '芯片组计入双芯片折算',
					act: 'ro-depot-opt',
					val: 'countDualChipAsChipPack',
					tipKey: 'depot-dual-tip',
					tipOpen: Boolean(host.tips['depot-dual-tip']),
					tipText: isEn
						? `When counting chip pack inventory, dual chips of the matching class are converted at the synthesis ratio (each dual chip counts as 2 chip packs).
The plan summary shows raw (+converted), and completion checks use the converted count.
This only changes the counting method; no synthesis is performed automatically.`
						: `统计芯片组库存时，对应职业的双芯片按合成配方折算计入，每个双芯片折算为 2 个芯片组。
计划概览以「原始 (+折算)」形式显示，达标判定与缺口计算使用折算后数量。
仅改变计数口径，不会自动合成。`,
				})}
				${renderCheckRow({
					checked: d.skipDuringResourceCollection,
					label: isEn ? 'Skip while the resource collection event is active' : '资源收集限时全天开放期间跳过',
					act: 'ro-depot-opt',
					val: 'skipDuringResourceCollection',
				})}

				<p class="msim-sec-title" style="color:var(--m3-primary);font-size:13px;padding-top:4px;">${escapeHtml(isEn ? 'Stage & battle' : '关卡与战斗')}</p>
				${renderCheckRow({
					checked: d.useAutoSeries,
					label: isEn ? 'Auto Series' : 'AUTO 代理倍率',
					act: 'ro-depot-opt',
					val: 'useAutoSeries',
					tipKey: 'depot-series-tip',
					tipOpen: Boolean(host.tips['depot-series-tip']),
					tipText: isEn
						? 'When unchecked, runs at 1×; when checked, runs at the highest series multiplier allowed by current sanity, so drops from a single run may exceed the target inventory limit.'
						: '未勾选时以 1 倍代理；勾选后按当前理智允许的最大倍率代理，单次掉落可能超过目标库存上限。',
				})}

				<p class="msim-sec-title" style="color:var(--m3-primary);font-size:13px;padding-top:4px;">${escapeHtml(isEn ? 'Sanity recovery' : '理智恢复')}</p>
				${renderCheckRow({
					checked: d.useMedicine,
					label: isEn ? 'Enable the "Use sanity potions" checkbox' : '启用「使用理智药」勾选框',
					act: 'ro-depot-opt',
					val: 'useMedicine',
				})}
				${renderCheckRow({
					checked: d.useStone,
					label: isEn ? 'Enable the "Use Originium" checkbox' : '启用「使用源石」勾选框',
					act: 'ro-depot-opt',
					val: 'useStone',
				})}
				${renderCheckRow({
					checked: d.useExpiringMedicine,
					label: isEn ? 'Use sanity potions expiring within 48 hours' : '使用 48 小时内过期的理智药',
					act: 'ro-depot-opt',
					val: 'useExpiringMedicine',
					tipKey: 'depot-expiring-tip',
					tipOpen: Boolean(host.tips['depot-expiring-tip']),
					tipText: isEn
						? 'Applies to all plans with a fixed 48-hour threshold; independent of the similarly named option in the Fight task, whose threshold is adjustable'
						: '对全部计划生效，阈值固定 48 小时；与「理智作战」里可调天数的同名开关互不影响',
				})}
			</div>
		`;
	}

	// Tab 0: General — sub-views: Item Picker, Plan Editor, or Main List
	if (d.editorMode === 'pickItem') {
		const plannedSet = new Set(d.plans.map((p) => p.dropId));
		const unplanned = DEPOT_CATALOG.filter((it) => !plannedSet.has(it.id));
		return `
			${tabsHtml}
			<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-depot-pick" style="gap:8px;">
				<div style="display:flex;align-items:center;gap:6px;">
					<button type="button" class="msim-tf-icon-btn" data-act="ro-depot-editor-close" aria-label="${isEn ? 'Back' : '返回'}">${SIM_ICONS.arrowBack}</button>
					<span style="font-size:13px;color:var(--m3-on-surface-variant);">
						${escapeHtml(
							unplanned.length === 0
								? isEn
									? 'All items already have plans'
									: '所有物品均已添加计划'
								: isEn
									? 'Select an item to add a plan'
									: '选择物品以新建计划',
						)}
					</span>
				</div>
				<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding-bottom:8px;">
					${unplanned
						.map(
							(it) => `
							<button
								type="button"
								data-act="ro-depot-pick-item"
								data-val="${it.id}"
								style="border:1px solid var(--m3-outline-variant);border-radius:8px;background:var(--m3-surface-variant);padding:8px 4px;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;color:var(--m3-on-surface);"
							>
								${renderDepotItemBadge(it, 34)}
								<span style="font-size:11.5px;line-height:15px;text-align:center;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(isEn ? it.en : it.zh)}</span>
								<strong style="font-size:12.5px;line-height:16px;">${it.stock}</strong>
							</button>
						`,
						)
						.join('')}
				</div>
			</div>
		`;
	}

	if (d.editorMode === 'editPlan') {
		return `
			${tabsHtml}
			${renderDepotPlanEditor(d, task, isEn)}
		`;
	}

	// Main General List View
	const permPresets = DEPOT_PRESETS.filter((p) => !p.isActivity);
	const actPresets = DEPOT_PRESETS.filter((p) => p.isActivity);
	const selectedPresetSpec = DEPOT_PRESETS.find((p) => p.key === d.selectedPreset);
	const showActivityConflict = Boolean(selectedPresetSpec?.isActivity && d.skipDuringActivity);

	const statuses = d.plans.map((p) => getDepotPlanStatus(p, d, isEn));
	const runnableCount = statuses.filter((s) => s.runnable).length;
	const undoItem = d.undoPlan ? DEPOT_ITEM_MAP[d.undoPlan.plan.dropId] : undefined;
	const undoName = undoItem ? (isEn ? undoItem.en : undoItem.zh) : '';

	return `
		${tabsHtml}
		<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-depot-0" style="gap:8px;">
			<div class="msim-btn-row">
				<button type="button" class="msim-btn-filled" style="flex:1;" data-act="ro-depot-open-picker">
					${SIM_ICONS.add}
					<span>${escapeHtml(isEn ? 'Add' : '添加')}</span>
				</button>
				<button
					type="button"
					class="msim-btn-outlined is-danger"
					style="flex:1;${d.plans.length === 0 ? 'opacity:0.42;cursor:default;' : ''}"
					${d.plans.length === 0 ? 'disabled' : 'data-act="ro-depot-clear-ask"'}
				>
					${SIM_ICONS.deleteSweep}
					<span>${escapeHtml(isEn ? 'Clear' : '清空')}</span>
				</button>
			</div>

			<button
				type="button"
				class="msim-btn-outlined"
				style="width:100%;"
				data-act="ro-depot-preset-toggle"
			>
				<span>${escapeHtml(isEn ? 'Preset' : '预设')}</span>
				${d.presetOpen ? SIM_ICONS.chevronUp : SIM_ICONS.chevronDown}
			</button>

			${
				d.presetOpen
					? `
					<div style="border-radius:8px;background:var(--m3-surface-variant);padding:8px;display:flex;flex-direction:column;gap:5px;">
						<span style="font-size:11.5px;font-weight:700;color:var(--m3-primary);padding-left:4px;">
							${escapeHtml(isEn ? 'Permanent Stages' : '常驻关卡')}
						</span>
						${permPresets
							.map(
								(pr) => `
								<button
									type="button"
									class="msim-radio-item"
									style="width:100%;padding:3px 6px;"
									data-act="ro-depot-preset-sel"
									data-val="${pr.key}"
								>
									${renderRadio(d.selectedPreset === pr.key)}
									<span style="flex:1;font-size:13.5px;">${escapeHtml(isEn ? pr.en : pr.zh)}</span>
									<span style="font-size:12px;color:var(--m3-on-surface-variant);">
										${escapeHtml(isEn ? `${pr.items.length} plans` : `${pr.items.length} 条计划`)}
									</span>
								</button>
							`,
							)
							.join('')}

						<span style="font-size:11.5px;font-weight:700;color:var(--m3-primary);padding-left:4px;margin-top:2px;">
							${escapeHtml(isEn ? 'Current Event' : '当前活动')}
						</span>
						${actPresets
							.map(
								(pr) => `
								<button
									type="button"
									class="msim-radio-item"
									style="width:100%;padding:3px 6px;"
									data-act="ro-depot-preset-sel"
									data-val="${pr.key}"
								>
									${renderRadio(d.selectedPreset === pr.key)}
									<span style="flex:1;font-size:13.5px;">${escapeHtml(isEn ? pr.en : pr.zh)}</span>
									<span style="font-size:12px;color:var(--m3-on-surface-variant);">
										${escapeHtml(isEn ? `${pr.items.length} plans` : `${pr.items.length} 条计划`)}
									</span>
								</button>
							`,
							)
							.join('')}

						${
							showActivityConflict
								? `
								<div class="msim-error-banner" style="border-radius:8px;display:flex;align-items:center;gap:6px;">
									${SIM_ICONS.warning}
									<span>${escapeHtml(
										isEn
											? '"Skip during event" is enabled, so imported plans will not run while the event is open'
											: '已开启「活动期间跳过」，导入的计划在活动期间不会执行',
									)}</span>
								</div>
							`
								: ''
						}

						<div class="msim-btn-row" style="margin-top:4px;">
							<button type="button" class="msim-btn-outlined" style="flex:1;height:32px;" data-act="ro-depot-preset-cancel">
								${escapeHtml(isEn ? 'Cancel' : '取消')}
							</button>
							<button
								type="button"
								class="msim-btn-filled"
								style="flex:1;height:32px;"
								${d.selectedPreset ? 'data-act="ro-depot-preset-apply"' : 'disabled'}
							>
								${escapeHtml(isEn ? 'Add' : '添加')}
							</button>
						</div>
					</div>
				`
					: ''
			}

			${
				d.confirmClearOpen
					? `
					<div class="msim-error-banner" style="border-radius:8px;border:1px solid var(--m3-error);padding:10px;display:flex;flex-direction:column;gap:8px;">
						<span>${escapeHtml(
							isEn
								? `Clear all ${d.plans.length} plans? This cannot be undone.`
								: `确认要清空全部 ${d.plans.length} 条计划吗？此操作不可撤销`,
						)}</span>
						<div class="msim-btn-row">
							<button type="button" class="msim-btn-outlined is-on-surface" style="flex:1;height:30px;" data-act="ro-depot-clear-cancel">${escapeHtml(isEn ? 'Cancel' : '取消')}</button>
							<button type="button" class="msim-btn-filled is-danger" style="flex:1;height:30px;" data-act="ro-depot-clear-ok">${escapeHtml(isEn ? 'Confirm' : '确定')}</button>
						</div>
					</div>
				`
					: ''
			}

			${
				d.plans.length > 0 || d.undoPlan !== null
					? `
					<div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;font-weight:500;color:var(--m3-on-surface-variant);">
						<span>${escapeHtml(isEn ? 'Plan overview' : '计划概览')}</span>
						<span>${escapeHtml(isEn ? `${runnableCount} / ${d.plans.length} will run` : `本次可执行 ${runnableCount} / ${d.plans.length}`)}</span>
					</div>
				`
					: ''
			}

			${
				d.undoPlan !== null
					? `
					<div style="border-radius:8px;background:var(--m3-surface-variant);padding:5px 8px 5px 10px;display:flex;align-items:center;justify-content:space-between;gap:6px;">
						<span style="font-size:12.5px;color:var(--m3-on-surface);">
							${escapeHtml(isEn ? `Removed "${undoName}"` : `已移除「${undoName}」`)}
						</span>
						<button type="button" data-act="ro-depot-undo" style="border:0;background:transparent;color:var(--m3-primary);font-size:12.5px;font-weight:600;cursor:pointer;padding:2px 6px;">
							${escapeHtml(isEn ? 'Undo' : '撤销')}
						</button>
					</div>
				`
					: ''
			}

			${d.plans
				.map((plan, idx) => {
					const item = DEPOT_ITEM_MAP[plan.dropId];
					const itemName = item ? (isEn ? item.en : item.zh) : isEn ? 'Not selected' : '未选择';
					const st = statuses[idx];
					const subLine = plan.stage ? `${plan.stage} · ${st.progressText}` : st.progressText;
					const badgeHtml = st.badgeText
						? `<span style="padding:2px 6px;border-radius:6px;font-size:11px;font-weight:500;flex-shrink:0;${
								st.badgeKind === 'met'
									? 'background:rgba(56,142,60,0.18);color:#4caf50;'
									: 'background:var(--m3-error-container);color:var(--m3-on-error-container);'
							}">${escapeHtml(st.badgeText)}</span>`
						: '';

					return `
						<div style="border-radius:8px;border:1px solid var(--m3-outline-variant);background:var(--m3-surface);padding:5px 6px 5px 3px;display:flex;align-items:center;gap:6px;">
							<span style="color:var(--m3-on-surface-variant);display:inline-flex;">${SIM_ICONS.dragIndicator}</span>
							<div
								data-act="ro-depot-edit-plan"
								data-val="${escapeHtml(plan.id)}"
								style="flex:1;min-width:0;display:flex;align-items:center;gap:8px;cursor:pointer;"
							>
								${renderDepotItemBadge(item, 32)}
								<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;">
									<div style="display:flex;align-items:baseline;gap:5px;">
										<span style="font-size:11px;color:var(--m3-on-surface-variant);">#${idx + 1}</span>
										<span style="font-size:14px;font-weight:600;color:var(--m3-on-surface);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(itemName)}</span>
									</div>
									<span style="font-size:12px;color:var(--m3-on-surface-variant);">${escapeHtml(subLine)}</span>
								</div>
								${badgeHtml}
							</div>
							<button
								type="button"
								class="msim-item-del"
								data-act="ro-depot-del-plan"
								data-val="${escapeHtml(plan.id)}"
								aria-label="${isEn ? 'Remove plan' : '移除计划'}"
							>${SIM_ICONS.delete}</button>
						</div>
					`;
				})
				.join('')}
		</div>
	`;
}

function computeDepotDraftDerived(
	d: DepotPanelState,
	taskEnabled: boolean,
	isEn: boolean,
): {
	resolvedStage: string;
	aliasHint: string;
	targetNum: number;
	currentNum: number;
	canSave: boolean;
	statusPillHtml: string;
	noticesHtml: string;
} {
	const dr = d.draft;
	const item = DEPOT_ITEM_MAP[dr.dropId];
	const raw = item?.stock ?? 0;
	const extra = d.countDualChipAsChipPack && item?.dualExtra ? item.dualExtra : 0;
	const currentNum = raw + extra;

	const aliasRes = dr.customStageMode
		? resolveStageAlias(dr.customStageInput)
		: { stage: dr.stage, converted: false };
	const resolvedStage = aliasRes.stage;
	const aliasHint =
		dr.customStageMode && aliasRes.converted
			? isEn
				? `Will convert to: ${resolvedStage}`
				: `将转换为: ${resolvedStage}`
			: '';

	const parsedTarget = parseInt(dr.dropCountText.trim(), 10);
	const targetNum = Number.isFinite(parsedTarget) && parsedTarget >= 1 ? Math.min(1145141919, parsedTarget) : 0;
	const canSave = Boolean(dr.dropId && resolvedStage && targetNum >= 1);

	const need = Math.max(0, targetNum - currentNum);
	const statusPillHtml =
		targetNum > 0 && need > 0
			? `<span style="padding:3px 8px;border-radius:8px;background:var(--m3-primary-container);color:var(--m3-on-primary-container);font-size:12px;font-weight:600;flex-shrink:0;">${escapeHtml(isEn ? `Need ${need}` : `还需 ${need}`)}</span>`
			: targetNum > 0
				? `<span style="padding:3px 8px;border-radius:8px;background:rgba(56,142,60,0.18);color:#4caf50;font-size:12px;font-weight:600;flex-shrink:0;">${escapeHtml(isEn ? 'Sufficient' : '已达标')}</span>`
				: '';

	const notices: string[] = [];
	if (!resolvedStage) {
		notices.push(
			`<div class="msim-variant-banner" style="display:flex;align-items:center;gap:6px;">${SIM_ICONS.infoOutline}<span>${escapeHtml(isEn ? 'No stage selected' : '未选关卡')}</span></div>`,
		);
	}
	if (!taskEnabled) {
		notices.push(
			`<div class="msim-error-banner" style="border-radius:8px;display:flex;align-items:center;gap:6px;">${SIM_ICONS.warning}<span>${escapeHtml(isEn ? 'This task is disabled, so the plan will not run' : '该任务未启用，计划不会执行')}</span></div>`,
		);
	}

	return {
		resolvedStage,
		aliasHint,
		targetNum,
		currentNum,
		canSave,
		statusPillHtml,
		noticesHtml: notices.join(''),
	};
}

function renderDepotPlanEditor(d: DepotPanelState, task: TaskChainItem, isEn: boolean): string {
	const dr = d.draft;
	const item = DEPOT_ITEM_MAP[dr.dropId];
	const itemName = item ? (isEn ? item.en : item.zh) : isEn ? 'Not selected' : '未选择';
	const derived = computeDepotDraftDerived(d, task.enabled, isEn);
	const permStages = item?.permStages ?? ['CE-6'];
	const eventStages = item?.eventStages ?? [];

	return `
		<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-depot-edit" data-depot-editor style="gap:8px;">
			<div style="display:flex;align-items:center;gap:8px;">
				<button type="button" class="msim-tf-icon-btn" data-act="ro-depot-editor-back" aria-label="${isEn ? 'Back' : '返回'}">${SIM_ICONS.arrowBack}</button>
				${renderDepotItemBadge(item, 38)}
				<div style="flex:1;min-width:0;display:flex;flex-direction:column;">
					<span style="font-size:15.5px;font-weight:600;color:var(--m3-on-surface);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(itemName)}</span>
					<span data-depot-head-prog style="font-size:12px;color:var(--m3-on-surface-variant);">${derived.currentNum} / ${derived.targetNum}</span>
				</div>
				<span data-depot-head-status>${derived.statusPillHtml}</span>
			</div>

			${renderDivider()}

			<span style="font-size:12.5px;font-weight:600;color:var(--m3-primary);">
				${escapeHtml(
					dr.isNew
						? isEn
							? 'New depot maintain plan'
							: '新建库存保持计划'
						: isEn
							? 'Depot maintain plan'
							: '库存保持计划',
				)}
			</span>

			<div style="display:flex;flex-direction:column;gap:6px;">
				<button
					type="button"
					data-act="ro-depot-stage-toggle"
					style="width:100%;border:1px solid var(--m3-outline-variant);border-radius:8px;background:var(--m3-surface-variant);padding:7px 10px;display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;color:var(--m3-on-surface);"
				>
					<span style="font-size:13.5px;font-weight:500;">${escapeHtml(isEn ? 'Primary Stage' : '首选关卡')}</span>
					<span style="display:inline-flex;align-items:center;gap:6px;">
						<span data-depot-stage-badge>${renderStageBadge(derived.resolvedStage || (isEn ? 'Not selected' : '未选择'))}</span>
						${d.stagePickerOpen ? SIM_ICONS.chevronUp : SIM_ICONS.chevronDown}
					</span>
				</button>

				${
					d.stagePickerOpen
						? `
						<div style="border-radius:8px;border:1px solid var(--m3-outline-variant);padding:8px;display:flex;flex-direction:column;gap:6px;">
							<span style="font-size:11.5px;font-weight:700;color:#388e3c;">${escapeHtml(isEn ? 'Permanent Stages' : '常驻关卡')}</span>
							<div class="msim-chip-flow">
								${permStages
									.map(
										(st) =>
											`<button type="button" class="msim-chip" data-selected="${!dr.customStageMode && dr.stage === st}" data-act="ro-depot-stage-pick" data-val="${escapeHtml(st)}">${escapeHtml(st)}</button>`,
									)
									.join('')}
							</div>
							${
								eventStages.length > 0
									? `
									<span style="font-size:11.5px;font-weight:700;color:#e65100;">${escapeHtml(isEn ? 'Current Event' : '当前活动')}</span>
									<div class="msim-chip-flow">
										${eventStages
											.map(
												(st) =>
													`<button type="button" class="msim-chip" data-selected="${!dr.customStageMode && dr.stage === st}" data-act="ro-depot-stage-pick" data-val="${escapeHtml(st)}">${escapeHtml(st)}</button>`,
											)
											.join('')}
									</div>
								`
									: ''
							}
							<div class="msim-chip-flow">
								<button type="button" class="msim-chip" data-selected="${dr.customStageMode}" data-act="ro-depot-stage-custom">
									${escapeHtml(isEn ? 'Custom stage' : '自定义关卡')}
								</button>
							</div>
						</div>
					`
						: ''
				}

				${
					dr.customStageMode
						? `
						${renderOutlinedField({
							fieldId: 'depot-custom-stage',
							value: dr.customStageInput,
							inputAct: 'roi-depot-custom-stage',
							label: isEn ? 'Primary Stage' : '首选关卡',
							placeholder: isEn ? 'For example: CE-6 or Lungmen Dollars' : '例如: CE-6 或 龙门币',
						})}
						<span data-depot-alias-hint style="font-size:11.5px;color:var(--m3-primary);${derived.aliasHint ? '' : 'display:none;'}">${escapeHtml(derived.aliasHint)}</span>
					`
						: ''
				}
			</div>

			<div style="margin-top:2px;">
				${renderOutlinedField({
					fieldId: 'depot-target-inv',
					value: dr.dropCountText,
					inputAct: 'roi-depot-target',
					label: isEn ? 'Target inventory' : '目标库存',
					numeric: true,
				})}
			</div>

			${
				d.useMedicine
					? `
					${renderCheckRow({
						checked: dr.useMedicine,
						label: isEn ? 'Use sanity potions' : '使用理智药',
						act: 'ro-depot-draft-med',
					})}
					${
						dr.useMedicine
							? renderOutlinedField({
									fieldId: 'depot-med-cnt',
									value: dr.medicineCountText,
									inputAct: 'roi-depot-med-cnt',
									label: isEn ? 'Use up to N sanity potions' : '最多使用 N 个理智药',
									numeric: true,
								})
							: ''
					}
				`
					: ''
			}

			${
				d.useStone
					? `
					${renderCheckRow({
						checked: dr.useStone,
						label: isEn ? 'Use Originium' : '使用源石',
						act: 'ro-depot-draft-stone',
					})}
					${
						dr.useStone
							? renderOutlinedField({
									fieldId: 'depot-stone-cnt',
									value: dr.stoneCountText,
									inputAct: 'roi-depot-stone-cnt',
									label: isEn ? 'Use up to N Originite Prime' : '最多使用 N 个源石',
									numeric: true,
								})
							: ''
					}
				`
					: ''
			}

			<div data-depot-notices style="display:flex;flex-direction:column;gap:6px;">${derived.noticesHtml}</div>

			${renderDivider()}

			<div class="msim-btn-row">
				${
					!dr.isNew
						? `<button type="button" class="msim-btn-outlined is-danger" style="flex:1;" data-act="ro-depot-editor-remove">${escapeHtml(isEn ? 'Remove plan' : '移除计划')}</button>`
						: ''
				}
				<button
					type="button"
					class="msim-btn-filled"
					data-depot-save-btn
					style="flex:1;"
					${derived.canSave ? 'data-act="ro-depot-editor-save"' : 'disabled'}
				>${escapeHtml(isEn ? 'Save' : '保存')}</button>
			</div>
		</div>
	`;
}

/* --- 4.5 Optional Task 2: SWITCH_THEME (更换主题 / Switch Theme) --- */

function renderSwitchThemePanel(themes: string[], host: SimHost): string {
	const isEn = host.locale === 'en';
	const tip = isEn
		? 'Enter home screen theme names as shown in the game, using the game language. One entry is chosen at random each run. Repeat a name to increase its chance; leave the list empty to skip.'
		: '填写游戏内显示的主页主题名称，语言需与游戏一致。每次随机选择一个候选，重复填写可提高抽取概率；留空则跳过。';

	return `
		<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-switch-theme" style="gap:12px;padding-top:2px;">
			<p class="msim-sec-sub">${escapeHtml(tip)}</p>

			${themes
				.map(
					(val, idx) => `
					<div style="display:flex;align-items:center;gap:6px;">
						<div style="flex:1;min-width:0;">
							${renderOutlinedField({
								fieldId: `switch-theme-${idx}`,
								value: val,
								inputAct: `roi-switch-theme-${idx}`,
								label: isEn ? `Theme candidate ${idx + 1}` : `候选主题 ${idx + 1}`,
							})}
						</div>
						<button
							type="button"
							class="msim-tf-icon-btn"
							style="width:30px;height:30px;"
							data-act="ro-st-del"
							data-val="${idx}"
							aria-label="${escapeHtml(isEn ? `Remove theme candidate ${idx + 1}` : `移除候选主题 ${idx + 1}`)}"
						>${SIM_ICONS.delete}</button>
					</div>
				`,
				)
				.join('')}

			<button
				type="button"
				class="msim-btn-outlined"
				style="align-self:flex-start;"
				data-act="ro-st-add"
			>
				${SIM_ICONS.add}
				<span>${escapeHtml(isEn ? 'Add theme candidate' : '添加候选主题')}</span>
			</button>
		</div>
	`;
}

/* --- 4.6 Optional Task 3: OPER_PROGRESS (干员培养 / Operator Training) --- */

function getSortedOperCatalog(locale: SimLocale, query: string): OperCatalogEntry[] {
	const q = query.trim().toLowerCase();
	const filtered = q
		? OPER_PROGRESS_CATALOG.filter(
				(o) => o.zh.toLowerCase().includes(q) || o.en.toLowerCase().includes(q),
			)
		: [...OPER_PROGRESS_CATALOG];
	filtered.sort((a, b) => {
		if (b.rarity !== a.rarity) return b.rarity - a.rarity;
		const na = locale === 'en' ? a.en : a.zh;
		const nb = locale === 'en' ? b.en : b.zh;
		return na.localeCompare(nb);
	});
	return filtered;
}

function renderOperPickerRows(op: OperProgressPanelState, host: SimHost): string {
	const isEn = host.locale === 'en';
	const list = getSortedOperCatalog(host.locale, op.searchQuery);
	if (list.length === 0) {
		return `<p class="msim-sec-sub" style="padding:12px 4px;">${escapeHtml(
			isEn
				? 'No supported operators found. Check the name or update resources.'
				: '未找到可培养的干员，请检查名称或更新资源',
		)}</p>`;
	}
	const addedSet = new Set(op.plans.map((p) => p.operId));
	return list
		.map((entry) => {
			const isAdded = addedSet.has(entry.id);
			const av = getOperAvatar(entry.id, host);
			const name = isEn ? entry.en : entry.zh;
			const stars = '★'.repeat(entry.rarity);
			return `
				<button
					type="button"
					${isAdded ? 'disabled' : `data-act="ro-op-pick" data-val="${escapeHtml(entry.id)}"`}
					style="width:100%;min-height:46px;border:0;border-bottom:0.5px solid var(--m3-outline-variant);background:transparent;padding:6px 4px;display:flex;align-items:center;gap:8px;text-align:left;cursor:${isAdded ? 'default' : 'pointer'};${isAdded ? 'opacity:0.55;' : ''}"
				>
					${av ? `<img decoding="sync" src="${escapeHtml(av)}" alt="" style="width:32px;height:32px;border-radius:6px;object-fit:cover;flex-shrink:0;" />` : ''}
					<div style="flex:1;min-width:0;display:flex;flex-direction:column;">
						<span style="font-size:14.5px;line-height:19px;color:var(--m3-on-surface);">${escapeHtml(name)}</span>
						<span style="font-size:11px;line-height:14px;color:var(--m3-on-surface-variant);">${stars}</span>
					</div>
					${
						isAdded
							? `<span style="font-size:11px;font-weight:500;color:var(--m3-on-surface-variant);">${escapeHtml(isEn ? 'Added' : '已添加')}</span>`
							: `<span style="color:var(--m3-primary);display:inline-flex;">${SIM_ICONS.add}</span>`
					}
				</button>
			`;
		})
		.join('');
}

function renderOperProgressPanel(
	op: OperProgressPanelState,
	task: TaskChainItem,
	host: SimHost,
): string {
	const isEn = host.locale === 'en';
	const locked = host.isTaskRunning && task.enabled;

	if (op.pickerOpen && !locked) {
		return `
			<div data-op-picker style="display:flex;flex-direction:column;flex:1;min-height:0;gap:8px;padding:2px 2px 4px;">
				<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-shrink:0;">
					<span style="font-size:14.5px;font-weight:500;color:var(--m3-on-surface);">
						${escapeHtml(isEn ? 'Add Operator' : '添加干员')}
					</span>
					<button
						type="button"
						class="msim-tf-icon-btn"
						data-act="ro-op-close-picker"
						aria-label="${isEn ? 'Close' : '关闭'}"
					>${SIM_ICONS.close}</button>
				</div>
				<div style="flex-shrink:0;">
					${renderOutlinedField({
						fieldId: 'oper-prog-search',
						value: op.searchQuery,
						inputAct: 'roi-op-search',
						placeholder: isEn ? 'Search operator names' : '搜索干员名称',
					})}
				</div>
				<div class="msim-scroll" data-scroll-key="cfg-op-picker" data-op-picker-list style="flex:1;min-height:0;display:flex;flex-direction:column;">
					${renderOperPickerRows(op, host)}
				</div>
			</div>
		`;
	}

	const tipOpen = Boolean(host.tips['oper-prog-tip']);
	const tipText = isEn
		? 'Promote operators, upgrade skills, and start mastery training in plan order. Missing materials may be synthesized, dualchips manufactured, and chip catalysts purchased with Purchase Certificates. Each run starts only the next mastery level; run again later to check progress. Drag the handle to reorder plans.'
		: '按计划顺序进行精英化、技能升级和专精，缺料时会尝试合成材料、制造双芯片并用红票补购芯片助剂。专精每次只启动下一级训练，下次运行再确认进度。可拖动卡片左侧手柄排序。';

	const expandedSet = new Set(op.expandedIds);
	const canCollapse = op.expandedIds.length > 0;
	const canClear = !locked && op.plans.length > 0;

	return `
		<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-oper-prog" style="gap:8px;padding-top:2px;">
			<div style="display:flex;align-items:center;gap:4px;">
				<span style="flex:1;font-size:14.5px;font-weight:600;color:var(--m3-on-surface);">
					${escapeHtml(isEn ? `Plans (${op.plans.length})` : `培养计划 (${op.plans.length})`)}
				</span>
				${renderTipIcon('oper-prog-tip', tipOpen)}
				<button
					type="button"
					class="msim-tf-icon-btn"
					style="width:28px;height:28px;${canCollapse ? '' : 'opacity:0.35;cursor:default;'}"
					${canCollapse ? 'data-act="ro-op-collapse-all"' : 'disabled'}
					aria-label="${isEn ? 'Collapse All' : '全部折叠'}"
				>${SIM_ICONS.chevronUp}</button>
				<button
					type="button"
					class="msim-tf-icon-btn"
					style="width:28px;height:28px;${canClear ? '' : 'opacity:0.35;cursor:default;'}"
					${canClear ? 'data-act="ro-op-clear-ask"' : 'disabled'}
					aria-label="${isEn ? 'Clear Plans' : '清空计划'}"
				>${SIM_ICONS.deleteSweep}</button>
			</div>

			${
				tipOpen
					? `
					${renderTipContent(tipText, true)}
					<a
						href="https://arkntools.app/#/material"
						target="_blank"
						rel="noopener noreferrer"
						style="font-size:12.5px;line-height:17px;color:var(--m3-primary);text-decoration:none;padding:2px 0;"
					>${escapeHtml(isEn ? 'Edit training plans in Arknights Toolbox' : '在明日方舟工具箱中编辑培养计划')}</a>
				`
					: ''
			}

			${
				locked
					? `<div style="font-size:12.5px;color:var(--m3-primary);">
							${escapeHtml(isEn ? 'Task queued. Plans can be edited after execution ends.' : '任务已加入队列，执行结束后可编辑计划')}
						</div>`
					: ''
			}

			<div class="msim-btn-row">
				<button
					type="button"
					class="msim-btn-filled"
					style="flex:1;font-size:12.5px;padding:0 8px;"
					${locked ? 'disabled' : 'data-act="ro-op-open-picker"'}
				>
					${SIM_ICONS.add}
					<span>${escapeHtml(isEn ? 'Add Operator' : '添加干员')}</span>
				</button>
				<button
					type="button"
					class="msim-btn-outlined"
					style="flex:1;font-size:12.5px;padding:0 8px;border-color:var(--m3-primary-alpha-50);"
					${locked ? 'disabled' : 'data-act="ro-op-import-toggle"'}
				>
					<span style="display:inline-flex;transform:scale(0.82);">${SIM_ICONS.fileDownload}</span>
					<span>${escapeHtml(isEn ? 'Import Plans' : '导入计划')}</span>
				</button>
			</div>

			${
				op.importOpen && !locked
					? `
					<div style="border-radius:8px;border:1px solid var(--m3-outline-variant);background:var(--m3-surface-variant);padding:8px;display:flex;flex-direction:column;gap:6px;">
						${renderOutlinedField({
							fieldId: 'oper-prog-import-json',
							value: op.importDraft,
							inputAct: 'roi-op-import-json',
							placeholder: isEn
								? '[{"name":"Wiš\'adel","elite":2,"skill_level":7,"skill_mastery":[3,3,3]}]'
								: '[{"name":"维什戴尔","elite":2,"skill_level":7,"skill_mastery":[3,3,3]}]',
						})}
						<div class="msim-btn-row">
							<button type="button" class="msim-btn-outlined" style="flex:1;height:28px;font-size:12px;" data-act="ro-op-import-sample">
								${escapeHtml(isEn ? 'Sample JSON' : '填入示例')}
							</button>
							<button type="button" class="msim-btn-outlined" style="height:28px;font-size:12px;padding:0 8px;" data-act="ro-op-import-cancel">
								${escapeHtml(isEn ? 'Cancel' : '取消')}
							</button>
							<button type="button" class="msim-btn-filled" style="height:28px;font-size:12px;padding:0 10px;" data-act="ro-op-import-apply">
								${escapeHtml(isEn ? 'Confirm' : '确定')}
							</button>
						</div>
					</div>
				`
					: ''
			}

			${
				op.confirmClearOpen
					? `
					<div class="msim-error-banner" style="border-radius:8px;border:1px solid var(--m3-error);padding:10px;display:flex;flex-direction:column;gap:8px;">
						<span>${escapeHtml(isEn ? 'Delete all training plans in this task.' : '将删除本任务中的全部培养计划')}</span>
						<div class="msim-btn-row">
							<button type="button" class="msim-btn-outlined is-on-surface" style="flex:1;height:30px;" data-act="ro-op-clear-cancel">${escapeHtml(isEn ? 'Cancel' : '取消')}</button>
							<button type="button" class="msim-btn-filled is-danger" style="flex:1;height:30px;" data-act="ro-op-clear-ok">${escapeHtml(isEn ? 'Confirm' : '确定')}</button>
						</div>
					</div>
				`
					: ''
			}

			${
				op.plans.length === 0
					? `
					<div style="border-radius:10px;border:1px solid var(--m3-outline-variant);background:var(--m3-surface);padding:24px 14px;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;">
						<span style="width:48px;height:48px;border-radius:12px;background:var(--m3-primary-alpha-08);color:var(--m3-primary);display:inline-flex;align-items:center;justify-content:center;">
							${SIM_ICONS.school}
						</span>
						<span style="font-size:14.5px;font-weight:500;color:var(--m3-on-surface);">
							${escapeHtml(isEn ? 'Add your first operator' : '添加第一位干员')}
						</span>
						<span style="font-size:12.5px;line-height:17.5px;color:var(--m3-on-surface-variant);">
							${escapeHtml(isEn ? 'No training plans. Add an operator or import plans before running.' : '培养计划为空，添加干员或导入计划后再运行')}
						</span>
					</div>
				`
					: op.plans
							.map((plan, idx) => renderOperProgressCard(plan, idx, expandedSet.has(plan.operId), locked, host))
							.join('')
			}
		</div>
	`;
}

function renderOperProgressCard(
	plan: OperProgressPlan,
	idx: number,
	expanded: boolean,
	locked: boolean,
	host: SimHost,
): string {
	const isEn = host.locale === 'en';
	const entry = OPER_PROGRESS_CATALOG.find((o) => o.id === plan.operId);
	const operName = entry ? (isEn ? entry.en : entry.zh) : plan.operId;
	const av = getOperAvatar(plan.operId, host);
	const skillCount = plan.rarity === 6 ? 3 : plan.rarity >= 4 ? 2 : 0;
	const activeMasteries = plan.skillMastery.slice(0, skillCount);
	const hasAnyMastery = activeMasteries.some((m) => m > 0);
	const hasNoTargets = plan.elite === 0 && plan.skillLevel === 0 && !hasAnyMastery;

	const notSetLbl = isEn ? 'Not Set' : '不设置';
	const eliteOpts =
		plan.rarity >= 4
			? [
					{ value: 0, label: notSetLbl },
					{ value: 1, label: '1' },
					{ value: 2, label: '2' },
				]
			: [
					{ value: 0, label: notSetLbl },
					{ value: 1, label: '1' },
				];
	const skillOpts = [
		{ value: 0, label: notSetLbl },
		{ value: 2, label: '2' },
		{ value: 3, label: '3' },
		{ value: 4, label: '4' },
		{ value: 5, label: '5' },
		{ value: 6, label: '6' },
		{ value: 7, label: '7' },
	];
	const masteryOpts = [
		{ value: 0, label: notSetLbl },
		{ value: 1, label: '1' },
		{ value: 2, label: '2' },
		{ value: 3, label: '3' },
	];

	return `
		<div style="border-radius:10px;border:1px solid ${expanded ? 'var(--m3-primary-alpha-30)' : 'var(--m3-outline-variant)'};background:var(--m3-surface);overflow:hidden;">
			<div style="background:${expanded ? 'var(--m3-primary-alpha-08)' : 'var(--m3-surface)'};padding:8px 8px 8px 4px;display:flex;align-items:center;gap:6px;">
				<span style="color:var(--m3-on-surface-variant);display:inline-flex;">${SIM_ICONS.dragIndicator}</span>
				<div
					data-act="ro-op-card-toggle"
					data-val="${escapeHtml(plan.operId)}"
					style="flex:1;min-width:0;display:flex;align-items:center;gap:8px;cursor:pointer;"
				>
					${av ? `<img decoding="sync" src="${escapeHtml(av)}" alt="" style="width:34px;height:34px;border-radius:6px;object-fit:cover;flex-shrink:0;" />` : ''}
					<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;">
						<span style="font-size:14.5px;font-weight:600;color:var(--m3-on-surface);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
							${escapeHtml(operName)}
						</span>
						<span style="font-size:11px;color:var(--m3-on-surface-variant);">
							${escapeHtml(isEn ? `Plan ${idx + 1}` : `第 ${idx + 1} 项计划`)}
						</span>
					</div>
					<span style="color:var(--m3-on-surface-variant);display:inline-flex;">
						${expanded ? SIM_ICONS.chevronUp : SIM_ICONS.chevronDown}
					</span>
				</div>
				<button
					type="button"
					class="msim-tf-icon-btn"
					style="width:30px;height:30px;${locked ? 'opacity:0.35;cursor:default;' : ''}"
					${locked ? 'disabled' : `data-act="ro-op-del" data-val="${escapeHtml(plan.operId)}"`}
					aria-label="${escapeHtml(isEn ? `Remove the training plan for ${operName}` : `移除 ${operName} 的培养计划`)}"
				>${SIM_ICONS.delete}</button>
			</div>

			${
				!expanded
					? `
					<div style="padding:0 10px 9px;display:flex;flex-wrap:wrap;gap:6px;">
						${
							hasNoTargets
								? `<span style="font-size:12.5px;color:var(--m3-on-surface-variant);">${escapeHtml(isEn ? 'Select at least one training target.' : '请选择至少一个培养目标')}</span>`
								: `
								${
									plan.elite > 0
										? `<span style="padding:3px 7px;border-radius:4px;background:var(--m3-surface-variant);font-size:11.5px;font-weight:500;">${escapeHtml(isEn ? `Elite ${plan.elite}` : `精英化 ${plan.elite}`)}</span>`
										: ''
								}
								${
									plan.skillLevel > 0
										? `<span style="padding:3px 7px;border-radius:4px;background:var(--m3-surface-variant);font-size:11.5px;font-weight:500;">${escapeHtml(isEn ? `Skill level ${plan.skillLevel}` : `技能等级 ${plan.skillLevel}`)}</span>`
										: ''
								}
								${
									hasAnyMastery
										? `<span style="padding:3px 7px;border-radius:4px;background:var(--m3-surface-variant);font-size:11.5px;font-weight:500;">${escapeHtml(
												isEn
													? `Mastery ${activeMasteries.map((m) => (m === 0 ? '—' : String(m))).join(' / ')}`
													: `专精 ${activeMasteries.map((m) => (m === 0 ? '—' : String(m))).join(' / ')}`,
											)}</span>`
										: ''
								}
							`
						}
					</div>
				`
					: `
					<div style="padding:0 10px 10px;display:flex;flex-direction:column;gap:8px;">
						${renderDivider()}
						${renderSelectableChipGroup({
							label: isEn ? 'Promotion' : '精英化',
							selected: plan.elite,
							options: eliteOpts,
							act: `ro-op-elite-${plan.operId}`,
							disabled: locked,
							mediumLabel: true,
						})}
						${renderSelectableChipGroup({
							label: isEn ? 'Base Skill Level' : '基础技能等级',
							selected: plan.skillLevel,
							options: skillOpts,
							act: `ro-op-skill-${plan.operId}`,
							disabled: locked,
							mediumLabel: true,
						})}
						${Array.from({ length: skillCount })
							.map((_, sIdx) =>
								renderSelectableChipGroup({
									label: isEn ? `Skill ${sIdx + 1} Mastery` : `技能 ${sIdx + 1} 专精`,
									selected: plan.skillMastery[sIdx],
									options: masteryOpts,
									act: `ro-op-m${sIdx}-${plan.operId}`,
									disabled: locked,
									mediumLabel: true,
								}),
							)
							.join('')}
					</div>
				`
			}
		</div>
	`;
}

/* =========================================================================
 * 5. ACTION HANDLER: handleRogueOptAction (all data-act prefixed with ro-)
 * ========================================================================= */

export function handleRogueOptAction(
	act: string,
	val: string,
	_el: HTMLElement,
	state: RogueOptState,
	tasks: TaskChainItem[],
	callbacks: {
		getSelectedTaskId(): string | null;
		setSelectedTaskId(id: string | null): void;
		setFlags(f: { profileMode?: boolean; editMode?: boolean; addingTask?: boolean }): void;
	},
	host: SimHost,
): boolean {
	if (!act.startsWith('ro-')) return false;

	const r = state.rogue;
	const d = state.depot;
	const op = state.operProg;

	// Dynamic per-operator chip actions in OperProgress
	if (act.startsWith('ro-op-elite-')) {
		const operId = act.slice('ro-op-elite-'.length);
		const plan = op.plans.find((p) => p.operId === operId);
		if (plan) {
			plan.elite = parseInt(val, 10) || 0;
			host.requestRender();
		}
		return true;
	}
	if (act.startsWith('ro-op-skill-')) {
		const operId = act.slice('ro-op-skill-'.length);
		const plan = op.plans.find((p) => p.operId === operId);
		if (plan) {
			const lv = parseInt(val, 10) || 0;
			plan.skillLevel = lv;
			if (lv >= 2 && lv <= 6) {
				plan.skillMastery = [0, 0, 0];
			}
			host.requestRender();
		}
		return true;
	}
	const masteryMatch = /^ro-op-m([012])-(.+)$/.exec(act);
	if (masteryMatch) {
		const sIdx = parseInt(masteryMatch[1], 10) as 0 | 1 | 2;
		const operId = masteryMatch[2];
		const plan = op.plans.find((p) => p.operId === operId);
		if (plan) {
			const mv = parseInt(val, 10) || 0;
			plan.skillMastery[sIdx] = mv;
			if (mv > 0 && plan.skillLevel >= 2 && plan.skillLevel <= 6) {
				plan.skillLevel = 7;
			}
			host.requestRender();
		}
		return true;
	}

	switch (act) {
		/* --- Roguelike Tabs & General --- */
		case 'ro-rogue-tab':
			r.subTab = val === '1' ? 1 : 0;
			r.openOperDropdown = null;
			host.requestRender();
			return true;

		case 'ro-rogue-theme': {
			const newTheme = ROGUE_THEMES.find((t) => t.key === val)?.key;
			if (!newTheme || newTheme === r.theme) return true;
			const newMax = ROGUE_THEMES.find((t) => t.key === newTheme)!.maxDiff;
			const validModes = getModesForTheme(newTheme);
			const newMode = validModes.includes(r.mode) ? r.mode : validModes[0];
			if (newMode === 'Investment') r.investmentEnabled = true;

			const newSquads = getSquadKeysForTheme(newTheme, newMode);
			const newSquad = newSquads.includes(r.squad) ? r.squad : '指挥分队';
			const newDiff =
				(r.difficulty >= 0 && r.difficulty <= newMax) || r.difficulty === -1 || r.difficulty === 999
					? r.difficulty
					: -1;
			const newRoles = getRoleKeysForTheme(newTheme).includes(r.roles) ? r.roles : '稳扎稳打';
			const newCollSquad = newSquads.includes(r.collectibleModeSquad)
				? r.collectibleModeSquad
				: newSquad;
			const validAwards = new Set(getCollectibleAwardKeys(newTheme));
			const newAwards = r.collectibleStartAwards.filter((k) => validAwards.has(k));

			r.theme = newTheme;
			r.mode = newMode;
			r.squad = newSquad;
			r.difficulty = newDiff;
			r.roles = newRoles;
			r.collectibleModeSquad = newCollSquad;
			r.collectibleStartAwards = newAwards;
			r.openOperDropdown = null;
			host.requestRender();
			return true;
		}

		case 'ro-rogue-diff':
			r.difficulty = parseInt(val, 10);
			host.requestRender();
			return true;

		case 'ro-rogue-mode': {
			const validModes = getModesForTheme(r.theme);
			const nextMode = val as RogueModeKey;
			if (!validModes.includes(nextMode)) return true;
			r.mode = nextMode;
			if (nextMode === 'Investment') {
				r.investmentEnabled = true;
			}
			const newSquads = getSquadKeysForTheme(r.theme, nextMode);
			if (!newSquads.includes(r.squad)) {
				r.squad = '指挥分队';
			}
			if (!newSquads.includes(r.collectibleModeSquad)) {
				r.collectibleModeSquad = r.squad;
			}
			r.openOperDropdown = null;
			host.requestRender();
			return true;
		}

		case 'ro-rogue-squad':
			r.squad = val;
			host.requestRender();
			return true;

		case 'ro-rogue-role':
			r.roles = val;
			host.requestRender();
			return true;

		case 'ro-oper-dd': {
			const idx = parseInt(val, 10) as 0 | 1 | 2;
			r.openOperDropdown = r.openOperDropdown === idx ? null : idx;
			host.requestRender();
			return true;
		}

		case 'ro-oper-clear': {
			const idx = parseInt(val, 10) as 0 | 1 | 2;
			r.startingOpers[idx] = '';
			r.operSupport[idx] = false;
			if (idx === 0) {
				r.operSupport[1] = false;
				r.operSupport[2] = false;
			} else if (idx === 1) {
				r.operSupport[2] = false;
			}
			host.requestRender();
			return true;
		}

		case 'ro-oper-pick': {
			const sep = val.indexOf(':');
			if (sep > 0) {
				const idx = parseInt(val.slice(0, sep), 10) as 0 | 1 | 2;
				const name = val.slice(sep + 1);
				r.startingOpers[idx] = name;
				r.openOperDropdown = null;
				host.requestRender();
			}
			return true;
		}

		/* --- Roguelike Advanced --- */
		case 'ro-inv-enable':
			if (r.mode !== 'Investment') {
				r.investmentEnabled = !r.investmentEnabled;
				host.requestRender();
			}
			return true;

		case 'ro-inv-full':
			r.stopWhenInvestmentFull = !r.stopWhenInvestmentFull;
			host.requestRender();
			return true;

		case 'ro-inv-more':
			r.investmentWithMoreScore = !r.investmentWithMoreScore;
			host.requestRender();
			return true;

		case 'ro-add-opers':
			r.useAdditionalStartingOpers = !r.useAdditionalStartingOpers;
			host.requestRender();
			return true;

		case 'ro-oper-sup': {
			const idx = parseInt(val, 10) as 0 | 1 | 2;
			r.operSupport[idx] = !r.operSupport[idx];
			const effSquad = r.squad || getSquadKeysForTheme(r.theme, r.mode)[0] || '';
			if (idx === 0 && r.operSupport[0] && r.startWithEliteTwo && PROFESSIONAL_SQUADS.has(effSquad)) {
				r.startWithEliteTwo = false;
				r.onlyStartWithEliteTwo = false;
			}
			host.requestRender();
			return true;
		}

		case 'ro-nonfriend-sup':
			r.enableNonfriendSupport = !r.enableNonfriendSupport;
			host.requestRender();
			return true;

		case 'ro-exp-boss':
			r.stopAtFinalBoss = !r.stopAtFinalBoss;
			host.requestRender();
			return true;

		case 'ro-exp-max':
			r.stopAtMaxLevel = !r.stopAtMaxLevel;
			host.requestRender();
			return true;

		case 'ro-bf-flight':
			r.blackFlowFastFlight = !r.blackFlowFastFlight;
			host.requestRender();
			return true;

		case 'ro-bf-ending':
			r.blackFlowEnding = 'Ending1';
			host.requestRender();
			return true;

		case 'ro-coll-squad':
			r.collectibleModeSquad = val;
			host.requestRender();
			return true;

		case 'ro-coll-shop':
			r.collectibleModeShopping = !r.collectibleModeShopping;
			host.requestRender();
			return true;

		case 'ro-coll-e2':
			r.startWithEliteTwo = !r.startWithEliteTwo;
			if (r.startWithEliteTwo) {
				r.operSupport[0] = false;
			} else {
				r.onlyStartWithEliteTwo = false;
			}
			host.requestRender();
			return true;

		case 'ro-coll-only-e2':
			r.onlyStartWithEliteTwo = !r.onlyStartWithEliteTwo;
			host.requestRender();
			return true;

		case 'ro-coll-award': {
			const idx = r.collectibleStartAwards.indexOf(val);
			if (idx >= 0) r.collectibleStartAwards.splice(idx, 1);
			else r.collectibleStartAwards.push(val);
			host.requestRender();
			return true;
		}

		case 'ro-ms-auto':
			r.monthlySquadAutoIterate = !r.monthlySquadAutoIterate;
			host.requestRender();
			return true;

		case 'ro-ms-comms':
			r.monthlySquadCheckComms = !r.monthlySquadCheckComms;
			host.requestRender();
			return true;

		case 'ro-explore-auto':
			r.deepExplorationAutoIterate = !r.deepExplorationAutoIterate;
			host.requestRender();
			return true;

		case 'ro-playtime-target':
			if (val === 'Ling' || val === 'Shu' || val === 'Nian') {
				r.playtimeTarget = val;
				host.requestRender();
			}
			return true;

		case 'ro-bf-animal1':
			if (val === 'swaddled_feathered_serpent' && r.blackFlowAnimal2 === 'swaddled_feathered_serpent') {
				return true;
			}
			r.blackFlowAnimal1 = val;
			host.requestRender();
			return true;

		case 'ro-bf-animal2':
			if (val === 'swaddled_feathered_serpent' && r.blackFlowAnimal1 === 'swaddled_feathered_serpent') {
				return true;
			}
			r.blackFlowAnimal2 = val;
			host.requestRender();
			return true;

		case 'ro-bf-reward': {
			const idx = r.blackFlowStartRewards.indexOf(val);
			if (idx >= 0) r.blackFlowStartRewards.splice(idx, 1);
			else r.blackFlowStartRewards.push(val);
			host.requestRender();
			return true;
		}

		case 'ro-bf-serpent-reward': {
			const idx = r.blackFlowSerpentRewards.indexOf(val);
			if (idx >= 0) r.blackFlowSerpentRewards.splice(idx, 1);
			else r.blackFlowSerpentRewards.push(val);
			host.requestRender();
			return true;
		}

		case 'ro-bf-utopia':
			r.blackFlowStartUtopia = !r.blackFlowStartUtopia;
			host.requestRender();
			return true;

		case 'ro-bf-prio-move': {
			const [idxStr, dirStr] = val.split(':');
			const idx = parseInt(idxStr, 10);
			const dir = parseInt(dirStr, 10);
			const target = idx + dir;
			if (idx >= 0 && target >= 0 && target < r.blackFlowRewardPriority.length) {
				const tmp = r.blackFlowRewardPriority[idx];
				r.blackFlowRewardPriority[idx] = r.blackFlowRewardPriority[target];
				r.blackFlowRewardPriority[target] = tmp;
				host.requestRender();
			}
			return true;
		}

		case 'ro-bf-prep-flight':
			r.blackFlowStartRunFastFlight = !r.blackFlowStartRunFastFlight;
			host.requestRender();
			return true;

		case 'ro-mizuki-dice':
			r.refreshTraderWithDice = !r.refreshTraderWithDice;
			host.requestRender();
			return true;

		case 'ro-sami-ff':
			r.firstFloorFoldartal = !r.firstFloorFoldartal;
			host.requestRender();
			return true;

		case 'ro-sami-life':
			r.newSquad2StartingFoldartal = !r.newSquad2StartingFoldartal;
			host.requestRender();
			return true;

		case 'ro-jg-seed':
			r.startWithSeed = !r.startWithSeed;
			host.requestRender();
			return true;

		/* --- Profile Management (编辑配置) --- */
		case 'ro-prof-new': {
			state.profileTaskChains[state.activeProfileId] = cloneTasks(tasks, state, true);
			const num = nextDefaultProfileNum(state.profiles);
			const newId = makeUuid(++state.nextSeq);
			const newProf: ExtendedProfileItem = {
				id: newId,
				name: host.locale === 'en' ? `Profile ${num}` : `配置-${num}`,
				runDurationLimitMinutes: null,
				defaultNum: num,
			};
			state.profiles.push(newProf);
			state.activeProfileId = newId;
			state.editingProfileId = null;
			state.confirmDeleteProfileId = null;

			const freshChain = buildDefaultTaskChain(state);
			state.profileTaskChains[newId] = cloneTasks(freshChain, state, true);
			tasks.splice(0, tasks.length, ...freshChain);
			callbacks.setSelectedTaskId(tasks[0]?.id ?? null);
			host.requestRender();
			return true;
		}

		case 'ro-prof-select': {
			if (val === state.activeProfileId) return true;
			const targetProf = state.profiles.find((p) => p.id === val);
			if (!targetProf) return true;
			state.profileTaskChains[state.activeProfileId] = cloneTasks(tasks, state, true);
			state.activeProfileId = val;
			const saved = state.profileTaskChains[val] ?? buildDefaultTaskChain(state);
			tasks.splice(0, tasks.length, ...cloneTasks(saved, state, true));
			const curSel = callbacks.getSelectedTaskId();
			if (!curSel || !tasks.some((t) => t.id === curSel)) {
				callbacks.setSelectedTaskId(tasks[0]?.id ?? null);
			}
			host.requestRender();
			return true;
		}

		case 'ro-prof-edit-toggle': {
			if (state.editingProfileId === val) {
				state.editingProfileId = null;
				state.editingDurationProfileId = null;
			} else {
				const p = state.profiles.find((it) => it.id === val);
				if (p) {
					state.editingProfileId = val;
					state.editingProfileName = getProfileDisplayName(p, host.locale);
					state.editingDurationProfileId = null;
					state.confirmDeleteProfileId = null;
				}
			}
			host.requestRender();
			return true;
		}

		case 'ro-prof-rename-ok': {
			const p = state.profiles.find((it) => it.id === val);
			const trimmed = state.editingProfileName.trim();
			if (p && trimmed.length >= 1 && trimmed.length <= 20) {
				const prevDisp = getProfileDisplayName(p, host.locale);
				if (trimmed !== prevDisp) {
					p.name = trimmed;
					p.defaultNum = undefined;
				}
				state.editingProfileId = null;
			}
			host.requestRender();
			return true;
		}

		case 'ro-prof-copy': {
			const src = state.profiles.find((it) => it.id === val);
			if (!src) return true;
			const num = nextDefaultProfileNum(state.profiles);
			const newId = makeUuid(++state.nextSeq);
			state.profiles.push({
				id: newId,
				name: host.locale === 'en' ? `Profile ${num}` : `配置-${num}`,
				runDurationLimitMinutes: src.runDurationLimitMinutes,
				defaultNum: num,
			});
			const srcTasks =
				val === state.activeProfileId
					? tasks
					: (state.profileTaskChains[val] ?? buildDefaultTaskChain(state));
			state.profileTaskChains[newId] = cloneTasks(srcTasks, state, false);
			host.requestRender();
			return true;
		}

		case 'ro-prof-del-ask':
			if (state.profiles.length > 1) {
				state.confirmDeleteProfileId = state.confirmDeleteProfileId === val ? null : val;
				host.requestRender();
			}
			return true;

		case 'ro-prof-del-cancel':
			state.confirmDeleteProfileId = null;
			host.requestRender();
			return true;

		case 'ro-prof-del-ok': {
			if (state.profiles.length <= 1) return true;
			const idx = state.profiles.findIndex((it) => it.id === val);
			if (idx >= 0) {
				state.profiles.splice(idx, 1);
				delete state.profileTaskChains[val];
				state.confirmDeleteProfileId = null;
				if (state.editingProfileId === val) state.editingProfileId = null;
				if (state.activeProfileId === val) {
					const nextActive = state.profiles[Math.max(0, idx - 1)];
					state.activeProfileId = nextActive.id;
					const saved = state.profileTaskChains[nextActive.id] ?? buildDefaultTaskChain(state);
					tasks.splice(0, tasks.length, ...cloneTasks(saved, state, true));
					callbacks.setSelectedTaskId(tasks[0]?.id ?? null);
				}
				host.requestRender();
			}
			return true;
		}

		case 'ro-prof-dur-toggle': {
			if (host.isTaskRunning) return true;
			const p = state.profiles.find((it) => it.id === val);
			if (p) {
				p.runDurationLimitMinutes = p.runDurationLimitMinutes === null ? 240 : null;
				state.editingDurationProfileId = null;
				host.requestRender();
			}
			return true;
		}

		case 'ro-prof-dur-step': {
			if (host.isTaskRunning) return true;
			const sep = val.lastIndexOf(':');
			const pid = val.slice(0, sep);
			const delta = parseInt(val.slice(sep + 1), 10);
			const p = state.profiles.find((it) => it.id === pid);
			if (p && p.runDurationLimitMinutes !== null) {
				p.runDurationLimitMinutes = Math.min(1440, Math.max(10, p.runDurationLimitMinutes + delta));
				host.requestRender();
			}
			return true;
		}

		case 'ro-prof-dur-edit': {
			if (host.isTaskRunning) return true;
			const p = state.profiles.find((it) => it.id === val);
			if (p && p.runDurationLimitMinutes !== null) {
				state.editingDurationProfileId = val;
				state.editingDurationDraft = String(p.runDurationLimitMinutes);
				host.requestRender();
			}
			return true;
		}

		case 'ro-prof-dur-cancel':
			state.editingDurationProfileId = null;
			host.requestRender();
			return true;

		case 'ro-prof-dur-save': {
			const p = state.profiles.find((it) => it.id === val);
			if (p) {
				const n = parseInt(state.editingDurationDraft.trim(), 10);
				if (Number.isFinite(n)) {
					p.runDurationLimitMinutes = Math.min(1440, Math.max(1, n));
				}
				state.editingDurationProfileId = null;
				host.requestRender();
			}
			return true;
		}

		case 'ro-prof-copy-id':
			try {
				navigator.clipboard?.writeText(val).catch(() => {});
			} catch {
				// ignore clipboard restriction in non-secure context
			}
			host.showToast('已复制 Profile ID', 'Profile ID copied');
			return true;

		/* --- Task Gallery & Task Management (新增任务 & 编辑任务) --- */
		case 'ro-task-add': {
			const spec = ALL_TASK_TYPES.find((t) => t.type === val);
			if (!spec) return true;
			const newTask: TaskChainItem = {
				id: `task-u${++state.nextSeq}`,
				type: spec.type,
				nameZh: spec.nodeZh,
				nameEn: spec.nodeEn,
				enabled: true,
			};
			tasks.push(newTask);
			callbacks.setSelectedTaskId(newTask.id);
			callbacks.setFlags({ addingTask: false });
			host.requestRender();
			return true;
		}

		case 'ro-task-run-here': {
			if (host.isTaskRunning) return true;
			const selId = callbacks.getSelectedTaskId();
			const cur = tasks.find((t) => t.id === selId);
			const disp = cur ? (cur.customName ?? (host.locale === 'en' ? cur.nameEn : cur.nameZh)) : '';
			host.startTaskRun(
				disp ? `从「${disp}」开始运行` : undefined,
				disp ? `Running from "${disp}"` : undefined,
			);
			return true;
		}

		case 'ro-task-dup': {
			const selId = callbacks.getSelectedTaskId();
			const idx = tasks.findIndex((t) => t.id === selId);
			if (idx < 0) return true;
			const src = tasks[idx];
			const curZh = (src.customName ?? src.nameZh).replace(/\s+\d+$/, '');
			const curEn = (src.customName ?? src.nameEn).replace(/\s+\d+$/, '');
			const existingNames = new Set<string>();
			for (const t of tasks) {
				existingNames.add(t.customName ?? t.nameZh);
				existingNames.add(t.customName ?? t.nameEn);
				existingNames.add(t.nameZh);
				existingNames.add(t.nameEn);
			}
			let nextNum = 2;
			while (
				existingNames.has(`${curZh} ${nextNum}`) ||
				existingNames.has(`${curEn} ${nextNum}`)
			) {
				nextNum++;
			}
			const dup: TaskChainItem = {
				id: `task-u${++state.nextSeq}`,
				type: src.type,
				nameZh: `${curZh} ${nextNum}`,
				nameEn: `${curEn} ${nextNum}`,
				customName: src.customName ? `${curZh} ${nextNum}` : undefined,
				enabled: src.enabled,
			};
			tasks.splice(idx + 1, 0, dup);
			callbacks.setSelectedTaskId(dup.id);
			host.requestRender();
			return true;
		}

		case 'ro-task-del': {
			const selId = callbacks.getSelectedTaskId();
			const idx = tasks.findIndex((t) => t.id === selId);
			if (idx >= 0) {
				const removed = tasks[idx];
				tasks.splice(idx, 1);
				delete state.taskNameDrafts[`${removed.id}:zh`];
				delete state.taskNameDrafts[`${removed.id}:en`];
				callbacks.setSelectedTaskId(null);
				host.requestRender();
			}
			return true;
		}

		/* --- Optional Task 1: DEPOT_MAINTAIN (库存保持) --- */
		case 'ro-depot-tab':
			d.subTab = val === '1' ? 1 : 0;
			host.requestRender();
			return true;

		case 'ro-depot-opt': {
			const key = val as keyof Pick<
				DepotPanelState,
				| 'updateDepot'
				| 'skipDuringActivity'
				| 'onlyFirstInsufficientPlan'
				| 'sortByProgress'
				| 'countDualChipAsChipPack'
				| 'skipDuringResourceCollection'
				| 'useAutoSeries'
				| 'useMedicine'
				| 'useStone'
				| 'useExpiringMedicine'
			>;
			if (typeof d[key] === 'boolean') {
				d[key] = !d[key];
				host.requestRender();
			}
			return true;
		}

		case 'ro-depot-open-picker':
			d.editorMode = 'pickItem';
			d.presetOpen = false;
			d.confirmClearOpen = false;
			host.requestRender();
			return true;

		case 'ro-depot-editor-close':
			d.editorMode = null;
			d.stagePickerOpen = false;
			host.requestRender();
			return true;

		case 'ro-depot-editor-back':
			d.editorMode = d.draft.isNew ? 'pickItem' : null;
			d.stagePickerOpen = false;
			host.requestRender();
			return true;

		case 'ro-depot-pick-item': {
			const item = DEPOT_ITEM_MAP[val];
			if (!item) return true;
			d.draft = {
				id: `dp-${++state.nextSeq}`,
				isNew: true,
				dropId: item.id,
				stage: item.permStages[0] ?? '',
				customStageMode: false,
				customStageInput: '',
				dropCountText: String(Math.max(1, item.stock + 20)),
				useMedicine: false,
				medicineCountText: '0',
				useStone: false,
				stoneCountText: '0',
			};
			d.stagePickerOpen = false;
			d.editorMode = 'editPlan';
			host.requestRender();
			return true;
		}

		case 'ro-depot-edit-plan': {
			const plan = d.plans.find((p) => p.id === val);
			if (!plan) return true;
			const item = DEPOT_ITEM_MAP[plan.dropId];
			const knownStages = new Set([...(item?.permStages ?? []), ...(item?.eventStages ?? [])]);
			const isCustom = Boolean(plan.stage && !knownStages.has(plan.stage));
			d.draft = {
				id: plan.id,
				isNew: false,
				dropId: plan.dropId,
				stage: isCustom ? '' : plan.stage,
				customStageMode: isCustom,
				customStageInput: isCustom ? plan.stage : '',
				dropCountText: String(plan.dropCount),
				useMedicine: plan.useMedicine,
				medicineCountText: String(plan.medicineCount),
				useStone: plan.useStone,
				stoneCountText: String(plan.stoneCount),
			};
			d.stagePickerOpen = false;
			d.editorMode = 'editPlan';
			host.requestRender();
			return true;
		}

		case 'ro-depot-stage-toggle':
			d.stagePickerOpen = !d.stagePickerOpen;
			host.requestRender();
			return true;

		case 'ro-depot-stage-pick':
			d.draft.customStageMode = false;
			d.draft.stage = val;
			d.stagePickerOpen = false;
			host.requestRender();
			return true;

		case 'ro-depot-stage-custom':
			d.draft.customStageMode = true;
			d.stagePickerOpen = false;
			host.requestRender();
			return true;

		case 'ro-depot-draft-med':
			d.draft.useMedicine = !d.draft.useMedicine;
			host.requestRender();
			return true;

		case 'ro-depot-draft-stone':
			d.draft.useStone = !d.draft.useStone;
			host.requestRender();
			return true;

		case 'ro-depot-editor-save': {
			const resolvedStage = d.draft.customStageMode
				? resolveStageAlias(d.draft.customStageInput).stage
				: d.draft.stage;
			const target = Math.min(1145141919, Math.max(1, parseInt(d.draft.dropCountText, 10) || 0));
			if (!d.draft.dropId || !resolvedStage) return true;
			const medCnt = Math.min(999, Math.max(0, parseInt(d.draft.medicineCountText, 10) || 0));
			const stoneCnt = Math.min(999, Math.max(0, parseInt(d.draft.stoneCountText, 10) || 0));
			const saved: DepotPlanItem = {
				id: d.draft.id,
				dropId: d.draft.dropId,
				stage: resolvedStage,
				dropCount: target,
				useMedicine: d.draft.useMedicine,
				medicineCount: medCnt,
				useStone: d.draft.useStone,
				stoneCount: stoneCnt,
			};
			if (d.draft.isNew) {
				d.plans.push(saved);
			} else {
				const idx = d.plans.findIndex((p) => p.id === saved.id);
				if (idx >= 0) d.plans[idx] = saved;
			}
			d.editorMode = null;
			d.stagePickerOpen = false;
			host.requestRender();
			return true;
		}

		case 'ro-depot-editor-remove':
		case 'ro-depot-del-plan': {
			const targetId = act === 'ro-depot-editor-remove' ? d.draft.id : val;
			const idx = d.plans.findIndex((p) => p.id === targetId);
			if (idx >= 0) {
				const [removed] = d.plans.splice(idx, 1);
				d.undoPlan = { plan: removed, index: idx };
				d.editorMode = null;
				d.stagePickerOpen = false;
				setTimeout(() => {
					if (d.undoPlan && d.undoPlan.plan.id === removed.id) {
						d.undoPlan = null;
						host.requestRender();
					}
				}, 2500);
				host.requestRender();
			}
			return true;
		}

		case 'ro-depot-undo':
			if (d.undoPlan) {
				const insIdx = Math.min(d.plans.length, d.undoPlan.index);
				d.plans.splice(insIdx, 0, d.undoPlan.plan);
				d.undoPlan = null;
				host.requestRender();
			}
			return true;

		case 'ro-depot-preset-toggle':
			d.presetOpen = !d.presetOpen;
			d.confirmClearOpen = false;
			host.requestRender();
			return true;

		case 'ro-depot-preset-sel':
			d.selectedPreset = val;
			host.requestRender();
			return true;

		case 'ro-depot-preset-cancel':
			d.presetOpen = false;
			d.selectedPreset = null;
			host.requestRender();
			return true;

		case 'ro-depot-preset-apply': {
			const spec = DEPOT_PRESETS.find((p) => p.key === d.selectedPreset);
			if (!spec) return true;
			const existingByDrop = new Map(d.plans.map((p) => [p.dropId, p]));
			for (const item of spec.items) {
				const hit = existingByDrop.get(item.dropId);
				if (hit) {
					hit.stage = item.stage;
					hit.dropCount = item.dropCount;
				} else {
					d.plans.push({
						id: `dp-${++state.nextSeq}`,
						dropId: item.dropId,
						stage: item.stage,
						dropCount: item.dropCount,
						useMedicine: false,
						medicineCount: 0,
						useStone: false,
						stoneCount: 0,
					});
				}
			}
			d.presetOpen = false;
			d.selectedPreset = null;
			host.requestRender();
			return true;
		}

		case 'ro-depot-clear-ask':
			if (d.plans.length > 0) {
				d.confirmClearOpen = !d.confirmClearOpen;
				d.presetOpen = false;
				host.requestRender();
			}
			return true;

		case 'ro-depot-clear-cancel':
			d.confirmClearOpen = false;
			host.requestRender();
			return true;

		case 'ro-depot-clear-ok':
			d.plans = [];
			d.confirmClearOpen = false;
			d.undoPlan = null;
			host.requestRender();
			return true;

		/* --- Optional Task 2: SWITCH_THEME (更换主题) --- */
		case 'ro-st-add':
			state.switchThemes.push('');
			host.requestRender();
			return true;

		case 'ro-st-del': {
			const idx = parseInt(val, 10);
			if (idx >= 0 && idx < state.switchThemes.length) {
				state.switchThemes.splice(idx, 1);
				host.requestRender();
			}
			return true;
		}

		/* --- Optional Task 3: OPER_PROGRESS (干员培养) --- */
		case 'ro-op-open-picker':
			op.pickerOpen = true;
			op.searchQuery = '';
			op.importOpen = false;
			op.confirmClearOpen = false;
			host.requestRender();
			return true;

		case 'ro-op-close-picker':
			op.pickerOpen = false;
			host.requestRender();
			return true;

		case 'ro-op-pick': {
			const entry = OPER_PROGRESS_CATALOG.find((o) => o.id === val);
			if (!entry) return true;
			if (op.plans.some((p) => p.operId === entry.id)) {
				host.showToast(
					'同一干员不能重复添加，请检查现有培养计划',
					'An operator can appear only once. Check the existing training plans.',
				);
				return true;
			}
			const newPlan: OperProgressPlan = {
				operId: entry.id,
				rarity: entry.rarity,
				elite: entry.rarity >= 4 ? 2 : 1,
				skillLevel: 7,
				skillMastery:
					entry.rarity === 6 ? [3, 3, 3] : entry.rarity >= 4 ? [3, 3, 0] : [0, 0, 0],
			};
			op.plans.push(newPlan);
			if (!op.expandedIds.includes(entry.id)) {
				op.expandedIds.push(entry.id);
			}
			op.pickerOpen = false;
			host.requestRender();
			return true;
		}

		case 'ro-op-card-toggle': {
			const idx = op.expandedIds.indexOf(val);
			if (idx >= 0) op.expandedIds.splice(idx, 1);
			else op.expandedIds.push(val);
			host.requestRender();
			return true;
		}

		case 'ro-op-collapse-all':
			op.expandedIds = [];
			host.requestRender();
			return true;

		case 'ro-op-del': {
			const idx = op.plans.findIndex((p) => p.operId === val);
			if (idx >= 0) {
				op.plans.splice(idx, 1);
				op.expandedIds = op.expandedIds.filter((id) => id !== val);
				host.requestRender();
			}
			return true;
		}

		case 'ro-op-clear-ask':
			if (op.plans.length > 0) {
				op.confirmClearOpen = !op.confirmClearOpen;
				op.importOpen = false;
				host.requestRender();
			}
			return true;

		case 'ro-op-clear-cancel':
			op.confirmClearOpen = false;
			host.requestRender();
			return true;

		case 'ro-op-clear-ok':
			op.plans = [];
			op.expandedIds = [];
			op.confirmClearOpen = false;
			host.requestRender();
			return true;

		case 'ro-op-import-toggle':
			op.importOpen = !op.importOpen;
			op.confirmClearOpen = false;
			host.requestRender();
			return true;

		case 'ro-op-import-cancel':
			op.importOpen = false;
			host.requestRender();
			return true;

		case 'ro-op-import-sample':
			op.importDraft =
				host.locale === 'en'
					? '[{"name":"Wiš\'adel","elite":2,"skill_level":7,"skill_mastery":[3,3,3]},{"name":"Logos","elite":2,"skill_level":7,"skill_mastery":[3,0,3]}]'
					: '[{"name":"维什戴尔","elite":2,"skill_level":7,"skill_mastery":[3,3,3]},{"name":"逻各斯","elite":2,"skill_level":7,"skill_mastery":[3,0,3]}]';
			host.requestRender();
			return true;

		case 'ro-op-import-apply': {
			const raw = op.importDraft.trim();
			if (!raw) {
				host.showToast(
					'剪贴板为空，请先复制培养计划',
					'The clipboard is empty. Copy a training plan first.',
				);
				return true;
			}
			let parsed: unknown;
			try {
				parsed = JSON.parse(raw);
			} catch {
				host.showToast(
					'培养计划格式有误，请复制明日方舟工具箱（arkntools）导出的计划数组',
					'Invalid training plan format. Copy the plan array exported by Arknights Toolbox (arkntools).',
				);
				return true;
			}
			if (!Array.isArray(parsed) || parsed.length === 0) {
				host.showToast(
					'培养计划格式有误，请复制明日方舟工具箱（arkntools）导出的计划数组',
					'Invalid training plan format. Copy the plan array exported by Arknights Toolbox (arkntools).',
				);
				return true;
			}

			const existingIds = new Set(op.plans.map((p) => p.operId));
			const toAdd: OperProgressPlan[] = [];

			for (const row of parsed) {
				if (!row || typeof row !== 'object' || typeof (row as { name?: unknown }).name !== 'string') {
					host.showToast(
						'培养计划格式有误，请复制明日方舟工具箱（arkntools）导出的计划数组',
						'Invalid training plan format. Copy the plan array exported by Arknights Toolbox (arkntools).',
					);
					return true;
				}
				const rObj = row as {
					name: string;
					elite?: number;
					skill_level?: number;
					skill_mastery?: number[];
				};
				const nameLow = rObj.name.trim().toLowerCase();
				const entry = OPER_PROGRESS_CATALOG.find(
					(o) => o.zh.toLowerCase() === nameLow || o.en.toLowerCase() === nameLow,
				);
				if (!entry) {
					host.showToast(
						`无法确定或暂不支持干员 ${rObj.name}，请检查名称和职业`,
						`Cannot identify or train operator ${rObj.name}. Check the name and class.`,
					);
					return true;
				}
				if (existingIds.has(entry.id)) {
					host.showToast(
						'同一干员不能重复添加，请检查现有培养计划',
						'An operator can appear only once. Check the existing training plans.',
					);
					return true;
				}
				const maxElite = entry.rarity >= 4 ? 2 : 1;
				const elite = rObj.elite !== undefined ? rObj.elite : maxElite;
				const skillLv = rObj.skill_level !== undefined ? rObj.skill_level : 7;
				const mArr = Array.isArray(rObj.skill_mastery) ? rObj.skill_mastery : [0, 0, 0];
				const m0 = mArr[0] ?? 0;
				const m1 = entry.rarity >= 4 ? (mArr[1] ?? 0) : 0;
				const m2 = entry.rarity === 6 ? (mArr[2] ?? 0) : 0;
				if (
					elite < 0 ||
					elite > maxElite ||
					(skillLv !== 0 && (skillLv < 2 || skillLv > 7)) ||
					[m0, m1, m2].some((m) => m < 0 || m > 3)
				) {
					host.showToast(
						`${rObj.name} 的培养目标无效，请检查精英化、技能等级和专精设置`,
						`Invalid training targets for ${rObj.name}. Check promotion, skill level, and mastery settings.`,
					);
					return true;
				}
				existingIds.add(entry.id);
				toAdd.push({
					operId: entry.id,
					rarity: entry.rarity,
					elite,
					skillLevel: [m0, m1, m2].some((m) => m > 0) && skillLv >= 2 && skillLv <= 6 ? 7 : skillLv,
					skillMastery: [m0, m1, m2],
				});
			}

			op.plans.push(...toAdd);
			for (const p of toAdd) {
				if (!op.expandedIds.includes(p.operId)) op.expandedIds.push(p.operId);
			}
			op.importOpen = false;
			op.importDraft = '';
			host.requestRender();
			return true;
		}
	}

	return false;
}

/* =========================================================================
 * 6. INPUT HANDLER: handleRogueOptInput (all data-input-act prefixed with roi-)
 *    Updates state AND patches dependent sibling DOM in-place so focused <input>
 *    elements retain cursor position, undo stack, and active CJK IME composition!
 * ========================================================================= */

export function handleRogueOptInput(
	inputAct: string,
	value: string,
	el: HTMLInputElement,
	state: RogueOptState,
	tasks: TaskChainItem[],
	selectedTaskId: string | null,
	host: SimHost,
): boolean {
	if (!inputAct.startsWith('roi-')) return false;

	const isEn = host.locale === 'en';
	const r = state.rogue;
	const d = state.depot;
	const op = state.operProg;

	// Dynamic Switch Theme candidate inputs: roi-switch-theme-<idx>
	if (inputAct.startsWith('roi-switch-theme-')) {
		const idx = parseInt(inputAct.slice('roi-switch-theme-'.length), 10);
		if (idx >= 0 && idx < state.switchThemes.length) {
			state.switchThemes[idx] = value;
		}
		return true;
	}

	// Starting operator inputs: roi-oper-0 / roi-oper-1 / roi-oper-2
	const operMatch = /^roi-oper-([012])$/.exec(inputAct);
	if (operMatch) {
		const idx = parseInt(operMatch[1], 10) as 0 | 1 | 2;
		const prevFilled = r.startingOpers[idx].trim() !== '';
		r.startingOpers[idx] = value;
		const nowFilled = value.trim() !== '';
		if (!nowFilled) {
			r.operSupport[idx] = false;
			if (idx === 0) {
				r.operSupport[1] = false;
				r.operSupport[2] = false;
			} else if (idx === 1) {
				r.operSupport[2] = false;
			}
		}

		// Patch CoreCharSelector DOM in-place without replacing the focused <input>
		const box = el.closest<HTMLElement>(`[data-core-char="${idx}"]`);
		if (box) {
			const avSlot = box.querySelector<HTMLElement>('[data-core-av]');
			if (avSlot) {
				const avUrl = nowFilled ? getOperAvatar(value.trim(), host) : '';
				avSlot.innerHTML = avUrl
					? `<img decoding="sync" src="${escapeHtml(avUrl)}" alt="" style="width:28px;height:28px;border-radius:5px;object-fit:cover;flex-shrink:0;" />`
					: '';
			}
			const clearSlot = box.querySelector<HTMLElement>('[data-core-clear]');
			if (clearSlot) {
				clearSlot.innerHTML =
					value.length > 0
						? `<button type="button" class="msim-tf-icon-btn" data-act="ro-oper-clear" data-val="${idx}" aria-label="${isEn ? 'Clear' : '清除'}">${SIM_ICONS.close}</button>`
						: '';
			}
			const ddOpen = r.openOperDropdown === idx;
			const { isInvalid, html } = renderCoreCharFeedback(
				idx,
				value,
				true,
				ddOpen,
				r.theme,
				host,
			);
			el.closest('.msim-tf-wrap')?.classList.toggle('is-error', isInvalid);
			const fb = box.querySelector<HTMLElement>('[data-core-feedback]');
			if (fb) fb.innerHTML = html;
		}

		// Update sequential enablement on Slot 2 / Slot 3 if additional operators are visible
		if (r.useAdditionalStartingOpers && prevFilled !== nowFilled) {
			const parentBody = el.closest<HTMLElement>('.msim-cfg-body');
			if (parentBody) {
				const f0 = r.startingOpers[0].trim() !== '';
				const f1 = f0 && r.startingOpers[1].trim() !== '';
				([1, 2] as const).forEach((sIdx) => {
					if (sIdx === idx) return;
					const canEdit = sIdx === 1 ? f0 : f1;
					const sBox = parentBody.querySelector<HTMLElement>(`[data-core-char="${sIdx}"]`);
					const sInp = sBox?.querySelector<HTMLInputElement>('input.msim-tf-input');
					const sWrap = sBox?.querySelector<HTMLElement>('.msim-tf-wrap');
					if (sInp) sInp.disabled = !canEdit;
					if (sWrap) sWrap.classList.toggle('is-disabled', !canEdit);
				});
			}
		}
		return true;
	}

	switch (inputAct) {
		case 'roi-invest-count':
			r.investCountText = value;
			return true;

		case 'roi-starts-count':
			r.startsCountText = value;
			return true;

		case 'roi-clp-list':
			r.expectedCollapsalParadigms = value;
			return true;

		case 'roi-sami-ff':
			r.firstFloorFoldartals = value;
			return true;

		case 'roi-sami-life':
			r.newSquad2StartingFoldartals = value;
			return true;

		case 'roi-jg-seed':
			r.seed = value;
			return true;

		case 'roi-prof-rename': {
			const clamped = value.length > 20 ? value.slice(0, 20) : value;
			if (clamped !== value) el.value = clamped;
			state.editingProfileName = clamped;
			return true;
		}

		case 'roi-prof-dur-val': {
			const digits = value.replace(/[^\d]/g, '').slice(0, 4);
			if (digits !== value) el.value = digits;
			state.editingDurationDraft = digits;
			return true;
		}

		case 'roi-task-name': {
			const task = tasks.find((t) => t.id === selectedTaskId);
			if (!task) return true;
			const draftKey = `${task.id}:${host.locale}`;
			state.taskNameDrafts[draftKey] = value;
			const trimmed = value.trim();
			const { isEmpty, isTooLong, errText } = getTaskNameValidation(value, isEn);
			const isErr = isEmpty || isTooLong;

			if (!isErr) {
				task.customName = trimmed;
				// Live-sync left sidebar selected task row title if present
				const splitPane = el.closest<HTMLElement>('.msim-split-pane');
				const selNameEl = splitPane?.querySelector<HTMLElement>(
					'.msim-task-row[data-selected="true"] .msim-task-row-name',
				);
				if (selNameEl) selNameEl.textContent = trimmed;
			}

			el.closest('.msim-tf-wrap')?.classList.toggle('is-error', isErr);
			const box = el.closest<HTMLElement>('[data-task-name-box]');
			const errEl = box?.querySelector<HTMLElement>('[data-task-name-err]');
			if (errEl) errEl.textContent = errText;
			const cntEl = box?.querySelector<HTMLElement>('[data-task-name-cnt]');
			if (cntEl) {
				cntEl.textContent = `${value.length}/20`;
				cntEl.style.color = isTooLong ? 'var(--m3-error)' : 'var(--m3-on-surface-variant)';
			}
			return true;
		}

		case 'roi-depot-custom-stage':
		case 'roi-depot-target':
		case 'roi-depot-med-cnt':
		case 'roi-depot-stone-cnt': {
			if (inputAct === 'roi-depot-custom-stage') {
				d.draft.customStageInput = value;
			} else if (inputAct === 'roi-depot-target') {
				d.draft.dropCountText = value;
			} else if (inputAct === 'roi-depot-med-cnt') {
				d.draft.medicineCountText = value;
			} else {
				d.draft.stoneCountText = value;
			}

			const editor = el.closest<HTMLElement>('[data-depot-editor]');
			if (editor) {
				const task = tasks.find((t) => t.id === selectedTaskId);
				const derived = computeDepotDraftDerived(d, task ? task.enabled : true, isEn);
				const progEl = editor.querySelector<HTMLElement>('[data-depot-head-prog]');
				if (progEl) progEl.textContent = `${derived.currentNum} / ${derived.targetNum}`;
				const statusEl = editor.querySelector<HTMLElement>('[data-depot-head-status]');
				if (statusEl) statusEl.innerHTML = derived.statusPillHtml;
				const badgeEl = editor.querySelector<HTMLElement>('[data-depot-stage-badge]');
				if (badgeEl) {
					badgeEl.innerHTML = renderStageBadge(
						derived.resolvedStage || (isEn ? 'Not selected' : '未选择'),
					);
				}
				const aliasEl = editor.querySelector<HTMLElement>('[data-depot-alias-hint]');
				if (aliasEl) {
					aliasEl.textContent = derived.aliasHint;
					aliasEl.style.display = derived.aliasHint ? '' : 'none';
				}
				const noticesEl = editor.querySelector<HTMLElement>('[data-depot-notices]');
				if (noticesEl) noticesEl.innerHTML = derived.noticesHtml;
				const saveBtn = editor.querySelector<HTMLButtonElement>('[data-depot-save-btn]');
				if (saveBtn) {
					saveBtn.disabled = !derived.canSave;
					if (derived.canSave) saveBtn.setAttribute('data-act', 'ro-depot-editor-save');
					else saveBtn.removeAttribute('data-act');
				}
			}
			return true;
		}

		case 'roi-op-search': {
			op.searchQuery = value;
			const picker = el.closest<HTMLElement>('[data-op-picker]');
			const listEl = picker?.querySelector<HTMLElement>('[data-op-picker-list]');
			if (listEl) {
				listEl.innerHTML = renderOperPickerRows(op, host);
			}
			return true;
		}

		case 'roi-op-import-json':
			op.importDraft = value;
			return true;
	}

	return false;
}
