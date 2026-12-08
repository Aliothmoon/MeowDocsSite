// 1:1 Pixel-Accurate Jetpack Compose Basic ("一键长草") Task Config Panels for MaaMeow Simulator
// Covers: WAKE_UP, RECRUITING, BASE, COMBAT, MALL, MISSION, USER_DATA_UPDATE
// Audited verbatim against MaaMeow v6.23.3 Compose UI & values/strings.xml + values-en/strings.xml.

import { SIM_ICONS } from './simIcons';
import {
	escapeHtml,
	renderCheckbox,
	renderCheckRow,
	renderDivider,
	renderFilterChipBox,
	renderM3Slider,
	renderOutlinedField,
	renderRadio,
	renderRecruitTimeSelector,
	renderSelectableChipGroup,
	renderStageBadge,
	renderSubTabs,
	renderTipContent,
	renderTipIcon,
	renderWeeklyScheduleSection,
	updateM3SliderVisual,
} from './simPrimitives';
import type { SimHost, SimLocale } from './simTypes';

export type BasicTaskType =
	| 'WAKE_UP'
	| 'RECRUITING'
	| 'BASE'
	| 'COMBAT'
	| 'MALL'
	| 'MISSION'
	| 'USER_DATA_UPDATE';

export type WakeUpClientType = 'Official' | 'Bilibili' | 'YoStarEN' | 'YoStarJP' | 'YoStarKR' | 'txwy';
export type InfrastMode = 'Normal' | 'Custom' | 'Rotation';
export type StageResetMode = 'CURRENT' | 'IGNORE';
export type UserDataInterval = 'EVERY_TIME' | 'DAILY' | 'WEEKLY';

export interface WakeUpState {
	clientType: WakeUpClientType;
	accountName: string;
	startGameEnabled: boolean;
}

export interface RecruitState {
	subTab: 0 | 1;
	useExpedited: boolean;
	maxRecruitTimes: number;
	extraTagsStrategy: '0' | '1' | '2';
	autoRecruitFirstList: string[];
	refreshLevel3: boolean;
	forceRefresh: boolean;
	preserveTagEnabled: boolean;
	preserveTagList: string[];
	chooseLevel3: boolean;
	chooseLevel3Hour: number;
	chooseLevel3Min: number;
	level3PermitReserveEnabled: boolean;
	level3PermitReserve: number;
	chooseLevel4: boolean;
	chooseLevel4Hour: number;
	chooseLevel4Min: number;
	chooseLevel5: boolean;
}

export interface FacilityEntry {
	key: string;
	enabled: boolean;
}

export interface BaseState {
	subTab: 0 | 1;
	mode: InfrastMode;
	defaultInfrast: string;
	selectedPlanIndex: number;
	usesOfDrones: string;
	dormThreshold: number;
	facilities: FacilityEntry[];
	dormTrustEnabled: boolean;
	dormFilterNotStationedEnabled: boolean;
	originiumShardAutoReplenishment: boolean;
	receptionMessageBoard: boolean;
	receptionClueExchange: boolean;
	receptionSendClue: boolean;
	continueTraining: boolean;
	fiammettaRecoveryEnabled: boolean;
	fiammettaTargets: string[];
	usePinusSylvestris: boolean;
	usePerceptionInformation: boolean;
	useWorldlyPlight: boolean;
	useAbyssalHunter: boolean;
	useWeeklySchedule: boolean;
	weeklyDays: string[];
}

export interface CombatState {
	subTab: 0 | 1;
	todayTipsExpanded: boolean;
	useMedicine: boolean;
	medicineNumber: number;
	hasTimesLimited: boolean;
	maxTimes: number;
	isSpecifiedDrops: boolean;
	dropsItemId: string;
	dropsMatExpanded: boolean;
	isInventoryTarget: boolean;
	dropsQuantity: number;
	series: number;
	stage1: string;
	alternateStages: string[];
	expandedStageSlots: Record<number, boolean>;
	useCustomAnnihilation: boolean;
	annihilationStage: string;
	isDrGrandet: boolean;
	customStageCode: boolean;
	useAlternateStage: boolean;
	useExpiringMedicine: boolean;
	medicineExpireDays: number;
	useExpireMedicineForActivity: boolean;
	hideUnavailableStage: boolean;
	stageResetMode: StageResetMode;
	hideSeries: boolean;
	useWeeklySchedule: boolean;
	weeklyDays: string[];
}

export interface MallState {
	subTab: 0 | 1;
	visitFriends: boolean;
	visitFriendsOnceADay: boolean;
	shopping: boolean;
	creditFight: boolean;
	creditFightOnceADay: boolean;
	creditFightFormation: number;
	buyFirst: string[];
	showAddPriority: boolean;
	priorityInput: string;
	blacklist: string[];
	showAddBlacklist: boolean;
	blacklistInput: string;
	forceShoppingIfCreditFull: boolean;
	onlyBuyDiscount: boolean;
	reserveMaxCredit: boolean;
}

export interface MissionState {
	award: boolean;
	mail: boolean;
	freeGacha: boolean;
	orundum: boolean;
	mining: boolean;
	specialAccess: boolean;
	signInEvent: boolean;
}

export interface UserDataUpdateState {
	updateOperBox: boolean;
	updateDepot: boolean;
	triggerInterval: UserDataInterval;
}

export interface BasicTasksState {
	wakeup: WakeUpState;
	recruit: RecruitState;
	base: BaseState;
	combat: CombatState;
	mall: MallState;
	mission: MissionState;
	userData: UserDataUpdateState;
}

// ============================================================================
// Static Verbatim Resource Constants
// ============================================================================

const ALL_WEEK_DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

const WAKEUP_CLIENTS: Array<{ value: WakeUpClientType; zh: string; en: string }> = [
	{ value: 'Official', zh: '官服', en: 'Official (CN)' },
	{ value: 'Bilibili', zh: 'B服', en: 'Bilibili' },
	{ value: 'YoStarEN', zh: '国际服 (YoStarEN)', en: 'YoStarEN' },
	{ value: 'YoStarJP', zh: '日服 (YoStarJP)', en: 'YoStarJP' },
	{ value: 'YoStarKR', zh: '韩服 (YoStarKR)', en: 'YoStarKR' },
	{ value: 'txwy', zh: '繁中服 (txwy)', en: 'txwy' },
];

const ACCOUNT_SWITCH_CLIENTS = new Set<WakeUpClientType>(['Official', 'Bilibili', 'YoStarKR', 'txwy']);

const RECRUIT_LV3_TAGS: Array<{ key: string; zh: string; en: string }> = [
	{ key: '近战位', zh: '近战位', en: 'Melee' },
	{ key: '远程位', zh: '远程位', en: 'Ranged' },
	{ key: '先锋干员', zh: '先锋干员', en: 'Vanguard' },
	{ key: '近卫干员', zh: '近卫干员', en: 'Guard' },
	{ key: '狙击干员', zh: '狙击干员', en: 'Sniper' },
	{ key: '重装干员', zh: '重装干员', en: 'Defender' },
	{ key: '医疗干员', zh: '医疗干员', en: 'Medic' },
	{ key: '辅助干员', zh: '辅助干员', en: 'Supporter' },
	{ key: '术师干员', zh: '术师干员', en: 'Caster' },
	{ key: '治疗', zh: '治疗', en: 'Healing' },
	{ key: '费用回复', zh: '费用回复', en: 'DP-Recovery' },
	{ key: '输出', zh: '输出', en: 'DPS' },
	{ key: '生存', zh: '生存', en: 'Survival' },
	{ key: '群攻', zh: '群攻', en: 'AoE' },
	{ key: '防护', zh: '防护', en: 'Defense' },
	{ key: '减速', zh: '减速', en: 'Slow' },
];

const RECRUIT_ALL_31_TAGS: Array<{ key: string; zh: string; en: string }> = [
	{ key: '位移', zh: '位移', en: 'Shift' },
	{ key: '元素', zh: '元素', en: 'Elemental' },
	{ key: '先锋干员', zh: '先锋干员', en: 'Vanguard' },
	{ key: '减速', zh: '减速', en: 'Slow' },
	{ key: '削弱', zh: '削弱', en: 'Debuff' },
	{ key: '医疗干员', zh: '医疗干员', en: 'Medic' },
	{ key: '召唤', zh: '召唤', en: 'Summon' },
	{ key: '女性干员', zh: '女性干员', en: 'Female' },
	{ key: '快速复活', zh: '快速复活', en: 'Fast-Redeploy' },
	{ key: '控场', zh: '控场', en: 'Crowd-Control' },
	{ key: '支援', zh: '支援', en: 'Support' },
	{ key: '支援机械', zh: '支援机械', en: 'Robot' },
	{ key: '新手', zh: '新手', en: 'Starter' },
	{ key: '术师干员', zh: '术师干员', en: 'Caster' },
	{ key: '治疗', zh: '治疗', en: 'Healing' },
	{ key: '爆发', zh: '爆发', en: 'Nuker' },
	{ key: '特种干员', zh: '特种干员', en: 'Specialist' },
	{ key: '狙击干员', zh: '狙击干员', en: 'Sniper' },
	{ key: '生存', zh: '生存', en: 'Survival' },
	{ key: '男性干员', zh: '男性干员', en: 'Male' },
	{ key: '群攻', zh: '群攻', en: 'AoE' },
	{ key: '费用回复', zh: '费用回复', en: 'DP-Recovery' },
	{ key: '资深干员', zh: '资深干员', en: 'Senior Operator' },
	{ key: '辅助干员', zh: '辅助干员', en: 'Supporter' },
	{ key: '输出', zh: '输出', en: 'DPS' },
	{ key: '近卫干员', zh: '近卫干员', en: 'Guard' },
	{ key: '近战位', zh: '近战位', en: 'Melee' },
	{ key: '远程位', zh: '远程位', en: 'Ranged' },
	{ key: '重装干员', zh: '重装干员', en: 'Defender' },
	{ key: '防护', zh: '防护', en: 'Defense' },
	{ key: '高级资深干员', zh: '高级资深干员', en: 'Top Operator' },
];

const INFRAST_FACILITY_SPECS: Array<{ key: string; zh: string; en: string }> = [
	{ key: 'Mfg', zh: '制造站', en: 'Factory' },
	{ key: 'Trade', zh: '贸易站', en: 'Trading Post' },
	{ key: 'Control', zh: '控制中心', en: 'Control Center' },
	{ key: 'Power', zh: '发电站', en: 'Power Plant' },
	{ key: 'Reception', zh: '会客室', en: 'Reception Room' },
	{ key: 'Office', zh: '办公室', en: 'Office' },
	{ key: 'Recycle', zh: '回收站', en: 'Recycling Station' },
	{ key: 'Dorm', zh: '宿舍', en: 'Dormitory' },
	{ key: 'Processing', zh: '加工站', en: 'Workshop' },
	{ key: 'Training', zh: '训练室', en: 'Training Room' },
	{ key: 'AssistantChange', zh: '副手换人', en: 'Assistant Change' },
];

const INFRAST_DRONE_SPECS: Array<{ value: string; zh: string; en: string }> = [
	{ value: '_NotUse', zh: '不使用无人机', en: 'Do not use Drones' },
	{ value: 'Money', zh: '贸易站-龙门币', en: 'LMD' },
	{ value: 'SyntheticJade', zh: '贸易站-合成玉', en: 'Orundums' },
	{ value: 'CombatRecord', zh: '制造站-经验书', en: 'Battle Records' },
	{ value: 'PureGold', zh: '制造站-赤金', en: 'Pure Gold' },
	{ value: 'OriginStone', zh: '制造站-源石碎片', en: 'Originium Shards' },
	{ value: 'Chip', zh: '制造站-芯片组', en: 'Chip Packs' },
];

interface BuiltinInfrastPreset {
	id: string;
	zh: string;
	en: string;
	titleZh?: string;
	titleEn?: string;
	descZh?: string;
	descEn?: string;
	plans?: Array<{ nameZh: string; nameEn: string; period: string }>;
}

const INFRAST_PRESET_SPECS: BuiltinInfrastPreset[] = [
	{
		id: 'user_defined',
		zh: '点击选择自定义文件',
		en: 'Tap to choose custom file',
	},
	{
		id: '153_layout_3_times_a_day.json',
		zh: '153 一天 3 换',
		en: '153 3 times a day',
		titleZh: '153 布局 · 一天 3 换',
		titleEn: '153 Layout · 3 shifts/day',
		descZh: '1 贸易站 + 5 制造站 + 3 发电站标准三班轮换配置',
		descEn: '1 Trading Post + 5 Factories + 3 Power Plants 3-shift schedule',
		plans: [
			{ nameZh: 'Plan A', nameEn: 'Plan A', period: '04:00 - 11:59' },
			{ nameZh: 'Plan B', nameEn: 'Plan B', period: '12:00 - 19:59' },
			{ nameZh: 'Plan C', nameEn: 'Plan C', period: '20:00 - 03:59' },
		],
	},
	{
		id: '153_layout_4_times_a_day.json',
		zh: '153 一天 4 换',
		en: '153 4 times a day',
		titleZh: '153 布局 · 一天 4 换',
		titleEn: '153 Layout · 4 shifts/day',
		descZh: '1 贸易站 + 5 制造站 + 3 发电站四班高频轮换配置',
		descEn: '1 Trading Post + 5 Factories + 3 Power Plants 4-shift schedule',
		plans: [
			{ nameZh: 'Plan A', nameEn: 'Plan A', period: '04:00 - 09:59' },
			{ nameZh: 'Plan B', nameEn: 'Plan B', period: '10:00 - 15:59' },
			{ nameZh: 'Plan C', nameEn: 'Plan C', period: '16:00 - 21:59' },
			{ nameZh: 'Plan D', nameEn: 'Plan D', period: '22:00 - 03:59' },
		],
	},
	{
		id: '243_layout_3_times_a_day.json',
		zh: '243 一天 3 换',
		en: '243 3 times a day',
		titleZh: '243 布局 · 一天 3 换',
		titleEn: '243 Layout · 3 shifts/day',
		descZh: '2 贸易站 + 4 制造站 + 3 发电站均衡三班轮换配置',
		descEn: '2 Trading Posts + 4 Factories + 3 Power Plants 3-shift schedule',
		plans: [
			{ nameZh: 'Plan A', nameEn: 'Plan A', period: '04:00 - 11:59' },
			{ nameZh: 'Plan B', nameEn: 'Plan B', period: '12:00 - 19:59' },
			{ nameZh: 'Plan C', nameEn: 'Plan C', period: '20:00 - 03:59' },
		],
	},
	{
		id: '243_layout_4_times_a_day.json',
		zh: '243 一天 4 换',
		en: '243 4 times a day',
		titleZh: '243 布局 · 一天 4 换',
		titleEn: '243 Layout · 4 shifts/day',
		descZh: '2 贸易站 + 4 制造站 + 3 发电站均衡四班轮换配置',
		descEn: '2 Trading Posts + 4 Factories + 3 Power Plants 4-shift schedule',
		plans: [
			{ nameZh: 'Plan A', nameEn: 'Plan A', period: '04:00 - 09:59' },
			{ nameZh: 'Plan B', nameEn: 'Plan B', period: '10:00 - 15:59' },
			{ nameZh: 'Plan C', nameEn: 'Plan C', period: '16:00 - 21:59' },
			{ nameZh: 'Plan D', nameEn: 'Plan D', period: '22:00 - 03:59' },
		],
	},
	{
		id: '252_layout_3_times_a_day.json',
		zh: '252 一天 3 换',
		en: '252 3 times a day',
		titleZh: '252 布局 · 一天 3 换',
		titleEn: '252 Layout · 3 shifts/day',
		descZh: '2 贸易站 + 5 制造站 + 2 发电站高产三班轮换配置',
		descEn: '2 Trading Posts + 5 Factories + 2 Power Plants 3-shift schedule',
		plans: [
			{ nameZh: 'Plan A', nameEn: 'Plan A', period: '04:00 - 11:59' },
			{ nameZh: 'Plan B', nameEn: 'Plan B', period: '12:00 - 19:59' },
			{ nameZh: 'Plan C', nameEn: 'Plan C', period: '20:00 - 03:59' },
		],
	},
	{
		id: '333_layout_for_Orundum_3_times_a_day.json',
		zh: '333 一天 3 换',
		en: '333 3 times a day',
		titleZh: '333 搓玉布局 · 一天 3 换',
		titleEn: '333 Orundum Layout · 3 shifts/day',
		descZh: '3 贸易站 + 3 制造站 + 3 发电站源石碎片搓玉三班配置',
		descEn: '3 Trading Posts + 3 Factories + 3 Power Plants Orundum 3-shift schedule',
		plans: [
			{ nameZh: 'Plan A', nameEn: 'Plan A', period: '04:00 - 11:59' },
			{ nameZh: 'Plan B', nameEn: 'Plan B', period: '12:00 - 19:59' },
			{ nameZh: 'Plan C', nameEn: 'Plan C', period: '20:00 - 03:59' },
		],
	},
];

