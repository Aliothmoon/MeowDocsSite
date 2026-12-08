import { animate, inView, scroll } from 'motion';
import {
	guideTapOnMaaPhoneSim,
	resetMaaPhoneSim,
	setMaaPhonePreset,
	type SimPreset,
} from './maaPhoneSim';

interface ThemePalette {
	isLight: boolean;
	bg: string;
	surface: string;
	surfaceRaised: string;
	hairline: string;
	hairlineStrong: string;
	text: string;
	muted: string;
	accent: string;
	accentText: string;
	accentSoft: string;
	green: string;
	amber: string;
}

function getPalette(): ThemePalette {
	const isLight = document.documentElement.getAttribute('data-theme') === 'light';
	if (isLight) {
		return {
			isLight: true,
			bg: '#f7f5f0',
			surface: '#ffffff',
			surfaceRaised: '#efeae2',
			hairline: 'rgba(24, 23, 21, 0.09)',
			hairlineStrong: 'rgba(24, 23, 21, 0.18)',
			text: '#181715',
			muted: '#5c5851',
			accent: '#2563c2',
			accentText: '#1d56b0',
			accentSoft: 'rgba(37, 99, 194, 0.10)',
			green: '#1e8e4e',
			amber: '#b26a00',
		};
	}
	return {
		isLight: false,
		bg: '#0e0e11',
		surface: '#151519',
		surfaceRaised: '#1c1c22',
		hairline: 'rgba(244, 241, 236, 0.09)',
		hairlineStrong: 'rgba(244, 241, 236, 0.17)',
		text: '#f3f1ed',
		muted: '#9f9c95',
		accent: '#5b93e6',
		accentText: '#84b3f7',
		accentSoft: 'rgba(91, 147, 230, 0.14)',
		green: '#4caf50',
		amber: '#e2b96b',
	};
}

function roundRect(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	w: number,
	h: number,
	r: number,
): void {
	ctx.beginPath();
	ctx.roundRect(x, y, w, h, r);
}

const FONT_SANS = `'Inter', system-ui, -apple-system, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif`;
const FONT_MONO = `ui-monospace, 'Cascadia Mono', Consolas, monospace`;

/* ============================================================================
 * 1. Hero & Workbench Ambient Light-Field Canvas (motion inView + spring)
 * ========================================================================== */
