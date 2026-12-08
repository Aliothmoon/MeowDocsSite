// Shared 1:1 Jetpack Compose UI HTML Primitives for MaaMeow Simulator
import { SIM_ICONS } from './simIcons';
import type { SimLocale } from './simTypes';

export function escapeHtml(str: string): string {
	return str
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

export function renderCheckbox(checked: boolean, act?: string, val?: string, disabled = false): string {
	const actAttr = act && !disabled ? ` data-act="${act}"` : '';
	const valAttr = val !== undefined ? ` data-val="${escapeHtml(val)}"` : '';
	const disAttr = disabled ? ' data-disabled="true"' : '';
	return `<span class="msim-checkbox" data-checked="${checked}"${actAttr}${valAttr}${disAttr}>${SIM_ICONS.check}</span>`;
}

export function renderRadio(selected: boolean, disabled = false): string {
	return `<span class="msim-radio" data-checked="${selected}"${disabled ? ' data-disabled="true"' : ''}></span>`;
}

export function renderSwitch(checked: boolean, act: string, val?: string, disabled = false): string {
	const valAttr = val !== undefined ? ` data-val="${escapeHtml(val)}"` : '';
	return `<button type="button" class="msim-switch" role="switch" aria-checked="${checked}"${disabled ? ' disabled' : ` data-act="${act}"`}${valAttr}></button>`;
}

export function renderSubTabs(
	locale: SimLocale,
	activeTab: 0 | 1,
	act: string,
	labels?: { zh0: string; en0: string; zh1: string; en1: string },
): string {
	const isEn = locale === 'en';
	const t0 = isEn ? (labels?.en0 ?? 'General') : (labels?.zh0 ?? '常规设置');
	const t1 = isEn ? (labels?.en1 ?? 'Advanced') : (labels?.zh1 ?? '高级设置');
	return `
		<div class="msim-cfg-tabs">
			<button type="button" class="msim-cfg-tab" data-active="${activeTab === 0}" data-act="${act}" data-val="0">${escapeHtml(t0)}</button>
			<button type="button" class="msim-cfg-tab" data-active="${activeTab === 1}" data-act="${act}" data-val="1">${escapeHtml(t1)}</button>
		</div>
	`;
}

export function renderDivider(thin = false): string {
	return `<div class="msim-p-divider${thin ? ' is-thin' : ''}"></div>`;
}

export function renderTipIcon(tipKey: string, expanded: boolean): string {
	return `<button type="button" class="msim-info-btn" data-open="${expanded}" data-act="toggle-tip" data-val="${escapeHtml(tipKey)}" aria-label="Tip">${SIM_ICONS.info}</button>`;
}

export function renderTipContent(tipText: string, visible: boolean): string {
	if (!visible) return '';
	return `<div class="msim-tip-surface">${escapeHtml(tipText)}</div>`;
}

export function renderCheckRow(opts: {
	checked: boolean;
	label: string;
	act: string;
	val?: string;
	disabled?: boolean;
	subtitle?: string;
	inlineSubtitle?: boolean;
	tipKey?: string;
	tipText?: string;
	tipOpen?: boolean;
	indent?: boolean;
}): string {
	const dis = Boolean(opts.disabled);
	const valAttr = opts.val !== undefined ? ` data-val="${escapeHtml(opts.val)}"` : '';
	const clickAttr = dis ? '' : ` data-act="${opts.act}"${valAttr}`;
	const tipBtn = opts.tipKey ? renderTipIcon(opts.tipKey, Boolean(opts.tipOpen)) : '';
	const subHtml = opts.subtitle
		? `<span class="msim-cb-sub">${escapeHtml(opts.subtitle)}</span>`
		: '';
	const labelBody = opts.inlineSubtitle && opts.subtitle
		? `<span class="msim-cb-inline"><span class="msim-cb-lbl">${escapeHtml(opts.label)}</span>${subHtml}</span>`
		: `<span class="msim-cb-col"><span class="msim-cb-lbl">${escapeHtml(opts.label)}</span>${subHtml}</span>`;

	return `
		<div class="msim-cb-wrap${opts.indent ? ' is-indent' : ''}${dis ? ' is-disabled' : ''}">
			<div class="msim-cb-line">
				<div class="msim-cb-hit"${clickAttr}>
					${renderCheckbox(opts.checked, undefined, undefined, dis)}
					${labelBody}
				</div>
				${tipBtn}
			</div>
			${opts.tipText ? renderTipContent(opts.tipText, Boolean(opts.tipOpen)) : ''}
		</div>
	`;
}

export function renderSelectableChipGroup<T extends string | number>(opts: {
	label?: string;
	selected: T;
	options: Array<{ value: T; label: string; disabled?: boolean }>;
	act: string;
	disabled?: boolean;
	mediumLabel?: boolean;
}): string {
	const disAll = Boolean(opts.disabled);
	return `
		<div class="msim-chip-group${disAll ? ' is-disabled' : ''}">
			${opts.label ? `<span class="msim-chip-label${opts.mediumLabel ? ' is-med' : ''}">${escapeHtml(opts.label)}</span>` : ''}
			<div class="msim-chip-flow">
				${opts.options
					.map((o) => {
						const isSel = String(o.value) === String(opts.selected);
						const itemDis = disAll || Boolean(o.disabled);
						return `<button type="button" class="msim-chip" data-selected="${isSel}"${itemDis ? ' disabled' : ` data-act="${opts.act}" data-val="${escapeHtml(String(o.value))}"`}>${escapeHtml(o.label)}</button>`;
					})
					.join('')}
			</div>
		</div>
	`;
}

export function renderFilterChipBox(opts: {
	items: Array<{ key: string; label: string }>;
	selectedKeys: string[];
	act: string;
	locale: SimLocale;
}): string {
	const selSet = new Set(opts.selectedKeys);
	const countText =
		opts.selectedKeys.length > 0
			? `<div class="msim-filter-count">${opts.locale === 'en' ? `${opts.selectedKeys.length} selected` : `已选 ${opts.selectedKeys.length} 个`}</div>`
			: '';
	return `
		<div class="msim-filter-box">
			<div class="msim-filter-flow">
				${opts.items
					.map((item) => {
						const isSel = selSet.has(item.key);
						return `<button type="button" class="msim-filter-chip" data-selected="${isSel}" data-act="${opts.act}" data-val="${escapeHtml(item.key)}">${isSel ? SIM_ICONS.checkFill : ''}<span>${escapeHtml(item.label)}</span></button>`;
					})
					.join('')}
			</div>
			${countText}
		</div>
	`;
}

export function renderOutlinedField(opts: {
	fieldId: string;
	value: string;
	inputAct: string;
	label?: string;
	placeholder?: string;
	numeric?: boolean;
	halfWidth?: boolean;
	disabled?: boolean;
	error?: boolean;
	trailingHtml?: string;
}): string {
	return `
		<div class="msim-tf-wrap${opts.halfWidth ? ' is-half' : ''}${opts.disabled ? ' is-disabled' : ''}${opts.error ? ' is-error' : ''}">
			${opts.label ? `<span class="msim-tf-label">${escapeHtml(opts.label)}</span>` : ''}
			<input
				type="text"
				${opts.numeric ? 'inputmode="numeric"' : ''}
				class="msim-tf-input"
				data-field-id="${escapeHtml(opts.fieldId)}"
				data-input-act="${escapeHtml(opts.inputAct)}"
				value="${escapeHtml(opts.value)}"
				${opts.placeholder ? `placeholder="${escapeHtml(opts.placeholder)}"` : ''}
				${opts.disabled ? 'disabled' : ''}
			/>
			${opts.trailingHtml ?? ''}
		</div>
	`;
}

export function renderRecruitTimeSelector(opts: {
	idPrefix: string;
	hour: number;
	min: number;
	hourAct: string;
	minAct: string;
	enabled: boolean;
}): string {
	const hh = String(opts.hour).padStart(2, '0');
	const mm = String(opts.min).padStart(2, '0');
	return `
		<div class="msim-time-sel${opts.enabled ? '' : ' is-disabled'}">
			<input
				type="text"
				inputmode="numeric"
				class="msim-time-box"
				data-field-id="${escapeHtml(opts.idPrefix)}-h"
				data-input-act="${escapeHtml(opts.hourAct)}"
				value="${hh}"
				${opts.enabled ? '' : 'disabled'}
			/>
			<span class="msim-time-colon">:</span>
			<input
				type="text"
				inputmode="numeric"
				class="msim-time-box"
				data-field-id="${escapeHtml(opts.idPrefix)}-m"
				data-input-act="${escapeHtml(opts.minAct)}"
				value="${mm}"
				${opts.enabled ? '' : 'disabled'}
			/>
		</div>
	`;
}

const WEEKDAY_SPECS = [
	{ key: 'MON', zh: '周一', en: 'Monday' },
	{ key: 'TUE', zh: '周二', en: 'Tuesday' },
	{ key: 'WED', zh: '周三', en: 'Wednesday' },
	{ key: 'THU', zh: '周四', en: 'Thursday' },
	{ key: 'FRI', zh: '周五', en: 'Friday' },
	{ key: 'SAT', zh: '周六', en: 'Saturday' },
	{ key: 'SUN', zh: '周日', en: 'Sunday' },
];

export function renderWeeklyScheduleSection(opts: {
	locale: SimLocale;
	enabled: boolean;
	days: string[];
	toggleAct: string;
	dayAct: string;
	tipKey: string;
	tipOpen: boolean;
}): string {
	const isEn = opts.locale === 'en';
	const daySet = new Set(opts.days);
	return `
		<div class="msim-weekly-sec">
			${renderCheckRow({
				checked: opts.enabled,
				label: isEn ? 'Weekly Schedule' : '启用周计划',
				act: opts.toggleAct,
				tipKey: opts.tipKey,
				tipOpen: opts.tipOpen,
				tipText: isEn
					? 'When enabled, this task only runs on selected days (based on server time, with reset at 04:00).'
					: '启用后仅在勾选的日期执行该任务（使用游戏服务器时间，04:00 换日）',
			})}
			${
				opts.enabled
					? `<div class="msim-week-flow">
						${WEEKDAY_SPECS.map((d) => {
							const sel = daySet.has(d.key);
							return `<button type="button" class="msim-week-chip" data-selected="${sel}" data-act="${opts.dayAct}" data-val="${d.key}">${isEn ? d.en : d.zh}</button>`;
						}).join('')}
					</div>`
					: ''
			}
		</div>
	`;
}

export function renderStageBadge(text: string): string {
	return `<span class="msim-primary-badge">${escapeHtml(text)}</span>`;
}

export function renderM3Slider(opts: {
	fieldId: string;
	inputAct: string;
	min: number;
	max: number;
	step?: number;
	value: number;
}): string {
	const span = Math.max(0.0001, opts.max - opts.min);
	const ratio = Math.max(0, Math.min(1, (opts.value - opts.min) / span));
	const step = opts.step ?? 1;
	return `
		<div class="msim-m3-slider" style="--p:${ratio.toFixed(4)};">
			<div class="msim-m3-slider-track-active"></div>
			<div class="msim-m3-slider-thumb"></div>
			<div class="msim-m3-slider-track-inactive">
				<span class="msim-m3-slider-stop"></span>
			</div>
			<input
				type="range"
				class="msim-m3-slider-input"
				min="${opts.min}"
				max="${opts.max}"
				step="${step}"
				value="${opts.value}"
				data-field-id="${escapeHtml(opts.fieldId)}"
				data-input-act="${escapeHtml(opts.inputAct)}"
			/>
		</div>
	`;
}

export function updateM3SliderVisual(inputEl: HTMLInputElement): void {
	const wrap = inputEl.closest<HTMLElement>('.msim-m3-slider');
	if (!wrap) return;
	const min = parseFloat(inputEl.min || '0');
	const max = parseFloat(inputEl.max || '100');
	const val = parseFloat(inputEl.value || String(min));
	const ratio = Math.max(0, Math.min(1, (val - min) / Math.max(0.0001, max - min)));
	wrap.style.setProperty('--p', ratio.toFixed(4));
}