const FIAMMETTA_TARGET_SPECS: Array<{ key: string; zh: string; en: string }> = [
	{ key: 'purestream', zh: '清流', en: 'Purestream' },
	{ key: 'closure', zh: '可露希尔', en: 'Closure' },
	{ key: 'proviso', zh: '但书', en: 'Proviso' },
	{ key: 'shamare', zh: '巫恋', en: 'Shamare' },
	{ key: 'tequila', zh: '龙舌兰', en: 'Tequila' },
	{ key: 'gladiia', zh: '歌蕾蒂娅', en: 'Gladiia' },
	{ key: 'saileach', zh: '琴柳', en: 'Saileach' },
	{ key: 'greyy2', zh: '承曦格雷伊', en: 'Greyy the Lightningbearer' },
	{ key: 'weedy', zh: '温蒂', en: 'Weedy' },
	{ key: 'waai_fu', zh: '槐琥', en: 'Waai Fu' },
	{ key: 'minimalist', zh: '至简', en: 'Minimalist' },
	{ key: 'hbound', zh: '旅骨', en: '旅骨 (Unreleased)' },
];

const SPECIFIED_DROP_MATERIALS: Array<{ id: string; zh: string; en: string }> = [
	{ id: '30011', zh: '源岩', en: 'Orirock' },
	{ id: '30012', zh: '固源岩', en: 'Orirock Cube' },
	{ id: '30013', zh: '固源岩组', en: 'Orirock Cluster' },
	{ id: '30041', zh: '异铁碎片', en: 'Oriron Shard' },
	{ id: '30042', zh: '异铁', en: 'Oriron' },
	{ id: '30043', zh: '异铁组', en: 'Oriron Cluster' },
	{ id: '30052', zh: '酮凝集', en: 'Polyketon' },
	{ id: '30053', zh: '酮凝集组', en: 'Aketon' },
	{ id: '30063', zh: '全新装置', en: 'Integrated Device' },
	{ id: '30033', zh: '聚酸酯组', en: 'Polyester Pack' },
	{ id: '30023', zh: '糖组', en: 'Sugar Pack' },
	{ id: '30093', zh: '研磨石', en: 'Grindstone' },
	{ id: '30073', zh: '扭转醇', en: 'Loxic Kohl' },
	{ id: '30083', zh: '轻锰矿', en: 'Manganese Ore' },
	{ id: '30103', zh: 'RMA70-12', en: 'RMA70-12' },
	{ id: '31013', zh: '炽合金', en: 'Incandescent Alloy' },
	{ id: '31023', zh: '凝胶', en: 'Coagulating Gel' },
	{ id: '31043', zh: '半自然溶剂', en: 'Semi-Synthetic Solvent' },
	{ id: '31053', zh: '化合切削液', en: 'Compound Cutting Fluid' },
	{ id: '31063', zh: '转质盐组', en: 'Transmuted Salt' },
];

const SERIES_OPTIONS = [0, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, -1];

interface PermanentStageSpec {
	code: string;
	zh: string;
	en: string;
	openOnMon: boolean;
	everyDay: boolean;
}

const PERMANENT_STAGES: PermanentStageSpec[] = [
	{ code: '', zh: '当前/上次', en: 'Cur/Last', openOnMon: true, everyDay: true },
	{ code: '1-7', zh: '1-7', en: '1-7', openOnMon: true, everyDay: true },
	{ code: 'R8-11', zh: 'R8-11', en: 'R8-11', openOnMon: true, everyDay: true },
	{ code: '12-17-HARD', zh: '12-17-HARD', en: '12-17-HARD', openOnMon: true, everyDay: true },
	{ code: 'CE-6', zh: '龙门币-6/5', en: 'CE-6', openOnMon: false, everyDay: false },
	{ code: 'AP-5', zh: '红票-5', en: 'AP-5', openOnMon: true, everyDay: false },
	{ code: 'CA-5', zh: '技能-5', en: 'CA-5', openOnMon: false, everyDay: false },
	{ code: 'LS-6', zh: '经验-6/5', en: 'LS-6', openOnMon: true, everyDay: true },
	{ code: 'SK-5', zh: '碳-5', en: 'SK-5', openOnMon: true, everyDay: false },
	{ code: 'Annihilation', zh: '当期剿灭', en: 'Current Annihilation', openOnMon: true, everyDay: true },
	{ code: 'PR-A-1', zh: '奶/盾芯片', en: 'Med/Def Ⅰ', openOnMon: true, everyDay: false },
	{ code: 'PR-A-2', zh: '奶/盾芯片组', en: 'Med/Def Ⅱ', openOnMon: true, everyDay: false },
	{ code: 'PR-B-1', zh: '术/狙芯片', en: 'Cst/Sni Ⅰ', openOnMon: true, everyDay: false },
	{ code: 'PR-B-2', zh: '术/狙芯片组', en: 'Cst/Sni Ⅱ', openOnMon: true, everyDay: false },
	{ code: 'PR-C-1', zh: '先/辅芯片', en: 'Pio/Sup Ⅰ', openOnMon: false, everyDay: false },
	{ code: 'PR-C-2', zh: '先/辅芯片组', en: 'Pio/Sup Ⅱ', openOnMon: false, everyDay: false },
	{ code: 'PR-D-1', zh: '近/特芯片', en: 'Grd/Spc Ⅰ', openOnMon: false, everyDay: false },
	{ code: 'PR-D-2', zh: '近/特芯片组', en: 'Grd/Spc Ⅱ', openOnMon: false, everyDay: false },
];

const ANNIHILATION_OPTIONS: Array<{ value: string; zh: string; en: string }> = [
	{ value: 'Annihilation', zh: '当期剿灭', en: 'Current Annihilation' },
	{ value: 'Chernobog@Annihilation', zh: '切尔诺伯格', en: 'Chernobog' },
	{ value: 'LungmenOutskirts@Annihilation', zh: '龙门外环', en: 'Lungmen Outskirts' },
	{ value: 'LungmenDowntown@Annihilation', zh: '龙门市区', en: 'Lungmen Downtown' },
];

const MONDAY_STAGE_TIPS_ZH = [
	'· AP-5: 红票',
	'· LS-6: 经验',
	'· SK-5: 碳',
	'· PR-A-1/2: 奶&盾芯片',
	'· PR-B-1/2: 术&狙芯片',
];

const MONDAY_STAGE_TIPS_EN = [
	'· AP-5: Purchase Certificate',
	'· LS-6: Battle Record',
	'· SK-5: Carbon',
	'· PR-A-1/2: Med&Def Chip',
	'· PR-B-1/2: Cst&Sni Chip',
];

const STAGE_ALIAS_MAP: Record<string, string> = {
	AN: 'Annihilation',
	剿灭: 'Annihilation',
	CE: 'CE-6',
	龙门币: 'CE-6',
	钱: 'CE-6',
	'LUNGMEN DOLLARS': 'CE-6',
	LMD: 'CE-6',
	LS: 'LS-6',
	经验: 'LS-6',
	狗粮: 'LS-6',
	作战记录: 'LS-6',
	EXP: 'LS-6',
	CA: 'CA-5',
	技能: 'CA-5',
	技能书: 'CA-5',
	AP: 'AP-5',
	红票: 'AP-5',
	采购凭证: 'AP-5',
	SK: 'SK-5',
	碳: 'SK-5',
	炭: 'SK-5',
	碳素: 'SK-5',
};

// ============================================================================
// Default State Factory
// ============================================================================

export function createDefaultBasicTasksState(): BasicTasksState {
	return {
		wakeup: {
			clientType: 'Official',
			accountName: '',
			startGameEnabled: true,
		},
		recruit: {
			subTab: 0,
			useExpedited: false,
			maxRecruitTimes: 4,
			extraTagsStrategy: '0',
			autoRecruitFirstList: [],
			refreshLevel3: true,
			forceRefresh: true,
			preserveTagEnabled: false,
			preserveTagList: ['支援机械'],
			chooseLevel3: true,
			chooseLevel3Hour: 9,
			chooseLevel3Min: 0,
			level3PermitReserveEnabled: false,
			level3PermitReserve: 8,
			chooseLevel4: true,
			chooseLevel4Hour: 9,
			chooseLevel4Min: 0,
			chooseLevel5: false,
		},
		base: {
			subTab: 0,
			mode: 'Normal',
			defaultInfrast: 'user_defined',
			selectedPlanIndex: -1,
			usesOfDrones: 'Money',
			dormThreshold: 30,
			facilities: INFRAST_FACILITY_SPECS.map((f) => ({ key: f.key, enabled: true })),
			dormTrustEnabled: true,
			dormFilterNotStationedEnabled: true,
			originiumShardAutoReplenishment: true,
			receptionMessageBoard: true,
			receptionClueExchange: true,
			receptionSendClue: true,
			continueTraining: false,
			fiammettaRecoveryEnabled: false,
			fiammettaTargets: ['purestream', 'closure', 'proviso'],
			usePinusSylvestris: false,
			usePerceptionInformation: false,
			useWorldlyPlight: false,
			useAbyssalHunter: false,
			useWeeklySchedule: false,
			weeklyDays: [...ALL_WEEK_DAYS],
		},
		combat: {
			subTab: 0,
			todayTipsExpanded: false,
			useMedicine: false,
			medicineNumber: 999,
			hasTimesLimited: false,
			maxTimes: 5,
			isSpecifiedDrops: false,
			dropsItemId: '',
			dropsMatExpanded: false,
			isInventoryTarget: false,
			dropsQuantity: 5,
			series: 0,
			stage1: '',
			alternateStages: [],
			expandedStageSlots: {},
			useCustomAnnihilation: false,
			annihilationStage: 'Annihilation',
			isDrGrandet: false,
			customStageCode: false,
			useAlternateStage: false,
			useExpiringMedicine: false,
			medicineExpireDays: 2,
			useExpireMedicineForActivity: false,
			hideUnavailableStage: true,
			stageResetMode: 'CURRENT',
			hideSeries: false,
			useWeeklySchedule: false,
			weeklyDays: [...ALL_WEEK_DAYS],
		},
		mall: {
			subTab: 0,
			visitFriends: true,
			visitFriendsOnceADay: false,
			shopping: true,
			creditFight: false,
			creditFightOnceADay: true,
			creditFightFormation: 0,
			buyFirst: ['招聘许可', '龙门币'],
			showAddPriority: false,
			priorityInput: '',
			blacklist: ['碳', '家具', '加急许可'],
			showAddBlacklist: false,
			blacklistInput: '',
			forceShoppingIfCreditFull: false,
			onlyBuyDiscount: false,
			reserveMaxCredit: false,
		},
		mission: {
			award: true,
			mail: false,
			freeGacha: false,
			orundum: false,
			mining: false,
			specialAccess: false,
			signInEvent: false,
		},
		userData: {
			updateOperBox: true,
			updateDepot: true,
			triggerInterval: 'EVERY_TIME',
		},
	};
}

// ============================================================================
// Stage Alias & Execution Resolution Helpers
// ============================================================================

function resolveStageAlias(raw: string): { resolved: string; convertedFromAlias: boolean } {
	const trimmed = raw.trim();
	if (!trimmed) return { resolved: '', convertedFromAlias: false };
	const upper = trimmed.toUpperCase();
	const aliasHit = STAGE_ALIAS_MAP[upper] ?? STAGE_ALIAS_MAP[trimmed];
	if (aliasHit && aliasHit.toUpperCase() !== upper) {
		return { resolved: aliasHit, convertedFromAlias: true };
	}
	const known = PERMANENT_STAGES.find((p) => p.code !== '' && p.code.toUpperCase() === upper);
	if (known) {
		return { resolved: known.code, convertedFromAlias: false };
	}
	return { resolved: trimmed, convertedFromAlias: false };
}

function getAnnihilationLabel(c: CombatState, isEn: boolean): string {
	if (!c.useCustomAnnihilation) {
		return isEn ? 'Current Annihilation' : '当期剿灭';
	}
	const found = ANNIHILATION_OPTIONS.find((a) => a.value === c.annihilationStage) ?? ANNIHILATION_OPTIONS[0];
	return isEn ? found.en : found.zh;
}

function inspectStageCode(
	raw: string,
	c: CombatState,
	isEn: boolean,
): { code: string; display: string; isOpen: boolean; isAlwaysOpen: boolean } {
	const { resolved } = resolveStageAlias(raw);
	if (resolved === '') {
		return {
			code: '',
			display: isEn ? 'Cur/Last' : '当前/上次',
			isOpen: true,
			isAlwaysOpen: true,
		};
	}
	if (resolved === 'Annihilation') {
		return {
			code: 'Annihilation',
			display: getAnnihilationLabel(c, isEn),
			isOpen: true,
			isAlwaysOpen: true,
		};
	}
	const perm = PERMANENT_STAGES.find((p) => p.code === resolved);
	if (perm) {
		return {
			code: perm.code,
			display: isEn ? perm.en : perm.zh,
			isOpen: perm.openOnMon,
			isAlwaysOpen: perm.everyDay,
		};
	}
	const upper = resolved.toUpperCase();
	if (upper.startsWith('CE-') || upper.startsWith('CA-') || upper.startsWith('PR-C-') || upper.startsWith('PR-D-')) {
		return { code: resolved, display: resolved, isOpen: false, isAlwaysOpen: false };
	}
	if (upper.startsWith('AP-') || upper.startsWith('SK-') || upper.startsWith('PR-A-') || upper.startsWith('PR-B-')) {
		return { code: resolved, display: resolved, isOpen: true, isAlwaysOpen: false };
	}
	if (upper.startsWith('LS-')) {
		return { code: resolved, display: resolved, isOpen: true, isAlwaysOpen: true };
	}
	return { code: resolved, display: resolved, isOpen: true, isAlwaysOpen: false };
}

