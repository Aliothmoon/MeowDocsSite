export type SimLocale = 'zh' | 'en';

export interface ThemeSeedPalette {
	id: string;
	seed: string;
	light: {
		primary: string;
		onPrimary: string;
		primaryContainer: string;
		onPrimaryContainer: string;
	};
	dark: {
		primary: string;
		onPrimary: string;
		primaryContainer: string;
		onPrimaryContainer: string;
	};
}

export const THEME_SEEDS: ThemeSeedPalette[] = [
	{
		id: 'blue',
		seed: '#2B6BCA',
		light: { primary: '#2B6BCA', onPrimary: '#FFFFFF', primaryContainer: '#E5ECF5', onPrimaryContainer: '#002453' },
		dark: { primary: '#6D9DE3', onPrimary: '#071E40', primaryContainer: '#224577', onPrimaryContainer: '#D6E8FF' },
	},
	{
		id: 'purple',
		seed: '#6750A4',
		light: { primary: '#6750A4', onPrimary: '#FFFFFF', primaryContainer: '#EADDFF', onPrimaryContainer: '#21005D' },
		dark: { primary: '#D0BCFF', onPrimary: '#381E72', primaryContainer: '#4F378B', onPrimaryContainer: '#EADDFF' },
	},
	{
		id: 'rose',
		seed: '#B4387A',
		light: { primary: '#B4387A', onPrimary: '#FFFFFF', primaryContainer: '#FFD8E8', onPrimaryContainer: '#3D0024' },
		dark: { primary: '#FFAFD2', onPrimary: '#61003F', primaryContainer: '#891D5A', onPrimaryContainer: '#FFD8E8' },
	},
	{
		id: 'red',
		seed: '#D0453A',
		light: { primary: '#C03B31', onPrimary: '#FFFFFF', primaryContainer: '#FFDAD5', onPrimaryContainer: '#410002' },
		dark: { primary: '#FFB4AA', onPrimary: '#690005', primaryContainer: '#93000A', onPrimaryContainer: '#FFDAD5' },
	},
	{
		id: 'orange',
		seed: '#E07A1F',
		light: { primary: '#B85F00', onPrimary: '#FFFFFF', primaryContainer: '#FFDCC1', onPrimaryContainer: '#2E1500' },
		dark: { primary: '#FFB778', onPrimary: '#4C2700', primaryContainer: '#6D3900', onPrimaryContainer: '#FFDCC1' },
	},
	{
		id: 'gold',
		seed: '#C9A227',
		light: { primary: '#8E6F00', onPrimary: '#FFFFFF', primaryContainer: '#FFE084', onPrimaryContainer: '#2C2100' },
		dark: { primary: '#E8C349', onPrimary: '#3C2F00', primaryContainer: '#574500', onPrimaryContainer: '#FFE084' },
	},
	{
		id: 'green',
		seed: '#3B8F4A',
		light: { primary: '#2D7A3C', onPrimary: '#FFFFFF', primaryContainer: '#B7F1BC', onPrimaryContainer: '#002107' },
		dark: { primary: '#9CD4A1', onPrimary: '#003911', primaryContainer: '#105221', onPrimaryContainer: '#B7F1BC' },
	},
	{
		id: 'teal',
		seed: '#14897D',
		light: { primary: '#0E7B70', onPrimary: '#FFFFFF', primaryContainer: '#A8F2E8', onPrimaryContainer: '#00201C' },
		dark: { primary: '#8CD6CC', onPrimary: '#003732', primaryContainer: '#005049', onPrimaryContainer: '#A8F2E8' },
	},
	{
		id: 'cyan',
		seed: '#3F8FC0',
		light: { primary: '#2573A3', onPrimary: '#FFFFFF', primaryContainer: '#CFE5FF', onPrimaryContainer: '#001D33' },
		dark: { primary: '#98CBFF', onPrimary: '#003354', primaryContainer: '#004A77', onPrimaryContainer: '#CFE5FF' },
	},
	{
		id: 'brown',
		seed: '#7A6A5A',
		light: { primary: '#6E5E4F', onPrimary: '#FFFFFF', primaryContainer: '#F7E0CC', onPrimaryContainer: '#27190C' },
		dark: { primary: '#DAC4B1', onPrimary: '#3D2E20', primaryContainer: '#554435', onPrimaryContainer: '#F7E0CC' },
	},
];