function initHeroAndStageAmbient(getActiveStage: () => number): void {
	const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const heroCanvas = document.querySelector<HTMLCanvasElement>('[data-mm-hero-canvas]');
	const stageCanvas = document.querySelector<HTMLCanvasElement>('[data-mm-stage-canvas]');

	// Subtle Hero Tactical Light-Field Canvas
	if (heroCanvas) {
		const ctx = heroCanvas.getContext('2d');
		if (ctx) {
			let w = 0;
			let h = 0;
			let dpr = 1;
			let visible = false;
			let rafId = 0;
			let pointerX = 0.5;
			let pointerY = 0.32;
			let smoothX = 0.5;
			let smoothY = 0.32;

			const motes = Array.from({ length: 22 }, (_, i) => ({
				x: ((i * 37) % 100) / 100,
				y: ((i * 53 + 17) % 100) / 100,
				r: 1.1 + (i % 3) * 0.55,
				vx: ((i % 2 === 0 ? 1 : -1) * (0.004 + (i % 5) * 0.0012)),
				vy: -0.003 - (i % 4) * 0.001,
				phase: i * 0.9,
			}));

			const resize = () => {
				const rect = heroCanvas.getBoundingClientRect();
				w = Math.max(1, rect.width);
				h = Math.max(1, rect.height);
				dpr = Math.min(window.devicePixelRatio || 1, 2);
				heroCanvas.width = Math.round(w * dpr);
				heroCanvas.height = Math.round(h * dpr);
			};
			resize();
			new ResizeObserver(resize).observe(heroCanvas);

			const heroEl = heroCanvas.closest<HTMLElement>('.mm-hero');
			heroEl?.addEventListener(
				'pointermove',
				(e) => {
					const r = heroCanvas.getBoundingClientRect();
					if (r.width > 0 && r.height > 0) {
						pointerX = (e.clientX - r.left) / r.width;
						pointerY = (e.clientY - r.top) / r.height;
					}
				},
				{ passive: true },
			);

			const draw = (now: number) => {
				const pal = getPalette();
				ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
				ctx.clearRect(0, 0, w, h);

				smoothX += (pointerX - smoothX) * 0.06;
				smoothY += (pointerY - smoothY) * 0.06;

				// Soft interactive cobalt key-light wash
				const gx = w * (0.5 + (smoothX - 0.5) * 0.24);
				const gy = Math.min(h * 0.45, 190 + (smoothY - 0.3) * 70);
				const grad = ctx.createRadialGradient(gx, gy, 10, gx, gy, Math.max(320, w * 0.44));
				grad.addColorStop(0, pal.isLight ? 'rgba(37, 99, 194, 0.095)' : 'rgba(91, 147, 230, 0.135)');
				grad.addColorStop(0.55, pal.isLight ? 'rgba(190, 170, 155, 0.05)' : 'rgba(91, 147, 230, 0.035)');
				grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
				ctx.fillStyle = grad;
				ctx.fillRect(0, 0, w, h);

				// Faint architectural horizon arcs & telemetry crosshairs
				ctx.strokeStyle = pal.isLight ? 'rgba(37, 99, 194, 0.075)' : 'rgba(132, 179, 247, 0.075)';
				ctx.lineWidth = 1;
				ctx.beginPath();
				ctx.arc(w * 0.5, -180, Math.min(w * 0.46, 520), 0.18 * Math.PI, 0.82 * Math.PI);
				ctx.stroke();

				const t = now * 0.001;
				for (const m of motes) {
					const mx = ((m.x + (reduceMotion ? 0 : m.vx * t)) % 1 + 1) % 1;
					const my = ((m.y + (reduceMotion ? 0 : m.vy * t)) % 1 + 1) % 1;
					const px = mx * w;
					const py = my * Math.min(h, 520);
					const pulse = 0.35 + 0.45 * Math.sin(t * 1.4 + m.phase);
					ctx.fillStyle = pal.isLight
						? `rgba(37, 99, 194, ${(0.16 * pulse).toFixed(3)})`
						: `rgba(132, 179, 247, ${(0.22 * pulse).toFixed(3)})`;
					ctx.beginPath();
					ctx.arc(px, py, m.r, 0, Math.PI * 2);
					ctx.fill();
				}

				if (visible && !reduceMotion) {
					rafId = requestAnimationFrame(draw);
				}
			};

			inView(heroCanvas, () => {
				visible = true;
				cancelAnimationFrame(rafId);
				rafId = requestAnimationFrame(draw);
				return () => {
					visible = false;
					cancelAnimationFrame(rafId);
				};
			});
		}
	}

	// Workbench Right Studio Stage Concentric Telemetry & Key-Light Canvas
	if (stageCanvas) {
		const ctx = stageCanvas.getContext('2d');
		if (ctx) {
			let w = 0;
			let h = 0;
			let dpr = 1;
			let visible = false;
			let rafId = 0;
			const stageState = { glowShift: 0 };

			const resize = () => {
				const rect = stageCanvas.getBoundingClientRect();
				w = Math.max(1, rect.width);
				h = Math.max(1, rect.height);
				dpr = Math.min(window.devicePixelRatio || 1, 2);
				stageCanvas.width = Math.round(w * dpr);
				stageCanvas.height = Math.round(h * dpr);
			};
			resize();
			new ResizeObserver(resize).observe(stageCanvas);

			let lastStage = -1;
			const draw = (now: number) => {
				const pal = getPalette();
				const curStage = getActiveStage();
				if (curStage !== lastStage) {
					lastStage = curStage;
					animate(stageState, { glowShift: curStage / 3 }, { duration: 0.45, ease: [0.22, 1, 0.36, 1] });
				}

				ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
				ctx.clearRect(0, 0, w, h);

				const cx = w * 0.5;
				const cy = h * (0.43 + stageState.glowShift * 0.12);
				const t = now * 0.001;

				const aura = ctx.createRadialGradient(cx, cy, 24, cx, cy, Math.min(w, h) * 0.54);
				aura.addColorStop(0, pal.isLight ? 'rgba(37, 99, 194, 0.12)' : 'rgba(91, 147, 230, 0.17)');
				aura.addColorStop(0.6, pal.isLight ? 'rgba(190, 170, 155, 0.08)' : 'rgba(91, 147, 230, 0.04)');
				aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
				ctx.fillStyle = aura;
				ctx.fillRect(0, 0, w, h);

				// Subtle rotating orbital telemetry rings behind the device bezel
				for (let ring = 0; ring < 2; ring++) {
					const radius = Math.min(w, h) * (0.35 + ring * 0.095);
					ctx.save();
					ctx.translate(cx, cy);
					ctx.rotate((ring === 0 ? 1 : -1) * (reduceMotion ? 0.3 : t * 0.09) + stageState.glowShift * 0.8);
					ctx.strokeStyle = pal.isLight ? 'rgba(37, 99, 194, 0.10)' : 'rgba(132, 179, 247, 0.11)';
					ctx.lineWidth = 1;
					ctx.setLineDash(ring === 0 ? [5, 9] : [2, 12]);
					ctx.beginPath();
					ctx.arc(0, 0, radius, 0, Math.PI * 2);
					ctx.stroke();
					ctx.restore();
				}

				if (visible && !reduceMotion) {
					rafId = requestAnimationFrame(draw);
				}
			};

			inView(stageCanvas, () => {
				visible = true;
				cancelAnimationFrame(rafId);
				rafId = requestAnimationFrame(draw);
				return () => {
					visible = false;
					cancelAnimationFrame(rafId);
				};
			});
		}
	}
}

/* ============================================================================
 * 2. Scroll-Driven Workbench Scrollytelling (motion scroll() + direct click)
 * ========================================================================== */