function computeCombatExecution(
	c: CombatState,
	isEn: boolean,
): { executingStage: string | null; executingDisplay: string; warning: string | null } {
	const slots = c.useAlternateStage ? [c.stage1, ...c.alternateStages] : [c.stage1];
	const inspected = slots.map((raw) => inspectStageCode(raw, c, isEn));

	let execIdx = -1;
	for (let i = 0; i < inspected.length; i++) {
		const item = inspected[i];
		// "当前/上次" only takes effect in slot 0 per StageSelector.kt
		if (i > 0 && item.code === '') continue;
		if (item.isOpen) {
			execIdx = i;
			break;
		}
	}

	const execItem = execIdx >= 0 ? inspected[execIdx] : null;
	const primary = inspected[0];
	let warning: string | null = null;

	const alternatesBlocked =
		c.useAlternateStage &&
		c.alternateStages.length > 0 &&
		execItem !== null &&
		execItem.isAlwaysOpen &&
		execIdx < inspected.length - 1;

	if (alternatesBlocked) {
		warning = isEn
			? "Later alternative stages won't run (execution stage is permanent or current/last)"
			: '其后备选关卡不会执行（执行关卡为常驻或「当前/上次」）';
	} else if (primary.code !== '' && execItem === null) {
		warning = isEn
			? `${primary.display} is not open today and no stage is available; the task will be skipped`
			: `「${primary.display}」今日不开放，无可用关卡，任务将跳过`;
	} else if (!primary.isOpen && primary.code !== '' && c.useAlternateStage && execItem !== null) {
		warning = isEn
			? `${primary.display} is not open today. An alternative stage will be used.`
			: `「${primary.display}」今日不开放，将使用备选关卡`;
	}

	return {
		executingStage: execItem ? execItem.code : null,
		executingDisplay: execItem ? execItem.display : isEn ? 'No stage available' : '无可用关卡',
		warning,
	};
}

// ============================================================================
// Panel Renderers
// ============================================================================

export function renderBasicTaskPanel(taskType: BasicTaskType, state: BasicTasksState, host: SimHost): string {
	switch (taskType) {
		case 'WAKE_UP':
			return renderWakeUpPanel(state, host);
		case 'RECRUITING':
			return renderRecruitPanel(state, host);
		case 'BASE':
			return renderBasePanel(state, host);
		case 'COMBAT':
			return renderCombatPanel(state, host);
		case 'MALL':
			return renderMallPanel(state, host);
		case 'MISSION':
			return renderMissionPanel(state, host);
		case 'USER_DATA_UPDATE':
			return renderUserDataPanel(state, host);
	}
}

// 1. WAKE_UP (WakeUpConfigPanel.kt)
function renderWakeUpPanel(state: BasicTasksState, host: SimHost): string {
	const w = state.wakeup;
	const isEn = host.locale === 'en';
	const showAccountSwitch = ACCOUNT_SWITCH_CLIENTS.has(w.clientType);

	const accountHint = isEn
		? 'If you only have one account, simply leave it blank. Target account to switch to; leave blank to disable. Enter the text shown on the login screen, for example 123****4567 or 1234; partial match is supported, but the fragment must appear on screen as one continuous piece. Traditional Chinese and YostarKR accounts are emails shown like ab****01@gmail.com — enter a continuous fragment after the asterisks, such as 01@gmail. Do not enter the full email or join the parts with the asterisks removed. Only Official, Bilibili, Traditional Chinese and YostarKR servers are supported. Third-party login methods are not supported.'
		: '只有一个账号时无需填写，直接留空即可。需要切换至的账号，留空以禁用。输入登录界面显示的内容，例如 123****4567 或 1234；支持部分匹配，但须是界面上连续的一段文字。繁中服和韩服账号为 Email，界面显示如 ab****01@gmail.com，建议填星号后的连续片段，如 01@gmail；不要填完整邮箱，也不要去掉星号拼接。仅支持官服、B服、繁中服及韩服，不支持第三方登录方式。';

	return `
		<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-wakeup" style="gap:12px;">
			${renderSelectableChipGroup({
				label: isEn ? 'Client Type' : '客户端类型',
				selected: w.clientType,
				options: WAKEUP_CLIENTS.map((c) => ({ value: c.value, label: isEn ? c.en : c.zh })),
				act: 'bt-wakeup-client',
				disabled: host.isTaskRunning,
			})}
			${
				showAccountSwitch
					? `<div style="display:flex;flex-direction:column;gap:6px;">
						${renderOutlinedField({
							fieldId: 'wakeup-account',
							value: w.accountName,
							inputAct: 'bti-wakeup-account',
							label: isEn ? 'Account Switch' : '账号切换',
							placeholder: '123****4567',
							disabled: host.isTaskRunning,
						})}
						<div class="msim-variant-banner">${escapeHtml(accountHint)}</div>
					</div>`
					: ''
			}
			${renderDivider(true)}
			${renderCheckRow({
				checked: w.startGameEnabled,
				label: isEn ? 'Launch Game' : '启动游戏',
				act: 'bt-wakeup-launch',
			})}
		</div>
	`;
}

// 2. RECRUITING (RecruitConfigPanel.kt)
function renderRecruitPanel(state: BasicTasksState, host: SimHost): string {
	const r = state.recruit;
	const locale: SimLocale = host.locale;
	const isEn = locale === 'en';
	const tabs = renderSubTabs(locale, r.subTab, 'bt-recruit-tab');

	if (r.subTab === 0) {
		const expTipOpen = Boolean(host.tips['bt-rec-exp']);
		const expTipText = isEn
			? 'Effective once only.\nRecruitment permits are consumed faster than acquired; normally the timer expires before the next recruit task runs. Use only in emergencies such as severe permit overflow'
			: '该选项仅生效一次。\n招募券获取速度低于消耗速度，正常情况下下一轮公招任务时自然已到招募时间，仅在招募券严重溢出等应急场景下使用';

		return `
			${tabs}
			<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-recruit-0" style="gap:8px;">
				${renderCheckRow({
					checked: r.useExpedited,
					label: isEn ? 'Auto-use expedited plans' : '自动使用加急许可',
					act: 'bt-recruit-expedited',
					tipKey: 'bt-rec-exp',
					tipOpen: expTipOpen,
					tipText: expTipText,
				})}
				<div style="display:flex;flex-direction:column;gap:8px;margin-top:4px;">
					<p class="msim-sec-title">${isEn ? 'Recruit Max Times' : '招募次数'}</p>
					${renderOutlinedField({
						fieldId: 'recruit-max-times',
						value: String(r.maxRecruitTimes),
						inputAct: 'bti-recruit-max-times',
						numeric: true,
						halfWidth: true,
					})}
					<p class="msim-sec-sub">${isEn ? 'Maximum number of recruitments per task run' : '单次任务最多进行的公招次数'}</p>
				</div>
			</div>
		`;
	}

	const extraStrategies: Array<{ value: '0' | '1' | '2'; zh: string; en: string }> = [
		{ value: '0', zh: '默认不选择额外 Tag', en: 'Additional Tags are not selected by default' },
		{ value: '1', zh: '选择高星时总是选择三个 Tag', en: 'If higher ★ tags appear, always select 3 tags' },
		{ value: '2', zh: '尽可能多地选且只选高星 Tag', en: 'Pick as many high-star Tags as possible' },
	];

	const lv3PrefTipOpen = Boolean(host.tips['bt-rec-lv3pref']);
	const preserveTipOpen = Boolean(host.tips['bt-rec-preserve']);

	return `
		${tabs}
		<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-recruit-1" style="gap:12px;">
			<div style="display:flex;flex-direction:column;gap:4px;">
				<p class="msim-sec-title">${isEn ? 'Strategies for Additional Tags' : '公招多选 Tag 的策略'}</p>
				<div class="msim-radio-col">
					${extraStrategies
						.map(
							(opt) => `
						<button type="button" class="msim-radio-item" data-act="bt-recruit-extra-strategy" data-val="${opt.value}">
							${renderRadio(r.extraTagsStrategy === opt.value)}
							<span>${escapeHtml(isEn ? opt.en : opt.zh)}</span>
						</button>`,
						)
						.join('')}
				</div>
			</div>

			<div style="display:flex;flex-direction:column;gap:6px;">
				<div class="msim-title-tip-row">
					<p class="msim-sec-title">${isEn ? 'Preference for 3★ Tags' : '3 星 Tag 倾向'}</p>
					${renderTipIcon('bt-rec-lv3pref', lv3PrefTipOpen)}
				</div>
				${renderTipContent(
					isEn
						? 'When only 3★ operators can be matched, as many preferred tags as possible will be selected'
						: '当只能匹配 3 星干员时，会尽可能多地选择倾向的 Tag',
					lv3PrefTipOpen,
				)}
				${renderFilterChipBox({
					items: RECRUIT_LV3_TAGS.map((t) => ({ key: t.key, label: isEn ? t.en : t.zh })),
					selectedKeys: r.autoRecruitFirstList,
					act: 'bt-recruit-lv3-tag',
					locale,
				})}
			</div>

			${renderCheckRow({
				checked: r.refreshLevel3,
				label: isEn ? 'Auto-refresh 3★ Tags' : '自动刷新3星Tags',
				act: 'bt-recruit-refresh-lv3',
			})}

			${renderCheckRow({
				checked: r.forceRefresh,
				label: isEn ? 'Continue trying to refresh Tags without recruitment permit' : '无招聘许可时继续尝试刷新 Tags',
				act: 'bt-recruit-force-refresh',
				disabled: !r.refreshLevel3,
			})}

			<div style="display:flex;flex-direction:column;gap:6px;">
				${renderCheckRow({
					checked: r.preserveTagEnabled,
					label: isEn ? 'Preserve selected tags' : '保留指定词条',
					act: 'bt-recruit-preserve-toggle',
					tipKey: 'bt-rec-preserve',
					tipOpen: preserveTipOpen,
					tipText: isEn
						? 'Skip the recruitment and keep the slot when any selected tag is identified. Leave it empty to preserve none.'
						: '识别到任一已选词条时跳过该次招募并保留该栏位；留空时不保留任何词条。',
				})}
				${
					r.preserveTagEnabled
						? renderFilterChipBox({
								items: RECRUIT_ALL_31_TAGS.map((t) => ({ key: t.key, label: isEn ? t.en : t.zh })),
								selectedKeys: r.preserveTagList,
								act: 'bt-recruit-preserve-tag',
								locale,
							})
						: ''
				}
			</div>

			${renderDivider(false)}

			<div style="display:flex;flex-direction:column;gap:8px;">
				${renderCheckRow({
					checked: r.chooseLevel3,
					label: isEn ? 'Auto confirm 3★' : '自动确认 3 星',
					act: 'bt-recruit-choose-lv3',
				})}
				${renderRecruitTimeSelector({
					idPrefix: 'rec-lv3',
					hour: r.chooseLevel3Hour,
					min: r.chooseLevel3Min,
					hourAct: 'bti-rec-lv3-h',
					minAct: 'bti-rec-lv3-m',
					enabled: r.chooseLevel3,
				})}
				${renderCheckRow({
					checked: r.level3PermitReserveEnabled,
					disabled: !r.chooseLevel3,
					label: isEn ? 'Reserve permits for 3★' : '3 星保留招聘许可',
					subtitle: isEn
						? 'Skip 3★ recruitment when the remaining recruitment permits are at or below this value'
						: '当剩余招聘许可小于等于该值时跳过 3 星招聘',
					act: 'bt-recruit-lv3-reserve',
				})}
				${
					r.level3PermitReserveEnabled
						? renderOutlinedField({
								fieldId: 'rec-lv3-reserve-num',
								value: String(r.level3PermitReserve),
								inputAct: 'bti-rec-lv3-reserve',
								numeric: true,
								halfWidth: true,
								disabled: !r.chooseLevel3,
							})
						: ''
				}
			</div>

			<div style="display:flex;flex-direction:column;gap:8px;">
				${renderCheckRow({
					checked: r.chooseLevel4,
					label: isEn ? 'Auto confirm 4★' : '自动确认 4 星',
					act: 'bt-recruit-choose-lv4',
				})}
				${renderRecruitTimeSelector({
					idPrefix: 'rec-lv4',
					hour: r.chooseLevel4Hour,
					min: r.chooseLevel4Min,
					hourAct: 'bti-rec-lv4-h',
					minAct: 'bti-rec-lv4-m',
					enabled: r.chooseLevel4,
				})}
			</div>

			<div style="display:flex;flex-direction:column;gap:8px;">
				${renderCheckRow({
					checked: r.chooseLevel5,
					label: isEn ? 'Auto confirm 5★' : '自动确认 5 星',
					act: 'bt-recruit-choose-lv5',
				})}
				${renderRecruitTimeSelector({
					idPrefix: 'rec-lv5',
					hour: 9,
					min: 0,
					hourAct: 'bti-rec-lv5-h',
					minAct: 'bti-rec-lv5-m',
					enabled: false,
				})}
			</div>
		</div>
	`;
}