export const ICONS = {
	home: '<svg viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>',
	play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
	calendar: '<svg viewBox="0 0 24 24"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/></svg>',
	settings: '<svg viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>',
	check: '<svg viewBox="0 0 24 24"><polyline points="4 12.5 9.5 18 20 6.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
	chevronUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>',
	chevronDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
	chevronRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
	arrowBack: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>',
	list: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z"/></svg>',
	edit: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>',
	moreVert: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>',
	expandDiag: '<svg class="msim-vd-expand-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
	globe: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>',
	infoOutline: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
	swords: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 19 L19 13"/><path d="M14.5 17.5 L3.586 6.586 A2 2 0 0 1 3 5.172 V3 h2.172 a2 2 0 0 1 1.414 0.586 L17.5 14.5"/><path d="M14.828 6.172 l2.586 -2.586 A2 2 0 0 1 18.828 3 H21 v2.172 a2 2 0 0 1 -0.586 1.414 l-2.586 2.586"/><path d="M16 16 l4 4"/><path d="M19 21 l2 -2"/><path d="M5 14 l4 4"/><path d="M5 21 l-2 -2"/><path d="M7.5 16.5 L4 20"/></svg>',
	listTodo: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 5 h8"/><path d="M13 12 h8"/><path d="M13 19 h8"/><path d="M3 17 l2 2 l4 -4"/><path d="M4 4 h4 a1 1 0 0 1 1 1 v4 a1 1 0 0 1 -1 1 H4 a1 1 0 0 1 -1 -1 V5 a1 1 0 0 1 1 -1 z"/></svg>',
	search: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.35" y2="16.35"/></svg>',
	flag: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
	eye: '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>',
	thumbUp: '<svg width="10.5" height="10.5" viewBox="0 0 24 24" fill="currentColor"><path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/></svg>',
	refresh: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>',
	add: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
	close: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
	delete: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
	history: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>',
	lockOpen: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>',
	palette: '<svg class="msim-set-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.68-.75 1.68-1.68 0-.43-.17-.83-.44-1.13-.27-.3-.43-.7-.43-1.13 0-.93.75-1.68 1.68-1.68H16.5c3.03 0 5.5-2.47 5.5-5.5C22 5.98 17.52 2 12 2z"/></svg>',
	bolt: '<svg class="msim-set-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
	bell: '<svg class="msim-set-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
	pip: '<svg class="msim-set-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="2" y="4" width="20" height="16" rx="2"/><rect x="12" y="11" width="7" height="6" rx="1" fill="currentColor"/></svg>',
	update: '<svg class="msim-set-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 12a9 9 0 1 1-3-6.7"/><polyline points="21 3 21 9 15 9"/><path d="M12 7v5l3 2"/></svg>',
	cloud: '<svg class="msim-set-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>',
};

export interface TaskNodeSpec {
	id: string;
	zh: string;
	en: string;
	defaultChecked: boolean;
}

export const DEFAULT_TASKS: TaskNodeSpec[] = [
	{ id: 'wakeup', zh: '开始唤醒', en: 'Login', defaultChecked: true },
	{ id: 'recruit', zh: '自动公招', en: 'Recruit', defaultChecked: false },
	{ id: 'base', zh: '基建换班', en: 'Base', defaultChecked: false },
	{ id: 'combat', zh: '理智作战', en: 'Combat', defaultChecked: false },
	{ id: 'mall', zh: '信用收支', en: 'Credit', defaultChecked: false },
	{ id: 'award', zh: '领取奖励', en: 'Rewards', defaultChecked: false },
	{ id: 'roguelike', zh: '自动肉鸽', en: 'Auto I.S.', defaultChecked: true },
	{ id: 'userdata', zh: '更新数据', en: 'Update data', defaultChecked: false },
	{ id: 'depot', zh: '库存保持', en: 'Depot', defaultChecked: false },
];

export interface RoguelikeThemeSpec {
	id: string;
	zh: string;
	en: string;
	maxDiff: number;
	strategies: Array<{ id: string; zh: string; en: string; descZh: string; descEn: string }>;
}