interface StageTryAction {
	zh: string;
	en: string;
	selector: string;
	ensurePreset?: SimPreset;
}

const STAGE_TRY_ACTIONS: StageTryAction[][] = [
	[
		{ zh: '基建换班', en: 'Base Shift', selector: '[data-act="select-task"][data-val="base"]', ensurePreset: 'tasks' },
		{ zh: '任务日志', en: 'Task Logs', selector: '[data-act="subtab"][data-val="log"]', ensurePreset: 'tasks' },
		{ zh: '点按游戏窗', en: 'Touch Game', selector: '[data-act="vd-touch"]', ensurePreset: 'tasks' },
	],
	[
		{ zh: '最新作业', en: 'Latest', selector: '[data-act="op-cs-sort"][data-val="latest"]', ensurePreset: 'copilot-search' },
		{ zh: '筛选「模组」', en: 'Module Tag', selector: '[data-act="op-cs-tag"]', ensurePreset: 'copilot-search' },
		{ zh: '载入作业', en: 'Load Copilot', selector: '[data-act="op-cs-use"]', ensurePreset: 'copilot-search' },
	],
	[
		{ zh: '间隔执行', en: 'Interval', selector: '[data-act="sched-type"][data-val="interval"]', ensurePreset: 'schedule-edit' },
		{ zh: '添加时间', en: 'Add Time', selector: '[data-act="sched-open-picker"]', ensurePreset: 'schedule-edit' },
		{ zh: '定时列表', en: 'Schedule List', selector: '[data-act="sched-back"]', ensurePreset: 'schedule-edit' },
	],
	[
		{ zh: '展开超级岛', en: 'Super Island', selector: '[data-act="toggle-island"]', ensurePreset: 'desktop' },
		{ zh: '小窗控制', en: 'PiP Controls', selector: '.msim-pip', ensurePreset: 'desktop' },
		{ zh: '打开主界面', en: 'Open App', selector: '[data-act="enter-app"]', ensurePreset: 'desktop' },
	],
];