// 3. BASE (InfrastConfigPanel.kt)
function renderBasePanel(state: BasicTasksState, host: SimHost): string {
	const b = state.base;
	const locale: SimLocale = host.locale;
	const isEn = locale === 'en';
	const tabs = renderSubTabs(locale, b.subTab, 'bt-base-tab');

	if (b.subTab === 0) {
		const modeOptions: Array<{ value: InfrastMode; zh: string; en: string }> = [
			{ value: 'Normal', zh: '常规模式', en: 'Normal Mode' },
			{ value: 'Custom', zh: '自定义基建配置', en: 'Custom Base Mode' },
			{ value: 'Rotation', zh: '队列轮换', en: 'One-click Rotation Mode' },
		];

		const rotationTip = isEn
			? 'The shift rotation logic is exactly the same as the in-game "Queue Rotation" button at the bottom right of the base.\nWhen any operator in the current shift reaches 0 mood, the entire shift switches to the next one.\nUse "Custom Infrastructure Config" if you need a custom rotation schedule.'
			: '｢队列轮换｣ 的换班逻辑与游戏内基建右下角的「队列轮换」完全一致：\n当当前班次中任意干员心情值为 0 时，会整队替换为下一班干员。\n若需自定义轮换班次，请使用「自定义基建配置」';

		const selectedPreset = INFRAST_PRESET_SPECS.find((p) => p.id === b.defaultInfrast) ?? INFRAST_PRESET_SPECS[0];
		const customDescTipOpen = Boolean(host.tips['bt-base-custom-desc']);
		const planTipOpen = Boolean(host.tips['bt-base-plan-tip']);
		const dormTipOpen = Boolean(host.tips['bt-base-dorm-tip']);
		const facTipOpen = Boolean(host.tips['bt-base-fac-tip']);
		const reorderable = b.mode !== 'Normal';

		const facTipText = reorderable
			? isEn
				? 'Check the facilities that should be swapped.\nThe order of facilities represents shift priority.'
				: '勾选需要换班的设施\n设施顺序代表换班优先级'
			: isEn
				? 'In Normal mode the shift order is planned automatically by the algorithm. This list only selects which facility types to process; the order here does not matter.\nTo customize the shift order, use Custom Base Mode.'
				: '常规模式下换班顺序由算法统一安排，此处仅勾选需要换班的设施类别，列表顺序不生效\n若需自定义换班顺序，请使用自定义基建配置';

		const customPlans = selectedPreset.plans ?? [];
		const activeAutoPlanName =
			customPlans.length > 0 ? (isEn ? customPlans[0].nameEn : customPlans[0].nameZh) : 'Plan A';

		return `
			${tabs}
			<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-base-0" style="gap:12px;">
				<div style="display:flex;flex-direction:column;gap:4px;">
					<p class="msim-sec-title">${isEn ? 'Base Mode' : '基建模式'}</p>
					<div class="msim-radio-col">
						${modeOptions
							.map(
								(m) => `
							<button type="button" class="msim-radio-item" data-act="bt-base-mode" data-val="${m.value}">
								${renderRadio(b.mode === m.value)}
								<span>${escapeHtml(isEn ? m.en : m.zh)}</span>
							</button>`,
							)
							.join('')}
					</div>
					${b.mode === 'Rotation' ? `<div class="msim-variant-banner is-muted">${escapeHtml(rotationTip)}</div>` : ''}
				</div>

				${
					b.mode === 'Custom'
						? `<div style="display:flex;flex-direction:column;gap:8px;">
							${
								customPlans.length > 0 && selectedPreset.titleZh
									? `<div class="msim-variant-banner" style="display:flex;flex-direction:column;gap:4px;">
										<div style="display:flex;align-items:center;gap:8px;">
											<span class="msim-sec-title" style="flex:1;">${escapeHtml(isEn ? (selectedPreset.titleEn ?? '') : selectedPreset.titleZh)}</span>
											${renderTipIcon('bt-base-custom-desc', customDescTipOpen)}
										</div>
										${
											customDescTipOpen
												? `<p class="msim-sec-sub">${escapeHtml(isEn ? (selectedPreset.descEn ?? '') : (selectedPreset.descZh ?? ''))}</p>`
												: ''
										}
									</div>`
									: ''
							}
							<a
								href="https://maa.plus/docs/zh-cn/protocol/base-scheduling-schema.html"
								target="_blank"
								rel="noopener noreferrer"
								style="font-size:13px;line-height:18px;color:var(--m3-primary);text-decoration:underline;align-self:flex-start;"
							>${isEn ? 'Custom Base JSON Generator' : '自定义基建排班制作器'}</a>
							<div style="display:flex;flex-direction:column;gap:4px;">
								<p class="msim-sec-title">${isEn ? 'Default Base infrastructure' : '内置配置'}</p>
								<div class="msim-radio-col">
									${INFRAST_PRESET_SPECS.map(
										(p) => `
										<button type="button" class="msim-radio-item" data-act="bt-base-preset" data-val="${escapeHtml(p.id)}">
											${renderRadio(b.defaultInfrast === p.id)}
											<span>${escapeHtml(isEn ? p.en : p.zh)}</span>
										</button>`,
									).join('')}
								</div>
							</div>
							${
								customPlans.length > 0
									? `<div style="display:flex;flex-direction:column;gap:4px;">
										<div class="msim-title-tip-row">
											<p class="msim-sec-title">${isEn ? 'Schedule Plan' : '排班计划'}</p>
											${renderTipIcon('bt-base-plan-tip', planTipOpen)}
										</div>
										${renderTipContent(
											isEn
												? 'If "Base Schedule" has execution time configured, it will not switch automatically before the "Base Shift" task starts or during task execution. It stays in the state at Link Start! and only switches when idle or after the task is completed.'
												: '如「基建计划」存在执行时间，「基建换班」任务开始前或任务运行时不会自动切换，将保持 Link Start! 时的状态，仅在空闲或任务完成后切换',
											planTipOpen,
										)}
										<div class="msim-radio-col">
											<button type="button" class="msim-radio-item" data-act="bt-base-plan" data-val="-1">
												${renderRadio(b.selectedPlanIndex === -1)}
												<span>${escapeHtml(isEn ? `Auto switch by time (${activeAutoPlanName})` : `根据时间段自动切换 (${activeAutoPlanName})`)}</span>
											</button>
											${customPlans
												.map(
													(pl, idx) => `
												<button type="button" class="msim-radio-item" data-act="bt-base-plan" data-val="${idx}">
													${renderRadio(b.selectedPlanIndex === idx)}
													<span>${escapeHtml(`${isEn ? pl.nameEn : pl.nameZh} (${pl.period})`)}</span>
												</button>`,
												)
												.join('')}
										</div>
									</div>`
									: ''
							}
						</div>`
						: ''
				}

				${
					b.mode !== 'Custom'
						? `<div style="display:flex;flex-direction:column;gap:4px;">
							<p class="msim-sec-title">${isEn ? 'Drone Usage' : '无人机用途'}</p>
							<div class="msim-radio-flow">
								${INFRAST_DRONE_SPECS.map(
									(d) => `
									<button type="button" class="msim-radio-item" data-act="bt-base-drone" data-val="${d.value}">
										${renderRadio(b.usesOfDrones === d.value)}
										<span>${escapeHtml(isEn ? d.en : d.zh)}</span>
									</button>`,
								).join('')}
							</div>
						</div>`
						: ''
				}

				${
					b.mode !== 'Rotation'
						? `<div style="display:flex;flex-direction:column;gap:6px;">
							<div style="display:flex;align-items:center;justify-content:space-between;">
								<div class="msim-title-tip-row">
									<p class="msim-sec-title">${isEn ? 'Dorm Mood Threshold' : '宿舍心情阈值'}</p>
									${renderTipIcon('bt-base-dorm-tip', dormTipOpen)}
								</div>
								<span data-dorm-pct style="font-size:14.5px;font-weight:700;color:var(--m3-primary);">${b.dormThreshold}%</span>
							</div>
							${renderTipContent(
								isEn
									? 'When custom shift switching is enabled, this field only applies to autofill and rooms that use worker groups.'
									: '若启用自定义换班，该字段仅针对 autofill 和使用工员编组的房间有效',
								dormTipOpen,
							)}
							${renderM3Slider({
								fieldId: 'base-dorm-slider',
								inputAct: 'bti-dorm-slider',
								min: 0,
								max: 100,
								value: b.dormThreshold,
							})}
						</div>`
						: ''
				}

				<div style="display:flex;flex-direction:column;gap:8px;">
					<div class="msim-title-tip-row">
						<p class="msim-sec-title">${isEn ? 'Facilities' : '基建设施'}</p>
						${renderTipIcon('bt-base-fac-tip', facTipOpen)}
					</div>
					${renderTipContent(facTipText, facTipOpen)}
					<div class="msim-fac-box">
						${b.facilities
							.map((fac, idx) => {
								const spec = INFRAST_FACILITY_SPECS.find((s) => s.key === fac.key);
								const label = spec ? (isEn ? spec.en : spec.zh) : fac.key;
								return `
									<div class="msim-fac-card" data-checked="${fac.enabled}" data-act="bt-base-fac-toggle" data-val="${fac.key}">
										${renderCheckbox(fac.enabled)}
										${reorderable ? `<span class="msim-fac-idx">${idx + 1}</span>` : ''}
										<span class="msim-fac-name">${escapeHtml(label)}</span>
										${
											reorderable
												? `<button type="button" class="msim-fac-drag" data-act="bt-base-fac-move" data-val="${fac.key}" aria-label="${isEn ? 'Drag to reorder' : '拖动排序'}" style="border:0;background:transparent;padding:2px;cursor:pointer;">${SIM_ICONS.menu}</button>`
												: ''
										}
									</div>
								`;
							})
							.join('')}
					</div>
					<div class="msim-btn-row">
						<button type="button" class="msim-btn-filled" style="flex:1;" data-act="bt-base-fac-all">${isEn ? 'Select All' : '全选'}</button>
						<button type="button" class="msim-btn-outlined" style="flex:1;" data-act="bt-base-fac-clear">${isEn ? 'Clear' : '清除'}</button>
					</div>
				</div>
			</div>
		`;
	}

	const fiaTargetsTipOpen = Boolean(host.tips['bt-base-fia-targets-tip']);
	const fiaTargetSet = new Set(b.fiammettaTargets);

	return `
		${tabs}
		<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-base-1" style="gap:12px;">
			${
				b.mode !== 'Rotation'
					? `
					${renderCheckRow({
						checked: b.dormTrustEnabled,
						label: isEn ? 'Trust farming in Dormitory' : '宿舍空余位置蹭信赖',
						act: 'bt-base-dorm-trust',
					})}
					${renderCheckRow({
						checked: b.dormFilterNotStationedEnabled,
						label: isEn ? 'Do not move stationed operators into dorms' : '不将已进驻的干员放入宿舍',
						act: 'bt-base-dorm-filter',
						tipKey: 'bt-base-dorm-filter-tip',
						tipOpen: Boolean(host.tips['bt-base-dorm-filter-tip']),
						tipText: isEn
							? 'When enabled, operators such as Irene and Logos will not be removed from the Training Room; stationed operators with low mood are swapped out by their own facility shift and then move into a dormitory to rest.'
							: '勾选则不会将艾丽妮、逻各斯等干员从训练室移除；低心情的已进驻干员由其所在设施换班换出后再进驻宿舍休息',
					})}
					`
					: ''
			}

			${renderCheckRow({
				checked: b.originiumShardAutoReplenishment,
				label: isEn ? 'Originium Shard auto replenishment' : '源石碎片自动补货',
				act: 'bt-base-originium',
			})}
			${renderCheckRow({
				checked: b.receptionMessageBoard,
				label: isEn ? 'Credit collection from message board in Reception Room' : '会客室信息板收取信用',
				act: 'bt-base-msg-board',
			})}
			${renderCheckRow({
				checked: b.receptionClueExchange,
				label: isEn ? 'Conduct Clue Exchange' : '进行线索交流',
				act: 'bt-base-clue-exchange',
			})}
			${renderCheckRow({
				checked: b.receptionSendClue,
				label: isEn ? 'Send clues' : '赠送线索',
				act: 'bt-base-send-clue',
			})}
			${renderCheckRow({
				checked: b.continueTraining,
				label: isEn ? 'After training is complete, try to continue mastering the current Skill' : '训练完成后继续尝试专精当前技能',
				act: 'bt-base-continue-train',
			})}

			${
				b.mode === 'Normal'
					? `
					${renderCheckRow({
						checked: b.fiammettaRecoveryEnabled,
						label: isEn ? 'Enable Fiammetta morale recovery' : '启用菲亚梅塔心情恢复',
						act: 'bt-base-fia-toggle',
						tipKey: 'bt-base-fia-tip',
						tipOpen: Boolean(host.tips['bt-base-fia-tip']),
						tipText: isEn
							? 'When enabled, the recovery target and a full-mood Fiammetta swap moods in a dormitory at the start of each shift, after which Fiammetta stays in the dormitory to recover.\nWhen disabled, the shift skips the dormitory preparation step.'
							: '开启后，换班开始时会将恢复目标与满心情的菲亚梅塔放入宿舍互换心情，菲亚梅塔随后留在宿舍恢复心情\n关闭时换班跳过宿舍准备步骤',
					})}
					${
						b.fiammettaRecoveryEnabled
							? `<div style="display:flex;flex-direction:column;gap:6px;">
								<div class="msim-title-tip-row">
									<p class="msim-sec-title">${isEn ? 'Fiammetta recovery targets' : '菲亚梅塔恢复目标'}</p>
									${renderTipIcon('bt-base-fia-targets-tip', fiaTargetsTipOpen)}
								</div>
								${renderTipContent(
									isEn
										? 'Pick 1 to 3; picking another when full replaces the earliest pick. At the start of each shift, the one with the lowest mood among them is moved into the dormitory together with Fiammetta to swap moods.\nAlthough recovering Shamare and Tequila can theoretically enable 007, it is hard to achieve with automatic shift changes, so selecting them is not recommended.'
										: '选 1～3 个，选满后再选会顶掉最早选的；换班开始时将其中当前心情最低的干员与菲亚梅塔一同进驻宿舍互换心情\n虽然理论上恢复巫恋和龙舌兰可以 007，但自动换班下难以实现，不推荐选择',
									fiaTargetsTipOpen,
								)}
								<div class="msim-chip-flow">
									${FIAMMETTA_TARGET_SPECS.map((op) => {
										const sel = fiaTargetSet.has(op.key);
										return `<button type="button" class="msim-chip" data-selected="${sel}" data-act="bt-base-fia-target" data-val="${op.key}">${escapeHtml(isEn ? op.en : op.zh)}</button>`;
									}).join('')}
								</div>
							</div>`
							: ''
					}

					${renderCheckRow({
						checked: b.usePinusSylvestris,
						label: isEn ? 'Use Pinus Sylvestris cross-facility team' : '使用红松骑士团跨设施组合',
						act: 'bt-base-team-pinus',
						tipKey: 'bt-base-team-pinus-tip',
						tipOpen: Boolean(host.tips['bt-base-team-pinus-tip']),
						tipText: isEn
							? 'Required operators: Flametail (E2), Viviana (E2), and at least one of Wild Mane (E2), Ashlock (E2), or Fartooth (E2)\nOperators included in calculation: Gravel'
							: '必要干员：焰尾(精二)、薇薇安娜(精二)、野鬃(精二)/灰毫(精二)/远牙(精二)至少一个\n参与计算干员：砾',
					})}
					${renderCheckRow({
						checked: b.usePerceptionInformation,
						label: isEn ? 'Use Perception Information cross-facility team' : '使用感知信息跨设施组合',
						act: 'bt-base-team-perception',
						tipKey: 'bt-base-team-perception-tip',
						tipOpen: Boolean(host.tips['bt-base-team-perception-tip']),
						tipText: isEn
							? 'Required operators: Whisperain (E2), Rosmontis (E2), and Ebenholz (E2)\nOperators included in calculation: Dusk, Virtuosa, Iris, and Czerny\nHigher priority than Worldly Plight'
							: '必要干员：絮雨(精二)、迷迭香(精二)、黑键(精二)\n参与计算干员：夕、塑心、爱丽丝、车尔尼\n优先度高于人间烟火',
					})}
					${renderCheckRow({
						checked: b.useWorldlyPlight,
						label: isEn ? 'Use Worldly Plight cross-facility team' : '使用人间烟火跨设施组合',
						act: 'bt-base-team-worldly',
						tipKey: 'bt-base-team-worldly-tip',
						tipOpen: Boolean(host.tips['bt-base-team-worldly-tip']),
						tipText: isEn
							? 'Required operators: Mulberry (E2) and Stainless (E2)\nOperators included in calculation: Chongyue, Ling, and Dusk'
							: '必要干员：桑葚(精二)、乌有(精二)\n参与计算干员：重岳、令、夕',
					})}
					${renderCheckRow({
						checked: b.useAbyssalHunter,
						label: isEn ? 'Use Abyssal Hunter cross-facility team' : '使用深海猎人跨设施组合',
						act: 'bt-base-team-abyssal',
						tipKey: 'bt-base-team-abyssal-tip',
						tipOpen: Boolean(host.tips['bt-base-team-abyssal-tip']),
						tipText: isEn
							? 'Required operators: Gladiia (E2), Ulpianus, Skadi, Specter, and Andreana\nDue to algorithm limitations, when Pinus Sylvestris is also selected, the two teams will not participate in scheduling together.'
							: '必要干员：歌蕾蒂娅(精二)、乌尔比安、斯卡蒂、幽灵鲨、安哲拉\n因算法原因同时勾选红松骑士团时不会和红松骑士团同时参与排班',
					})}
					`
					: ''
			}

			${renderWeeklyScheduleSection({
				locale,
				enabled: b.useWeeklySchedule,
				days: b.weeklyDays,
				toggleAct: 'bt-base-weekly-toggle',
				dayAct: 'bt-base-weekly-day',
				tipKey: 'bt-base-weekly-tip',
				tipOpen: Boolean(host.tips['bt-base-weekly-tip']),
			})}
		</div>
	`;
}

