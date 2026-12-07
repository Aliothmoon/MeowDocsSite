import {
	ICONS,
	ISLAND_STEPS,
	THEME_SEEDS,
} from './maaPhoneData';
import { SIM_ICONS } from './sim/simIcons';
import { escapeHtml } from './sim/simPrimitives';
import {
	createDefaultBasicTasksState,
	handleBasicTaskAction,
	handleBasicTaskInput,
	renderBasicTaskPanel,
	type BasicTaskType,
	type BasicTasksState,
} from './sim/simTasksBasic';
import {
	createDefaultRogueOptState,
	handleRogueOptAction,
	handleRogueOptInput,
	renderRogueOrOptionalPanel,
	type RightPaneMode,
	type RogueOptState,
} from './sim/simTasksRogueOpt';
import {
	appendSimLog,
	createDefaultOtherPanelsState,
	handleOtherPanelsAction,
	handleOtherPanelsInput,
	isBottomActionBarHidden,
	isGachaSplitBottomBar,
	renderAutoBattlePanel,
	renderLogPanel,
	renderSettingsPanel,
	renderToolboxPanel,
	triggerToolboxTaskStart,
	type OtherPanelsState,
} from './sim/simOtherPanels';
import type { SimAssets, SimHost, SimLocale, TaskChainItem } from './sim/simTypes';

export type SimPreset = 'tasks' | 'copilot-search' | 'schedule-edit' | 'desktop' | 'home';

type MotionKind =
	| 'none'
	| 'viewport-to-desktop'
	| 'viewport-launch-app'
	| 'page-fwd'
	| 'page-back'
	| 'panel-fwd'
	| 'panel-back'
	| 'panel-sheet-in'
	| 'panel-sheet-out'
	| 'detail';

const NAV_ORDER: Array<'home' | 'tasks' | 'schedule' | 'settings'> = ['home', 'tasks', 'schedule', 'settings'];
const SUBTAB_ORDER: Array<'tasks' | 'autobattle' | 'tools' | 'log'> = ['tasks', 'autobattle', 'tools', 'log'];
const PRESET_ORDER: SimPreset[] = ['home', 'tasks', 'copilot-search', 'schedule-edit', 'desktop'];

const BASIC_TASK_SET = new Set<string>([
	'WAKE_UP',
	'RECRUITING',
	'BASE',
	'COMBAT',
	'MALL',
	'MISSION',
	'USER_DATA_UPDATE',
]);

interface ScheduleItem {
	id: string;
	name: string;
	type: 'fixed' | 'interval';
	days: number[];
	times: string[];
	intervalDays: number;
	intervalHours: number;
	profile: string;
	enabled: boolean;
	forceStart: boolean;
	silentStart: boolean;
	screenSaver: boolean;
	hwScreenOff: boolean;
	autoSleep: boolean;
	skipIfAwake: boolean;
	closeGame: boolean;
	exitApp: boolean;
}

interface InternalAssets extends SimAssets {
	mirrorHref: string;
}

interface SimState {
	locale: SimLocale;
	localeOverride: SimLocale | null;
	view: 'app' | 'desktop';
	bottomTab: 'home' | 'tasks' | 'schedule' | 'settings';
	currentPreset: SimPreset;

	themeMode: 'system' | 'white' | 'dark' | 'pure';
	seedIdx: number;
	themeColorSource: 'builtin' | 'system' | 'custom';
	liveStyle: 'island' | 'aosp' | 'plain';

	serviceActive: boolean;
	taskRunning: boolean;
	bgMode: boolean;
	battleFrameIdx: number;
	previewCollapsed: boolean;
	quickOptionsOpen: boolean;
	gameMuted: boolean;
	autoMuteOnStart: boolean;
	autoCloseOnEnd: boolean;
	limitDuration: boolean;
	globalDurationMinutes: number;
	hwPowerOffScreenSaver: boolean;
	showTouchPreview: boolean;

	updateSource: 'github' | 'mirror';
	cdkExpanded: boolean;
	cdkValue: string;
	permExpanded: boolean;
	checkingTarget: 'app' | 'res' | null;

	panelSubTab: 'tasks' | 'autobattle' | 'tools' | 'log';
	profileMode: boolean;
	editTaskMode: boolean;
	addingTaskMode: boolean;
	tasks: TaskChainItem[];
	selectedTaskId: string | null;
	copilotSearchOpen: boolean;

	tips: Record<string, boolean>;
	basicTasks: BasicTasksState;
	rogueOpt: RogueOptState;
	otherPanels: OtherPanelsState;

	scheduleEditingId: string | null;
	schedules: ScheduleItem[];
	draftSchedule: ScheduleItem;
	schedAdvTab: 'trigger' | 'running' | 'finish';
	timePickerOpen: boolean;
	pickerHour: number;
	pickerMin: number;

	islandExpanded: boolean;
	islandStepIdx: number;
	pipX: number;
	pipY: number;
	pipControlsOpen: boolean;
	pipClosed: boolean;

	infoDialog: { title: string; body: string; linkUrl?: string; linkLabel?: string } | null;
	toastMsg: string | null;
}