function initWorkbenchScrollytelling(): () => number {
	const PRESET_MAP: SimPreset[] = ['tasks', 'copilot-search', 'schedule-edit', 'desktop'];
	let activeStage = 0;

	document.querySelectorAll<HTMLElement>('[data-mm-workbench]').forEach((root) => {
		const track = root.closest<HTMLElement>('[data-mm-wb-track]');
		const runway = track?.querySelector<HTMLElement>('[data-mm-wb-runway]') || null;
		const stageEl = root.querySelector<HTMLElement>('[data-mm-wb-stage]');
		const isEn = stageEl?.dataset.locale === 'en';
		const simHead = root.querySelector<HTMLElement>('[data-mm-sim-head]');
		const statusEl = root.querySelector<HTMLElement>('[data-mm-sim-status]');
		const resetBtn = root.querySelector<HTMLButtonElement>('[data-mm-sim-reset]');
		const tryChips = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-mm-try-chip]'));
		const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-mm-tab]'));
		const simScreen = root.querySelector<HTMLElement>('[data-maa-sim-screen]');
		const hintOut = root.querySelector<HTMLElement>('[data-mm-hint-out]');
		const docOut = root.querySelector<HTMLAnchorElement>('[data-mm-doc-out]');
		const docText = root.querySelector<HTMLElement>('[data-mm-doc-text]');

		let manualLockUntil = 0;
		let autoDemoCancelled = false;
		const demoTimers: number[] = [];

		const cancelAutoDemo = () => {
			autoDemoCancelled = true;
			while (demoTimers.length > 0) {
				const t = demoTimers.pop();
				if (t !== undefined) window.clearTimeout(t);
			}
		};

		const syncTryChips = (stageIdx: number) => {
			const group = STAGE_TRY_ACTIONS[stageIdx] || STAGE_TRY_ACTIONS[0];
			tryChips.forEach((chip, idx) => {
				const spec = group[idx];
				if (!spec) return;
				chip.textContent = isEn ? spec.en : spec.zh;
			});
		};

		const setTabProgress = (idx: number, prog: number) => {
			tabs.forEach((btn, i) => {
				const p = i < idx ? 1 : i === idx ? Math.max(0.18, Math.min(1, prog)) : 0;
				btn.style.setProperty('--mm-tab-prog', p.toFixed(3));
			});
		};

		const activate = (index: number, fromScroll = false) => {
			const safe = ((index % tabs.length) + tabs.length) % tabs.length;
			if (fromScroll && safe === activeStage) return;
			cancelAutoDemo();
			activeStage = safe;
			tabs.forEach((btn, i) => btn.setAttribute('aria-selected', String(i === safe)));
			setMaaPhonePreset(simScreen, PRESET_MAP[safe] || 'tasks');
			syncTryChips(safe);
			const active = tabs[safe];
			if (hintOut && active.dataset.mmHint) hintOut.textContent = active.dataset.mmHint;
			if (docOut && active.dataset.mmDocHref) docOut.href = active.dataset.mmDocHref;
			if (docText && active.dataset.mmDocLabel) docText.textContent = active.dataset.mmDocLabel;
			if (!fromScroll) {
				setTabProgress(safe, 1);
			}
		};

		setTabProgress(0, 1);
		syncTryChips(0);

		// Interactive Stage Header: User Interaction Listener, Quick-Try Chips & Reset Button
		simScreen?.addEventListener('mm:sim-hover', () => {
			cancelAutoDemo();
		});
		simScreen?.addEventListener('mm:sim-interact', () => {
			cancelAutoDemo();
			simHead?.setAttribute('data-interacted', 'true');
			if (statusEl && statusEl.dataset.activeText) {
				statusEl.textContent = statusEl.dataset.activeText;
			}
		});

		tryChips.forEach((chip) => {
			chip.addEventListener('click', async () => {
				cancelAutoDemo();
				const idx = Number(chip.dataset.mmTryChip || '0');
				const spec = (STAGE_TRY_ACTIONS[activeStage] || STAGE_TRY_ACTIONS[0])[idx];
				if (!spec || !simScreen) return;
				if (!simScreen.querySelector(spec.selector) && spec.ensurePreset) {
					setMaaPhonePreset(simScreen, spec.ensurePreset);
					await new Promise((r) => window.setTimeout(r, 120));
				}
				await guideTapOnMaaPhoneSim(simScreen, spec.selector, isEn ? spec.en : spec.zh);
			});
		});

		resetBtn?.addEventListener('click', () => {
			cancelAutoDemo();
			resetMaaPhoneSim(simScreen, PRESET_MAP[activeStage] || 'tasks');
			simHead?.removeAttribute('data-interacted');
			if (statusEl && statusEl.dataset.idleText) {
				statusEl.textContent = statusEl.dataset.idleText;
			}
		});

		// Gentle First-Glance Idle Micro-Demo ("Show, Don't Tell") if user hasn't hovered/interacted
		const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (simScreen && !reduceMotion) {
			let hasScheduledDemo = false;
			inView(simScreen, () => {
				if (hasScheduledDemo || autoDemoCancelled) return;
				hasScheduledDemo = true;
				demoTimers.push(
					window.setTimeout(async () => {
						if (autoDemoCancelled || activeStage !== 0) return;
						await guideTapOnMaaPhoneSim(
							simScreen,
							'[data-act="select-task"][data-val="base"]',
							isEn ? 'Click any control' : '可直接点击切换',
						);
					}, 2100),
				);
				demoTimers.push(
					window.setTimeout(async () => {
						if (autoDemoCancelled || activeStage !== 0) return;
						await guideTapOnMaaPhoneSim(
							simScreen,
							'[data-act="select-task"][data-val="roguelike"]',
							isEn ? 'Click to interact' : '可直接点击操作',
						);
					}, 4500),
				);
			});
		}

		const syncFromScroll = () => {
			if (!track || !runway) return;
			const runwayPx = runway.offsetHeight;
			if (runwayPx <= 10) return;
			if (performance.now() < manualLockUntil) return;

			const stickyTop = parseFloat(getComputedStyle(root).top) || 76;
			const trackRect = track.getBoundingClientRect();
			const scrolled = stickyTop - trackRect.top;
			if (scrolled < -24) {
				setTabProgress(activeStage, 1);
				return;
			}
			const p = Math.max(0, Math.min(0.9999, scrolled / runwayPx));
			const stage = Math.min(tabs.length - 1, Math.floor(p * tabs.length));
			const localProg = p * tabs.length - stage;
			if (stage !== activeStage) {
				activate(stage, true);
			}
			setTabProgress(stage, localProg);
		};

		if (track) {
			scroll(() => {
				syncFromScroll();
			}, { target: track });
		}

		const jumpToTab = (idx: number) => {
			manualLockUntil = performance.now() + 680;
			activate(idx, false);

			if (track && runway && runway.offsetHeight > 10) {
				const stickyTop = parseFloat(getComputedStyle(root).top) || 76;
				const trackRect = track.getBoundingClientRect();
				if (trackRect.top <= stickyTop + 16 && trackRect.bottom >= stickyTop + 200) {
					const trackDocTop = window.scrollY + trackRect.top;
					const targetY = trackDocTop - stickyTop + (idx / tabs.length + 0.03) * runway.offsetHeight;
					window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
				}
			}
		};

		tabs.forEach((btn, idx) => {
			btn.addEventListener('click', () => jumpToTab(idx));
			btn.addEventListener('keydown', (e) => {
				if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
					e.preventDefault();
					const next = (idx + 1) % tabs.length;
					jumpToTab(next);
					tabs[next].focus();
				} else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
					e.preventDefault();
					const prev = (idx - 1 + tabs.length) % tabs.length;
					jumpToTab(prev);
					tabs[prev].focus();
				}
			});
		});
	});

	return () => activeStage;
}

/* ============================================================================
 * 3. Four Interactive HiDPI Bento Architecture Canvases
 * ========================================================================== */
type BentoKind = 'dual-display' | 'maa-core' | 'cv-servers' | 'rom-ota';