// 4. COMBAT (FightConfigPanel.kt)
function renderCombatPanel(state: BasicTasksState, host: SimHost): string {
	const c = state.combat;
	const locale: SimLocale = host.locale;
	const isEn = locale === 'en';
	const tabs = renderSubTabs(locale, c.subTab, 'bt-combat-tab');

	if (c.subTab === 0) {
		const todayLines = isEn ? MONDAY_STAGE_TIPS_EN : MONDAY_STAGE_TIPS_ZH;
		const showSeriesDivWarn = c.series > 0 && c.maxTimes % c.series !== 0;
		const seriesDivWarnText = isEn
			? `Battle count ${c.maxTimes} is not divisible by proxy multiplier ${c.series}, so sanity may not be fully consumed`
			: `战斗次数 ${c.maxTimes} 无法被代理倍率 ${c.series} 整除，可能无法完全消耗理智`;

		const selectedMatSpec = SPECIFIED_DROP_MATERIALS.find((m) => m.id === c.dropsItemId);
		const selectedMatDisplay = selectedMatSpec
			? isEn
				? selectedMatSpec.en
				: selectedMatSpec.zh
			: isEn
				? 'Not selected'
				: '未选择';

		const seriesTipText = isEn
			? '• AUTO:\nAutomatically identify the maximum proxy multiplier of the level, maintain the maximum proxy multiplier and do not overflow sanity after using sanity potion\n\n• Value (1~10):\nExecute proxy according to the set multiplier\nIf the current sanity is not enough to complete the set multiplier (such as only enough for 5 times but set to 6 times), you cannot enter the battle\nOr\nIf the number of battles is not enough to complete the set multiplier (such as only enough for 5 times but set to 6 times), you will not be able to enter the battle\n\n• Do not switch:\nDo not adjust the proxy multiplier setting in the game'
			: '• AUTO:\n自动识别关卡最大代理倍率, 保持最大代理倍率且使用理智药后理智不溢出\n\n• 数值 (1~10):\n按设定倍率执行代理\n若当前理智不足完成设定倍率 (如仅够 5 次但设为 6 倍), 则无法进入战斗\n或者\n战斗次数不足完成设定倍率 (如仅够 5 次但设为 6 倍), 也将无法进入战斗\n\n• 不切换:\n不调整游戏内代理倍率设定';

		const slots = c.useAlternateStage ? [c.stage1, ...c.alternateStages] : [c.stage1];
		const stageTipParts: string[] = [
			isEn
				? 'Executes the first open stage. If all stages are closed, skips the current task.'
				: '将执行第一个开放的关卡, 如所有关卡均未开放则跳过当前任务',
		];
		if (c.useAlternateStage && slots.length > 1) {
			stageTipParts.push(
				isEn
					? 'Drag the handle on the left to reorder; release to save. “Cur/Last” only works in the first slot.'
					: '拖动左侧把手调整顺序，松手保存。「当前/上次」只在首位生效。',
			);
		}
		if (c.customStageCode) {
			stageTipParts.push(
				isEn
					? 'Manual stage code entry supports common aliases.\nFor example: Lungmen Dollars → CE-6, EXP → LS-6.'
					: '可手动输入关卡代码，支持简写\n例如：龙门币→CE-6，经验→LS-6',
			);
		}

		const execState = computeCombatExecution(c, isEn);

		return `
			${tabs}
			<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-combat-0" style="gap:12px;">
				<div class="msim-secondary-banner" style="padding:7px 9px;border-radius:4px;">
					<div
						data-act="bt-combat-today-tips"
						style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;"
					>
						<span style="font-size:13px;font-weight:500;">${isEn ? "Today's stage tips (Mon)" : '今日关卡小提示（周一）'}</span>
						<span style="display:inline-flex;width:20px;height:20px;align-items:center;justify-content:center;">${SIM_ICONS.arrowDropDown}</span>
					</div>
					${
						c.todayTipsExpanded
							? `<div style="margin-top:4px;display:flex;flex-direction:column;gap:2px;font-size:11px;line-height:15px;font-weight:500;">
								${todayLines.map((line) => `<div>${escapeHtml(line)}</div>`).join('')}
							</div>`
							: ''
					}
				</div>

				<div style="display:flex;flex-direction:column;gap:8px;">
					${renderCheckRow({
						checked: c.useMedicine,
						label: isEn ? 'Use sanity potions' : '使用理智药',
						act: 'bt-combat-medicine',
					})}
					${
						c.useMedicine
							? renderOutlinedField({
									fieldId: 'combat-med-num',
									value: String(c.medicineNumber),
									inputAct: 'bti-combat-med-num',
									label: isEn ? 'Use up to N sanity potions' : '最多使用 N 个理智药',
									numeric: true,
								})
							: ''
					}

					${renderCheckRow({
						checked: c.hasTimesLimited,
						label: isEn ? 'Perform Battles' : '指定次数',
						act: 'bt-combat-limit-times',
					})}
					${
						c.hasTimesLimited
							? `<div style="display:flex;flex-direction:column;gap:8px;">
								${renderOutlinedField({
									fieldId: 'combat-max-times',
									value: String(c.maxTimes),
									inputAct: 'bti-combat-max-times',
									label: isEn ? 'Stop after N battles' : '战斗 N 次后停止',
									numeric: true,
								})}
								<div class="msim-tertiary-banner" data-series-warn style="${showSeriesDivWarn ? '' : 'display:none;'}">${escapeHtml(seriesDivWarnText)}</div>
							</div>`
							: ''
					}
				</div>

				${renderDivider(true)}

				<div style="display:flex;flex-direction:column;gap:8px;">
					${renderCheckRow({
						checked: c.isSpecifiedDrops,
						label: isEn ? 'Specified Drops' : '指定材料掉落',
						act: 'bt-combat-drops-toggle',
						tipKey: 'bt-combat-drops-tip',
						tipOpen: Boolean(host.tips['bt-combat-drops-tip']),
						tipText: isEn
							? 'Stop combat after collecting the target amount of material'
							: '刷到指定数量的材料后停止作战',
					})}
					${
						c.isSpecifiedDrops
							? `<div style="display:flex;flex-direction:column;gap:8px;">
								<div class="msim-tertiary-banner">${isEn ? 'This feature does not automatically calculate the optimal stage. Please choose the stage manually.' : '该选项不会自动计算最优关卡，请手动选择关卡'}</div>
								<div style="display:flex;flex-direction:column;gap:6px;">
									<div
										data-act="bt-combat-drops-expand"
										style="display:flex;align-items:center;gap:6px;cursor:pointer;padding:2px 0;"
									>
										<span class="msim-sec-sub" style="flex:1;">${isEn ? 'Material' : '材料'}</span>
										${renderStageBadge(selectedMatDisplay)}
										<span style="display:inline-flex;color:var(--m3-on-surface-variant);">${c.dropsMatExpanded ? SIM_ICONS.chevronUp : SIM_ICONS.chevronDown}</span>
									</div>
									${
										c.dropsMatExpanded
											? renderSelectableChipGroup({
													selected: c.dropsItemId,
													options: SPECIFIED_DROP_MATERIALS.map((m) => ({
														value: m.id,
														label: isEn ? m.en : m.zh,
													})),
													act: 'bt-combat-drop-mat',
												})
											: ''
									}
								</div>
								${
									c.dropsItemId !== ''
										? `<p class="msim-sec-sub">${isEn ? 'Current inventory: --' : '当前库存：--'}</p>`
										: ''
								}
								<div style="display:flex;gap:8px;">
									<button type="button" class="msim-filter-chip" data-selected="${!c.isInventoryTarget}" data-act="bt-combat-drop-mode" data-val="qty">${!c.isInventoryTarget ? SIM_ICONS.checkFill : ''}<span>${isEn ? 'Quantity' : '数量'}</span></button>
									<button type="button" class="msim-filter-chip" data-selected="${c.isInventoryTarget}" data-act="bt-combat-drop-mode" data-val="inv">${c.isInventoryTarget ? SIM_ICONS.checkFill : ''}<span>${isEn ? 'Target inventory' : '目标库存'}</span></button>
								</div>
								<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
									<span style="font-size:14.5px;color:var(--m3-on-surface);flex:1;">${
										c.isInventoryTarget
											? isEn
												? 'Target inventory'
												: '目标库存'
											: isEn
												? 'Target Amount'
												: '目标数量'
									}</span>
									<div style="width:100px;flex-shrink:0;">
										${renderOutlinedField({
											fieldId: 'combat-drop-qty',
											value: String(c.dropsQuantity),
											inputAct: 'bti-combat-drop-qty',
											numeric: true,
										})}
									</div>
								</div>
								${
									c.isInventoryTarget
										? `<p style="font-size:11px;line-height:15px;color:var(--m3-on-surface-variant);margin:0;">${escapeHtml(
												isEn
													? 'Refers to the inventory data saved by "Tools - Depot Recognition", farming only up to the target. Inventory is cached and may drift after manual runs, crafting or consumption; it is updated in real time from drops during a run, so materials farmed by earlier tasks reduce the deficit of subsequent tasks.'
													: '会参考「小工具-仓库识别」保存的库存数据，只补到设定库存为止。库存数据是缓存值，手动刷关、合成或消耗材料后可能与实际不一致；运行时会根据掉落实时更新库存，前序任务刷出的材料会影响后续任务的缺口计算。',
											)}</p>`
										: ''
								}
							</div>`
							: ''
					}
				</div>

				${renderDivider(true)}

				${
					!c.hideSeries
						? `<div style="display:flex;flex-direction:column;gap:4px;">
							<div class="msim-title-tip-row">
								<p class="msim-sec-title">${isEn ? 'Series' : '代理倍率'}</p>
								${renderTipIcon('bt-combat-series-tip', Boolean(host.tips['bt-combat-series-tip']))}
							</div>
							${renderTipContent(seriesTipText, Boolean(host.tips['bt-combat-series-tip']))}
							<div class="msim-radio-flow" style="gap:4px;">
								${SERIES_OPTIONS.map((val) => {
									const lbl = val === 0 ? 'AUTO' : val === -1 ? (isEn ? "Don't Switch" : '不切换') : String(val);
									const extraStyle = val === -1 && isEn ? ' style="width:auto;min-width:68px;"' : '';
									return `<button type="button" class="msim-radio-item is-series"${extraStyle} data-act="bt-combat-series" data-val="${val}">${renderRadio(c.series === val)}<span class="msim-radio-lbl">${escapeHtml(lbl)}</span></button>`;
								}).join('')}
							</div>
						</div>
						${renderDivider(true)}`
						: ''
				}

				<div style="display:flex;flex-direction:column;gap:8px;">
					<div style="display:flex;flex-direction:column;gap:4px;">
						<div class="msim-title-tip-row">
							<p class="msim-sec-title">${isEn ? 'Stage' : '关卡选择'}</p>
							${renderTipIcon('bt-combat-stage-tip', Boolean(host.tips['bt-combat-stage-tip']))}
						</div>
						${renderTipContent(stageTipParts.join('\n\n'), Boolean(host.tips['bt-combat-stage-tip']))}
					</div>

					<div class="msim-secondary-banner" style="padding:6px 10px;border-radius:6px;display:flex;flex-direction:column;gap:3px;">
						<div style="display:flex;align-items:center;gap:6px;">
							<span style="font-size:12px;font-weight:500;">${isEn ? 'Current execution' : '当前执行'}</span>
							<span data-exec-badge>${renderStageBadge(execState.executingDisplay)}</span>
						</div>
						<div
							data-exec-warn
							style="font-size:11px;line-height:15px;color:var(--m3-error);${execState.warning ? '' : 'display:none;'}"
						>${execState.warning ? `· ${escapeHtml(execState.warning)}` : ''}</div>
					</div>

					<div style="display:flex;flex-direction:column;gap:8px;">
						${slots
							.map((rawVal, slotIdx) => {
								const slotLabel =
									slotIdx === 0
										? isEn
											? 'Primary Stage'
											: '首选关卡'
										: isEn
											? `Alternative Stage ${slotIdx}`
											: `备选关卡${slotIdx}`;
								const showDrag = c.useAlternateStage && slots.length > 1;
								const dragBtnHtml = showDrag
									? `<button type="button" data-act="bt-combat-stage-move" data-val="${slotIdx}" aria-label="${isEn ? 'Drag to reorder' : '拖动排序'}" style="border:0;background:transparent;padding:2px;color:var(--m3-on-surface-variant);display:inline-flex;cursor:pointer;flex-shrink:0;">${SIM_ICONS.dragIndicator}</button>`
									: '';
								const rmBtnHtml =
									slotIdx >= 1
										? `<button type="button" class="msim-item-del" data-act="bt-combat-stage-rm" data-val="${slotIdx}" aria-label="${isEn ? 'Remove this alternative stage' : '删除该备选关卡'}">${SIM_ICONS.close}</button>`
										: '';

								if (c.customStageCode) {
									const aliasInfo = resolveStageAlias(rawVal);
									return `
										<div style="display:flex;align-items:flex-start;gap:4px;">
											${dragBtnHtml ? `<div style="margin-top:12px;">${dragBtnHtml}</div>` : ''}
											<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;">
												${renderOutlinedField({
													fieldId: `combat-stage-in-${slotIdx}`,
													value: rawVal,
													inputAct: 'bti-combat-stage',
													label: slotLabel,
													placeholder:
														slotIdx === 0
															? isEn
																? 'For example: CE-6 or Lungmen Dollars'
																: '例如: CE-6 或 龙门币'
															: isEn
																? 'For example: CE-5'
																: '例如: CE-5',
												})}
												<span
													data-stage-alias="${slotIdx}"
													style="font-size:11.5px;line-height:15px;color:var(--m3-primary);padding-left:4px;${aliasInfo.convertedFromAlias ? '' : 'display:none;'}"
												>${
													aliasInfo.convertedFromAlias
														? escapeHtml(
																isEn
																	? `Will convert to: ${aliasInfo.resolved}`
																	: `将转换为: ${aliasInfo.resolved}`,
															)
														: ''
												}</span>
											</div>
											${rmBtnHtml ? `<div style="margin-top:12px;">${rmBtnHtml}</div>` : ''}
										</div>
									`;
								}

								const inspected = inspectStageCode(rawVal, c, isEn);
								const isExpanded = Boolean(c.expandedStageSlots[slotIdx]);
								const visibleStages = PERMANENT_STAGES.filter((st) => !c.hideUnavailableStage || st.openOnMon);

								return `
									<div style="display:flex;flex-direction:column;gap:4px;">
										<div style="display:flex;align-items:center;gap:6px;padding:2px 0;">
											${dragBtnHtml}
											<div
												data-act="bt-combat-stage-expand"
												data-val="${slotIdx}"
												style="display:flex;align-items:center;gap:6px;flex:1;min-width:0;cursor:pointer;"
											>
												<span class="msim-sec-sub" style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(slotLabel)}</span>
												${renderStageBadge(inspected.display)}
												<span style="display:inline-flex;color:var(--m3-on-surface-variant);">${isExpanded ? SIM_ICONS.chevronUp : SIM_ICONS.chevronDown}</span>
											</div>
											${rmBtnHtml}
										</div>
										${
											isExpanded
												? `<div style="display:flex;flex-direction:column;gap:5px;">
													<div style="font-size:11px;line-height:15px;font-weight:500;color:#388E3C;padding-top:2px;">${isEn ? 'Permanent Stages' : '常驻关卡'}</div>
													<div class="msim-chip-flow">
														${visibleStages
															.map((st) => {
																const isSel = inspected.code === st.code;
																const pillLabel =
																	st.code === 'Annihilation'
																		? getAnnihilationLabel(c, isEn)
																		: isEn
																			? st.en
																			: st.zh;
																const dimClosed = !st.openOnMon && !isSel ? ' style="opacity:0.42;"' : '';
																return `<button type="button" class="msim-chip" data-selected="${isSel}"${dimClosed} data-act="bt-combat-stage-pick" data-val="${slotIdx}:${escapeHtml(st.code)}">${escapeHtml(pillLabel)}</button>`;
															})
															.join('')}
													</div>
												</div>`
												: ''
										}
									</div>
								`;
							})
							.join('')}
					</div>

					${
						c.useAlternateStage
							? `<button type="button" class="msim-btn-outlined is-primary-border" style="width:100%;font-weight:600;" data-act="bt-combat-stage-add">${SIM_ICONS.add}<span>${isEn ? 'Add Alternative Stage' : '添加备选关卡'}</span></button>`
							: ''
					}
				</div>
			</div>
		`;
	}

	// Tab 1: Advanced (FightConfigPanel.kt)
	return `
		${tabs}
		<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-combat-1" style="gap:12px;">
			<div style="display:flex;flex-direction:column;gap:8px;">
				${renderCheckRow({
					checked: c.useCustomAnnihilation,
					label: isEn ? 'Custom Annihilation Stage' : '使用自定义剿灭',
					act: 'bt-combat-custom-anni',
				})}
				${
					c.useCustomAnnihilation
						? `<div style="display:flex;flex-direction:column;gap:4px;">
							<p class="msim-sec-title">${isEn ? 'Annihilation Stage' : '剿灭关卡'}</p>
							<div class="msim-radio-flow">
								${ANNIHILATION_OPTIONS.map(
									(opt) => `
									<button type="button" class="msim-radio-item" data-act="bt-combat-anni-stage" data-val="${escapeHtml(opt.value)}">
										${renderRadio(c.annihilationStage === opt.value)}
										<span>${escapeHtml(isEn ? opt.en : opt.zh)}</span>
									</button>`,
								).join('')}
							</div>
						</div>`
						: ''
				}
			</div>

			${renderCheckRow({
				checked: c.isDrGrandet,
				label: isEn ? 'Dr. Grandet Mode' : '博朗台模式',
				act: 'bt-combat-grandet',
				tipKey: 'bt-combat-grandet-tip',
				tipOpen: Boolean(host.tips['bt-combat-grandet-tip']),
				tipText: isEn
					? 'Wait for sanity recovery before acting, then start when sanity is close to overflowing. Ineffective if sanity potion use is unlimited.'
					: '等待理智恢复后再开始行动，在理智即将溢出时开始作战（无限吃药时不生效）',
			})}

			${renderCheckRow({
				checked: c.customStageCode,
				label: isEn ? 'Manual entry of stage names' : '自定义关卡代码',
				act: 'bt-combat-custom-code',
				tipKey: 'bt-combat-custom-code-tip',
				tipOpen: Boolean(host.tips['bt-combat-custom-code-tip']),
				tipText: isEn
					? 'Support manual stage code entry and common aliases (for example, Lungmen Dollars → CE-6).'
					: '启用后可手动输入关卡代码，支持简写（如「龙门币」→「CE-6」）',
			})}

			${renderCheckRow({
				checked: c.useAlternateStage,
				label: isEn ? 'Use alternative stage' : '使用备选关卡',
				act: 'bt-combat-use-alt',
				tipKey: 'bt-combat-use-alt-tip',
				tipOpen: Boolean(host.tips['bt-combat-use-alt-tip']),
				tipText: isEn
					? 'Automatically use an alternative stage when the primary stage is unavailable.'
					: '首选关卡不可用时自动使用备选关卡',
			})}

			<div style="display:flex;flex-direction:column;gap:8px;">
				${renderCheckRow({
					checked: c.useExpiringMedicine,
					label: isEn ? 'Unlimited use of expiring (<N days) sanity potion' : '无限吃 N 天内过期的理智药',
					act: 'bt-combat-exp-med',
					tipKey: 'bt-combat-exp-med-tip',
					tipOpen: Boolean(host.tips['bt-combat-exp-med-tip']),
					tipText: isEn
						? 'Prioritize sanity potions expiring within the configured time.'
						: '优先使用指定时间内过期的理智药',
				})}
				${
					c.useExpiringMedicine
						? `<div style="display:flex;flex-direction:column;gap:8px;">
							<div style="display:flex;flex-direction:column;gap:4px;">
								${renderOutlinedField({
									fieldId: 'combat-exp-days',
									value: String(c.medicineExpireDays),
									inputAct: 'bti-combat-exp-days',
									label: isEn ? 'Expire days' : '过期天数',
									numeric: true,
									halfWidth: true,
								})}
								<p class="msim-sec-sub">${
									isEn
										? 'Only use potions shown in game as expiring in under N days; those showing N days or more are left alone'
										: '只吃游戏内显示不足 N 天的理智药，显示 N 天及以上的不吃'
								}</p>
							</div>
							${renderCheckRow({
								checked: c.useExpireMedicineForActivity,
								label: isEn
									? 'Use sanity potions that expire this week within 48 hours before the activity ends'
									: '活动结束前 48H 吃当周过期理智药',
								act: 'bt-combat-exp-activity',
								tipKey: 'bt-combat-exp-activity-tip',
								tipOpen: Boolean(host.tips['bt-combat-exp-activity-tip']),
								tipText: isEn
									? 'When an activity is about to end within 2 days, automatically use sanity potions expiring this week.'
									: '当活动即将在 2 天内结束时，自动使用本周内到期的理智药',
							})}
							<p style="font-size:11px;line-height:15px;color:var(--m3-on-surface-variant);margin:0;">${isEn ? 'No activity' : '暂无活动'}</p>
						</div>`
						: ''
				}
			</div>

			${renderCheckRow({
				checked: c.hideUnavailableStage,
				label: isEn ? 'Hide today not-open stages' : '隐藏不可用关卡',
				act: 'bt-combat-hide-unavail',
				tipKey: 'bt-combat-hide-unavail-tip',
				tipOpen: Boolean(host.tips['bt-combat-hide-unavail-tip']),
				tipText: isEn
					? 'Hide stages that are currently unavailable from the stage list.'
					: '在关卡列表中隐藏当前不可用的关卡',
			})}

			<div style="display:flex;flex-direction:column;gap:4px;">
				<p class="msim-sec-title">${isEn ? 'When activity stage is closed, reset to' : '未开放活动关卡重置为'}</p>
				<div class="msim-radio-flow" style="gap:4px 12px;">
					<button type="button" class="msim-radio-item" style="min-width:96px;" data-act="bt-combat-reset-mode" data-val="CURRENT">
						${renderRadio(c.stageResetMode === 'CURRENT')}
						<span>${isEn ? 'Cur/Last' : '当前/上次'}</span>
					</button>
					<button type="button" class="msim-radio-item" style="min-width:96px;" data-act="bt-combat-reset-mode" data-val="IGNORE">
						${renderRadio(c.stageResetMode === 'IGNORE')}
						<span>${isEn ? "Don't Switch" : '不切换'}</span>
					</button>
				</div>
			</div>

			${renderCheckRow({
				checked: c.hideSeries,
				label: isEn ? 'Hide series' : '隐藏代理倍率',
				act: 'bt-combat-hide-series',
			})}

			${renderWeeklyScheduleSection({
				locale,
				enabled: c.useWeeklySchedule,
				days: c.weeklyDays,
				toggleAct: 'bt-combat-weekly-toggle',
				dayAct: 'bt-combat-weekly-day',
				tipKey: 'bt-combat-weekly-tip',
				tipOpen: Boolean(host.tips['bt-combat-weekly-tip']),
			})}
		</div>
	`;
}

