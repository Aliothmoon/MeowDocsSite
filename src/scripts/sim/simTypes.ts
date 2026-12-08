// Shared Type Definitions for MaaMeow 1:1 Interactive Compose Simulator

export type SimLocale = 'zh' | 'en';

export interface SimAssets {
	appIcon: string;
	vdBattle: string;
	vdBattle2: string;
	vdPipSquad: string;
	opers: string[];
}

export type TaskTypeEnum =
	| 'WAKE_UP'
	| 'RECRUITING'
	| 'BASE'
	| 'COMBAT'
	| 'MALL'
	| 'MISSION'
	| 'AUTO_ROGUELIKE'
	| 'USER_DATA_UPDATE'
	| 'DEPOT_MAINTAIN'
	| 'SWITCH_THEME'
	| 'OPER_PROGRESS';

export interface TaskChainItem {
	id: string;
	type: TaskTypeEnum;
	nameZh: string;
	nameEn: string;
	customName?: string;
	enabled: boolean;
}

export interface ProfileItem {
	id: string;
	name: string;
	runDurationLimitMinutes: number | null;
}

export interface SimHost {
	readonly locale: SimLocale;
	readonly assets: SimAssets;
	readonly isTaskRunning: boolean;
	readonly clientType: string;
	readonly tips: Record<string, boolean>;
	toggleTip(key: string): void;
	showToast(zh: string, en: string): void;
	startTaskRun(zhToast?: string, enToast?: string): void;
	requestRender(motion?: 'none' | 'page-fwd' | 'page-back' | 'detail'): void;
	setThemeMode(mode: 'system' | 'white' | 'dark' | 'pure'): void;
	getThemeMode(): 'system' | 'white' | 'dark' | 'pure';
	setSeedIdx(idx: number): void;
	getSeedIdx(): number;
	setThemeColorSource(src: 'builtin' | 'system' | 'custom'): void;
	getThemeColorSource(): 'builtin' | 'system' | 'custom';
	setLiveStyle(style: 'island' | 'aosp' | 'plain'): void;
	getLiveStyle(): 'island' | 'aosp' | 'plain';
	setLocaleOverride(loc: SimLocale | null): void;
	openCopilotSearch(): void;
	setAutoBattleCode(code: string, titleZh: string, titleEn: string): void;
	spawnPallasCheer(originEl: HTMLElement): void;
	openLogExportSheet(): void;
	setCustomSeedHex(hex: string | null, hsv?: { h: number; s: number; v: number }): void;
	getCustomSeedHsv(): { hex: string; h: number; s: number; v: number };
}