function initBentoCanvases(): void {
	const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	document.querySelectorAll<HTMLCanvasElement>('[data-mm-bento-canvas]').forEach((canvas) => {
		const kind = canvas.dataset.mmBentoCanvas as BentoKind;
		const isEn = canvas.dataset.locale === 'en';
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		let w = 0;
		let h = 0;
		let dpr = 1;
		let visible = false;
		let rafId = 0;
		let hoverX = -1;
		let hoverY = -1;

		const resize = () => {
			const rect = canvas.getBoundingClientRect();
			w = Math.max(240, rect.width);
			h = Math.max(96, rect.height);
			dpr = Math.min(window.devicePixelRatio || 1, 2.5);
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);
		};
		resize();
		new ResizeObserver(resize).observe(canvas);

		canvas.addEventListener(
			'pointermove',
			(e) => {
				const r = canvas.getBoundingClientRect();
				hoverX = e.clientX - r.left;
				hoverY = e.clientY - r.top;
				if (reduceMotion) draw(performance.now());
			},
			{ passive: true },
		);
		canvas.addEventListener(
			'pointerleave',
			() => {
				hoverX = -1;
				hoverY = -1;
				if (reduceMotion) draw(performance.now());
			},
			{ passive: true },
		);

		const draw = (now: number) => {
			const pal = getPalette();
			const t = reduceMotion ? 1.4 : now * 0.001;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.clearRect(0, 0, w, h);

			if (kind === 'dual-display') {
				drawDualDisplay(ctx, w, h, t, pal, isEn, hoverX);
			} else if (kind === 'maa-core') {
				drawMaaCorePipeline(ctx, w, h, t, pal, isEn, hoverX, hoverY);
			} else if (kind === 'cv-servers') {
				drawCvServers(ctx, w, h, t, pal, isEn, hoverX, hoverY);
			} else if (kind === 'rom-ota') {
				drawRomAndOta(ctx, w, h, t, pal, isEn, hoverX);
			}

			if (visible && !reduceMotion) {
				rafId = requestAnimationFrame(draw);
			}
		};

		// Watch theme toggle so even paused/reduced-motion canvases repaint immediately
		new MutationObserver(() => draw(performance.now())).observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['data-theme'],
		});

		inView(canvas, () => {
			visible = true;
			cancelAnimationFrame(rafId);
			rafId = requestAnimationFrame(draw);
			return () => {
				visible = false;
				cancelAnimationFrame(rafId);
			};
		});
	});
}