// 5. MALL (MallConfigPanel.kt)
function renderMallPanel(state: BasicTasksState, host: SimHost): string {
	const m = state.mall;
	const locale: SimLocale = host.locale;
	const isEn = locale === 'en';
	const tabs = renderSubTabs(locale, m.subTab, 'bt-mall-tab');

	const shoppingDisabledBanner = !m.shopping
		? `<div class="msim-tertiary-banner">${isEn ? 'Please enable "Credit shopping" first.' : '请先启用「购买信用商店物品」功能'}</div>`
		: '';

	if (m.subTab === 0) {
		const combatSlots = state.combat.useAlternateStage
			? [state.combat.stage1, ...state.combat.alternateStages]
			: [state.combat.stage1];
		const curLastIdx = combatSlots.findIndex((raw) => resolveStageAlias(raw).resolved === '');
		const combatExec = computeCombatExecution(state.combat, isEn);

		let creditFightConflict: string | null = null;
		if (curLastIdx >= 0) {
			creditFightConflict = isEn
				? `A Fight task has "Cur/Last" in its stage list, so Credit shopping will not run Support OF-1. Task: Combat (order 4), stage index ${curLastIdx + 1}`
				: `存在 ｢理智作战｣ 任务关卡列表中有 ｢当前/上次｣, ｢信用收支｣ 任务不再借助战打一把 OF-1. 任务名: 理智作战 (序号4), 关卡序号 ${curLastIdx + 1}`;
		} else if (combatExec.executingStage === null) {
			creditFightConflict = isEn
				? 'A Fight task has no stage open today, so Credit shopping will not run Support OF-1. Task: Combat (order 4)'
				: '存在 ｢理智作战｣ 任务无今日开放关卡, ｢信用收支｣ 任务不再借助战打一把 OF-1. 任务名: 理智作战 (序号4)';
		}

		const formations = [0, 1, 2, 3, 4];

		return `
			${tabs}
			<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-mall-0" style="gap:10px;">
				<div style="display:flex;flex-direction:column;gap:10px;">
					<div style="display:flex;flex-direction:column;gap:6px;">
						${renderCheckRow({
							checked: m.visitFriends,
							label: isEn ? 'Visit Friends' : '访问好友',
							act: 'bt-mall-visit',
						})}
						${
							m.visitFriends
								? renderCheckRow({
										checked: m.visitFriendsOnceADay,
										label: isEn ? 'Only once a day' : '一日只执行一次',
										act: 'bt-mall-visit-once',
										indent: true,
									})
								: ''
						}
					</div>

					${renderCheckRow({
						checked: m.shopping,
						label: isEn ? 'Credit shopping' : '信用交易所自动购物',
						act: 'bt-mall-shopping',
						tipKey: 'bt-mall-shopping-tip',
						tipOpen: Boolean(host.tips['bt-mall-shopping-tip']),
						tipText: isEn
							? 'Automatically spend credits on items in the Credit Store.'
							: '自动使用信用点购买商店中的物品',
					})}

					<div style="display:flex;flex-direction:column;gap:8px;">
						${renderCheckRow({
							checked: m.creditFight,
							label: isEn ? 'Combat with Support to earn Credits' : '借助战打 OF-1 赚信用',
							act: 'bt-mall-cf',
							tipKey: 'bt-mall-cf-tip',
							tipOpen: Boolean(host.tips['bt-mall-cf-tip']),
							tipText: isEn
								? 'Combat with Support Unit in OF-1 after Visit Friends to earn 30 credits.\nThis function is invalid when the stage is selected as "Cur/Last".\nDo not enable it if OF-1 from Heart of Surging Flame is not unlocked.'
								: '访问好友后借助战打一把 OF-1 赚 30 信用。\n关卡选择为 ｢当前/上次｣ 时此功能无效。\n别传 ｢火蓝之心｣ 关卡 OF-1 未解锁时请勿勾选。',
						})}
						${
							m.creditFight
								? `<div style="display:flex;flex-direction:column;gap:8px;">
									${creditFightConflict ? `<div class="msim-tertiary-banner">${escapeHtml(creditFightConflict)}</div>` : ''}
									${renderCheckRow({
										checked: m.creditFightOnceADay,
										label: isEn ? 'Only once a day' : '一日只执行一次',
										act: 'bt-mall-cf-once',
										indent: true,
									})}
									<div style="display:flex;flex-direction:column;gap:4px;">
										<p class="msim-sec-sub" style="font-weight:500;color:var(--m3-on-surface);">${isEn ? 'Use Formation' : '使用编队'}</p>
										<div class="msim-radio-flow" style="gap:4px;">
											${formations
												.map((f) => {
													const sel = m.creditFightFormation === f;
													const lbl = f === 0 ? (isEn ? 'Current' : '当前') : String(f);
													return `<button type="button" class="msim-radio-item" style="padding:3px 6px;border-radius:4px;font-size:13px;${sel ? 'background:var(--m3-secondary-container);' : ''}" data-act="bt-mall-formation" data-val="${f}">${renderRadio(sel)}<span>${escapeHtml(lbl)}</span></button>`;
												})
												.join('')}
										</div>
									</div>
									<div class="msim-secondary-banner">${
										isEn
											? 'Support combat requires an available support unit in your friend list.'
											: '借助战需要好友支援，确保好友列表有可用支援干员'
									}</div>
								</div>`
								: ''
						}
					</div>
				</div>

				${renderDivider(true)}

				<div style="display:flex;flex-direction:column;gap:4px;">
					<div class="msim-title-tip-row">
						<p class="msim-sec-title" style="flex:1;">${isEn ? 'Priority Items' : '优先购买物品'}</p>
						${renderTipIcon('bt-mall-prio-tip', Boolean(host.tips['bt-mall-prio-tip']))}
					</div>
					${renderTipContent(
						isEn
							? 'Drag to adjust purchase priority. Items closer to the top are bought first.'
							: '拖动调整购买优先级，越靠上优先级越高',
						Boolean(host.tips['bt-mall-prio-tip']),
					)}
					<p class="msim-sec-sub">${isEn ? 'Drag the handle to reorder. Tap × to remove.' : '拖动左侧把手调整顺序，点击 × 删除'}</p>
				</div>

				${shoppingDisabledBanner}

				<div class="msim-item-box">
					${
						m.buyFirst.length === 0
							? `<div style="min-height:84px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:12.5px;line-height:17.5px;color:var(--m3-on-surface-variant);white-space:pre-line;">${
									isEn ? 'No priority items yet\nTap the button below to add one' : '暂无优先购买物品\n点击下方按钮添加'
								}</div>`
							: m.buyFirst
									.map(
										(item, idx) => `
								<div class="msim-item-card" style="${m.shopping ? '' : 'opacity:0.55;background:var(--m3-surface-variant);'}">
									<button
										type="button"
										${m.shopping ? `data-act="bt-mall-prio-move" data-val="${idx}"` : 'disabled'}
										aria-label="${isEn ? 'Drag to reorder' : '拖动排序'}"
										style="border:0;background:transparent;padding:2px;color:var(--m3-on-surface-variant);display:inline-flex;cursor:${m.shopping ? 'pointer' : 'default'};"
									>${SIM_ICONS.dragIndicator}</button>
									<span style="flex:1;font-size:14px;color:${m.shopping ? 'var(--m3-on-surface)' : 'var(--m3-on-surface-variant)'};">${escapeHtml(item)}</span>
									<button
										type="button"
										class="msim-item-del"
										${m.shopping ? `data-act="bt-mall-prio-del" data-val="${idx}"` : 'disabled style="color:var(--m3-on-surface-variant);cursor:default;"'}
										aria-label="${isEn ? 'Delete' : '删除'}"
									>${SIM_ICONS.close}</button>
								</div>`,
									)
									.join('')
					}
				</div>

				<button
					type="button"
					class="msim-btn-filled"
					style="width:100%;"
					data-act="bt-mall-prio-panel-toggle"
					${m.shopping ? '' : 'disabled'}
				>${m.showAddPriority && m.shopping ? (isEn ? 'Collapse' : '收起') : isEn ? 'Add Item' : '添加物品'}</button>

				${
					m.showAddPriority && m.shopping
						? `<div class="msim-secondary-banner" style="padding:10px;border-radius:8px;display:flex;flex-direction:column;gap:8px;white-space:normal;">
							<p class="msim-sec-title">${isEn ? 'Enter item name' : '输入物品名称'}</p>
							${renderOutlinedField({
								fieldId: 'mall-prio-input',
								value: m.priorityInput,
								inputAct: 'bti-mall-prio-input',
								placeholder: isEn ? 'For example: Recruitment Permit' : '如：招聘许可',
							})}
							<div style="display:flex;justify-content:flex-end;align-items:center;gap:8px;">
								<button type="button" class="msim-text-btn" data-act="bt-mall-prio-cancel">${isEn ? 'Cancel' : '取消'}</button>
								<button type="button" class="msim-btn-filled" data-mall-add-btn="priority" data-act="bt-mall-prio-add" ${m.priorityInput.trim() ? '' : 'disabled'}>${isEn ? 'Add' : '添加'}</button>
							</div>
						</div>`
						: ''
				}

				<div style="display:flex;flex-direction:column;gap:2px;">
					<p class="msim-sec-sub">${isEn ? '* Items in the priority list are purchased in order.' : '* 优先购买列表中的物品会按顺序优先购买'}</p>
					<p class="msim-sec-sub">${isEn ? '* Blacklisted items will not be purchased unless overflow purchase is enabled.' : '* 黑名单物品不会被购买（除非信用溢出且启用强制购买）'}</p>
					<p class="msim-sec-sub">${isEn ? '* Support combat grants extra daily credits, but consumes friend support chances.' : '* 借助战每日可获得额外信用点，但需要消耗好友支援次数'}</p>
				</div>
			</div>
		`;
	}

	// Tab 1: Advanced (MallAdvancedTab)
	return `
		${tabs}
		<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-mall-1" style="gap:10px;">
			<div style="display:flex;flex-direction:column;gap:4px;">
				<div class="msim-title-tip-row">
					<p class="msim-sec-title">${isEn ? 'Blacklist (Do not buy)' : '黑名单（不购买）'}</p>
					${renderTipIcon('bt-mall-black-tip', Boolean(host.tips['bt-mall-black-tip']))}
				</div>
				${renderTipContent(
					isEn
						? 'Blacklisted items will not be purchased unless "Ignore blacklist if credits overflow" is enabled.'
						: '黑名单中的物品不会被购买（除非启用「溢出时无视黑名单」）',
					Boolean(host.tips['bt-mall-black-tip']),
				)}
				<p class="msim-sec-sub">${isEn ? 'Tap × to remove an item.' : '点击×删除物品'}</p>
			</div>

			${shoppingDisabledBanner}

			<div class="msim-item-box">
				${
					m.blacklist.length === 0
						? `<div style="min-height:68px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:12.5px;color:var(--m3-on-surface-variant);">${
								isEn ? 'No blacklisted items yet' : '暂无黑名单物品'
							}</div>`
						: m.blacklist
								.map(
									(item, idx) => `
							<div class="msim-item-card" style="padding:6px 10px;${m.shopping ? '' : 'opacity:0.55;background:var(--m3-surface-variant);'}">
								<span style="flex:1;font-size:14px;color:${m.shopping ? 'var(--m3-on-surface)' : 'var(--m3-on-surface-variant)'};">${escapeHtml(item)}</span>
								<button
									type="button"
									class="msim-item-del"
									${m.shopping ? `data-act="bt-mall-black-del" data-val="${idx}"` : 'disabled style="color:var(--m3-on-surface-variant);cursor:default;"'}
									aria-label="${isEn ? 'Delete' : '删除'}"
								>${SIM_ICONS.close}</button>
							</div>`,
								)
								.join('')
				}
			</div>

			<button
				type="button"
				class="msim-btn-filled is-danger"
				style="width:100%;"
				data-act="bt-mall-black-panel-toggle"
				${m.shopping ? '' : 'disabled'}
			>${m.showAddBlacklist && m.shopping ? (isEn ? 'Collapse' : '收起') : isEn ? 'Add Blacklist Item' : '添加黑名单'}</button>

			${
				m.showAddBlacklist && m.shopping
					? `<div class="msim-error-banner" style="padding:10px;border-radius:8px;display:flex;flex-direction:column;gap:8px;white-space:normal;">
						<p class="msim-sec-title" style="color:var(--m3-on-error-container);">${
							isEn ? 'Enter an item name you do not want to buy' : '输入不想购买的物品名称'
						}</p>
						${renderOutlinedField({
							fieldId: 'mall-black-input',
							value: m.blacklistInput,
							inputAct: 'bti-mall-black-input',
							placeholder: isEn ? 'For example: Furniture Parts' : '如：家具零件',
						})}
						<div style="display:flex;justify-content:flex-end;align-items:center;gap:8px;">
							<button type="button" class="msim-text-btn" style="color:var(--m3-on-error-container);" data-act="bt-mall-black-cancel">${isEn ? 'Cancel' : '取消'}</button>
							<button type="button" class="msim-btn-filled is-danger" data-mall-add-btn="blacklist" data-act="bt-mall-black-add" ${m.blacklistInput.trim() ? '' : 'disabled'}>${isEn ? 'Add' : '添加'}</button>
						</div>
					</div>`
					: ''
			}

			${renderDivider(true)}

			<div style="display:flex;flex-direction:column;gap:10px;">
				<p class="msim-sec-title">${isEn ? 'Advanced Options' : '高级选项'}</p>
				${renderCheckRow({
					checked: m.forceShoppingIfCreditFull,
					disabled: !m.shopping,
					label: isEn ? 'Ignore blacklist if credits overflow' : '信用溢出时无视黑名单',
					act: 'bt-mall-force-full',
					tipKey: 'bt-mall-force-full-tip',
					tipOpen: Boolean(host.tips['bt-mall-force-full-tip']),
					tipText: isEn
						? 'When credits are about to overflow, force-buy blacklisted items to avoid waste'
						: '信用点即将溢出时，强制购买黑名单物品避免浪费',
				})}
				${renderCheckRow({
					checked: m.onlyBuyDiscount,
					disabled: !m.shopping,
					label: isEn ? 'Only purchase discounted credit items' : '只购买打折的信用商品',
					act: 'bt-mall-only-discount',
					tipKey: 'bt-mall-only-discount-tip',
					tipOpen: Boolean(host.tips['bt-mall-only-discount-tip']),
					tipText: isEn
						? 'Note: This may still cause credit overflow. Non-discounted whitelisted items will still be bought.'
						: '注意：可能会导致信用点数溢出！仍然会购买未打折的白名单物品！',
				})}
				${renderCheckRow({
					checked: m.reserveMaxCredit,
					disabled: !m.shopping,
					label: isEn ? 'Stop buying when credits drop below 300' : '信用点低于 300 时停止购买',
					act: 'bt-mall-reserve-credit',
					tipKey: 'bt-mall-reserve-credit-tip',
					tipOpen: Boolean(host.tips['bt-mall-reserve-credit-tip']),
					tipText: isEn
						? 'Will still purchase whitelisted items even if credits are below 300!'
						: '低于 300 信用点也仍然会购买白名单物品！',
				})}
			</div>
		</div>
	`;
}