function hexToRgba(hex: string, alpha: number): string {
	const clean = hex.replace('#', '');
	const num = parseInt(clean, 16);
	const r = (num >> 16) & 255;
	const g = (num >> 8) & 255;
	const b = num & 255;
	return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function createInitialTaskChain(): TaskChainItem[] {
	return [
		{ id: 'wakeup', type: 'WAKE_UP', nameZh: '开始唤醒', nameEn: 'Login', enabled: true },
		{ id: 'recruit', type: 'RECRUITING', nameZh: '自动公招', nameEn: 'Recruit', enabled: false },
		{ id: 'base', type: 'BASE', nameZh: '基建换班', nameEn: 'Base', enabled: false },
		{ id: 'combat', type: 'COMBAT', nameZh: '理智作战', nameEn: 'Combat', enabled: false },
		{ id: 'mall', type: 'MALL', nameZh: '信用收支', nameEn: 'Credit', enabled: false },
		{ id: 'award', type: 'MISSION', nameZh: '领取奖励', nameEn: 'Rewards', enabled: false },
		{ id: 'roguelike', type: 'AUTO_ROGUELIKE', nameZh: '自动肉鸽', nameEn: 'Auto I.S.', enabled: true },
		{ id: 'userdata', type: 'USER_DATA_UPDATE', nameZh: '更新数据', nameEn: 'Update doctor data', enabled: false },
		{ id: 'depot', type: 'DEPOT_MAINTAIN', nameZh: '库存保持', nameEn: 'Depot Maintain', enabled: false },
	];
}

export class MaaPhoneSimulator {
	private screenEl: HTMLElement;
	private viewportEl: HTMLElement;
	private assets: InternalAssets;
	private state: SimState;
	private host: SimHost;
	private toastTimer: number | null = null;
	private scale = 0.8;

	constructor(screenEl: HTMLElement) {
		this.screenEl = screenEl;
		const vp = screenEl.querySelector<HTMLElement>('.msim-viewport');
		if (!vp) throw new Error('Missing .msim-viewport');
		this.viewportEl = vp;

		const locale: SimLocale = screenEl.dataset.locale === 'en' ? 'en' : 'zh';
		const preset = (screenEl.dataset.preset as SimPreset) || 'tasks';

		const vd1 = screenEl.dataset.vdBattle1 || '';
		const vd2 = screenEl.dataset.vdBattle2 || '';
		const vdPip = screenEl.dataset.vdPip || '';
		this.assets = {
			appIcon: screenEl.dataset.appIcon || '',
			vdBattle: vd1,
			vdBattle2: vd2,
			vdPipSquad: vdPip,
			opers: [
				screenEl.dataset.oper1 || '',
				screenEl.dataset.oper2 || '',
				screenEl.dataset.oper3 || '',
				screenEl.dataset.oper4 || '',
			],
			mirrorHref:
				screenEl.dataset.mirrorHref ||
				'https://mirrorchyan.com/zh/projects?rid=MAA&os=android&channel=stable&source=maameow-web',
		};

		const defaultDraft: ScheduleItem = {
			id: 'sched-1',
			name: locale === 'en' ? 'Schedule-1' : '定时任务-1',
			type: 'fixed',
			days: [1, 5, 7],
			times: ['04:00', '16:00'],
			intervalDays: 0,
			intervalHours: 6,
			profile: locale === 'en' ? 'Profile 1' : '配置-1',
			enabled: true,
			forceStart: true,
			silentStart: true,
			screenSaver: true,
			hwScreenOff: false,
			autoSleep: true,
			skipIfAwake: true,
			closeGame: false,
			exitApp: false,
		};

		this.state = {
			locale,
			localeOverride: null,
			view: 'app',
			bottomTab: 'tasks',
			currentPreset: preset,

			themeMode: 'system',
			seedIdx: 0,
			themeColorSource: 'builtin',
			liveStyle: 'island',

			serviceActive: true,
			taskRunning: preset !== 'home',
			bgMode: true,
			battleFrameIdx: 0,
			previewCollapsed: false,
			quickOptionsOpen: false,
			gameMuted: false,
			autoMuteOnStart: false,
			autoCloseOnEnd: false,
			limitDuration: false,
			globalDurationMinutes: 60,
			hwPowerOffScreenSaver: false,
			showTouchPreview: true,

			updateSource: 'github',
			cdkExpanded: false,
			cdkValue: '',
			permExpanded: false,
			checkingTarget: null,

			panelSubTab: 'tasks',
			profileMode: false,
			editTaskMode: false,
			addingTaskMode: false,
			tasks: createInitialTaskChain(),
			selectedTaskId: 'roguelike',
			copilotSearchOpen: false,

			tips: {},
			basicTasks: createDefaultBasicTasksState(),
			rogueOpt: createDefaultRogueOptState('BlackFlow'),
			otherPanels: createDefaultOtherPanelsState(),

			scheduleEditingId: null,
			schedules: [{ ...defaultDraft }],
			draftSchedule: { ...defaultDraft },
			schedAdvTab: 'trigger',
			timePickerOpen: false,
			pickerHour: 8,
			pickerMin: 30,

			islandExpanded: false,
			islandStepIdx: 0,
			pipX: 152,
			pipY: 214,
			pipControlsOpen: false,
			pipClosed: false,

			infoDialog: null,
			toastMsg: null,
		};

		const self = this;
		this.host = {
			get locale(): SimLocale {
				return self.effectiveLocale;
			},
			get assets(): SimAssets {
				return self.assets;
			},
			get isTaskRunning(): boolean {
				return self.state.taskRunning;
			},
			get clientType(): string {
				return self.state.basicTasks.wakeup.clientType;
			},
			get tips(): Record<string, boolean> {
				return self.state.tips;
			},
			toggleTip(key: string): void {
				self.state.tips[key] = !self.state.tips[key];
				self.render('none');
			},
			showToast(zh: string, en: string): void {
				self.showToast(zh, en);
			},
			startTaskRun(zhToast?: string, enToast?: string): void {
				self.state.serviceActive = true;
				self.state.taskRunning = true;
				self.render('none');
				if (zhToast || enToast) {
					self.showToast(zhToast || enToast || '', enToast || zhToast || '');
				}
			},
			requestRender(): void {
				self.render('none');
			},
			setThemeMode(mode: 'system' | 'white' | 'dark' | 'pure'): void {
				self.state.themeMode = mode;
				self.render('none');
			},
			getThemeMode(): 'system' | 'white' | 'dark' | 'pure' {
				return self.state.themeMode;
			},
			setSeedIdx(idx: number): void {
				self.state.seedIdx = Math.max(0, Math.min(THEME_SEEDS.length - 1, idx));
				self.render('none');
			},
			getSeedIdx(): number {
				return self.state.seedIdx;
			},
			setThemeColorSource(src: 'builtin' | 'system' | 'custom'): void {
				self.state.themeColorSource = src;
				if (src === 'builtin') self.state.seedIdx = 0;
				self.render('none');
			},
			getThemeColorSource(): 'builtin' | 'system' | 'custom' {
				return self.state.themeColorSource;
			},
			setLiveStyle(style: 'island' | 'aosp' | 'plain'): void {
				self.state.liveStyle = style;
				self.render('none');
				self.showToast(
					style === 'island' ? '已切换为小米 HyperOS 超级岛' : '运行通知样式已更新',
					style === 'island' ? 'Switched to HyperOS Dynamic Island' : 'Live notification style updated',
				);
			},
			getLiveStyle(): 'island' | 'aosp' | 'plain' {
				return self.state.liveStyle;
			},
			setLocaleOverride(loc: SimLocale | null): void {
				self.state.localeOverride = loc;
				self.render('none');
			},
			openCopilotSearch(): void {
				self.state.copilotSearchOpen = true;
				self.state.previewCollapsed = true;
				self.syncTasksChromeInPlace();
				self.render('panel-sheet-in');
			},
			setAutoBattleCode(code: string, titleZh: string, titleEn: string): void {
				const wasOpen = self.state.copilotSearchOpen;
				self.state.copilotSearchOpen = false;
				if (wasOpen) {
					self.render('panel-sheet-out');
				} else {
					self.render('none');
				}
				if (code && (titleZh || titleEn)) {
					self.showToast(`已载入作业：${titleZh || code}`, `Loaded copilot: ${titleEn || code}`);
				}
			},
		};

		this.applyPreset(preset, false);
		this.setupScaleObserver();
		this.bindEvents();
		this.render('none');
	}

	private get effectiveLocale(): SimLocale {
		return this.state.localeOverride ?? this.state.locale;
	}

	private getCssThemeAttr(): 'system' | 'light' | 'dark' | 'pure-dark' {
		if (this.state.themeMode === 'white') return 'light';
		if (this.state.themeMode === 'pure') return 'pure-dark';
		return this.state.themeMode;
	}

	public applyPreset(preset: SimPreset, shouldRender = true): void {
		const prevView = this.state.view;
		const prevBottom = this.state.bottomTab;
		const prevPreset = this.state.currentPreset;

		this.state.currentPreset = preset;
		this.state.quickOptionsOpen = false;
		this.state.infoDialog = null;
		this.state.timePickerOpen = false;

		if (preset === 'home') {
			this.state.view = 'app';
			this.state.bottomTab = 'home';
			this.state.taskRunning = false;
		} else if (preset === 'tasks') {
			this.state.view = 'app';
			this.state.bottomTab = 'tasks';
			this.state.panelSubTab = 'tasks';
			this.state.copilotSearchOpen = false;
			this.state.previewCollapsed = false;
			const rogueNode = this.state.tasks.find((t) => t.type === 'AUTO_ROGUELIKE');
			this.state.selectedTaskId = rogueNode ? rogueNode.id : (this.state.tasks[0]?.id ?? null);
			this.state.profileMode = false;
			this.state.editTaskMode = false;
			this.state.addingTaskMode = false;
			this.state.taskRunning = true;
			this.state.serviceActive = true;
		} else if (preset === 'copilot-search') {
			this.state.view = 'app';
			this.state.bottomTab = 'tasks';
			this.state.panelSubTab = 'autobattle';
			this.state.copilotSearchOpen = true;
			this.state.previewCollapsed = true;
			this.state.taskRunning = true;
		} else if (preset === 'schedule-edit') {
			this.state.view = 'app';
			this.state.bottomTab = 'schedule';
			this.state.scheduleEditingId = 'new';
			this.state.draftSchedule = {
				...this.state.draftSchedule,
				name: this.effectiveLocale === 'en' ? 'Schedule-1' : '定时任务-1',
				type: 'fixed',
				days: [1, 5, 7],
				times: ['04:00', '16:00'],
				forceStart: true,
				silentStart: true,
			};
			this.state.schedAdvTab = 'trigger';
		} else if (preset === 'desktop') {
			this.state.view = 'desktop';
			this.state.pipClosed = false;
			this.state.pipControlsOpen = false;
			this.state.islandExpanded = false;
		}

		if (!shouldRender) return;

		if (prevView === 'app' && this.state.view === 'desktop') {
			this.render('viewport-to-desktop');
		} else if (prevView === 'desktop' && this.state.view === 'app') {
			this.render('viewport-launch-app');
		} else if (
			prevBottom === 'tasks' &&
			this.state.bottomTab === 'tasks' &&
			this.viewportEl.querySelector('.msim-tasks-shell')
		) {
			this.syncTasksChromeInPlace();
			const fwd = PRESET_ORDER.indexOf(preset) >= PRESET_ORDER.indexOf(prevPreset);
			this.render(fwd ? 'panel-fwd' : 'panel-back');
		} else {
			const fwd = PRESET_ORDER.indexOf(preset) >= PRESET_ORDER.indexOf(prevPreset);
			this.render(fwd ? 'page-fwd' : 'page-back');
		}
	}

	private setupScaleObserver(): void {
		const update = () => {
			const w = this.screenEl.clientWidth;
			if (w > 0) {
				this.scale = w / 395;
				this.viewportEl.style.setProperty('--mm-sim-scale', this.scale.toFixed(5));
			}
		};
		update();
		if (typeof ResizeObserver !== 'undefined') {
			const ro = new ResizeObserver(update);
			ro.observe(this.screenEl);
		}
		if (typeof MutationObserver !== 'undefined') {
			const mo = new MutationObserver(() => this.applyThemeTokens());
			mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
		}
	}

	private isEffectiveLight(): boolean {
		if (this.state.themeMode === 'white') return true;
		if (this.state.themeMode === 'dark' || this.state.themeMode === 'pure') return false;
		return document.documentElement.getAttribute('data-theme') === 'light';
	}

	private applyThemeTokens(): void {
		this.viewportEl.setAttribute('data-sim-theme', this.getCssThemeAttr());
		this.viewportEl.setAttribute('data-view', this.state.view);
		this.viewportEl.setAttribute('data-locale', this.effectiveLocale);

		const seed = THEME_SEEDS[this.state.seedIdx] || THEME_SEEDS[0];
		const pal = this.isEffectiveLight() ? seed.light : seed.dark;
		this.viewportEl.style.setProperty('--m3-primary', pal.primary);
		this.viewportEl.style.setProperty('--m3-on-primary', pal.onPrimary);
		this.viewportEl.style.setProperty('--m3-primary-container', pal.primaryContainer);
		this.viewportEl.style.setProperty('--m3-on-primary-container', pal.onPrimaryContainer);
		this.viewportEl.style.setProperty('--m3-primary-alpha-50', hexToRgba(pal.primary, 0.5));
		this.viewportEl.style.setProperty('--m3-primary-alpha-30', hexToRgba(pal.primary, 0.3));
		this.viewportEl.style.setProperty('--m3-primary-alpha-12', hexToRgba(pal.primary, 0.12));
		this.viewportEl.style.setProperty('--m3-primary-alpha-08', hexToRgba(pal.primary, 0.08));
	}

	private showToast(msgZh: string, msgEn: string): void {
		this.state.toastMsg = this.effectiveLocale === 'en' ? msgEn : msgZh;
		if (this.toastTimer) window.clearTimeout(this.toastTimer);
		this.syncOverlayLayer();
		this.toastTimer = window.setTimeout(() => {
			this.state.toastMsg = null;
			this.syncOverlayLayer();
		}, 1900);
	}

	private bindEvents(): void {
		this.viewportEl.addEventListener('click', (e) => {
			const target = e.target as HTMLElement;

			// Virtual Display game preview touch ripple
			const vdExpanded = target.closest<HTMLElement>('[data-act="vd-touch"]');
			if (vdExpanded) {
				const rect = vdExpanded.getBoundingClientRect();
				const x = rect.width > 0 ? ((e.clientX - rect.left) / rect.width) * vdExpanded.offsetWidth : 180;
				const y = rect.height > 0 ? ((e.clientY - rect.top) / rect.height) * vdExpanded.offsetHeight : 100;
				this.state.battleFrameIdx = (this.state.battleFrameIdx + 1) % 2;
				const nextSrc = this.state.battleFrameIdx === 0 ? this.assets.vdBattle : this.assets.vdBattle2;
				this.viewportEl.querySelectorAll<HTMLImageElement>('.msim-vd-img, .msim-vd-thumb').forEach((img) => {
					img.src = nextSrc;
				});
				if (this.state.showTouchPreview) {
					const rip = document.createElement('span');
					rip.className = 'msim-touch-ripple';
					rip.style.left = `${x}px`;
					rip.style.top = `${y}px`;
					vdExpanded.appendChild(rip);
					window.setTimeout(() => rip.remove(), 540);
				}
				return;
			}

			const btn = target.closest<HTMLElement>('[data-act]');
			if (!btn) {
				if (this.state.quickOptionsOpen && !target.closest('.msim-quick-popup')) {
					this.state.quickOptionsOpen = false;
					this.render('none');
				}
				if (this.state.islandExpanded && !target.closest('.msim-island')) {
					this.state.islandExpanded = false;
					const isl = this.viewportEl.querySelector<HTMLElement>('.msim-island');
					if (isl) isl.setAttribute('data-expanded', 'false');
				}
				return;
			}

			const act = btn.dataset.act || '';
			const val = btn.dataset.val || '';
			this.handleAction(act, val, e, btn);
		});

		this.viewportEl.addEventListener('input', (e) => {
			const input = e.target as HTMLInputElement;
			const inputAct = input.dataset.inputAct;
			if (inputAct) {
				if (inputAct.startsWith('bti-')) {
					handleBasicTaskInput(inputAct, input.value, input, this.state.basicTasks, this.host);
					return;
				}
				if (inputAct.startsWith('roi-')) {
					handleRogueOptInput(
						inputAct,
						input.value,
						input,
						this.state.rogueOpt,
						this.state.tasks,
						this.state.selectedTaskId,
						this.host,
					);
					return;
				}
				if (inputAct.startsWith('opi-')) {
					handleOtherPanelsInput(inputAct, input.value, input, this.state.otherPanels, this.host);
					return;
				}
			}

			const field = input.dataset.field;
			if (!field) return;
			if (field === 'sched-name') {
				this.state.draftSchedule.name = input.value;
			} else if (field === 'sched-int-days') {
				this.state.draftSchedule.intervalDays = Math.max(0, parseInt(input.value || '0', 10) || 0);
			} else if (field === 'sched-int-hours') {
				this.state.draftSchedule.intervalHours = Math.min(23, Math.max(0, parseInt(input.value || '0', 10) || 0));
			} else if (field === 'cdk-input') {
				this.state.cdkValue = input.value;
			}
		});

		// Pointer drag for Floating PiP Window
		this.viewportEl.addEventListener('pointerdown', (e) => {
			const pip = (e.target as HTMLElement).closest<HTMLElement>('.msim-pip');
			if (!pip || (e.target as HTMLElement).closest('[data-act]')) return;

			e.preventDefault();
			pip.setPointerCapture(e.pointerId);
			const screenRect = this.screenEl.getBoundingClientRect();
			const startClientX = e.clientX;
			const startClientY = e.clientY;
			const startX = this.state.pipX;
			const startY = this.state.pipY;
			let moved = false;

			const onMove = (ev: PointerEvent) => {
				const dx = screenRect.width > 0 ? ((ev.clientX - startClientX) / screenRect.width) * 395 : 0;
				const dy = screenRect.height > 0 ? ((ev.clientY - startClientY) / screenRect.height) * 878 : 0;
				if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
				if (moved) {
					this.state.pipX = Math.max(8, Math.min(395 - 230 - 8, startX + dx));
					this.state.pipY = Math.max(46, Math.min(878 - 129 - 96, startY + dy));
					pip.style.left = `${this.state.pipX}px`;
					pip.style.top = `${this.state.pipY}px`;
				}
			};

			const onUp = (ev: PointerEvent) => {
				pip.releasePointerCapture(ev.pointerId);
				pip.removeEventListener('pointermove', onMove);
				pip.removeEventListener('pointerup', onUp);
				pip.removeEventListener('pointercancel', onUp);
				if (!moved) {
					this.state.pipControlsOpen = !this.state.pipControlsOpen;
					pip.setAttribute('data-controls', String(this.state.pipControlsOpen));
				}
			};

			pip.addEventListener('pointermove', onMove);
			pip.addEventListener('pointerup', onUp);
			pip.addEventListener('pointercancel', onUp);
		});
	}

	private handleAction(act: string, val: string, e: MouseEvent, btn: HTMLElement): void {
		const s = this.state;
		const isEn = this.effectiveLocale === 'en';

		if (act === 'toggle-tip') {
			e.stopPropagation();
			this.host.toggleTip(val);
			return;
		}
		if (act.startsWith('bt-')) {
			if (handleBasicTaskAction(act, val, btn, s.basicTasks, this.host)) return;
		}
		if (act.startsWith('ro-')) {
			if (
				handleRogueOptAction(
					act,
					val,
					btn,
					s.rogueOpt,
					s.tasks,
					{
						getSelectedTaskId: () => s.selectedTaskId,
						setSelectedTaskId: (id) => {
							s.selectedTaskId = id;
						},
						setFlags: (f) => {
							if (f.profileMode !== undefined) s.profileMode = f.profileMode;
							if (f.editMode !== undefined) s.editTaskMode = f.editMode;
							if (f.addingTask !== undefined) s.addingTaskMode = f.addingTask;
						},
					},
					this.host,
				)
			) {
				return;
			}
		}
		if (act.startsWith('op-')) {
			if (handleOtherPanelsAction(act, val, btn, s.otherPanels, this.host)) return;
		}

		let motion: MotionKind = 'none';

		switch (act) {
			case 'nav': {
				const nextTab = val as SimState['bottomTab'];
				if (nextTab === s.bottomTab && !(nextTab === 'schedule' && s.scheduleEditingId)) return;
				const prevIdx = NAV_ORDER.indexOf(s.bottomTab);
				const nextIdx = NAV_ORDER.indexOf(nextTab);
				s.bottomTab = nextTab;
				s.quickOptionsOpen = false;
				if (s.bottomTab === 'schedule') s.scheduleEditingId = null;
				if (s.bottomTab === 'settings') s.otherPanels.settings.subPage = null;
				motion = nextIdx >= prevIdx ? 'page-fwd' : 'page-back';
				break;
			}

			// Home Tab
			case 'toggle-bgmode': {
				s.bgMode = !s.bgMode;
				btn.setAttribute('aria-checked', String(s.bgMode));
				const lbl = btn.parentElement?.querySelector('span');
				if (lbl) lbl.textContent = s.bgMode ? (isEn ? 'Background Mode' : '后台模式') : isEn ? 'Foreground Mode' : '前台模式';
				return;
			}
			case 'check-update':
				if (s.checkingTarget) return;
				s.checkingTarget = val as 'app' | 'res';
				this.render('none');
				window.setTimeout(() => {
					s.checkingTarget = null;
					this.render('none');
					this.showToast('当前已是最新版本', 'Already up to date');
				}, 650);
				return;
			case 'set-source':
				s.updateSource = val as 'github' | 'mirror';
				if (s.updateSource === 'mirror') s.cdkExpanded = true;
				break;
			case 'source-info':
				e.stopPropagation();
				if (val === 'github') {
					s.infoDialog = {
						title: isEn ? 'About GitHub' : '关于 GitHub',
						body: isEn
							? 'Download resources from the official GitHub repository. Suitable for users with a stable connection; always serves the latest version.'
							: '从 GitHub 官方仓库下载资源。适合网络环境良好的用户，可直接获取最新版本。',
					};
				} else {
					s.infoDialog = {
						title: isEn ? 'About MirrorChyan' : '关于 Mirror酱',
						body: isEn
							? 'MirrorChyan is a paid third-party high-speed mirror service for open-source projects. Enter your CDK for high-speed updates.'
							: 'Mirror酱是面向开源项目的第三方高速下载分发服务。填写 CDK 后即可走国内高速镜像更新。',
						linkUrl: this.assets.mirrorHref,
						linkLabel: isEn ? 'Get CDK →' : '前往获取 CDK →',
					};
				}
				this.syncOverlayLayer();
				return;
			case 'toggle-cdk':
				s.cdkExpanded = !s.cdkExpanded;
				break;
			case 'toggle-perms':
				s.permExpanded = !s.permExpanded;
				break;
			case 'toggle-service':
				s.serviceActive = !s.serviceActive;
				if (!s.serviceActive) s.taskRunning = false;
				this.showToast(
					s.serviceActive ? '后台虚拟屏服务已就绪' : '已关闭所有后台服务',
					s.serviceActive ? 'Virtual display service ready' : 'All services stopped',
				);
				break;

			// Tasks Tab Chrome & Split Pane
			case 'toggle-preview':
				s.previewCollapsed = !s.previewCollapsed;
				this.syncTasksChromeInPlace();
				return;
			case 'subtab': {
				const nextSub = val as SimState['panelSubTab'];
				if (nextSub === s.panelSubTab && !s.copilotSearchOpen) return;
				const prevIdx = SUBTAB_ORDER.indexOf(s.panelSubTab);
				const nextIdx = SUBTAB_ORDER.indexOf(nextSub);
				s.panelSubTab = nextSub;
				s.copilotSearchOpen = false;
				s.quickOptionsOpen = false;
				this.syncTasksChromeInPlace();
				motion = nextIdx >= prevIdx ? 'panel-fwd' : 'panel-back';
				break;
			}
			case 'toggle-profile-mode':
				s.profileMode = !s.profileMode;
				if (s.profileMode) {
					s.editTaskMode = false;
					s.addingTaskMode = false;
				}
				motion = 'detail';
				break;
			case 'toggle-edit-tasks':
				s.editTaskMode = !s.editTaskMode;
				s.addingTaskMode = false;
				if (s.editTaskMode) s.profileMode = false;
				motion = 'detail';
				break;
			case 'toggle-adding-task':
				s.addingTaskMode = !s.addingTaskMode;
				motion = 'detail';
				break;
			case 'select-task':
				if ((e.target as HTMLElement).closest('[data-act="check-task"]')) return;
				s.profileMode = false;
				s.addingTaskMode = false;
				s.selectedTaskId = val;
				motion = 'detail';
				break;
			case 'check-task': {
				e.stopPropagation();
				const node = s.tasks.find((t) => t.id === val);
				if (node) node.enabled = !node.enabled;
				break;
			}

			// Bottom Action Bar & Quick Options
			case 'toggle-run':
				if (s.panelSubTab === 'log' && !s.taskRunning) return;
				if (!s.taskRunning && s.panelSubTab === 'tools') {
					s.serviceActive = true;
					s.taskRunning = true;
					triggerToolboxTaskStart(s.otherPanels, this.host);
					return;
				}
				s.taskRunning = !s.taskRunning;
				if (s.taskRunning) {
					s.serviceActive = true;
					appendSimLog(s.otherPanels, '一键长草', 'Tasks', '虚拟屏连接成功，开始按队列执行任务', 'Virtual display connected, executing task queue');
					this.showToast('开始执行任务队列', 'Started task execution');
				} else {
					this.showToast('已停止当前任务', 'Task stopped');
				}
				s.quickOptionsOpen = false;
				break;
			case 'gacha-pull': {
				s.serviceActive = true;
				triggerToolboxTaskStart(s.otherPanels, this.host, val === '10' ? 'ten' : 'once');
				return;
			}
			case 'toggle-quick':
				s.quickOptionsOpen = !s.quickOptionsOpen;
				break;
			case 'quick-screenoff':
				s.quickOptionsOpen = false;
				this.showToast('已进入熄屏挂机模式（点击屏幕任意处唤醒）', 'Screen-Off AFK enabled');
				break;
			case 'quick-game-toggle':
				s.taskRunning = !s.taskRunning;
				if (s.taskRunning) s.serviceActive = true;
				s.quickOptionsOpen = false;
				this.showToast(
					s.taskRunning ? '正在虚拟屏内启动明日方舟' : '已关闭虚拟屏内游戏进程',
					s.taskRunning ? 'Launching Arknights on virtual display' : 'Closed Arknights on virtual display',
				);
				break;
			case 'quick-mute':
				s.gameMuted = !s.gameMuted;
				this.showToast(
					s.gameMuted ? '已独立静音后台游戏音频' : '已恢复后台游戏声音',
					s.gameMuted ? 'Game audio muted independently' : 'Game audio restored',
				);
				break;
			case 'quick-shot':
				s.quickOptionsOpen = false;
				this.showToast('已保存虚拟屏截图至相册 MaaMeow', 'Virtual display screenshot saved');
				break;
			case 'quick-bool': {
				const k = val as 'autoMuteOnStart' | 'autoCloseOnEnd' | 'limitDuration' | 'hwPowerOffScreenSaver' | 'showTouchPreview';
				s[k] = !s[k];
				break;
			}
			case 'quick-dur-step':
				s.globalDurationMinutes = Math.max(10, Math.min(1440, s.globalDurationMinutes + (val === '+' ? 10 : -10)));
				break;

			// Schedule Tab
			case 'sched-new':
				s.scheduleEditingId = 'new';
				motion = 'page-fwd';
				break;
			case 'sched-edit': {
				const found = s.schedules.find((x) => x.id === val);
				if (found) {
					s.draftSchedule = { ...found, days: [...found.days], times: [...found.times] };
					s.scheduleEditingId = found.id;
					motion = 'page-fwd';
				}
				break;
			}
			case 'sched-back':
				s.scheduleEditingId = null;
				motion = 'page-back';
				break;
			case 'sched-save': {
				if (s.scheduleEditingId === 'new') {
					const newId = `sched-${Date.now()}`;
					s.schedules.push({ ...s.draftSchedule, id: newId });
				} else {
					const idx = s.schedules.findIndex((x) => x.id === s.scheduleEditingId);
					if (idx >= 0) s.schedules[idx] = { ...s.draftSchedule };
				}
				s.scheduleEditingId = null;
				motion = 'page-back';
				this.showToast('定时策略已保存', 'Schedule saved');
				break;
			}
			case 'sched-toggle-item': {
				e.stopPropagation();
				const item = s.schedules.find((x) => x.id === val);
				if (item) item.enabled = !item.enabled;
				break;
			}
			case 'sched-del-item': {
				e.stopPropagation();
				s.schedules = s.schedules.filter((x) => x.id !== val);
				break;
			}
			case 'sched-type':
				s.draftSchedule.type = val as 'fixed' | 'interval';
				motion = 'detail';
				break;
			case 'sched-day': {
				if (val === 'all') {
					s.draftSchedule.days = s.draftSchedule.days.length === 7 ? [1] : [1, 2, 3, 4, 5, 6, 7];
				} else {
					const dNum = parseInt(val, 10);
					if (s.draftSchedule.days.includes(dNum)) {
						if (s.draftSchedule.days.length > 1) {
							s.draftSchedule.days = s.draftSchedule.days.filter((x) => x !== dNum);
						}
					} else {
						s.draftSchedule.days = [...s.draftSchedule.days, dNum].sort((a, b) => a - b);
					}
				}
				break;
			}
			case 'sched-rm-time':
				if (s.draftSchedule.times.length > 1) {
					s.draftSchedule.times = s.draftSchedule.times.filter((t) => t !== val);
				}
				break;
			case 'sched-open-picker':
				s.timePickerOpen = true;
				this.syncOverlayLayer();
				return;
			case 'picker-step':
				if (val === 'h+') s.pickerHour = (s.pickerHour + 1) % 24;
				if (val === 'h-') s.pickerHour = (s.pickerHour + 23) % 24;
				if (val === 'm+') s.pickerMin = (s.pickerMin + 5) % 60;
				if (val === 'm-') s.pickerMin = (s.pickerMin + 55) % 60;
				this.syncOverlayLayer(true);
				return;
			case 'picker-cancel':
				s.timePickerOpen = false;
				this.syncOverlayLayer();
				return;
			case 'picker-confirm': {
				const formatted = `${String(s.pickerHour).padStart(2, '0')}:${String(s.pickerMin).padStart(2, '0')}`;
				if (!s.draftSchedule.times.includes(formatted)) {
					s.draftSchedule.times = [...s.draftSchedule.times, formatted].sort();
				}
				s.timePickerOpen = false;
				break;
			}
			case 'sched-profile':
				s.draftSchedule.profile = val;
				break;
			case 'sched-adv-tab':
				s.schedAdvTab = val as 'trigger' | 'running' | 'finish';
				motion = 'detail';
				break;
			case 'sched-switch': {
				const k = val as keyof ScheduleItem;
				(s.draftSchedule as unknown as Record<string, boolean>)[k] = !Boolean(s.draftSchedule[k]);
				break;
			}

			// HyperOS Desktop & Super Island
			case 'toggle-island':
				s.islandExpanded = !s.islandExpanded;
				btn.setAttribute('data-expanded', String(s.islandExpanded));
				return;
			case 'island-step': {
				e.stopPropagation();
				const list = isEn ? ISLAND_STEPS.en : ISLAND_STEPS.zh;
				s.islandStepIdx = (s.islandStepIdx + 1) % list.length;
				const nextStep = list[s.islandStepIdx];
				const progEl = this.viewportEl.querySelector('.msim-island-prog');
				const shortEl = this.viewportEl.querySelector('.msim-island-right');
				const fullEl = this.viewportEl.querySelector('[data-island-full]');
				const barEl = this.viewportEl.querySelector<HTMLElement>('.msim-island-bar-fill');
				if (progEl) progEl.textContent = nextStep.pct === 100 ? '2/2' : '1/2';
				if (shortEl) shortEl.textContent = nextStep.short;
				if (fullEl) fullEl.textContent = nextStep.full;
				if (barEl) {
					barEl.style.width = `${nextStep.pct}%`;
					barEl.style.background = nextStep.pct === 100 ? '#4caf50' : '#3482ff';
				}
				return;
			}
			case 'enter-app':
				e.stopPropagation();
				s.view = 'app';
				s.islandExpanded = false;
				motion = 'viewport-launch-app';
				break;
			case 'close-pip':
				e.stopPropagation();
				s.pipClosed = true;
				break;
			case 'reopen-pip':
				s.pipClosed = false;
				s.pipControlsOpen = false;
				break;

			case 'close-dialog':
				s.infoDialog = null;
				this.syncOverlayLayer();
				return;
			default:
				return;
		}

		this.render(motion);
	}

	private syncTasksChromeInPlace(): void {
		const s = this.state;
		const wrap = this.viewportEl.querySelector<HTMLElement>('.msim-vd-wrap');
		const pill = this.viewportEl.querySelector<HTMLElement>('.msim-handle-pill');
		const subtabs = this.viewportEl.querySelector<HTMLElement>('.msim-subtabs');
		if (wrap) wrap.setAttribute('data-collapsed', String(s.previewCollapsed));
		if (pill) pill.setAttribute('data-collapsed', String(s.previewCollapsed));
		if (subtabs) {
			const idx = Math.max(0, SUBTAB_ORDER.indexOf(s.panelSubTab));
			subtabs.style.setProperty('--subtab-idx', String(idx));
			subtabs.querySelectorAll<HTMLElement>('.msim-subtab').forEach((btn) => {
				btn.setAttribute('data-active', String(btn.dataset.val === s.panelSubTab));
			});
		}
	}

	private syncOverlayLayer(skipAnim = false): void {
		const host = this.viewportEl.querySelector<HTMLElement>('[data-overlay-host]');
		if (!host) return;
		host.innerHTML = this.renderModalsAndToast();
		if (skipAnim) {
			host.querySelectorAll<HTMLElement>('.msim-modal-backdrop, .msim-dialog').forEach((el) => {
				el.style.animation = 'none';
			});
		}
	}

	private spawnGhostLayer(host: HTMLElement, child: HTMLElement | null, exitClass: string, durationMs = 290): void {
		if (!child) return;
		host.querySelectorAll(':scope > .msim-ghost-layer').forEach((g) => g.remove());
		const ghost = child.cloneNode(true) as HTMLElement;
		ghost.classList.remove(
			'msim-enter-fwd',
			'msim-enter-back',
			'msim-enter-sheet',
			'msim-enter-desktop',
			'msim-enter-launch',
			'msim-enter-detail',
		);
		ghost.classList.add('msim-ghost-layer', exitClass);
		host.appendChild(ghost);
		window.setTimeout(() => ghost.remove(), durationMs);
	}

	private render(motion: MotionKind = 'none'): void {
		const scrollMap = new Map<string, number>();
		this.viewportEl.querySelectorAll<HTMLElement>('[data-scroll-key]').forEach((el) => {
			const k = el.dataset.scrollKey;
			if (k) scrollMap.set(k, el.scrollTop);
		});

		// Preserve active input focus & cursor range if inside viewport
		let focusedFieldId: string | null = null;
		let selStart: number | null = null;
		let selEnd: number | null = null;
		const activeEl = document.activeElement;
		if (activeEl instanceof HTMLInputElement && this.viewportEl.contains(activeEl) && activeEl.dataset.fieldId) {
			focusedFieldId = activeEl.dataset.fieldId;
			selStart = activeEl.selectionStart;
			selEnd = activeEl.selectionEnd;
		}

		this.applyThemeTokens();

		// Case 1: Scoped Task Panel Sub-tab / Copilot Sheet transition
		if (
			(motion === 'panel-fwd' ||
				motion === 'panel-back' ||
				motion === 'panel-sheet-in' ||
				motion === 'panel-sheet-out') &&
			this.state.view === 'app' &&
			this.state.bottomTab === 'tasks'
		) {
			const panelHost = this.viewportEl.querySelector<HTMLElement>('[data-panel-body-host]');
			const oldInner = panelHost?.querySelector<HTMLElement>(':scope > .msim-panel-body-inner') || null;
			const bottomSlot = this.viewportEl.querySelector<HTMLElement>('[data-bottom-actions-slot]');
			if (panelHost && bottomSlot) {
				const exitCls =
					motion === 'panel-fwd'
						? 'msim-exit-fwd'
						: motion === 'panel-back'
							? 'msim-exit-back'
							: 'msim-exit-sheet';
				const enterCls =
					motion === 'panel-fwd'
						? 'msim-enter-fwd'
						: motion === 'panel-back'
							? 'msim-enter-back'
							: 'msim-enter-sheet';

				this.spawnGhostLayer(panelHost, oldInner, exitCls, 285);
				oldInner?.remove();

				const nextWrap = document.createElement('div');
				nextWrap.className = `msim-panel-body-inner ${enterCls}`;
				nextWrap.innerHTML = this.renderTasksPanelBody();
				panelHost.insertBefore(nextWrap, panelHost.firstChild);

				bottomSlot.innerHTML = this.renderTasksBottomSlot();
				this.restoreScrollAndFocus(scrollMap, focusedFieldId, selStart, selEnd);
				return;
			}
		}

		// Case 2: Scoped Bottom-Nav Page or Schedule Push/Pop transition
		if (
			(motion === 'page-fwd' || motion === 'page-back') &&
			this.state.view === 'app' &&
			this.viewportEl.querySelector('[data-page-host]')
		) {
			const pageHost = this.viewportEl.querySelector<HTMLElement>('[data-page-host]')!;
			const oldPage = pageHost.querySelector<HTMLElement>(':scope > .msim-page-inner');
			const exitCls = motion === 'page-fwd' ? 'msim-exit-fwd' : 'msim-exit-back';
			const enterCls = motion === 'page-fwd' ? 'msim-enter-fwd' : 'msim-enter-back';

			this.spawnGhostLayer(pageHost, oldPage, exitCls, 295);
			oldPage?.remove();

			const nextPage = document.createElement('div');
			nextPage.className = `msim-page-inner ${enterCls}`;
			nextPage.innerHTML = this.renderCurrentAppPage();
			pageHost.insertBefore(nextPage, pageHost.firstChild);

			this.syncBottomNavInPlace();
			this.syncOverlayLayer();
			this.restoreScrollAndFocus(scrollMap, focusedFieldId, selStart, selEnd);
			return;
		}

		// Case 3: Full Viewport App <-> Desktop Minimize / Launch Transition
		if (motion === 'viewport-to-desktop' || motion === 'viewport-launch-app') {
			const oldScreen = document.createElement('div');
			oldScreen.style.cssText = 'display:flex;flex-direction:column;width:100%;height:100%;background:var(--m3-bg);';
			Array.from(this.viewportEl.children).forEach((ch) => {
				if (!ch.classList.contains('msim-ghost-layer')) oldScreen.appendChild(ch.cloneNode(true));
			});

			const enterCls = motion === 'viewport-to-desktop' ? 'msim-enter-desktop' : 'msim-enter-launch';
			const exitCls = motion === 'viewport-to-desktop' ? 'msim-exit-to-desktop' : 'msim-exit-from-desktop';

			this.viewportEl.innerHTML =
				this.state.view === 'desktop'
					? `<div class="${enterCls}" style="display:flex;flex-direction:column;width:100%;height:100%;">${this.renderStatusBar('11:45')}${this.renderDesktopView()}</div>`
					: `<div class="${enterCls}" style="display:flex;flex-direction:column;width:100%;height:100%;">${this.renderStatusBar('11:42')}${this.renderAppShell()}</div>`;

			this.spawnGhostLayer(this.viewportEl, oldScreen, exitCls, 305);
			this.restoreScrollAndFocus(scrollMap, focusedFieldId, selStart, selEnd);
			return;
		}

		// Default full render
		const html =
			this.state.view === 'desktop'
				? this.renderStatusBar('11:45') + this.renderDesktopView()
				: this.renderStatusBar('11:42') + this.renderAppShell(motion === 'detail');

		this.viewportEl.innerHTML = html;
		this.restoreScrollAndFocus(scrollMap, focusedFieldId, selStart, selEnd);
	}

	private restoreScrollAndFocus(
		scrollMap: Map<string, number>,
		focusedFieldId: string | null,
		selStart: number | null,
		selEnd: number | null,
	): void {
		this.viewportEl.querySelectorAll<HTMLElement>('[data-scroll-key]').forEach((el) => {
			const k = el.dataset.scrollKey;
			if (k && scrollMap.has(k)) {
				el.scrollTop = scrollMap.get(k)!;
			}
		});
		if (focusedFieldId) {
			const nextInput = this.viewportEl.querySelector<HTMLInputElement>(
				`input[data-field-id="${CSS.escape(focusedFieldId)}"]`,
			);
			if (nextInput && !nextInput.disabled) {
				nextInput.focus({ preventScroll: true });
				try {
					if (selStart !== null && selEnd !== null) {
						nextInput.setSelectionRange(selStart, selEnd);
					}
				} catch {
					// Ignore on inputs not supporting selection range
				}
			}
		}
	}

	private syncBottomNavInPlace(): void {
		const s = this.state;
		const hideBottomNav =
			(s.bottomTab === 'schedule' && s.scheduleEditingId !== null) ||
			(s.bottomTab === 'settings' && s.otherPanels.settings.subPage !== null);
		const navSlot = this.viewportEl.querySelector<HTMLElement>('[data-bottom-nav-slot]');
		if (!navSlot) return;

		if (hideBottomNav) {
			navSlot.innerHTML = '';
			return;
		}
		if (!navSlot.querySelector('.msim-bottom-nav')) {
			navSlot.innerHTML = this.renderBottomNavHtml();
			return;
		}
		navSlot.querySelectorAll<HTMLElement>('.msim-nav-item').forEach((btn) => {
			btn.setAttribute('data-active', String(btn.dataset.val === s.bottomTab));
		});
	}

	private renderStatusBar(time: string): string {
		return `
			<div class="msim-statusbar">
				<span class="msim-sb-time">${time}</span>
				<div class="msim-sb-right">
					<span class="msim-sb-speed msim-sb-net"><span>1.70</span><span>KB/s</span></span>
					<svg class="msim-sb-net" width="14" height="12" viewBox="0 0 16 12" fill="currentColor" aria-hidden="true">
						<rect x="1" y="8" width="2.2" height="4" rx="0.7"/>
						<rect x="4.6" y="6" width="2.2" height="6" rx="0.7"/>
						<rect x="8.2" y="3.5" width="2.2" height="8.5" rx="0.7"/>
						<rect x="11.8" y="1" width="2.2" height="11" rx="0.7"/>
					</svg>
					<svg class="msim-sb-net" width="14" height="12" viewBox="0 0 16 12" fill="currentColor" aria-hidden="true">
						<path d="M8 2.2C4.9 2.2 2.1 3.5.3 5.6l1.4 1.4C3.2 5.3 5.5 4.2 8 4.2s4.8 1.1 6.3 2.8l1.4-1.4C13.9 3.5 11.1 2.2 8 2.2zm0 3.7c-2 0-3.8.8-5 2.2l1.4 1.4c.9-1 2.2-1.6 3.6-1.6s2.7.6 3.6 1.6L13 8.1c-1.2-1.4-3-2.2-5-2.2zm0 3.6c-.9 0-1.7.4-2.2 1L8 12.7l2.2-2.2c-.5-.6-1.3-1-2.2-1z"/>
					</svg>
					<span class="msim-sb-bat"><span class="msim-sb-bat-num">100</span></span>
				</div>
			</div>
		`;
	}

	private renderCurrentAppPage(animateDetail = false): string {
		const s = this.state;
		if (s.bottomTab === 'home') return this.renderHomeTab();
		if (s.bottomTab === 'tasks') return this.renderTasksTab(animateDetail);
		if (s.bottomTab === 'schedule') {
			return s.scheduleEditingId ? this.renderScheduleEdit(animateDetail) : this.renderScheduleList();
		}
		return renderSettingsPanel(s.otherPanels, this.host);
	}

	private renderBottomNavHtml(): string {
		const s = this.state;
		const isEn = this.effectiveLocale === 'en';
		return `
			<nav class="msim-bottom-nav" aria-label="${isEn ? 'App Navigation' : '应用底部导航'}">
				<button type="button" class="msim-nav-item" data-act="nav" data-val="home" data-active="${s.bottomTab === 'home'}">
					${SIM_ICONS.home}
					<span class="msim-nav-label">${isEn ? 'Home' : '首页'}</span>
				</button>
				<button type="button" class="msim-nav-item" data-act="nav" data-val="tasks" data-active="${s.bottomTab === 'tasks'}">
					${SIM_ICONS.play}
					<span class="msim-nav-label">${isEn ? 'Tasks' : '任务'}</span>
				</button>
				<button type="button" class="msim-nav-item" data-act="nav" data-val="schedule" data-active="${s.bottomTab === 'schedule'}">
					${SIM_ICONS.schedule}
					<span class="msim-nav-label">${isEn ? 'Schedule' : '定时'}</span>
				</button>
				<button type="button" class="msim-nav-item" data-act="nav" data-val="settings" data-active="${s.bottomTab === 'settings'}">
					${SIM_ICONS.settings}
					<span class="msim-nav-label">${isEn ? 'Settings' : '设置'}</span>
				</button>
			</nav>
		`;
	}

	private renderAppShell(animateDetail = false): string {
		const s = this.state;
		const hideBottomNav =
			(s.bottomTab === 'schedule' && s.scheduleEditingId !== null) ||
			(s.bottomTab === 'settings' && s.otherPanels.settings.subPage !== null);

		return `
			<div class="msim-app-body">
				<div class="msim-page-host" data-page-host>
					<div class="msim-page-inner">
						${this.renderCurrentAppPage(animateDetail)}
					</div>
				</div>
				<div data-overlay-host>${this.renderModalsAndToast()}</div>
			</div>
			<div data-bottom-nav-slot>${hideBottomNav ? '' : this.renderBottomNavHtml()}</div>
		`;
	}

	/* ===========================
	   HOME TAB (HomeView.kt)
	   =========================== */
	private renderHomeTab(): string {
		const s = this.state;
		const isEn = this.effectiveLocale === 'en';

		const statusColor = !s.serviceActive ? 'var(--m3-on-surface-variant)' : 'var(--m3-primary)';
		const statusLabel = !s.serviceActive
			? isEn
				? 'Not Started'
				: '未启动'
			: s.taskRunning
				? isEn
					? 'Running'
					: '运行中'
				: isEn
					? 'Ready'
					: '就绪';

		const extraPerms = s.permExpanded
			? `
				<div class="msim-enter-detail">
					<div class="msim-perm-row">
						<span>${isEn ? 'Overlay Permission' : '悬浮窗权限'}</span>
						<span class="msim-perm-status">${isEn ? 'Granted' : '已授权'}</span>
					</div>
					<div class="msim-perm-row">
						<span>${isEn ? 'Storage Permission' : '外部存储权限'}</span>
						<span class="msim-perm-status">${isEn ? 'Granted' : '已授权'}</span>
					</div>
					<div class="msim-perm-row">
						<span>${isEn ? 'Battery Whitelist' : '电源管理白名单'}</span>
						<span class="msim-perm-status">${isEn ? 'Added' : '已添加'}</span>
					</div>
					<div class="msim-perm-row">
						<span>${isEn ? 'Notification' : '通知权限'}</span>
						<span class="msim-perm-status">${isEn ? 'Granted' : '已授权'}</span>
					</div>
				</div>
			`
			: '';

		const cdkHtml =
			s.updateSource === 'mirror'
				? `
				<div class="msim-cdk-drawer">
					<div style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;padding:2px 0;" data-act="toggle-cdk">
						<span style="font-size:14px;">${isEn ? 'MirrorChyan CDK' : 'Mirror酱 CDK'}</span>
						<span style="font-size:12.5px;color:var(--m3-on-surface-variant);display:inline-flex;align-items:center;gap:4px;">
							${s.cdkValue ? (isEn ? 'Saved' : '已填写') : isEn ? 'Not set' : '未填写'}
							<span style="width:14px;height:14px;display:inline-flex;">${s.cdkExpanded ? SIM_ICONS.chevronUp : SIM_ICONS.chevronDown}</span>
						</span>
					</div>
					${
						s.cdkExpanded
							? `
							<input type="password" class="msim-outlined-input" data-field="cdk-input" data-field-id="home-cdk" value="${escapeHtml(s.cdkValue)}" placeholder="${isEn ? 'Enter CDK' : '请输入 CDK'}" />
							<a href="${escapeHtml(this.assets.mirrorHref)}" target="_blank" rel="noopener" style="font-size:12.5px;color:var(--m3-primary);font-weight:500;align-self:flex-start;">
								${isEn ? 'No CDK? Subscribe now →' : '没有CDK? 立即订阅 →'}
							</a>
						`
							: ''
					}
				</div>
			`
				: '';

		return `
			<div class="msim-topbar">
				<h3 class="msim-topbar-title">MAA</h3>
			</div>
			<div class="msim-home-list msim-scroll" data-scroll-key="home">
				<div class="msim-card msim-home-info-card">
					<div class="msim-kv-row">
						<span class="msim-kv-key">${isEn ? 'Screen Resolution' : '屏幕分辨率'}</span>
						<span class="msim-kv-val is-lg">1220 × 2712</span>
					</div>
					<div class="msim-kv-row">
						<span class="msim-kv-key">${isEn ? 'Resource Version' : '资源版本'}</span>
						<span class="msim-kv-val">2026-12-02 15:13:25</span>
					</div>
					<div class="msim-kv-row">
						<span class="msim-kv-key">${isEn ? 'App Version' : 'App版本'}</span>
						<span class="msim-kv-val">0.29.2-alpha.70</span>
					</div>
					<div class="msim-kv-row">
						<span class="msim-kv-key">${isEn ? 'Service Status' : '服务状态'}</span>
						<span class="msim-kv-val" style="color:${statusColor};">
							<span class="msim-status-dot" style="background:${statusColor};"></span>
							<span>${statusLabel}</span>
							${s.serviceActive && s.taskRunning ? '<span class="msim-spinner"></span>' : ''}
						</span>
					</div>
				</div>

				<div class="msim-card msim-home-mode-card">
					<span class="msim-kv-key">${isEn ? 'Run Mode' : '运行模式'}</span>
					<div style="display:flex;align-items:center;gap:9px;">
						<span style="font-size:15px;">${s.bgMode ? (isEn ? 'Background Mode' : '后台模式') : isEn ? 'Foreground Mode' : '前台模式'}</span>
						<button type="button" role="switch" aria-checked="${s.bgMode}" class="msim-switch" data-act="toggle-bgmode" aria-label="${isEn ? 'Run Mode' : '运行模式'}"></button>
					</div>
				</div>

				<div class="msim-card msim-home-update-card">
					<h4 class="msim-card-title">${isEn ? 'Updates' : '更新管理'}</h4>
					<div class="msim-update-row">
						<span>${isEn ? 'App' : 'App本体'}</span>
						<button type="button" class="msim-text-btn" data-act="check-update" data-val="app">
							${s.checkingTarget === 'app' ? '<span class="msim-spinner"></span>' : isEn ? 'Check' : '检查更新'}
						</button>
					</div>
					<div class="msim-update-row">
						<span>${isEn ? 'MAA Resources' : 'MAA资源'}</span>
						<button type="button" class="msim-text-btn" data-act="check-update" data-val="res">
							${s.checkingTarget === 'res' ? '<span class="msim-spinner"></span>' : isEn ? 'Check' : '检查更新'}
						</button>
					</div>
					<div class="msim-source-row">
						<span>${isEn ? 'Source' : '下载源'}</span>
						<div class="msim-source-radios">
							<div class="msim-radio-opt" data-act="set-source" data-val="github">
								<span class="msim-radio" data-checked="${s.updateSource === 'github'}"></span>
								<span>GitHub</span>
								<button type="button" class="msim-info-i" data-act="source-info" data-val="github" aria-label="About GitHub">${SIM_ICONS.infoOutline}</button>
							</div>
							<div class="msim-radio-opt" data-act="set-source" data-val="mirror">
								<span class="msim-radio" data-checked="${s.updateSource === 'mirror'}"></span>
								<span>${isEn ? 'MirrorChyan' : 'Mirror酱'}</span>
								<button type="button" class="msim-info-i" data-act="source-info" data-val="mirror" aria-label="About MirrorChyan">${SIM_ICONS.infoOutline}</button>
							</div>
						</div>
					</div>
					${cdkHtml}
				</div>

				<div class="msim-card msim-home-update-card">
					<h4 class="msim-card-title">${isEn ? 'Permissions' : '权限管理'}</h4>
					<div class="msim-perm-row">
						<span>${isEn ? 'Shizuku Permission' : 'Shizuku权限'}</span>
						<span class="msim-perm-status">${isEn ? 'Granted' : '已授权'}</span>
					</div>
					${extraPerms}
					<button type="button" class="msim-perm-expand" data-act="toggle-perms">
						<span>${s.permExpanded ? (isEn ? 'Hide more permissions' : '收起其他权限') : isEn ? 'Show more permissions' : '展开其他权限'}</span>
						<span style="width:14px;height:14px;display:inline-flex;">${s.permExpanded ? SIM_ICONS.chevronUp : SIM_ICONS.chevronDown}</span>
					</button>
				</div>

				<button type="button" class="msim-home-service-btn ${s.serviceActive ? '' : 'is-stopped'}" data-act="toggle-service">
					${SIM_ICONS.refresh}
					<span>${s.serviceActive ? (isEn ? 'Close All Services' : '关闭所有服务') : isEn ? 'Reload All Services' : '重新加载服务'}</span>
				</button>
			</div>
		`;
	}

	/* ===========================
	   TASKS TAB (BackgroundTaskView.kt)
	   =========================== */
	private mapSubTabForHelper(): 'tasks' | 'autobattle' | 'toolbox' | 'log' {
		if (this.state.panelSubTab === 'tools') return 'toolbox';
		return this.state.panelSubTab;
	}

	private renderTasksPanelBody(animateDetail = false): string {
		const s = this.state;
		if (s.panelSubTab === 'tasks') return this.renderTaskSplitPane(animateDetail);
		if (s.panelSubTab === 'autobattle') {
			return renderAutoBattlePanel(s.otherPanels, s.copilotSearchOpen, this.host);
		}
		if (s.panelSubTab === 'tools') return renderToolboxPanel(s.otherPanels, this.host);
		return renderLogPanel(s.otherPanels, this.host);
	}

	private renderQuickSwitchRow(iconSvg: string, key: string, label: string, checked: boolean): string {
		return `
			<div style="display:flex;align-items:center;gap:8px;height:30px;cursor:pointer;font-size:13.5px;" data-act="quick-bool" data-val="${key}">
				<span style="display:inline-flex;color:var(--m3-on-surface-variant);opacity:0.75;flex-shrink:0;">${iconSvg}</span>
				<span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(label)}</span>
				<span class="msim-checkbox" data-checked="${checked}">${SIM_ICONS.check}</span>
			</div>
		`;
	}

	private renderTasksBottomSlot(): string {
		const s = this.state;
		const isEn = this.effectiveLocale === 'en';
		const mappedSubTab = this.mapSubTabForHelper();
		const hideBottom = isBottomActionBarHidden(mappedSubTab, s.otherPanels, s.copilotSearchOpen);

		let bottomActionsHtml = '';
		if (!hideBottom) {
			if (!s.taskRunning && isGachaSplitBottomBar(mappedSubTab, s.otherPanels)) {
				bottomActionsHtml = `
					<div class="msim-bottom-actions">
						<button type="button" class="msim-start-btn is-idle" data-act="gacha-pull" data-val="1">${isEn ? 'Gacha Once' : '寻访一次'}</button>
						<button type="button" class="msim-more-btn" style="flex:1;justify-content:center;color:var(--m3-primary);border-color:var(--m3-outline);" data-act="gacha-pull" data-val="10">${isEn ? 'Gacha Ten Times' : '寻访十次'}</button>
						<button type="button" class="msim-more-btn" data-act="toggle-quick" data-open="${s.quickOptionsOpen}">
							${SIM_ICONS.moreVert}
							<span>${isEn ? 'Options' : '快捷选项'}</span>
						</button>
					</div>
				`;
			} else {
				const isLogIdle = s.panelSubTab === 'log' && !s.taskRunning;
				const showStop = s.taskRunning || s.panelSubTab === 'log';
				bottomActionsHtml = `
					<div class="msim-bottom-actions">
						<button type="button" class="msim-start-btn ${showStop ? 'is-running' : 'is-idle'}" style="${isLogIdle ? 'opacity:0.38;cursor:default;' : ''}" data-act="toggle-run">
							${showStop ? (isEn ? 'Stop Task' : '停止任务') : isEn ? 'Start Task' : '开始任务'}
						</button>
						<button type="button" class="msim-more-btn" data-act="toggle-quick" data-open="${s.quickOptionsOpen}">
							${SIM_ICONS.moreVert}
							<span>${isEn ? 'Options' : '快捷选项'}</span>
						</button>
					</div>
				`;
			}
		}

		// 1:1 Verbatim BackgroundMoreActionsOverlay (3 ActionTile rows + 5 SettingSwitchRow items with leading 16dp SVG icons!)
		const quickPopupHtml = s.quickOptionsOpen
			? `
				<div class="msim-quick-popup">
					<span class="msim-quick-sec">${isEn ? 'Quick Actions' : '快捷操作'}</span>
					<div class="msim-quick-grid">
						<button type="button" class="msim-quick-tile" data-act="quick-screenoff">
							<span style="color:var(--m3-primary);display:inline-flex;">${SIM_ICONS.power}</span>
							<span>${isEn ? 'Screen Off' : '熄屏挂机'}</span>
						</button>
						<button type="button" class="msim-quick-tile ${s.taskRunning ? 'is-danger' : ''}" data-act="quick-game-toggle">
							<span style="color:${s.taskRunning ? 'var(--m3-error)' : 'var(--m3-primary)'};display:inline-flex;">${s.taskRunning ? SIM_ICONS.exitToApp : SIM_ICONS.play}</span>
							<span>${s.taskRunning ? (isEn ? 'Close Game' : '关闭游戏') : isEn ? 'Start Game' : '启动游戏'}</span>
						</button>
					</div>
					<button type="button" class="msim-quick-tile" style="width:100%;" data-act="quick-mute">
						<span style="color:${s.gameMuted ? 'var(--m3-tertiary)' : 'var(--m3-secondary)'};display:inline-flex;">${s.gameMuted ? SIM_ICONS.volumeOff : SIM_ICONS.volumeUp}</span>
						<span style="${s.gameMuted ? 'color:var(--m3-tertiary);' : ''}">${s.gameMuted ? (isEn ? 'Game Muted' : '游戏已静音') : isEn ? 'Mute Game' : '关闭游戏声音'}</span>
					</button>
					<button type="button" class="msim-quick-tile" style="width:100%;" data-act="quick-shot">
						<span style="color:var(--m3-primary);display:inline-flex;">${SIM_ICONS.screenshot}</span>
						<span>${isEn ? 'Screenshot' : '截图'}</span>
					</button>
					<div style="border-top:0.5px solid var(--m3-outline-variant);margin:3px 0;"></div>
					<span class="msim-quick-sec">${isEn ? 'Automation' : '自动设置'}</span>
					${this.renderQuickSwitchRow(SIM_ICONS.notificationsPaused, 'autoMuteOnStart', isEn ? 'Mute game audio on launch' : '游戏启动时关闭游戏声音', s.autoMuteOnStart)}
					${this.renderQuickSwitchRow(SIM_ICONS.cancel, 'autoCloseOnEnd', isEn ? 'Close game when task ends' : '任务自动结束时关闭游戏', s.autoCloseOnEnd)}
					${this.renderQuickSwitchRow(SIM_ICONS.timer, 'limitDuration', isEn ? 'Limit run duration' : '限制单次运行时长', s.limitDuration)}
					${
						s.limitDuration
							? `<div style="display:flex;align-items:center;justify-content:space-between;height:28px;padding-left:24px;">
								<span style="font-size:13.5px;color:var(--m3-primary);display:inline-flex;align-items:center;gap:4px;">
									<span>${s.globalDurationMinutes} ${isEn ? 'min' : '分钟'}</span>
									${SIM_ICONS.edit}
								</span>
								<div style="display:inline-flex;align-items:center;gap:4px;">
									<button type="button" class="msim-tf-icon-btn" data-act="quick-dur-step" data-val="-" aria-label="Decrease">${SIM_ICONS.remove}</button>
									<button type="button" class="msim-tf-icon-btn" data-act="quick-dur-step" data-val="+" aria-label="Increase">${SIM_ICONS.add}</button>
								</div>
							</div>`
							: ''
					}
					${this.renderQuickSwitchRow(SIM_ICONS.stayPortrait, 'hwPowerOffScreenSaver', isEn ? 'Turn off display power for Screen Off' : '熄屏挂机时关闭屏幕电源', s.hwPowerOffScreenSaver)}
					${this.renderQuickSwitchRow(SIM_ICONS.touchApp, 'showTouchPreview', isEn ? 'Show touch preview' : '显示触摸预览', s.showTouchPreview)}
				</div>
			`
			: '';

		return quickPopupHtml + bottomActionsHtml;
	}

	private renderTasksTab(animateDetail = false): string {
		const s = this.state;
		const isEn = this.effectiveLocale === 'en';
		const frameSrc = s.battleFrameIdx === 0 ? this.assets.vdBattle : this.assets.vdBattle2;
		const subIdx = Math.max(0, SUBTAB_ORDER.indexOf(s.panelSubTab));

		const dotState = s.taskRunning ? 'running' : s.serviceActive ? 'ready' : 'idle';
		const statusText = s.taskRunning
			? isEn
				? 'Task running'
				: '任务运行中'
			: s.serviceActive
				? isEn
					? 'Ready'
					: '就绪'
				: isEn
					? 'Idle'
					: '待机';

		return `
			<div class="msim-tasks-shell">
				<div class="msim-vd-wrap" data-collapsed="${s.previewCollapsed}">
					<div class="msim-vd-expanded" data-act="vd-touch" title="${isEn ? 'Tap game preview to test touch injection' : '点击画面可体验虚拟屏触控预览'}">
						<img class="msim-vd-img" src="${escapeHtml(frameSrc)}" alt="Arknights virtual display" />
						${s.taskRunning ? '<span class="msim-vd-fps">60 FPS</span>' : ''}
						<span class="msim-vd-status">
							<span class="msim-vd-dot" data-state="${dotState}"></span>
							<span>${statusText}</span>
						</span>
					</div>
					<div class="msim-vd-collapsed" data-act="toggle-preview">
						<img class="msim-vd-thumb" src="${escapeHtml(frameSrc)}" alt="Preview thumbnail" />
						<div class="msim-vd-col-status">
							<span class="msim-vd-dot" data-state="${dotState}"></span>
							<span>${statusText}</span>
						</div>
						${ICONS.expandDiag}
					</div>
				</div>

				<div class="msim-handle-row">
					<button type="button" class="msim-handle-pill" data-act="toggle-preview" data-collapsed="${s.previewCollapsed}" aria-label="${isEn ? 'Toggle preview' : '收起或展开预览'}">
						${SIM_ICONS.chevronUp}
					</button>
				</div>

				<div class="msim-subtabs" role="tablist" style="--subtab-idx:${subIdx};">
					<button type="button" class="msim-subtab" data-act="subtab" data-val="tasks" data-active="${s.panelSubTab === 'tasks'}">${isEn ? 'Tasks' : '一键长草'}</button>
					<button type="button" class="msim-subtab" data-act="subtab" data-val="autobattle" data-active="${s.panelSubTab === 'autobattle'}">${isEn ? 'Copilot' : '自动战斗'}</button>
					<button type="button" class="msim-subtab" data-act="subtab" data-val="tools" data-active="${s.panelSubTab === 'tools'}">${isEn ? 'Tools' : '小工具'}</button>
					<button type="button" class="msim-subtab" data-act="subtab" data-val="log" data-active="${s.panelSubTab === 'log'}">${isEn ? 'Logs' : '日志'}</button>
					<span class="msim-subtab-indicator" aria-hidden="true"></span>
				</div>

				<div class="msim-panel-stage">
					<div class="msim-panel-body-host" data-panel-body-host>
						<div class="msim-panel-body-inner">
							${this.renderTasksPanelBody(animateDetail)}
						</div>
					</div>
					<div data-bottom-actions-slot>${this.renderTasksBottomSlot()}</div>
				</div>
			</div>
		`;
	}

	private renderTaskSplitPane(animateDetail = false): string {
		const s = this.state;
		const isEn = this.effectiveLocale === 'en';

		const taskRowsHtml = s.tasks
			.map((t) => {
				const selected = !s.profileMode && !s.addingTaskMode && s.selectedTaskId === t.id;
				const displayLabel = t.customName || (isEn ? t.nameEn : t.nameZh);
				return `
					<div class="msim-task-row" data-selected="${selected}" data-act="select-task" data-val="${escapeHtml(t.id)}">
						<button type="button" class="msim-checkbox" data-checked="${t.enabled}" data-act="check-task" data-val="${escapeHtml(t.id)}" aria-label="${escapeHtml(displayLabel)}">${SIM_ICONS.check}</button>
						<span class="msim-task-row-name">${escapeHtml(displayLabel)}</span>
					</div>
				`;
			})
			.join('');

		const addTaskBtnHtml = s.editTaskMode
			? `
				<button type="button" class="msim-task-action-btn" style="${s.addingTaskMode ? 'background:var(--m3-primary-container);border-color:var(--m3-primary-alpha-50);color:var(--m3-on-primary-container);font-weight:500;' : ''}" data-act="toggle-adding-task">
					<span style="display:inline-flex;width:16px;height:16px;align-items:center;justify-content:center;color:${s.addingTaskMode ? 'var(--m3-on-primary-container)' : 'var(--m3-primary)'};">${SIM_ICONS.add}</span>
					<span>${isEn ? 'Add Task' : '新增任务'}</span>
				</button>
			`
			: '';

		return `
			<div class="msim-split-pane">
				<div class="msim-task-rail">
					<button type="button" class="msim-task-action-btn has-border" data-act="toggle-profile-mode" data-active="${s.profileMode}">
						${s.profileMode ? SIM_ICONS.checkFill : SIM_ICONS.list}
						<span>${s.profileMode ? (isEn ? 'Done' : '完成') : isEn ? 'Edit Config' : '编辑配置'}</span>
					</button>
					<button type="button" class="msim-task-action-btn" data-act="toggle-edit-tasks" data-active="${s.editTaskMode}">
						${s.editTaskMode ? SIM_ICONS.checkFill : SIM_ICONS.edit}
						<span>${s.editTaskMode ? (isEn ? 'Done' : '完成') : isEn ? 'Edit Tasks' : '编辑任务'}</span>
					</button>
					${addTaskBtnHtml}
					<div class="msim-task-nodes msim-scroll" data-scroll-key="task-nodes">
						${taskRowsHtml}
					</div>
				</div>

				<div class="msim-config-card">
					<div class="${animateDetail ? 'msim-enter-detail' : ''}" style="display:flex;flex-direction:column;flex:1;min-height:0;overflow:hidden;">
						${this.renderRightConfigContent()}
					</div>
				</div>
			</div>
		`;
	}

	private renderRightConfigContent(): string {
		const s = this.state;
		const selectedTask = s.tasks.find((t) => t.id === s.selectedTaskId) || null;

		let viewMode: RightPaneMode;
		if (s.profileMode) {
			viewMode = { mode: 'profile' };
		} else if (s.editTaskMode && s.addingTaskMode) {
			viewMode = { mode: 'addingTask' };
		} else if (s.editTaskMode) {
			viewMode = { mode: 'editTask', selectedTask };
		} else {
			viewMode = { mode: 'normal', selectedTask };
		}

		const rogueOrOptHtml = renderRogueOrOptionalPanel(viewMode, s.rogueOpt, s.tasks, this.host);
		if (rogueOrOptHtml !== null) {
			return rogueOrOptHtml;
		}

		if (selectedTask && BASIC_TASK_SET.has(selectedTask.type)) {
			return renderBasicTaskPanel(selectedTask.type as BasicTaskType, s.basicTasks, this.host);
		}

		return '';
	}

	/* ===========================
	   SCHEDULE TAB (ScheduleListView & ScheduleEditView)
	   =========================== */
	private renderScheduleList(): string {
		const s = this.state;
		const isEn = this.effectiveLocale === 'en';
		const shortDaysZh = ['一', '二', '三', '四', '五', '六', '日'];
		const shortDaysEn = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

		const bodyHtml =
			s.schedules.length === 0
				? `
					<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:var(--m3-on-surface-variant);padding-bottom:40px;">
						<div style="width:58px;height:58px;opacity:0.45;">${ICONS.calendar}</div>
						<div style="font-size:16.5px;">${isEn ? 'No schedules yet' : '暂无定时策略'}</div>
						<div style="font-size:13px;opacity:0.75;">${isEn ? 'Tap + in the upper-right corner to add one' : '点击右上角添加'}</div>
					</div>
				`
				: `
					<div class="msim-sched-scroll msim-scroll" data-scroll-key="sched-list">
						${s.schedules
							.map((st) => {
								const summary =
									st.type === 'fixed'
										? `${st.days.map((d) => (isEn ? shortDaysEn[d - 1] : shortDaysZh[d - 1])).join(' ')}  ${st.times.join(' ')}`
										: isEn
											? `Every ${st.intervalDays ? `${st.intervalDays}d ` : ''}${st.intervalHours}h`
											: `每 ${st.intervalDays ? `${st.intervalDays} 天 ` : ''}${st.intervalHours} 小时`;
								return `
								<div class="msim-strat-card" data-act="sched-edit" data-val="${escapeHtml(st.id)}">
									<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;">
										<strong style="font-size:16.5px;font-weight:500;">${escapeHtml(st.name)}</strong>
										<span style="font-size:13px;color:var(--m3-on-surface-variant);">${escapeHtml(summary)}</span>
										<span style="font-size:12.5px;color:var(--m3-on-surface-variant);">${escapeHtml(st.profile)}</span>
										${st.enabled ? `<span style="font-size:11px;color:var(--m3-primary);font-weight:500;">${isEn ? 'Next: Tomorrow ' : '下次: 明日 '}${escapeHtml(st.times[0] || '04:00')}</span>` : ''}
									</div>
									<button type="button" class="msim-icon-btn" style="color:var(--m3-on-surface-variant);" data-act="sched-del-item" data-val="${escapeHtml(st.id)}" aria-label="Delete">${SIM_ICONS.delete}</button>
									<button type="button" role="switch" aria-checked="${st.enabled}" class="msim-switch" data-act="sched-toggle-item" data-val="${escapeHtml(st.id)}" aria-label="Enable schedule"></button>
								</div>
							`;
							})
							.join('')}
					</div>
				`;

		return `
			<div class="msim-topbar">
				<h3 class="msim-topbar-title">${isEn ? 'Schedule' : '定时任务'}</h3>
				<div class="msim-topbar-actions">
					<button type="button" class="msim-icon-btn is-primary" data-act="sched-new" title="${isEn ? 'Wake & Unlock' : '唤醒解锁'}">${ICONS.lockOpen}</button>
					<button type="button" class="msim-icon-btn is-primary" data-act="sched-new" title="${isEn ? 'Trigger log' : '触发日志'}">${SIM_ICONS.history}</button>
					<button type="button" class="msim-icon-btn is-primary" data-act="sched-new" aria-label="${isEn ? 'New schedule' : '新建策略'}">${SIM_ICONS.add}</button>
				</div>
			</div>
			${bodyHtml}
		`;
	}

	private renderScheduleEdit(animateDetail = false): string {
		const s = this.state;
		const d = s.draftSchedule;
		const isEn = this.effectiveLocale === 'en';
		const isNew = s.scheduleEditingId === 'new';

		const dayLabels = isEn
			? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
			: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

		const enabledTaskNames = s.tasks
			.filter((t) => t.enabled)
			.map((t) => t.customName || (isEn ? t.nameEn : t.nameZh))
			.join('、');

		const profileNames = s.rogueOpt.profiles.map((p) =>
			p.defaultNum !== undefined ? (isEn ? `Profile ${p.defaultNum}` : `配置-${p.defaultNum}`) : p.name,
		);

		let advRows = '';
		if (s.schedAdvTab === 'trigger') {
			advRows =
				this.renderSchedSwitch(
					'forceStart',
					isEn ? 'Force scheduled start' : '强制启动',
					d.forceStart,
					isEn ? 'Interrupts currently running tasks and starts this schedule.' : '强制启动任务，会中断正在运行的游戏和任务',
				) +
				this.renderSchedSwitch(
					'silentStart',
					isEn ? 'Silent start' : '静默启动',
					d.silentStart,
					isEn
						? 'Background mode only. Moves countdown to notification if you are actively using the phone.'
						: '仅后台模式生效。触发时你正在用手机则不弹出界面，改在通知栏倒计时',
				);
		} else if (s.schedAdvTab === 'running') {
			advRows =
				this.renderSchedSwitch(
					'screenSaver',
					isEn ? 'Screen Off' : '熄屏挂机',
					d.screenSaver,
					isEn ? 'Dims screen or turns off display power while tasks run.' : '触发时设备处于待机状态自动启用屏保并将亮度降至最低',
				) +
				(d.screenSaver
					? `<div class="msim-sub-opt msim-enter-detail">${this.renderSchedSwitch(
							'hwScreenOff',
							isEn ? 'Turn off display power' : '关闭屏幕电源',
							d.hwScreenOff,
							isEn ? 'Turns off hardware display power after countdown.' : '倒计时结束后直接关闭屏幕硬件电源，无需悬浮窗权限',
						)}</div>`
					: '');
		} else {
			advRows =
				this.renderSchedSwitch(
					'autoSleep',
					isEn ? 'Auto sleep' : '自动熄屏',
					d.autoSleep,
					isEn ? 'Automatically locks screen after scheduled tasks complete.' : '定时任务执行完成后自动熄屏，节省电量',
				) +
				(d.autoSleep
					? `<div class="msim-sub-opt msim-enter-detail">${this.renderSchedSwitch(
							'skipIfAwake',
							isEn ? 'Skip if screen was on' : '启动时已亮屏则不熄屏',
							d.skipIfAwake,
							isEn ? 'Leaves screen on if you were using the phone when triggered.' : '触发时若你正在使用手机，任务结束后保持亮屏',
						)}</div>`
					: '') +
				this.renderSchedSwitch(
					'closeGame',
					isEn ? 'Close game' : '关闭游戏',
					d.closeGame,
					isEn ? 'Closes Arknights on virtual display after completion.' : '任务自动完成后关闭后台虚拟屏内的游戏进程',
				) +
				this.renderSchedSwitch(
					'exitApp',
					isEn ? 'Exit app' : '退出应用',
					d.exitApp,
					isEn ? 'Stops service and exits MaaMeow after notifications are sent.' : '外部推送发送完成后关闭服务并退出 MaaMeow',
				);
		}

		return `
			<div class="msim-topbar">
				<div class="msim-topbar-left">
					<button type="button" class="msim-icon-btn" data-act="sched-back" aria-label="Back">${SIM_ICONS.arrowBack}</button>
					<h3 class="msim-topbar-title">${isNew ? (isEn ? 'New schedule' : '新建策略') : isEn ? 'Edit schedule' : '编辑策略'}</h3>
				</div>
				<button type="button" class="msim-text-btn" data-act="sched-save">${isEn ? 'Save' : '保存'}</button>
			</div>

			<div class="msim-sched-scroll msim-scroll" data-scroll-key="sched-edit">
				<div>
					<div class="msim-sec-head">${isEn ? 'Basic information' : '基本信息'}</div>
					<div class="msim-float-field">
						<span class="msim-float-label">${isEn ? 'Schedule name' : '策略名称'}</span>
						<input type="text" class="msim-float-input" data-field="sched-name" data-field-id="sched-name" value="${escapeHtml(d.name)}" />
					</div>
				</div>

				<div>
					<div class="msim-sec-head">${isEn ? 'Schedule type' : '调度类型'}</div>
					<div class="msim-seg-row is-full">
						<button type="button" class="msim-seg-btn" data-act="sched-type" data-val="fixed" data-active="${d.type === 'fixed'}">
							${d.type === 'fixed' ? SIM_ICONS.checkFill : ''}<span>${isEn ? 'Fixed time' : '固定时间'}</span>
						</button>
						<button type="button" class="msim-seg-btn" data-act="sched-type" data-val="interval" data-active="${d.type === 'interval'}">
							${d.type === 'interval' ? SIM_ICONS.checkFill : ''}<span>${isEn ? 'Interval' : '间隔执行'}</span>
						</button>
					</div>
				</div>

				${
					d.type === 'fixed'
						? `
						<div class="${animateDetail ? 'msim-enter-detail' : ''}">
							<div class="msim-sec-head">${isEn ? 'Execution days' : '执行日期'}</div>
							<div class="msim-fchip-flow">
								<button type="button" class="msim-fchip" data-act="sched-day" data-val="all" data-selected="${d.days.length === 7}">${isEn ? 'Every day' : '每天'}</button>
								${dayLabels
									.map(
										(lbl, idx) => `
									<button type="button" class="msim-fchip" data-act="sched-day" data-val="${idx + 1}" data-selected="${d.days.includes(idx + 1)}">${lbl}</button>
								`,
									)
									.join('')}
							</div>
						</div>

						<div>
							<div class="msim-sec-head">${isEn ? 'Execution times' : '执行时间'}</div>
							<div class="msim-fchip-flow">
								${d.times
									.map(
										(t) => `
									<button type="button" class="msim-fchip" data-act="sched-rm-time" data-val="${escapeHtml(t)}">
										<span>${escapeHtml(t)}</span>
										<span style="opacity:0.8;display:inline-flex;">${SIM_ICONS.close}</span>
									</button>
								`,
									)
									.join('')}
								<button type="button" class="msim-fchip is-assist" data-act="sched-open-picker">
									<span style="color:var(--m3-primary);display:inline-flex;">${SIM_ICONS.add}</span>
									<span>${isEn ? 'Add time' : '添加时间'}</span>
								</button>
							</div>
						</div>
					`
						: `
						<div class="msim-enter-detail">
							<div class="msim-sec-head">${isEn ? 'Execution interval' : '执行间隔'}</div>
							<div style="display:flex;align-items:center;gap:10px;">
								<div class="msim-float-field" style="width:92px;">
									<span class="msim-float-label">${isEn ? 'Days' : '天'}</span>
									<input type="number" min="0" max="30" class="msim-float-input" data-field="sched-int-days" data-field-id="sched-int-days" value="${d.intervalDays}" />
								</div>
								<div class="msim-float-field" style="width:92px;">
									<span class="msim-float-label">${isEn ? 'Hours' : '小时'}</span>
									<input type="number" min="0" max="23" class="msim-float-input" data-field="sched-int-hours" data-field-id="sched-int-hours" value="${d.intervalHours}" />
								</div>
								<span style="font-size:13px;color:var(--m3-on-surface-variant);">= ${d.intervalDays * 24 + d.intervalHours} ${isEn ? 'hours' : '小时'}</span>
							</div>
						</div>
					`
				}

				<div>
					<div class="msim-sec-head">${isEn ? 'Task configuration' : '任务配置'}</div>
					<div class="msim-fchip-flow">
						${profileNames
							.map(
								(p) => `
							<button type="button" class="msim-fchip" data-act="sched-profile" data-val="${escapeHtml(p)}" data-selected="${d.profile === p}">${escapeHtml(p)}</button>
						`,
							)
							.join('')}
					</div>
					<div style="font-size:13px;color:var(--m3-on-surface-variant);margin-top:8px;">
						${isEn ? 'Enabled: ' : '已启用: '}${escapeHtml(enabledTaskNames || (isEn ? 'None' : '无'))}
					</div>
				</div>

				<div>
					<div class="msim-sec-head">${isEn ? 'Advanced options' : '高级选项'}</div>
					<div class="msim-seg-row is-full">
						<button type="button" class="msim-seg-btn" data-act="sched-adv-tab" data-val="trigger" data-active="${s.schedAdvTab === 'trigger'}">${isEn ? 'Trigger' : '触发时'}</button>
						<button type="button" class="msim-seg-btn" data-act="sched-adv-tab" data-val="running" data-active="${s.schedAdvTab === 'running'}">${isEn ? 'Running' : '运行期间'}</button>
						<button type="button" class="msim-seg-btn" data-act="sched-adv-tab" data-val="finish" data-active="${s.schedAdvTab === 'finish'}">${isEn ? 'Finish' : '结束后'}</button>
					</div>
					<div class="${animateDetail ? 'msim-enter-detail' : ''}" style="margin-top:8px;display:flex;flex-direction:column;">
						${advRows}
					</div>
				</div>
			</div>
		`;
	}

	private renderSchedSwitch(key: string, title: string, checked: boolean, tip: string): string {
		const tipKey = `sched-${key}`;
		const tipOpen = Boolean(this.state.tips[tipKey]);
		return `
			<div class="msim-opt-switch-row">
				<div class="msim-opt-switch-main">
					<div class="msim-opt-title-wrap">
						<span>${escapeHtml(title)}</span>
						<button type="button" class="msim-info-btn" data-act="toggle-tip" data-val="${tipKey}" data-open="${tipOpen}" aria-label="Tip">${SIM_ICONS.info}</button>
					</div>
					<button type="button" role="switch" aria-checked="${checked}" class="msim-switch" data-act="sched-switch" data-val="${key}" aria-label="${escapeHtml(title)}"></button>
				</div>
				${tipOpen ? `<div class="msim-tip-box">${escapeHtml(tip)}</div>` : ''}
			</div>
		`;
	}

	/* ===========================
	   HYPEROS DESKTOP: SUPER ISLAND + DRAGGABLE 60 FPS PIP
	   =========================== */
	private renderDesktopView(): string {
		const s = this.state;
		const isEn = this.effectiveLocale === 'en';
		const steps = isEn ? ISLAND_STEPS.en : ISLAND_STEPS.zh;
		const step = steps[s.islandStepIdx] || steps[0];
		const taskTitle = isEn ? 'Auto I.S.' : '自动肉鸽';

		return `
			<div class="msim-desktop">
				<svg class="msim-desktop-wall" viewBox="0 0 395 878" preserveAspectRatio="none" aria-hidden="true">
					<rect width="395" height="878" fill="#0d2e43"/>
					<path d="M0 645 L218 538 C236 565 135 612 135 648 C135 696 312 715 305 782 C298 838 140 865 92 878 L395 878 L395 660 L218 538 Z" fill="#071929" opacity="0.88"/>
					<path d="M0 645 L218 538 C175 595 112 630 138 672 C168 720 315 732 296 798 C280 848 135 870 72 878 L0 878 Z" fill="#17384d" opacity="0.72"/>
				</svg>

				<div class="msim-island" data-expanded="${s.islandExpanded}" data-act="toggle-island" title="${isEn ? 'Tap to expand HyperOS Super Island' : '点击展开或收起小米 HyperOS 超级岛'}">
					<div class="msim-island-pill">
						<div class="msim-island-left">
							<img class="msim-island-av" src="${escapeHtml(this.assets.appIcon)}" alt="MaaMeow" />
							<span class="msim-island-task">${taskTitle}</span>
							<span class="msim-island-prog">${step.pct === 100 ? '2/2' : '1/2'}</span>
						</div>
						<span class="msim-island-cam"></span>
						<span class="msim-island-right">${escapeHtml(step.short)}</span>
					</div>

					<div class="msim-island-card">
						<div class="msim-island-card-top">
							<div style="display:flex;align-items:center;gap:10px;min-width:0;">
								<img src="${escapeHtml(this.assets.appIcon)}" alt="MaaMeow" style="width:36px;height:36px;border-radius:10px;flex-shrink:0;" />
								<div style="min-width:0;">
									<div style="font-size:14.5px;font-weight:700;color:#fff;">${taskTitle} · MaaMeow</div>
									<div data-island-full style="font-size:11.5px;color:rgba(255,255,255,0.74);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(step.full)}</div>
								</div>
							</div>
						</div>
						<div class="msim-island-bar-track">
							<div class="msim-island-bar-fill" style="width:${step.pct}%;background:${step.pct === 100 ? '#4caf50' : '#3482ff'};"></div>
						</div>
						<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
							<button type="button" style="border:0;background:rgba(255,255,255,0.12);color:#fff;font-size:11.5px;padding:4px 10px;border-radius:12px;cursor:pointer;display:inline-flex;align-items:center;gap:4px;" data-act="island-step">
								<span style="width:13px;height:13px;display:inline-flex;">${SIM_ICONS.refresh}</span>
								<span>${isEn ? 'Simulate Next Step' : '模拟下一进度'}</span>
							</button>
							<button type="button" style="border:0;background:#3482ff;color:#fff;font-size:11.5px;font-weight:600;padding:4px 12px;border-radius:12px;cursor:pointer;" data-act="enter-app">
								${isEn ? 'Open MaaMeow →' : '打开 MaaMeow →'}
							</button>
						</div>
					</div>
				</div>

				<div class="msim-desk-apps">
					<button type="button" class="msim-desk-app" data-act="enter-app" title="${isEn ? 'Tap to launch MaaMeow' : '点击打开 MaaMeow 主界面'}">
						<img class="msim-desk-app-ico" src="${escapeHtml(this.assets.appIcon)}" alt="MaaMeow" />
						<span class="msim-desk-app-lbl">MaaMeow</span>
					</button>
					${
						s.pipClosed
							? `<div class="msim-enter-detail" style="margin-top:14px;">
								<button type="button" style="border:1px solid rgba(255,255,255,0.22);background:rgba(0,0,0,0.38);color:#fff;border-radius:14px;padding:5px 11px;font-size:11.5px;cursor:pointer;display:inline-flex;align-items:center;gap:4px;" data-act="reopen-pip">
									<span style="width:13px;height:13px;display:inline-flex;">${SIM_ICONS.play}</span>
									<span>${isEn ? 'Restore 60 FPS Floating Window' : '恢复 60 FPS 悬浮小窗'}</span>
								</button>
							</div>`
							: ''
					}
				</div>

				${
					!s.pipClosed
						? `
						<div class="msim-pip" style="left:${s.pipX}px;top:${s.pipY}px;" data-controls="${s.pipControlsOpen}" title="${isEn ? 'Drag freely or tap for PiP controls' : '按住可自由拖拽位置，轻点呼出小窗控制'}">
							<img src="${escapeHtml(this.assets.vdPipSquad)}" alt="60 FPS PiP Floating Window" />
							<div class="msim-pip-controls">
								<button type="button" class="msim-pip-ctrl-btn" data-act="enter-app" title="${isEn ? 'Return to MaaMeow' : '返回 MaaMeow'}">${ICONS.expandDiag}</button>
								<button type="button" class="msim-pip-ctrl-btn" data-act="close-pip" title="${isEn ? 'Close PiP' : '关闭小窗'}">${SIM_ICONS.close}</button>
							</div>
						</div>
					`
						: ''
				}

				<div class="msim-desk-bottom">
					<div class="msim-desk-dots" aria-hidden="true">
						<span class="msim-desk-dot"></span>
						<span class="msim-desk-dot"></span>
						<span class="msim-desk-dot"></span>
						<span class="msim-desk-dot"></span>
						<span class="msim-desk-dot"></span>
						<span class="msim-desk-dot"></span>
						<span class="msim-desk-dot"></span>
						<span class="msim-desk-dot is-active"></span>
					</div>
					<div class="msim-desk-dock" aria-hidden="true">
						<div class="msim-dock-ico" style="background:#469765;">
							<svg width="24" height="24" viewBox="0 0 24 24" fill="#ffffff"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
						</div>
						<div class="msim-dock-ico" style="background:#f3a83b;">
							<svg width="24" height="24" viewBox="0 0 24 24" fill="#ffffff"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-3 11H7v-2h10v2zm0-3H7V8h10v2z"/></svg>
						</div>
						<div class="msim-dock-ico" style="background:#ffffff;">
							<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M5 17L10.5 7L14 14L5 17Z" fill="#4e74f6"/><path d="M10.5 7L19 17H13L10.5 7Z" fill="#f3b63f"/><path d="M5 17L9 10L11.5 17H5Z" fill="#ea5455"/></svg>
						</div>
						<div class="msim-dock-ico" style="background:#b9c0c8;">
							<svg width="26" height="26" viewBox="0 0 24 24" fill="#ffffff"><rect x="3" y="6" width="18" height="13" rx="3"/><circle cx="12" cy="12.5" r="3.5" fill="#2c3138"/><circle cx="17.5" cy="8.8" r="1" fill="#2c3138"/></svg>
						</div>
					</div>
				</div>
			</div>
		`;
	}

	private renderModalsAndToast(): string {
		const s = this.state;
		const isEn = this.effectiveLocale === 'en';
		let modal = '';

		if (s.timePickerOpen) {
			modal = `
				<div class="msim-modal-backdrop">
					<div class="msim-dialog">
						<strong style="font-size:18px;">${isEn ? 'Choose time' : '选择时间'}</strong>
						<div class="msim-wheel-grid">
							<div class="msim-wheel-col">
								<button type="button" class="msim-wheel-step" data-act="picker-step" data-val="h-" aria-label="Previous hour">${SIM_ICONS.chevronUp}</button>
								<div class="msim-wheel-val">${String(s.pickerHour).padStart(2, '0')}</div>
								<button type="button" class="msim-wheel-step" data-act="picker-step" data-val="h+" aria-label="Next hour">${SIM_ICONS.chevronDown}</button>
							</div>
							<strong style="font-size:22px;color:var(--m3-primary);">:</strong>
							<div class="msim-wheel-col">
								<button type="button" class="msim-wheel-step" data-act="picker-step" data-val="m-" aria-label="Previous minute">${SIM_ICONS.chevronUp}</button>
								<div class="msim-wheel-val">${String(s.pickerMin).padStart(2, '0')}</div>
								<button type="button" class="msim-wheel-step" data-act="picker-step" data-val="m+" aria-label="Next minute">${SIM_ICONS.chevronDown}</button>
							</div>
						</div>
						<div style="display:flex;justify-content:flex-end;gap:8px;">
							<button type="button" class="msim-text-btn" data-act="picker-cancel">${isEn ? 'Cancel' : '取消'}</button>
							<button type="button" class="msim-text-btn" data-act="picker-confirm">${isEn ? 'Confirm' : '确定'}</button>
						</div>
					</div>
				</div>
			`;
		} else if (s.infoDialog) {
			modal = `
				<div class="msim-modal-backdrop">
					<div class="msim-dialog">
						<strong style="font-size:17px;">${escapeHtml(s.infoDialog.title)}</strong>
						<p style="margin:0;font-size:13.5px;line-height:19px;color:var(--m3-on-surface-variant);">${escapeHtml(s.infoDialog.body)}</p>
						<div style="display:flex;justify-content:flex-end;gap:8px;">
							<button type="button" class="msim-text-btn" data-act="close-dialog">${isEn ? 'Close' : '关闭'}</button>
							${
								s.infoDialog.linkUrl
									? `<a href="${escapeHtml(s.infoDialog.linkUrl)}" target="_blank" rel="noopener" class="msim-text-btn">${escapeHtml(s.infoDialog.linkLabel || 'OK')}</a>`
									: ''
							}
						</div>
					</div>
				</div>
			`;
		}

		const toast = s.toastMsg ? `<div class="msim-toast">${escapeHtml(s.toastMsg)}</div>` : '';
		return modal + toast;
	}
}

const instances = new WeakMap<HTMLElement, MaaPhoneSimulator>();

export function initAllMaaPhoneSimulators(): void {
	document.querySelectorAll<HTMLElement>('[data-maa-sim-screen]').forEach((el) => {
		if (!instances.has(el)) {
			instances.set(el, new MaaPhoneSimulator(el));
		}
	});
}

export function setMaaPhonePreset(screenEl: HTMLElement | null, preset: SimPreset): void {
	if (!screenEl) return;
	let inst = instances.get(screenEl);
	if (!inst) {
		inst = new MaaPhoneSimulator(screenEl);
		instances.set(screenEl, inst);
	}
	inst.applyPreset(preset, true);
}