function drawDualDisplay(
	ctx: CanvasRenderingContext2D,
	w: number,
	h: number,
	t: number,
	pal: ThemePalette,
	isEn: boolean,
	hoverX: number,
): void {
	const gap = Math.max(34, w * 0.085);
	const laneW = (w - gap) / 2;
	const laneH = h - 10;
	const y0 = 5;

	// Left Lane: Foreground Phone Screen (Chat / Video feed scrolling smoothly)
	const leftHover = hoverX >= 0 && hoverX < laneW;
	roundRect(ctx, 1, y0, laneW - 2, laneH, 10);
	ctx.fillStyle = pal.surfaceRaised;
	ctx.fill();
	ctx.strokeStyle = leftHover ? pal.accent : pal.hairlineStrong;
	ctx.lineWidth = 1;
	ctx.stroke();

	ctx.fillStyle = pal.muted;
	ctx.beginPath();
	ctx.arc(16, y0 + 18, 4, 0, Math.PI * 2);
	ctx.fill();

	ctx.font = `600 12px ${FONT_SANS}`;
	ctx.fillStyle = pal.text;
	ctx.textAlign = 'left';
	ctx.fillText(isEn ? 'Main Screen (Yours)' : '手机主屏幕（归你使用）', 26, y0 + 22);

	// Animated scrolling mini chat/feed cards clipped inside left lane
	ctx.save();
	roundRect(ctx, 12, y0 + 32, laneW - 24, laneH - 42, 6);
	ctx.clip();
	const feedOffset = (t * 14) % 26;
	for (let row = -1; row < 3; row++) {
		const ry = y0 + 36 + row * 26 - feedOffset;
		const isRightBubble = (row + 4) % 2 === 1;
		const bw = Math.min(laneW - 44, (laneW - 36) * (isRightBubble ? 0.58 : 0.72));
		const bx = isRightBubble ? laneW - 16 - bw : 16;
		roundRect(ctx, bx, ry, bw, 18, 5);
		ctx.fillStyle = isRightBubble
			? pal.accentSoft
			: pal.isLight
				? 'rgba(24, 23, 21, 0.06)'
				: 'rgba(255, 255, 255, 0.06)';
		ctx.fill();
	}
	ctx.restore();

	// Center Isolation Bridge
	const midX = laneW + gap / 2;
	const midY = y0 + laneH / 2;
	ctx.strokeStyle = pal.hairlineStrong;
	ctx.setLineDash([3, 3]);
	ctx.beginPath();
	ctx.moveTo(laneW + 4, midY - 11);
	ctx.lineTo(laneW + gap - 4, midY - 11);
	ctx.moveTo(laneW + 4, midY + 11);
	ctx.lineTo(laneW + gap - 4, midY + 11);
	ctx.stroke();
	ctx.setLineDash([]);

	ctx.fillStyle = pal.accentSoft;
	ctx.strokeStyle = pal.accent;
	ctx.lineWidth = 1.2;
	ctx.beginPath();
	ctx.arc(midX, midY, 10.5, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();

	ctx.font = `700 9.5px ${FONT_MONO}`;
	ctx.fillStyle = pal.accentText;
	ctx.textAlign = 'center';
	ctx.fillText('VD', midX, midY + 3.5);

	// Right Lane: Isolated 60 FPS Virtual Display (Tactical grid + animated touch pulse + FPS waveform)
	const rx = laneW + gap;
	const rightHover = hoverX >= rx;
	roundRect(ctx, rx + 1, y0, laneW - 2, laneH, 10);
	ctx.fillStyle = pal.accentSoft;
	ctx.fill();
	ctx.strokeStyle = pal.accent;
	ctx.lineWidth = rightHover ? 1.5 : 1.1;
	ctx.stroke();

	// Pulsing green running dot
	const dotPulse = 0.55 + 0.45 * Math.sin(t * 4.2);
	ctx.fillStyle = pal.green;
	ctx.beginPath();
	ctx.arc(rx + 16, y0 + 18, 4, 0, Math.PI * 2);
	ctx.fill();
	ctx.strokeStyle = `rgba(76, 175, 80, ${(0.45 * dotPulse).toFixed(2)})`;
	ctx.lineWidth = 2;
	ctx.beginPath();
	ctx.arc(rx + 16, y0 + 18, 6.8, 0, Math.PI * 2);
	ctx.stroke();

	ctx.font = `650 12px ${FONT_SANS}`;
	ctx.fillStyle = pal.text;
	ctx.textAlign = 'left';
	ctx.fillText(isEn ? 'Virtual Display · 60 FPS' : '独立虚拟屏 · 60 FPS', rx + 27, y0 + 22);

	// Mini tactical stage waveform + simulated touch ripple
	const waveY = y0 + 50;
	const waveW = laneW - 30;
	ctx.strokeStyle = pal.accent;
	ctx.lineWidth = 1.5;
	ctx.beginPath();
	for (let i = 0; i <= 28; i++) {
		const px = rx + 15 + (i / 28) * waveW;
		const py = waveY + Math.sin(t * 3.6 + i * 0.48) * 5.2 + Math.cos(t * 2.1 - i * 0.25) * 2.4;
		if (i === 0) ctx.moveTo(px, py);
		else ctx.lineTo(px, py);
	}
	ctx.stroke();

	// Simulated touch injection ripple moving between 3 tactical anchors
	const anchorIdx = Math.floor(t * 0.95) % 3;
	const ripplePhase = (t * 0.95) % 1;
	const tx = rx + 28 + anchorIdx * ((waveW - 26) / 2);
	const ty = waveY;
	ctx.strokeStyle = pal.isLight
		? `rgba(30, 142, 78, ${(1 - ripplePhase).toFixed(2)})`
		: `rgba(129, 199, 132, ${(1 - ripplePhase).toFixed(2)})`;
	ctx.lineWidth = 1.6;
	ctx.beginPath();
	ctx.arc(tx, ty, 3 + ripplePhase * 11, 0, Math.PI * 2);
	ctx.stroke();

	ctx.font = `500 11px ${FONT_SANS}`;
	ctx.fillStyle = pal.accentText;
	ctx.fillText(
		isEn ? 'Arknights · Muted · Touch Injected' : '方舟后台托管 · 独立静音 · 自动触控',
		rx + 15,
		y0 + laneH - 12,
	);
}

function drawMaaCorePipeline(
	ctx: CanvasRenderingContext2D,
	w: number,
	h: number,
	t: number,
	pal: ThemePalette,
	isEn: boolean,
	hoverX: number,
	hoverY: number,
): void {
	const stages = isEn
		? ['Login', 'Recruit', 'Base', 'Sanity', 'Auto I.S.', 'RA / Tools']
		: ['开始唤醒', '自动公招', '基建换班', '理智刷图', '自动肉鸽', '生息 / 工具'];

	const cols = 3;
	const gapX = 12;
	const gapY = 14;
	const boxW = (w - gapX * (cols - 1) - 2) / cols;
	const boxH = (h - gapY - 12) / 2;

	// Path order: 0 -> 1 -> 2 -> 5 -> 4 -> 3 (serpentine pipeline)
	const order = [0, 1, 2, 5, 4, 3];
	const centers: Array<{ x: number; y: number; bx: number; by: number }> = [];
	for (let i = 0; i < 6; i++) {
		const col = i % 3;
		const row = Math.floor(i / 3);
		const bx = 1 + col * (boxW + gapX);
		const by = 6 + row * (boxH + gapY);
		centers.push({ x: bx + boxW / 2, y: by + boxH / 2, bx, by });
	}

	// Draw pipeline conduits
	ctx.strokeStyle = pal.hairlineStrong;
	ctx.lineWidth = 1.5;
	ctx.beginPath();
	for (let s = 0; s < order.length - 1; s++) {
		const a = centers[order[s]];
		const b = centers[order[s + 1]];
		ctx.moveTo(a.x, a.y);
		ctx.lineTo(b.x, b.y);
	}
	ctx.stroke();

	// Traveling cobalt execution pulse along serpentine path
	const cycle = (t * 0.72) % order.length;
	const segIdx = Math.floor(cycle);
	const segT = cycle - segIdx;
	const curNode = order[segIdx];
	const nextNode = order[(segIdx + 1) % order.length];

	if (segIdx < order.length - 1) {
		const a = centers[curNode];
		const b = centers[nextNode];
		const px = a.x + (b.x - a.x) * segT;
		const py = a.y + (b.y - a.y) * segT;
		const glow = ctx.createRadialGradient(px, py, 1, px, py, 14);
		glow.addColorStop(0, pal.accent);
		glow.addColorStop(1, 'rgba(91, 147, 230, 0)');
		ctx.fillStyle = glow;
		ctx.beginPath();
		ctx.arc(px, py, 14, 0, Math.PI * 2);
		ctx.fill();
	}

	// Draw nodes
	for (let i = 0; i < 6; i++) {
		const c = centers[i];
		const isHovered = hoverX >= c.bx && hoverX <= c.bx + boxW && hoverY >= c.by && hoverY <= c.by + boxH;
		const isActive = i === curNode || isHovered;
		roundRect(ctx, c.bx, c.by, boxW, boxH, 8);
		ctx.fillStyle = isActive ? pal.accentSoft : pal.surfaceRaised;
		ctx.fill();
		ctx.strokeStyle = isActive ? pal.accent : pal.hairlineStrong;
		ctx.lineWidth = isActive ? 1.35 : 1;
		ctx.stroke();

		ctx.font = `${isActive ? '650' : '550'} 11.5px ${FONT_SANS}`;
		ctx.fillStyle = isActive ? pal.accentText : pal.text;
		ctx.textAlign = 'center';
		ctx.fillText(stages[i], c.x, c.y + 4);
	}
}

function drawCvServers(
	ctx: CanvasRenderingContext2D,
	w: number,
	h: number,
	t: number,
	pal: ThemePalette,
	isEn: boolean,
	hoverX: number,
	hoverY: number,
): void {
	const servers = isEn
		? ['Official CN', 'Bilibili', 'YoStar EN', 'YoStar JP', 'YoStar KR', 'TW (txwy)']
		: ['官服 Official', 'Bilibili', 'YoStar EN', 'YoStar JP', 'YoStar KR', '繁中服 txwy'];

	const cols = 3;
	const gapX = 10;
	const gapY = 10;
	const boxW = (w - gapX * 2 - 2) / cols;
	const boxH = (h - gapY - 14) / 2;

	const activeIdx = Math.floor(t * 0.85) % 6;

	for (let i = 0; i < 6; i++) {
		const col = i % 3;
		const row = Math.floor(i / 3);
		const bx = 1 + col * (boxW + gapX);
		const by = 7 + row * (boxH + gapY);
		const isHovered = hoverX >= bx && hoverX <= bx + boxW && hoverY >= by && hoverY <= by + boxH;
		const targeted = isHovered || (hoverX < 0 && i === activeIdx);

		roundRect(ctx, bx, by, boxW, boxH, 7);
		ctx.fillStyle = targeted ? pal.accentSoft : pal.surfaceRaised;
		ctx.fill();
		ctx.strokeStyle = targeted ? pal.accent : pal.hairlineStrong;
		ctx.lineWidth = 1;
		ctx.stroke();

		ctx.font = `${targeted ? '650' : '550'} 11.5px ${FONT_SANS}`;
		ctx.fillStyle = targeted ? pal.accentText : pal.text;
		ctx.textAlign = 'center';
		ctx.fillText(servers[i], bx + boxW / 2, by + boxH / 2 + 4);

		// Draw OpenCV corner reticle brackets on targeted server
		if (targeted) {
			const cl = 6;
			ctx.strokeStyle = pal.green;
			ctx.lineWidth = 1.6;
			ctx.beginPath();
			// TL
			ctx.moveTo(bx + 3, by + 3 + cl);
			ctx.lineTo(bx + 3, by + 3);
			ctx.lineTo(bx + 3 + cl, by + 3);
			// TR
			ctx.moveTo(bx + boxW - 3 - cl, by + 3);
			ctx.lineTo(bx + boxW - 3, by + 3);
			ctx.lineTo(bx + boxW - 3, by + 3 + cl);
			// BL
			ctx.moveTo(bx + 3, by + boxH - 3 - cl);
			ctx.lineTo(bx + 3, by + boxH - 3);
			ctx.lineTo(bx + 3 + cl, by + boxH - 3);
			// BR
			ctx.moveTo(bx + boxW - 3 - cl, by + boxH - 3);
			ctx.lineTo(bx + boxW - 3, by + boxH - 3);
			ctx.lineTo(bx + boxW - 3, by + boxH - 3 - cl);
			ctx.stroke();
		}
	}
}

function drawRomAndOta(
	ctx: CanvasRenderingContext2D,
	w: number,
	h: number,
	t: number,
	pal: ThemePalette,
	isEn: boolean,
	hoverX: number,
): void {
	const topH = 40;
	const botY = 54;
	const botH = h - botY - 4;

	// Top Bar: Supported Vendor ROM Heartbeat (Explicitly HarmonyOS 4, excluding 5/6/7)
	roundRect(ctx, 1, 6, w - 2, topH, 8);
	ctx.fillStyle = pal.surfaceRaised;
	ctx.fill();
	ctx.strokeStyle = pal.hairlineStrong;
	ctx.lineWidth = 1;
	ctx.stroke();

	const roms = ['HyperOS', 'ColorOS', 'OriginOS', 'HarmonyOS 4', 'One UI'];
	ctx.font = `600 11.5px ${FONT_SANS}`;
	ctx.textAlign = 'left';

	let curX = 14;
	const pulseIdx = Math.floor(t * 1.1) % roms.length;
	for (let i = 0; i < roms.length; i++) {
		const active = i === pulseIdx || (hoverX >= curX - 4 && hoverX <= curX + 76);
		ctx.fillStyle = active ? pal.green : pal.muted;
		ctx.beginPath();
		ctx.arc(curX + 3, 26, active ? 3.2 : 2.3, 0, Math.PI * 2);
		ctx.fill();

		ctx.fillStyle = active ? pal.text : pal.muted;
		ctx.fillText(roms[i], curX + 10, 30);
		curX += ctx.measureText(roms[i]).width + 24;
	}

	// Unsupported HarmonyOS 5/6/7 explicit notice badge on far right (when width permits)
	if (w >= 430) {
		const note = isEn ? 'HarmonyOS 5/6/7 N/A' : '不支持 HarmonyOS 5/6/7';
		ctx.font = `500 10.5px ${FONT_SANS}`;
		ctx.fillStyle = pal.muted;
		ctx.textAlign = 'right';
		ctx.fillText(note, w - 14, 30);
	}

	// Bottom Dual Update Channels with animated streaming OTA progress bar
	const halfW = (w - 14) / 2;

	// Left: GitHub Releases
	roundRect(ctx, 1, botY, halfW, botH, 8);
	ctx.fillStyle = pal.surfaceRaised;
	ctx.fill();
	ctx.strokeStyle = pal.hairline;
	ctx.stroke();

	ctx.font = `500 11px ${FONT_SANS}`;
	ctx.fillStyle = pal.muted;
	ctx.textAlign = 'left';
	ctx.fillText(isEn ? 'GitHub Releases · Auto-check' : 'GitHub 官方源 · 自动检查更新', 14, botY + botH / 2 + 4);

	// Right: MirrorChyan High-Speed OTA Stream
	const rx = halfW + 13;
	roundRect(ctx, rx, botY, halfW, botH, 8);
	ctx.fillStyle = pal.accentSoft;
	ctx.fill();
	ctx.strokeStyle = pal.accent;
	ctx.lineWidth = 1;
	ctx.stroke();

	// Animated shimmer bar at bottom of MirrorChyan card
	ctx.save();
	roundRect(ctx, rx, botY, halfW, botH, 8);
	ctx.clip();
	const progW = halfW * 0.36;
	const progX = rx - progW + ((t * 0.55) % 1) * (halfW + progW * 1.4);
	const barGrad = ctx.createLinearGradient(progX, 0, progX + progW, 0);
	barGrad.addColorStop(0, 'rgba(91, 147, 230, 0)');
	barGrad.addColorStop(0.5, pal.isLight ? 'rgba(37, 99, 194, 0.28)' : 'rgba(132, 179, 247, 0.32)');
	barGrad.addColorStop(1, 'rgba(91, 147, 230, 0)');
	ctx.fillStyle = barGrad;
	ctx.fillRect(progX, botY + botH - 3, progW, 3);
	ctx.restore();

	ctx.font = `600 11px ${FONT_SANS}`;
	ctx.fillStyle = pal.accentText;
	ctx.textAlign = 'left';
	ctx.fillText(isEn ? 'MirrorChyan CDK · High-speed OTA' : 'Mirror酱 CDK · 国内高速增量热更', rx + 14, botY + botH / 2 + 4);
}

export function initLandingExperience(): void {
	const syncHeader = () => {
		if (window.scrollY > 10) {
			document.documentElement.setAttribute('data-mm-scrolled', '');
		} else {
			document.documentElement.removeAttribute('data-mm-scrolled');
		}
	};
	syncHeader();
	window.addEventListener('scroll', syncHeader, { passive: true });

	const getActiveStage = initWorkbenchScrollytelling();
	initHeroAndStageAmbient(getActiveStage);
	initBentoCanvases();
}