// 6. MISSION (AwardConfigPanel.kt)
function renderMissionPanel(state: BasicTasksState, host: SimHost): string {
	const a = state.mission;
	const isEn = host.locale === 'en';

	return `
		<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-award" style="gap:12px;">
			${renderCheckRow({
				checked: a.award,
				label: isEn ? 'Collect daily/weekly mission rewards' : '领取每日/每周任务奖励',
				act: 'bt-mission-award',
			})}
			${renderCheckRow({
				checked: a.mail,
				label: isEn ? 'Collect all mail rewards' : '领取所有邮件奖励',
				act: 'bt-mission-mail',
			})}
			${renderCheckRow({
				checked: a.freeGacha,
				label: isEn ? 'Conducting daily free single pull from the limited banner' : '进行限定池赠送的每日免费单抽',
				act: 'bt-mission-freegacha',
				tipKey: 'bt-mission-freegacha-tip',
				tipOpen: Boolean(host.tips['bt-mission-freegacha-tip']),
				tipText: isEn ? 'If there is no free single pull, it will be skipped' : '若不存在免费单抽，则不会抽取',
			})}
			${renderCheckRow({
				checked: a.orundum,
				label: isEn ? 'Collect daily Orundum reward from the Lucky Strips' : '领取幸运墙的每日合成玉奖励',
				act: 'bt-mission-orundum',
			})}
			${renderCheckRow({
				checked: a.mining,
				label: isEn ? 'Collect daily Orundum reward from the provisional mining permit' : '领取限时开采许可的每日合成玉奖励',
				act: 'bt-mission-mining',
			})}
			${renderCheckRow({
				checked: a.specialAccess,
				label: isEn ? 'Collect Special Access rewards' : '领取周年赠送月卡奖励',
				act: 'bt-mission-special',
			})}
			${renderCheckRow({
				checked: a.signInEvent,
				label: isEn ? 'Collect limited-time sign-in event rewards' : '领取限时签到活动奖励',
				act: 'bt-mission-signin',
				tipKey: 'bt-mission-signin-tip',
				tipOpen: Boolean(host.tips['bt-mission-signin-tip']),
				tipText: isEn
					? 'Only the common horizontal layout is supported; other layouts may not work'
					: '仅支持常见横向版型；其他版型不支持，可能无法正常运作',
			})}
		</div>
	`;
}

// 7. USER_DATA_UPDATE (UserDataUpdateConfigPanel.kt)
function renderUserDataPanel(state: BasicTasksState, host: SimHost): string {
	const u = state.userData;
	const isEn = host.locale === 'en';

	return `
		<div class="msim-cfg-body msim-scroll" data-scroll-key="cfg-userdata" style="gap:12px;">
			${renderCheckRow({
				checked: u.updateOperBox,
				label: isEn ? 'Operator recognition' : '干员识别',
				subtitle: isEn ? 'Not synced yet' : '尚未同步',
				inlineSubtitle: true,
				act: 'bt-userdata-oper',
			})}
			${renderCheckRow({
				checked: u.updateDepot,
				label: isEn ? 'Depot recognition' : '仓库识别',
				subtitle: isEn ? 'Not synced yet' : '尚未同步',
				inlineSubtitle: true,
				act: 'bt-userdata-depot',
			})}
			${renderSelectableChipGroup({
				label: isEn ? 'Trigger interval' : '触发间隔',
				selected: u.triggerInterval,
				options: [
					{ value: 'EVERY_TIME', label: isEn ? 'Every time' : '每次' },
					{ value: 'DAILY', label: isEn ? 'Daily' : '每天' },
					{ value: 'WEEKLY', label: isEn ? 'Weekly' : '每周' },
				],
				act: 'bt-userdata-interval',
			})}
			<div style="display:flex;align-items:flex-start;gap:8px;">
				<span style="display:inline-flex;color:var(--m3-primary);opacity:0.6;flex-shrink:0;margin-top:2px;">${SIM_ICONS.info}</span>
				<p class="msim-sec-sub">${escapeHtml(
					isEn
						? 'Operator and depot inventory are saved per configuration. If toolbox data looks wrong, check whether you switched configurations.'
						: '干员与仓库库存会按当前配置分别保存。若小工具中的干员或仓库数据与预期不符，请先确认是否已切换配置。',
				)}</p>
			</div>
		</div>
	`;
}

// ============================================================================
// Click Action Handler (all data-act prefixed with "bt-")
// ============================================================================

function toggleInList(list: string[], item: string): void {
	const idx = list.indexOf(item);
	if (idx >= 0) list.splice(idx, 1);
	else list.push(item);
}

function swapReorder<T>(arr: T[], idx: number): void {
	if (arr.length < 2 || idx < 0 || idx >= arr.length) return;
	const targetIdx = idx > 0 ? idx - 1 : 1;
	const tmp = arr[idx];
	arr[idx] = arr[targetIdx];
	arr[targetIdx] = tmp;
}