const BASE_STRATEGIES = [
	{
		id: 'exp',
		zh: '刷等级',
		en: 'Gain XP',
		descZh: '刷等级，尽可能稳定地打更多层数',
		descEn: 'Gain Experience Points, clear as many nodes as possible',
	},
	{
		id: 'invest',
		zh: '刷源石锭',
		en: 'Invest Ingots',
		descZh: '刷源石锭，投资完成后自动退出',
		descEn: 'Invests ingots, exits automatically after investment completes',
	},
	{
		id: 'start',
		zh: '刷开局',
		en: 'Collectible Start',
		descZh: '刷开局，刷取热水壶或精二干员开局',
		descEn: 'Grind to obtain Hot Water Kettle or an Elite 2 starting operator',
	},
	{
		id: 'squad',
		zh: '月度小队',
		en: 'Monthly Squad',
		descZh: '刷月度小队，按小队任务提前结束探索',
		descEn: 'Grind Monthly Squad, end runs early per squad task',
	},
];

export const ROGUELIKE_THEMES: RoguelikeThemeSpec[] = [
	{ id: 'Phantom', zh: '傀影', en: 'Phantom', maxDiff: 15, strategies: BASE_STRATEGIES },
	{ id: 'Mizuki', zh: '水月', en: 'Mizuki', maxDiff: 18, strategies: BASE_STRATEGIES },
	{ id: 'Sami', zh: '萨米', en: 'Sami', maxDiff: 15, strategies: BASE_STRATEGIES },
	{ id: 'Sarkaz', zh: '萨卡兹', en: 'Sarkaz', maxDiff: 18, strategies: BASE_STRATEGIES },
	{ id: 'JieGarden', zh: '界园', en: "Sui's Garden", maxDiff: 18, strategies: BASE_STRATEGIES },
	{
		id: 'BlackFlow',
		zh: '黑流树海',
		en: 'BlackFlow',
		maxDiff: 16,
		strategies: [
			{
				id: 'exp',
				zh: '刷等级',
				en: 'Gain XP',
				descZh: '刷等级，尽可能稳定地打更多层数',
				descEn: 'Gain Experience Points, clear as many nodes as possible',
			},
			{
				id: 'invest',
				zh: '刷源石锭',
				en: 'Invest Ingots',
				descZh: '刷源石锭，投资完成后自动退出',
				descEn: 'Invests ingots, exits automatically after investment completes',
			},
			{
				id: 'start',
				zh: '刷开局',
				en: 'Start Rewards',
				descZh: '刷开局，刷到目标后退出并保留这一局',
				descEn: 'Farm starting rewards, exit and keep the run once a target is met',
			},
		],
	},
];

export interface CopilotItemSpec {
	id: string;
	stage: string;
	titleZh: string;
	titleEn: string;
	opers: number[]; // 1..4 avatar indices
	groupZh?: string;
	groupEn?: string;
	authorZh: string;
	authorEn: string;
	viewsZh: string;
	viewsEn: string;
	likesZh: string;
	likesEn: string;
	hotScore: number;
	timeOrder: number;
}