export function handleBasicTaskAction(
	act: string,
	val: string,
	_el: HTMLElement,
	state: BasicTasksState,
	host: SimHost,
): boolean {
	if (!act.startsWith('bt-')) return false;

	switch (act) {
		// 1. WAKE_UP
		case 'bt-wakeup-client':
			if (host.isTaskRunning) return true;
			state.wakeup.clientType = val as WakeUpClientType;
			break;
		case 'bt-wakeup-launch':
			state.wakeup.startGameEnabled = !state.wakeup.startGameEnabled;
			break;

		// 2. RECRUITING
		case 'bt-recruit-tab':
			state.recruit.subTab = val === '1' ? 1 : 0;
			break;
		case 'bt-recruit-expedited':
			state.recruit.useExpedited = !state.recruit.useExpedited;
			break;
		case 'bt-recruit-extra-strategy':
			state.recruit.extraTagsStrategy = val as '0' | '1' | '2';
			break;
		case 'bt-recruit-lv3-tag':
			toggleInList(state.recruit.autoRecruitFirstList, val);
			break;
		case 'bt-recruit-refresh-lv3':
			state.recruit.refreshLevel3 = !state.recruit.refreshLevel3;
			break;
		case 'bt-recruit-force-refresh':
			if (!state.recruit.refreshLevel3) return true;
			state.recruit.forceRefresh = !state.recruit.forceRefresh;
			break;
		case 'bt-recruit-preserve-toggle':
			state.recruit.preserveTagEnabled = !state.recruit.preserveTagEnabled;
			break;
		case 'bt-recruit-preserve-tag':
			toggleInList(state.recruit.preserveTagList, val);
			break;
		case 'bt-recruit-choose-lv3':
			state.recruit.chooseLevel3 = !state.recruit.chooseLevel3;
			break;
		case 'bt-recruit-lv3-reserve':
			if (!state.recruit.chooseLevel3) return true;
			state.recruit.level3PermitReserveEnabled = !state.recruit.level3PermitReserveEnabled;
			break;
		case 'bt-recruit-choose-lv4':
			state.recruit.chooseLevel4 = !state.recruit.chooseLevel4;
			break;
		case 'bt-recruit-choose-lv5':
			state.recruit.chooseLevel5 = !state.recruit.chooseLevel5;
			break;

		// 3. BASE
		case 'bt-base-tab':
			state.base.subTab = val === '1' ? 1 : 0;
			break;
		case 'bt-base-mode':
			state.base.mode = val as InfrastMode;
			break;
		case 'bt-base-preset':
			state.base.defaultInfrast = val;
			state.base.selectedPlanIndex = -1;
			if (val === 'user_defined') {
				host.showToast(
					'请在后台模式下导入自定义配置文件',
					'Please import custom configuration files in background mode.',
				);
			}
			break;
		case 'bt-base-plan':
			state.base.selectedPlanIndex = parseInt(val, 10);
			break;
		case 'bt-base-drone':
			state.base.usesOfDrones = val;
			break;
		case 'bt-base-fac-toggle': {
			const fac = state.base.facilities.find((f) => f.key === val);
			if (fac) fac.enabled = !fac.enabled;
			break;
		}
		case 'bt-base-fac-move': {
			const idx = state.base.facilities.findIndex((f) => f.key === val);
			swapReorder(state.base.facilities, idx);
			break;
		}
		case 'bt-base-fac-all':
			state.base.facilities.forEach((f) => {
				f.enabled = true;
			});
			break;
		case 'bt-base-fac-clear':
			state.base.facilities.forEach((f) => {
				f.enabled = false;
			});
			break;
		case 'bt-base-dorm-trust':
			state.base.dormTrustEnabled = !state.base.dormTrustEnabled;
			break;
		case 'bt-base-dorm-filter':
			state.base.dormFilterNotStationedEnabled = !state.base.dormFilterNotStationedEnabled;
			break;
		case 'bt-base-originium':
			state.base.originiumShardAutoReplenishment = !state.base.originiumShardAutoReplenishment;
			break;
		case 'bt-base-msg-board':
			state.base.receptionMessageBoard = !state.base.receptionMessageBoard;
			break;
		case 'bt-base-clue-exchange':
			state.base.receptionClueExchange = !state.base.receptionClueExchange;
			break;
		case 'bt-base-send-clue':
			state.base.receptionSendClue = !state.base.receptionSendClue;
			break;
		case 'bt-base-continue-train':
			state.base.continueTraining = !state.base.continueTraining;
			break;
		case 'bt-base-fia-toggle':
			state.base.fiammettaRecoveryEnabled = !state.base.fiammettaRecoveryEnabled;
			break;
		case 'bt-base-fia-target': {
			const targets = state.base.fiammettaTargets;
			const idx = targets.indexOf(val);
			if (idx >= 0) {
				if (targets.length > 1) targets.splice(idx, 1);
			} else {
				if (targets.length >= 3) targets.shift();
				targets.push(val);
			}
			break;
		}
		case 'bt-base-team-pinus':
			state.base.usePinusSylvestris = !state.base.usePinusSylvestris;
			break;
		case 'bt-base-team-perception':
			state.base.usePerceptionInformation = !state.base.usePerceptionInformation;
			break;
		case 'bt-base-team-worldly':
			state.base.useWorldlyPlight = !state.base.useWorldlyPlight;
			break;
		case 'bt-base-team-abyssal':
			state.base.useAbyssalHunter = !state.base.useAbyssalHunter;
			break;
		case 'bt-base-weekly-toggle':
			state.base.useWeeklySchedule = !state.base.useWeeklySchedule;
			break;
		case 'bt-base-weekly-day':
			toggleInList(state.base.weeklyDays, val);
			break;

		// 4. COMBAT
		case 'bt-combat-tab':
			state.combat.subTab = val === '1' ? 1 : 0;
			break;
		case 'bt-combat-today-tips':
			state.combat.todayTipsExpanded = !state.combat.todayTipsExpanded;
			break;
		case 'bt-combat-medicine':
			state.combat.useMedicine = !state.combat.useMedicine;
			break;
		case 'bt-combat-limit-times':
			state.combat.hasTimesLimited = !state.combat.hasTimesLimited;
			break;
		case 'bt-combat-drops-toggle':
			state.combat.isSpecifiedDrops = !state.combat.isSpecifiedDrops;
			if (!state.combat.isSpecifiedDrops) {
				state.combat.dropsItemId = '';
				state.combat.dropsMatExpanded = false;
				state.combat.dropsQuantity = 5;
				state.combat.isInventoryTarget = false;
			}
			break;
		case 'bt-combat-drops-expand':
			state.combat.dropsMatExpanded = !state.combat.dropsMatExpanded;
			break;
		case 'bt-combat-drop-mat':
			state.combat.dropsItemId = val;
			state.combat.dropsMatExpanded = false;
			break;
		case 'bt-combat-drop-mode':
			state.combat.isInventoryTarget = val === 'inv';
			break;
		case 'bt-combat-series':
			state.combat.series = parseInt(val, 10);
			break;
		case 'bt-combat-stage-expand': {
			const idx = parseInt(val, 10) || 0;
			state.combat.expandedStageSlots[idx] = !state.combat.expandedStageSlots[idx];
			break;
		}
		case 'bt-combat-stage-pick': {
			const sep = val.indexOf(':');
			const idx = sep >= 0 ? parseInt(val.slice(0, sep), 10) || 0 : 0;
			const code = sep >= 0 ? val.slice(sep + 1) : val;
			if (idx === 0) state.combat.stage1 = code;
			else if (idx - 1 < state.combat.alternateStages.length) state.combat.alternateStages[idx - 1] = code;
			state.combat.expandedStageSlots[idx] = false;
			break;
		}
		case 'bt-combat-stage-add':
			state.combat.alternateStages.push('1-7');
			break;
		case 'bt-combat-stage-rm': {
			const idx = parseInt(val, 10);
			if (idx >= 1 && idx - 1 < state.combat.alternateStages.length) {
				state.combat.alternateStages.splice(idx - 1, 1);
				state.combat.expandedStageSlots = {};
			}
			break;
		}
		case 'bt-combat-stage-move': {
			const slots = [state.combat.stage1, ...state.combat.alternateStages];
			const idx = parseInt(val, 10) || 0;
			swapReorder(slots, idx);
			state.combat.stage1 = slots[0] ?? '';
			state.combat.alternateStages = slots.slice(1);
			break;
		}
		case 'bt-combat-custom-anni':
			state.combat.useCustomAnnihilation = !state.combat.useCustomAnnihilation;
			break;
		case 'bt-combat-anni-stage':
			state.combat.annihilationStage = val;
			break;
		case 'bt-combat-grandet':
			state.combat.isDrGrandet = !state.combat.isDrGrandet;
			break;
		case 'bt-combat-custom-code':
			state.combat.customStageCode = !state.combat.customStageCode;
			break;
		case 'bt-combat-use-alt':
			state.combat.useAlternateStage = !state.combat.useAlternateStage;
			if (state.combat.useAlternateStage) {
				state.combat.hideUnavailableStage = false;
				state.combat.stageResetMode = 'IGNORE';
			}
			break;
		case 'bt-combat-exp-med':
			state.combat.useExpiringMedicine = !state.combat.useExpiringMedicine;
			break;
		case 'bt-combat-exp-activity':
			state.combat.useExpireMedicineForActivity = !state.combat.useExpireMedicineForActivity;
			break;
		case 'bt-combat-hide-unavail':
			state.combat.hideUnavailableStage = !state.combat.hideUnavailableStage;
			if (state.combat.hideUnavailableStage) {
				state.combat.useAlternateStage = false;
				state.combat.stageResetMode = 'CURRENT';
			}
			break;
		case 'bt-combat-reset-mode':
			state.combat.stageResetMode = val as StageResetMode;
			break;
		case 'bt-combat-hide-series':
			state.combat.hideSeries = !state.combat.hideSeries;
			break;
		case 'bt-combat-weekly-toggle':
			state.combat.useWeeklySchedule = !state.combat.useWeeklySchedule;
			break;
		case 'bt-combat-weekly-day':
			toggleInList(state.combat.weeklyDays, val);
			break;

		// 5. MALL
		case 'bt-mall-tab':
			state.mall.subTab = val === '1' ? 1 : 0;
			break;
		case 'bt-mall-visit':
			state.mall.visitFriends = !state.mall.visitFriends;
			break;
		case 'bt-mall-visit-once':
			state.mall.visitFriendsOnceADay = !state.mall.visitFriendsOnceADay;
			break;
		case 'bt-mall-shopping':
			state.mall.shopping = !state.mall.shopping;
			if (!state.mall.shopping) {
				state.mall.showAddPriority = false;
				state.mall.showAddBlacklist = false;
			}
			break;
		case 'bt-mall-cf':
			state.mall.creditFight = !state.mall.creditFight;
			break;
		case 'bt-mall-cf-once':
			state.mall.creditFightOnceADay = !state.mall.creditFightOnceADay;
			break;
		case 'bt-mall-formation':
			state.mall.creditFightFormation = parseInt(val, 10) || 0;
			break;
		case 'bt-mall-prio-move': {
			if (!state.mall.shopping) return true;
			swapReorder(state.mall.buyFirst, parseInt(val, 10));
			break;
		}
		case 'bt-mall-prio-del': {
			if (!state.mall.shopping) return true;
			const idx = parseInt(val, 10);
			if (idx >= 0 && idx < state.mall.buyFirst.length) state.mall.buyFirst.splice(idx, 1);
			break;
		}
		case 'bt-mall-prio-panel-toggle':
			if (!state.mall.shopping) return true;
			state.mall.showAddPriority = !state.mall.showAddPriority;
			break;
		case 'bt-mall-prio-cancel':
			state.mall.showAddPriority = false;
			state.mall.priorityInput = '';
			break;
		case 'bt-mall-prio-add': {
			const trimmed = state.mall.priorityInput.trim();
			if (!trimmed) return true;
			if (!state.mall.buyFirst.includes(trimmed)) {
				state.mall.buyFirst.push(trimmed);
			}
			state.mall.priorityInput = '';
			state.mall.showAddPriority = false;
			break;
		}
		case 'bt-mall-black-del': {
			if (!state.mall.shopping) return true;
			const idx = parseInt(val, 10);
			if (idx >= 0 && idx < state.mall.blacklist.length) state.mall.blacklist.splice(idx, 1);
			break;
		}
		case 'bt-mall-black-panel-toggle':
			if (!state.mall.shopping) return true;
			state.mall.showAddBlacklist = !state.mall.showAddBlacklist;
			break;
		case 'bt-mall-black-cancel':
			state.mall.showAddBlacklist = false;
			state.mall.blacklistInput = '';
			break;
		case 'bt-mall-black-add': {
			const trimmed = state.mall.blacklistInput.trim();
			if (!trimmed) return true;
			if (!state.mall.blacklist.includes(trimmed)) {
				state.mall.blacklist.push(trimmed);
			}
			state.mall.blacklistInput = '';
			state.mall.showAddBlacklist = false;
			break;
		}
		case 'bt-mall-force-full':
			if (!state.mall.shopping) return true;
			state.mall.forceShoppingIfCreditFull = !state.mall.forceShoppingIfCreditFull;
			break;
		case 'bt-mall-only-discount':
			if (!state.mall.shopping) return true;
			state.mall.onlyBuyDiscount = !state.mall.onlyBuyDiscount;
			break;
		case 'bt-mall-reserve-credit':
			if (!state.mall.shopping) return true;
			state.mall.reserveMaxCredit = !state.mall.reserveMaxCredit;
			break;

		// 6. MISSION
		case 'bt-mission-award':
			state.mission.award = !state.mission.award;
			break;
		case 'bt-mission-mail':
			state.mission.mail = !state.mission.mail;
			break;
		case 'bt-mission-freegacha':
			state.mission.freeGacha = !state.mission.freeGacha;
			break;
		case 'bt-mission-orundum':
			state.mission.orundum = !state.mission.orundum;
			break;
		case 'bt-mission-mining':
			state.mission.mining = !state.mission.mining;
			break;
		case 'bt-mission-special':
			state.mission.specialAccess = !state.mission.specialAccess;
			break;
		case 'bt-mission-signin':
			state.mission.signInEvent = !state.mission.signInEvent;
			break;

		// 7. USER_DATA_UPDATE
		case 'bt-userdata-oper':
			state.userData.updateOperBox = !state.userData.updateOperBox;
			break;
		case 'bt-userdata-depot':
			state.userData.updateDepot = !state.userData.updateDepot;
			break;
		case 'bt-userdata-interval':
			state.userData.triggerInterval = val as UserDataInterval;
			break;

		default:
			return false;
	}

	host.requestRender();
	return true;
}

// ============================================================================
// Input & Slider Handler (all data-input-act prefixed with "bti-")
// Updates state and performs targeted in-place DOM updates without losing focus
// ============================================================================

function clampInt(raw: string, min: number, max: number, fallback: number): number {
	const parsed = parseInt(raw.replace(/[^\d-]/g, ''), 10);
	if (Number.isNaN(parsed)) return fallback;
	return Math.max(min, Math.min(max, parsed));
}

function normalizeRecruitTime(hour: number, min: number): { hour: number; min: number } {
	let total = hour * 60 + min;
	if (total < 60) total = 540;
	else if (total > 540) total = 60;
	return {
		hour: Math.max(1, Math.min(9, Math.floor(total / 60))),
		min: total % 60,
	};
}

export function handleBasicTaskInput(
	inputAct: string,
	value: string,
	el: HTMLInputElement,
	state: BasicTasksState,
	host: SimHost,
): boolean {
	if (!inputAct.startsWith('bti-')) return false;
	const isEn = host.locale === 'en';
	const root = el.closest('.msim-cfg-body');

	switch (inputAct) {
		case 'bti-wakeup-account':
			state.wakeup.accountName = value;
			return true;

		case 'bti-recruit-max-times':
			state.recruit.maxRecruitTimes = clampInt(value, 0, 999999, 0);
			return true;

		case 'bti-rec-lv3-h': {
			const h = clampInt(value, 1, 9, state.recruit.chooseLevel3Hour);
			const norm = normalizeRecruitTime(h, state.recruit.chooseLevel3Min);
			state.recruit.chooseLevel3Hour = norm.hour;
			state.recruit.chooseLevel3Min = norm.min;
			return true;
		}
		case 'bti-rec-lv3-m': {
			const m = clampInt(value, 0, 50, state.recruit.chooseLevel3Min);
			const norm = normalizeRecruitTime(state.recruit.chooseLevel3Hour, m);
			state.recruit.chooseLevel3Hour = norm.hour;
			state.recruit.chooseLevel3Min = norm.min;
			return true;
		}
		case 'bti-rec-lv3-reserve':
			state.recruit.level3PermitReserve = clampInt(value, 1, 999, 8);
			return true;

		case 'bti-rec-lv4-h': {
			const h = clampInt(value, 1, 9, state.recruit.chooseLevel4Hour);
			const norm = normalizeRecruitTime(h, state.recruit.chooseLevel4Min);
			state.recruit.chooseLevel4Hour = norm.hour;
			state.recruit.chooseLevel4Min = norm.min;
			return true;
		}
		case 'bti-rec-lv4-m': {
			const m = clampInt(value, 0, 50, state.recruit.chooseLevel4Min);
			const norm = normalizeRecruitTime(state.recruit.chooseLevel4Hour, m);
			state.recruit.chooseLevel4Hour = norm.hour;
			state.recruit.chooseLevel4Min = norm.min;
			return true;
		}

		case 'bti-rec-lv5-h':
		case 'bti-rec-lv5-m':
			return true;

		case 'bti-dorm-slider': {
			state.base.dormThreshold = clampInt(value, 0, 100, 30);
			updateM3SliderVisual(el);
			const pctEl = root?.querySelector<HTMLElement>('[data-dorm-pct]');
			if (pctEl) pctEl.textContent = `${state.base.dormThreshold}%`;
			return true;
		}

		case 'bti-combat-med-num':
			state.combat.medicineNumber = clampInt(value, 0, 999, 0);
			return true;

		case 'bti-combat-max-times': {
			state.combat.maxTimes = clampInt(value, 0, 999, 0);
			const warnEl = root?.querySelector<HTMLElement>('[data-series-warn]');
			if (warnEl) {
				const show = state.combat.series > 0 && state.combat.maxTimes % state.combat.series !== 0;
				warnEl.style.display = show ? '' : 'none';
				if (show) {
					warnEl.textContent = isEn
						? `Battle count ${state.combat.maxTimes} is not divisible by proxy multiplier ${state.combat.series}, so sanity may not be fully consumed`
						: `战斗次数 ${state.combat.maxTimes} 无法被代理倍率 ${state.combat.series} 整除，可能无法完全消耗理智`;
				}
			}
			return true;
		}

		case 'bti-combat-drop-qty':
			state.combat.dropsQuantity = clampInt(value, 1, 1145141919, 1);
			return true;

		case 'bti-combat-stage': {
			const fieldId = el.dataset.fieldId ?? '';
			const slotIdx = parseInt(fieldId.replace('combat-stage-in-', ''), 10) || 0;
			if (slotIdx === 0) state.combat.stage1 = value;
			else if (slotIdx - 1 < state.combat.alternateStages.length) {
				state.combat.alternateStages[slotIdx - 1] = value;
			}

			const aliasInfo = resolveStageAlias(value);
			const aliasEl = root?.querySelector<HTMLElement>(`[data-stage-alias="${slotIdx}"]`);
			if (aliasEl) {
				aliasEl.style.display = aliasInfo.convertedFromAlias ? '' : 'none';
				aliasEl.textContent = aliasInfo.convertedFromAlias
					? isEn
						? `Will convert to: ${aliasInfo.resolved}`
						: `将转换为: ${aliasInfo.resolved}`
					: '';
			}

			const execState = computeCombatExecution(state.combat, isEn);
			const badgeWrap = root?.querySelector<HTMLElement>('[data-exec-badge]');
			if (badgeWrap) badgeWrap.innerHTML = renderStageBadge(execState.executingDisplay);
			const warnWrap = root?.querySelector<HTMLElement>('[data-exec-warn]');
			if (warnWrap) {
				warnWrap.style.display = execState.warning ? '' : 'none';
				warnWrap.textContent = execState.warning ? `· ${execState.warning}` : '';
			}
			return true;
		}

		case 'bti-combat-exp-days':
			state.combat.medicineExpireDays = clampInt(value, 1, 30, 2);
			return true;

		case 'bti-mall-prio-input': {
			state.mall.priorityInput = value;
			const addBtn = root?.querySelector<HTMLButtonElement>('[data-mall-add-btn="priority"]');
			if (addBtn) addBtn.disabled = value.trim().length === 0;
			return true;
		}

		case 'bti-mall-black-input': {
			state.mall.blacklistInput = value;
			const addBtn = root?.querySelector<HTMLButtonElement>('[data-mall-add-btn="blacklist"]');
			if (addBtn) addBtn.disabled = value.trim().length === 0;
			return true;
		}

		default:
			return false;
	}
}