export const COPILOT_ITEMS: CopilotItemSpec[] = [
	{
		id: '74501',
		stage: 'DS-TR-1',
		titleZh: 'DS-TR-1',
		titleEn: 'DS-TR-1 Tutorial Auto',
		opers: [],
		authorZh: '萨拉托加',
		authorEn: 'Saratoga',
		viewsZh: '4万',
		viewsEn: '40K',
		likesZh: '1.8万',
		likesEn: '18K',
		hotScore: 100,
		timeOrder: 7,
	},
	{
		id: '74512',
		stage: 'DS-8',
		titleZh: '星星不愿入睡 - DS-8 - 奇妙夜 挂机速刷',
		titleEn: 'DS-8 - Wonder Night AFK Fast Clear',
		opers: [1, 2, 3],
		groupZh: '奶盾',
		groupEn: 'Heal Def',
		authorZh: '萨拉托加',
		authorEn: 'Saratoga',
		viewsZh: '3.9万',
		viewsEn: '39K',
		likesZh: '1.2万',
		likesEn: '12K',
		hotScore: 96,
		timeOrder: 6,
	},
	{
		id: '74508',
		stage: 'DS-4',
		titleZh: '星星不愿入睡 - DS-4 - 忘忧乡 摆完挂机',
		titleEn: 'DS-4 - Neverland Easy AFK',
		opers: [1, 2, 3, 4],
		groupZh: '奶盾',
		groupEn: 'Heal Def',
		authorZh: '萨拉托加',
		authorEn: 'Saratoga',
		viewsZh: '2.7万',
		viewsEn: '27K',
		likesZh: '1.5万',
		likesEn: '15K',
		hotScore: 94,
		timeOrder: 5,
	},
	{
		id: '74506',
		stage: 'DS-3',
		titleZh: '星星不愿入睡 - DS-3 - 兔子洞 稳定代理',
		titleEn: 'DS-3 - Rabbit Hole Stable Auto',
		opers: [1, 2, 3, 4],
		groupZh: '奶盾',
		groupEn: 'Heal Def',
		authorZh: '萨拉托加',
		authorEn: 'Saratoga',
		viewsZh: '2.6万',
		viewsEn: '26K',
		likesZh: '1.5万',
		likesEn: '15K',
		hotScore: 92,
		timeOrder: 4,
	},
	{
		id: '74510',
		stage: 'DS-6',
		titleZh: '星星不愿入睡 - DS-6 - 旧回忆 低配高信赖',
		titleEn: 'DS-6 - Old Memories High Trust',
		opers: [1, 2, 3, 4],
		groupZh: '奶盾',
		groupEn: 'Heal Def',
		authorZh: '萨拉托加',
		authorEn: 'Saratoga',
		viewsZh: '2.8万',
		viewsEn: '28K',
		likesZh: '1.4万',
		likesEn: '14K',
		hotScore: 90,
		timeOrder: 3,
	},
	{
		id: '74509',
		stage: 'DS-5',
		titleZh: '星星不愿入睡 - DS-5 - 告别日 一键挂机',
		titleEn: 'DS-5 - Farewell Day Hands-Free',
		opers: [1, 2, 3, 4],
		groupZh: '奶盾',
		groupEn: 'Heal Def',
		authorZh: '萨拉托加',
		authorEn: 'Saratoga',
		viewsZh: '2.6万',
		viewsEn: '26K',
		likesZh: '1.4万',
		likesEn: '14K',
		hotScore: 88,
		timeOrder: 2,
	},
	{
		id: '74511',
		stage: 'DS-7',
		titleZh: '星星不愿入睡 - DS-7 - 冒险记 全自动',
		titleEn: 'DS-7 - Adventure Notes Full Auto',
		opers: [1, 2, 3, 4],
		groupZh: '奶盾',
		groupEn: 'Heal Def',
		authorZh: '萨拉托加',
		authorEn: 'Saratoga',
		viewsZh: '2.7万',
		viewsEn: '27K',
		likesZh: '1.4万',
		likesEn: '14K',
		hotScore: 86,
		timeOrder: 1,
	},
];

export const ISLAND_STEPS = {
	zh: [
		{ short: '第 1 层｜行动力 4→3｜', full: '1/2 · 第 1 层｜行动力 4→3｜移动至 作战｜安全余量 1', pct: 68 },
		{ short: '第 2 层｜不期而遇｜', full: '1/2 · 第 2 层｜行动力 3→2｜选择 希望+2｜安全余量 2', pct: 76 },
		{ short: '第 3 层｜险路恶敌｜', full: '1/2 · 第 3 层｜领袖作战完成｜获取藏品 热水壶', pct: 88 },
		{ short: '全部任务完成', full: '2/2 · 任务已全部完成！(12m 34s) 理智: 5/135', pct: 100 },
	],
	en: [
		{ short: 'Floor 1 | AP 4→3 |', full: '1/2 · Floor 1 | AP 4→3 | Move to Combat | Margin 1', pct: 68 },
		{ short: 'Floor 2 | Encounter |', full: '1/2 · Floor 2 | AP 3→2 | Pick Hope +2 | Margin 2', pct: 76 },
		{ short: 'Floor 3 | Boss Clear |', full: '1/2 · Floor 3 | Boss cleared | Got Hot Water Kettle', pct: 88 },
		{ short: 'All Tasks Completed', full: '2/2 · All tasks completed! (12m 34s) Sanity: 5/135', pct: 100 },
	],
};
