/**
 * A dashboard card for what is drawing power: any power sensors, from whole areas or one by one, with each one's draw now,
 * its last 24 hours and the energy they add up to. Optionally the rooms as pills or tiles that filter the list, a chart of
 * the consumers against the whole home, toggles for their switches, and extras below the list or in tabs: running
 * appliances, the draw at night, the consumers' share of the home and what stands out.
 */
import { LitElement, css, html, nothing, svg } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";

import { CARD_VERSION, DEFAULT_SCROLL_INDICATOR, HOT_W } from "./const";
import {
    areaOf,
    baseline,
    byArea,
    consumersOf,
    deviceName,
    everyone,
    hourlyOf,
    hourStart,
    idleBelow,
    isPowerSensor,
    lastDay,
    lastDayEnergy,
    rest,
    sorted,
    split,
    totalPower,
    unusual,
    watts,
} from "./consumers";
import type { Consumer } from "./consumers";
import "./editor";
import { ScrollFade, fadeStyles, scrollIndicator, validScrollIndicator } from "./fade";
import type { HomeAssistant, StatisticRow } from "./hass";
import { gridMinRows, heightCardSize, heightStyle, validHeight } from "./height";
import { browserLanguage, translate } from "./localize/localize";
import { SideScroll, sideScrollStyles } from "./side-scroll";
import { drawnScale, fillLimit, filledHeight, filledStyle, heldSpare, spareRoom, validRowStep } from "./rows";
import type { Extra, PowerConsumersCardConfig } from "./types";

console.info(
    `%c  POWER-CONSUMERS-CARD \n%c  ${CARD_VERSION}    `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray",
);

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL?: string;
    preview?: boolean;
}

const registry = window as unknown as { customCards?: CardRegistration[] };
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
    type: "power-consumers-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/power-consumers-card",
    preview: true,
});

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

/** How often the hourly statistics are fetched again, besides at each new hour. */
const REFETCH_MS = 15 * 60_000;

/** The days of statistics fetched: the last 24 hours and the days the baseline and the alerts compare with. */
const FETCH_DAYS = 8;

const EXTRAS: Extra[] = ["devices", "baseline", "share", "alerts"];

/** WashData's program states that name no program (its sensor.py, 0.6.2). */
const NO_PROGRAM = ["off", "none", "unknown", "unavailable", "starting", "detecting...", ""];

/**
 * A held card's header, status line, the line under the list and its padding and border, without its one row. Measured
 * live, as is a row: 52 px with its blocks, 63 with its line over its bar.
 */
const MINIMUM_PX = 44 + 19 + 40 + 26;
const ROW_PX = { bar: 63, blocks: 52 };

/** The chart's own height before it takes any room left over. */
const CHART_PX = 56;

/** The tabs' row and the gap under it, when the extras are in tabs. Measured live: 29 px and 8. */
const TABS_PX = 37;

const px = (value: string) => parseFloat(value) || 0;

/**
 * A chart's faint grid, behind its lines: across it at the shares of its height given, and down it at its quarters, where
 * the 24 hours' axis has its labels.
 */
const chartGrid = (width: number, height: number, across: number[]) =>
    svg`${across.map((share) => svg`<line class="grid" x1="0" x2=${width} y1=${share * height} y2=${share * height} />`)}${[
        0.25, 0.5, 0.75,
    ].map((share) => svg`<line class="grid" x1=${share * width} x2=${share * width} y1="0" y2=${height} />`)}`;

/** The parts the card itself puts in its ha-card, one after another. */
const CARD_PARTS = [".hd", ".hd-sub", ".chart", ".rooms", ".tabs", ".list"].map((part) => `:scope > ${part}`).join(", ");

@customElement("power-consumers-card")
export class PowerConsumersCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    /** Set by the dashboard: "grid" in a sections view. */
    @property({ attribute: false }) public layout?: string;
    @state() private config?: PowerConsumersCardConfig;
    /** The area the rooms filter the list to, or undefined for all. */
    @state() private room?: string;
    /** Whether the consumers behind the line under the list are shown too. */
    @state() private open = false;
    /** The tab picked by hand when the extras are in tabs, "list" or an extra. Until one is, the configured default is open. */
    @state() private tab?: string;
    /** Hourly means by entity, from the recorder. */
    @state() private hours = new Map<string, Map<number, number>>();
    @state() private filled = 0;
    @state() private spare = 0;
    @state() private width = 0;
    /** While the fold slides open or shut, so the rows the card fills move with it. */
    @state() private sliding = false;
    /** The tabs' row and the gap under it as last measured, as how they wrap depends on the width and the language. */
    @state() private tabsHeight = TABS_PX;
    private fetchedFor = "";
    private fetchedAt = 0;
    private fetching = false;
    private timer?: number;
    private frame?: number;
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measureSoon());
    private consumers: Consumer[] = [];
    /** Whether a row names its area: not when the rows are grouped by area, filtered to one or all in the same. */
    private showAreas = false;
    private slideTimer?: number;
    private watched: string[] = [];

    constructor() {
        super();
        new ScrollFade(
            this,
            () => (this.heightStyle() ? this.renderRoot.querySelectorAll<HTMLElement>(".list") : []),
            () => scrollIndicator(this.config ?? {}, DEFAULT_SCROLL_INDICATOR),
        );
        new SideScroll(this, () => this.renderRoot.querySelectorAll<HTMLElement>(".side-scroll"));
    }

    public static getConfigElement(): HTMLElement {
        return document.createElement("power-consumers-card-editor");
    }

    /** The power sensors of the area that has the most, all shown, so the card shows something from the card picker. */
    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        const counts = new Map<string, number>();
        for (const state of Object.values(hass?.states ?? {})) {
            const area = hass && isPowerSensor(state) ? areaOf(hass, state!.entity_id) : undefined;
            if (area) counts.set(area, (counts.get(area) ?? 0) + 1);
        }
        const area = [...counts].sort((a, b) => b[1] - a[1])[0]?.[0];
        return { areas: area ? [area] : [], rooms: "pills", chart: true };
    }

    public setConfig(config: PowerConsumersCardConfig): void {
        if (
            !config ||
            (config.areas !== undefined && !Array.isArray(config.areas)) ||
            (config.entities !== undefined && !Array.isArray(config.entities)) ||
            (config.exclude !== undefined && !Array.isArray(config.exclude)) ||
            (config.extras !== undefined && !Array.isArray(config.extras))
        ) {
            throw new Error(translate(browserLanguage(), "common.invalid_configuration"));
        }
        const choices: [unknown, string[]][] = [
            [config.show, ["all", "top", "fold", "none"]],
            [config.sort, ["power", "fixed"]],
            [config.row_style, ["bar", "blocks"]],
            [config.rooms, ["pills", "tiles", "none"]],
            [config.extras_position, ["below", "tabs"]],
            [config.default_tab, ["consumers", ...EXTRAS]],
        ];
        if (choices.some(([value, allowed]) => value != null && !allowed.includes(String(value)))) {
            throw new Error(translate(browserLanguage(), "common.invalid_configuration"));
        }
        if (!validHeight(config)) throw new Error(translate(browserLanguage(), "common.invalid_height"));
        if (!validRowStep(config)) throw new Error(translate(browserLanguage(), "common.invalid_row_step"));
        if (!validScrollIndicator(config)) throw new Error(translate(browserLanguage(), "common.invalid_scroll_indicator"));
        // The statistics are fetched again only when the sensors change, which willUpdate sees, not on every edit.
        this.config = { ...config };
    }

    public getCardSize(): number {
        return heightCardSize(this.config ?? {}, 2 + Math.min(this.consumers.length, 8), this.minimumHeight());
    }

    public getGridOptions(): Record<string, unknown> {
        return { columns: 12, min_columns: 9, rows: "auto", min_rows: gridMinRows(this.minimumHeight()) };
    }

    private minimumHeight(): number {
        const tabs = this.config?.extras_position === "tabs" && (this.config.extras?.length ?? 0) > 0;
        return MINIMUM_PX + ROW_PX[this.config?.row_style ?? "bar"] + (this.config?.chart ? CHART_PX : 0) + (tabs ? this.tabsHeight : 0);
    }

    public connectedCallback(): void {
        super.connectedCallback();
        // At each new hour the recorder has another mean, and every 15 minutes the fetch catches up after a missed one.
        this.timer = window.setInterval(() => {
            if (hourStart(Date.now()) > this.fetchedAt || Date.now() - this.fetchedAt > REFETCH_MS) this.fetchedFor = "";
            this.requestUpdate();
        }, 60_000);
        // A card moved in edit mode is disconnected and connected again, and its observers start over at the next render.
        this.requestUpdate();
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        window.clearInterval(this.timer);
        this.resizes?.disconnect();
        cancelAnimationFrame(this.frame ?? 0);
        window.clearTimeout(this.slideTimer);
        this.sliding = false;
    }

    protected shouldUpdate(changed: PropertyValues): boolean {
        if (changed.size > 1 || !changed.has("hass")) return true;
        const old = changed.get("hass") as HomeAssistant | undefined;
        if (!old || !this.hass || old.entities !== this.hass.entities || old.areas !== this.hass.areas) return true;
        return this.watched.some((entity) => old.states[entity] !== this.hass!.states[entity]) || !this.fetchedFor;
    }

    protected willUpdate(): void {
        if (!this.hass || !this.config) return;
        this.consumers = consumersOf(this.hass, this.config, (state) => deviceName(this.hass!, state));
        const each = everyone(this.consumers);
        const extra = [this.config.house_total, ...each.flatMap((c) => [c.switch, c.running, ...Object.values(c.washdata ?? {})])].filter(
            Boolean,
        ) as string[];
        this.watched = [...each.map((c) => c.entity), ...extra];
        const ids = [...each.map((c) => c.entity), this.config.house_total].filter(Boolean).join(",");
        if (ids !== this.fetchedFor && !this.fetching) void this.fetchHours(ids);
        if (this.room && !this.consumers.some((c) => c.area === this.room)) this.room = undefined;
        this.showAreas = !this.config.group_by_area && !this.room && new Set(this.consumers.map((c) => c.area)).size > 1;
    }

    /** The recorder's hourly means of every consumer and the home's total for the last days, in watts. */
    private async fetchHours(ids: string): Promise<void> {
        if (!this.hass || !ids) return;
        this.fetching = true;
        const now = Date.now();
        try {
            const rows = await this.hass.callWS<Record<string, StatisticRow[]>>({
                type: "recorder/statistics_during_period",
                start_time: new Date(hourStart(now) - FETCH_DAYS * DAY_MS).toISOString(),
                statistic_ids: ids.split(","),
                period: "hour",
                types: ["mean"],
                units: { power: "W" },
            });
            this.hours = new Map(Object.entries(rows).map(([id, list]) => [id, hourlyOf(list)]));
        } catch (error) {
            // Without statistics the rows still show their draw now, so the card carries on and tries again later.
            console.warn("power-consumers-card: no statistics", error);
        } finally {
            this.fetchedFor = ids;
            this.fetchedAt = now;
            this.fetching = false;
        }
    }

    protected updated(): void {
        const card = this.renderRoot.querySelector("ha-card");
        if (card) this.resizes?.observe(card);
        this.measureSoon();
    }

    private measureSoon(): void {
        cancelAnimationFrame(this.frame ?? 0);
        this.frame = requestAnimationFrame(() => this.fillRows());
    }

    /**
     * In a sections view whose rows are left automatic, the card takes the whole rows its content needs, or the half rows
     * with `row_step: half`, up to the limit of a card that grows up to one. The room left over goes to the chart, or with
     * no chart between the parts.
     */
    private fillRows(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (!card || !card.clientWidth) return;
        const scale = drawnScale(card);
        const width = Math.round(card.getBoundingClientRect().width / scale);
        if (width !== this.width) this.width = width;
        const limit = fillLimit(this.config ?? {}, this.layout, this.minimumHeight());
        const held = !limit && Boolean(this.heightStyle());
        if (!limit && !held) {
            if (this.filled) this.filled = 0;
            if (this.spare) this.spare = 0;
            return;
        }
        const style = getComputedStyle(card);
        let content = px(style.borderTopWidth) + px(style.borderBottomWidth) + px(style.paddingTop) + px(style.paddingBottom);
        const parts = [...card.querySelectorAll<HTMLElement>(CARD_PARTS)];
        const tabs = card.querySelector<HTMLElement>(":scope > .tabs");
        const tabsHeight = tabs ? Math.ceil(tabs.getBoundingClientRect().height / scale + px(style.rowGap)) : TABS_PX;
        if (tabsHeight !== this.tabsHeight) this.tabsHeight = tabsHeight;
        for (const part of parts) {
            const partStyle = getComputedStyle(part);
            const inner = part.classList.contains("list") ? (part.firstElementChild as HTMLElement | null) : null;
            const height = part.classList.contains("list")
                ? (inner?.getBoundingClientRect().height ?? 0) / scale + this.foldChange(part, scale)
                : part.classList.contains("chart")
                  ? // The chart has grown by the spare room given to it, which is no content of its own.
                    part.getBoundingClientRect().height / scale - this.spare
                  : part.getBoundingClientRect().height / scale;
            content += px(partStyle.marginTop) + height + px(partStyle.marginBottom);
        }
        content += Math.max(0, parts.length - 1) * px(style.rowGap);
        if (held) {
            const spare = heldSpare(card.getBoundingClientRect().height / scale, content);
            if (this.filled) this.filled = 0;
            if (spare !== this.spare) this.spare = spare;
            return;
        }
        const filled = filledHeight(content, this.config ?? {}, limit);
        const spare = spareRoom(filled, content);
        if (filled !== this.filled) this.filled = filled;
        if (spare !== this.spare) this.spare = spare;
    }

    /**
     * How much the fold will still grow or shrink before its slide ends, so the card is on its rows as a slide begins. Shut,
     * it ends at nothing, open at its content's height.
     */
    private foldChange(list: HTMLElement, scale: number): number {
        const fold = list.querySelector<HTMLElement>(".fold");
        if (!fold) return 0;
        const end = fold.classList.contains("open") ? ((fold.firstElementChild as HTMLElement | null)?.scrollHeight ?? 0) : 0;
        return end - fold.getBoundingClientRect().height / scale;
    }

    private heightStyle(): string {
        return heightStyle(this.config ?? {}, this.layout, this.minimumHeight());
    }

    private cardStyle(): string {
        const style = filledStyle(this.config ?? {}, this.layout, this.minimumHeight(), this.filled);
        return [style, this.spare ? `--pc-spare: ${this.spare}px` : ""].filter(Boolean).join("; ");
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.config || !this.hass) return nothing;
        const config = this.config;
        const now = Date.now();
        const all = this.consumers;
        const inRoom = this.room ? all.filter((c) => c.area === this.room) : all;
        const extras = (config.extras ?? []).filter((extra) => EXTRAS.includes(extra));
        const tabs = config.extras_position === "tabs" && extras.length > 0;
        // With no rows shown, the consumers' tab goes and the extras are all there is.
        const listed = config.show !== "none";
        const keys: string[] = [...(listed ? ["list"] : []), ...(tabs ? extras : [])];
        const preset = config.default_tab === "consumers" ? "list" : config.default_tab;
        const tab = tabs ? ([this.tab, preset].find((key) => key !== undefined && keys.includes(key)) ?? keys[0]!) : "list";
        const house = config.house_total ? watts(this.hass.states[config.house_total]) : null;
        const held = Boolean(this.heightStyle());
        // Held, the tiles scroll with the list, as how many rows of them there are depends on the rooms, and the minimum
        // height on the configuration alone. The pills keep to one line.
        const roomsScroll = held && config.rooms === "tiles";
        const classes = [held && "held", config.chart && "charted", tabs && "tabbed", this.sliding && "sliding"].filter(Boolean).join(" ");
        return html`<ha-card class=${classes} style=${this.cardStyle()} @transitionend=${this.slid}>
            ${this.header(all, house)} ${config.chart ? this.chart(inRoom, now) : nothing} ${roomsScroll ? nothing : this.rooms(all)}
            ${
                tabs
                    ? html`<div class="tabs side-scroll" role="tablist">
                          ${keys.map(
                              (key) =>
                                  html`<button
                                      role="tab"
                                      aria-selected=${tab === key}
                                      class=${tab === key ? "on" : ""}
                                      @click=${() => (this.tab = key)}
                                  >
                                      ${this.text(key === "list" ? "common.consumers" : `extras.${key}`)}
                                  </button>`,
                          )}
                      </div>`
                    : nothing
            }
            <div class="list">
                <div class="list-body">
                    ${roomsScroll ? this.rooms(all) : nothing}
                    ${
                        tab === "list"
                            ? listed
                                ? this.list(inRoom, now)
                                : nothing
                            : html`<div class="extra-tab">${this.extra(tab as Extra, all, now, house)}</div>`
                    }
                    ${
                        !tabs && extras.length
                            ? html`<div class="extras">
                                  ${extras.map(
                                      (extra) =>
                                          html`<div class="extra">
                                              <h3>${this.text(`extras.${extra}`)}</h3>
                                              ${this.extra(extra, all, now, house)}
                                          </div>`,
                                  )}
                              </div>`
                            : nothing
                    }
                </div>
            </div>
            <div class="marker" hidden></div>
            <div class="tip" role="tooltip" hidden></div>
        </ha-card>`;
    }

    /**
     * The popup over a chart of the last 24 hours: the hour nearest the pointer, what was drawn in it by `lines`, and a
     * line down the chart at that hour with a dot on each of its lines, at `dots` down from the top as a share of its
     * height. A line's hours are its points, a row of blocks' hours its cells. Drawn by hand, not with the redraw of the
     * card, as it follows every movement of the mouse.
     */
    private tip(
        event: PointerEvent,
        lines: (index: number) => string[],
        dots: (index: number) => string[] = () => [],
        cells = false,
    ): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const tip = card?.querySelector<HTMLElement>(":scope > .tip");
        const marker = card?.querySelector<HTMLElement>(":scope > .marker");
        const chart = event.currentTarget as HTMLElement;
        if (!card || !tip || !marker || event.pointerType === "touch") return;
        // Inside the chart's border, where its drawing is.
        const box = chart.getBoundingClientRect();
        const left = box.left + chart.clientLeft;
        const width = chart.clientWidth || box.width;
        const top = box.top + chart.clientTop;
        const height = chart.clientHeight || box.height;
        const at = (event.clientX - left) / width;
        const index = Math.min(23, Math.max(0, cells ? Math.floor(at * 24) : Math.round(at * 23)));
        const cardBox = card.getBoundingClientRect();
        const x = left - cardBox.left + (cells ? ((index + 0.5) / 24) * width : (index / 23) * width);
        marker.style.left = `${x}px`;
        marker.style.top = `${top - cardBox.top}px`;
        marker.style.height = `${height}px`;
        marker.replaceChildren(
            document.createElement("span"),
            ...dots(index).map((y, i) => Object.assign(document.createElement("b"), { className: i ? "second" : "", style: `top: ${y}` })),
        );
        marker.hidden = false;
        tip.replaceChildren(...lines(index).map((line) => Object.assign(document.createElement("div"), { textContent: line })));
        tip.hidden = false;
        const half = tip.offsetWidth / 2;
        tip.style.left = `${Math.min(cardBox.width - half - 4, Math.max(half + 4, x))}px`;
        tip.style.top = `${box.top - cardBox.top - 6}px`;
    }

    private readonly hideTip = (): void => {
        for (const part of this.renderRoot.querySelectorAll<HTMLElement>("ha-card > .tip, ha-card > .marker")) part.hidden = true;
    };

    /** An hour of the last 24 by its place, the last being the hour under way. */
    private hourLabel(now: number, index: number): string {
        return `${String(new Date(hourStart(now) - (23 - index) * HOUR_MS).getHours()).padStart(2, "0")}:00`;
    }

    private header(all: Consumer[], house: number | null): TemplateResult {
        const config = this.config!;
        const total = totalPower(all);
        const active = all.filter((c) => c.power !== null && c.power >= idleBelow(config)).length;
        const parts = [this.format(this.text("common.active"), { count: active })];
        if (house !== null && house > 0) {
            parts.push(this.format(this.text("common.home_share"), { home: this.power(house), share: Math.round((total / house) * 100) }));
        }
        const status = parts.join(" · ");
        return html`${
                config.title !== ""
                    ? html`<div class="hd">
                          <div class="hd-title" title=${config.title ?? this.text("common.title")}>
                              ${config.title ?? this.text("common.title")}
                          </div>
                          <div class="hd-total">${this.powerHtml(total)}</div>
                      </div>`
                    : nothing
            }
            <div class="hd-sub" title=${status}>${status}</div>`;
    }

    /** The consumers' draw hour by hour over the last 24 hours, against the home's total when there is one. */
    private chart(consumers: Consumer[], now: number): TemplateResult {
        const config = this.config!;
        const sums = Array.from({ length: 24 }, () => 0);
        for (const consumer of consumers) {
            lastDay(this.hours.get(consumer.entity) ?? new Map(), now, consumer.power).forEach((value, i) => (sums[i]! += value));
        }
        const house = config.house_total
            ? lastDay(this.hours.get(config.house_total) ?? new Map(), now, watts(this.hass!.states[config.house_total]))
            : undefined;
        const max = Math.max(1, ...sums, ...(house ?? []));
        const points = (values: number[]) =>
            values.map((v, i) => `${((i / 23) * 100).toFixed(2)},${(40 - (v / max) * 38).toFixed(2)}`).join(" ");
        const hourNow = new Date(now).getHours();
        const label = (back: number) => String((hourNow - back + 24) % 24).padStart(2, "0");
        return html`<div class="chart">
            <div class="legend">
                <span><i class="mine"></i>${this.text("common.chart_consumers")}</span>
                ${house ? html`<span><i class="home"></i>${this.text("common.chart_home")}</span>` : nothing}
            </div>
            <svg
                viewBox="0 0 100 40"
                preserveAspectRatio="none"
                aria-hidden="true"
                @pointermove=${(event: PointerEvent) =>
                    this.tip(
                        event,
                        (i) => [
                            this.hourLabel(now, i),
                            `${this.text("common.chart_consumers")} ${this.power(sums[i]!)}`,
                            ...(house ? [`${this.text("common.chart_home")} ${this.power(house[i]!)}`] : []),
                        ],
                        (i) => [sums[i]!, ...(house ? [house[i]!] : [])].map((v) => `${((40 - (v / max) * 38) / 40) * 100}%`),
                    )}
                @pointerleave=${this.hideTip}
            >
                ${chartGrid(100, 40, [0.25, 0.5, 0.75])}
                ${house ? svg`<polyline class="home" points="0,40 ${points(house)} 100,40" />` : nothing}
                <polyline class="mine" points="0,40 ${points(sums)} 100,40" />
            </svg>
            <div class="axis">
                <span>${label(23)}</span><span>${label(17)}</span><span>${label(11)}</span><span>${label(5)}</span><span>${label(0)}</span>
            </div>
        </div>`;
    }

    private rooms(all: Consumer[]): TemplateResult | typeof nothing {
        const mode = this.config!.rooms ?? "none";
        const groups = byArea(all).filter((g) => g.area);
        if (mode === "none" || groups.length < 2) return nothing;
        groups.sort((a, b) => totalPower(b.consumers) - totalPower(a.consumers));
        const pick = (area?: string) => (this.room = this.room === area ? undefined : area);
        if (mode === "pills") {
            return html`<div class="rooms pills side-scroll">
                <button class=${this.room ? "" : "on"} @click=${() => (this.room = undefined)}>
                    ${this.text("common.all")}<b>${this.power(totalPower(all))}</b>
                </button>
                ${groups.map(
                    (g) =>
                        html`<button class=${this.room === g.area ? "on" : ""} @click=${() => pick(g.area)}>
                            ${g.name}<b>${this.power(totalPower(g.consumers))}</b>
                        </button>`,
                )}
            </div>`;
        }
        return html`<div class="rooms tiles">
            ${groups.map((g) => {
                const drawing = [...g.consumers].filter((c) => (c.power ?? 0) >= 1).sort((a, b) => (b.power ?? 0) - (a.power ?? 0));
                return html`<button class="tile ${this.room === g.area ? "on" : ""}" @click=${() => pick(g.area)}>
                    <span class="tile-name"><span title=${g.name ?? ""}>${g.name}</span><span>${g.consumers.length}</span></span>
                    <span class="tile-power">${this.powerHtml(totalPower(g.consumers))}</span>
                    <span class="stack"
                        >${drawing.map((c, i) => html`<i style="flex: ${c.power}; background: var(--pc-color-${i % 6})"></i>`)}</span
                    >
                </button>`;
            })}
        </div>`;
    }

    /** The rows: those shown, and the rest in a fold that slides open under them, behind the line that opens it. */
    private list(consumers: Consumer[], now: number): TemplateResult {
        const config = this.config!;
        if (!consumers.length) {
            return html`<div class="list-in"><div class="empty">${this.text("common.no_consumers")}</div></div>`;
        }
        const ordered = sorted(consumers, config);
        const { shown, rest } = split(ordered, config);
        const scale = Math.max(100, ...everyone(ordered).map((c) => c.power ?? 0));
        const withNested = (c: Consumer) => html`${this.row(c, scale, now)}${c.children?.length ? this.nested(c, scale, now) : nothing}`;
        const grouped = config.group_by_area && !this.room;
        const rows = (list: Consumer[]) =>
            grouped
                ? byArea(list).map(
                      (g) =>
                          html`<div class="group">
                                  <span>${g.name ?? this.text("common.no_area")}</span><span>${this.power(totalPower(g.consumers))}</span>
                              </div>
                              ${repeat(g.consumers, (c) => c.entity, withNested)}`,
                  )
                : repeat(list, (c) => c.entity, withNested);
        if (!rest.length) return html`<div class="list-in">${rows(shown)}</div>`;
        const fold = config.show === "fold";
        const label = this.open
            ? this.text("common.show_less")
            : fold
              ? this.format(this.text("common.idle_count"), { count: rest.length })
              : this.format(this.text("common.show_all"), { count: ordered.length });
        return html`<div class="list-in">
                ${rows(shown)}
                <div class="fold ${this.open ? "open" : ""}" ?inert=${!this.open}>
                    <div class="fold-in">${rows(rest)}</div>
                </div>
            </div>
            <button class="rest ${fold ? "idle-line" : ""}" aria-expanded=${this.open} @click=${this.toggleRest}>
                <span class="rest-label"><ha-icon class="chev ${this.open ? "open" : ""}" icon="mdi:chevron-down"></ha-icon>${label}</span>
                ${
                    fold && !this.open
                        ? html`<span>${this.format(this.text("common.idle_total"), { power: this.power(totalPower(rest)) })}</span>`
                        : nothing
                }
            </button>`;
    }

    private readonly toggleRest = (): void => {
        this.open = !this.open;
        this.sliding = true;
        window.clearTimeout(this.slideTimer);
        this.slideTimer = window.setTimeout(() => (this.sliding = false), 1000);
    };

    /** A slide's end lets the card's rows stop following it. */
    private readonly slid = (event: TransitionEvent): void => {
        const target = event.target as HTMLElement;
        if (event.propertyName !== "grid-template-rows" || !target.classList?.contains("fold")) return;
        window.clearTimeout(this.slideTimer);
        this.sliding = false;
    };

    /** The consumers measured inside another, under it one row each, and a row for what it draws besides them. */
    private nested(outer: Consumer, scale: number, now: number): TemplateResult {
        const inner = sorted(outer.children!, this.config!);
        const dayOf = (c: Consumer) => lastDay(this.hours.get(c.entity) ?? new Map(), now, c.power);
        const others: Consumer = {
            entity: outer.entity,
            name: this.text("extras.others"),
            icon: "mdi:dots-horizontal",
            power: outer.power === null ? null : Math.max(0, outer.power - inner.reduce((sum, c) => sum + (c.power ?? 0), 0)),
            alwaysOn: false,
            alerts: false,
            toggle: false,
            chartMax: outer.chartMax,
            order: 0,
        };
        return html`<div class="nested">
            ${repeat(
                inner,
                (c) => c.entity,
                (c) => this.row(c, scale, now),
            )}
            ${this.row(others, scale, now, rest(dayOf(outer), inner.map(dayOf)))}
        </div>`;
    }

    private row(consumer: Consumer, scale: number, now: number, ownDay?: number[]): TemplateResult {
        const config = this.config!;
        const power = consumer.power;
        const kind = power === null ? "na" : power >= HOT_W ? "hot" : power >= idleBelow(config) ? "active" : "idle";
        const day = ownDay ?? lastDay(this.hours.get(consumer.entity) ?? new Map(), now, power);
        const energy = lastDayEnergy(day, now);
        const width = power && power > 0 ? Math.min(100, Math.max(2, (Math.log10(1 + power) / Math.log10(1 + scale)) * 100)) : 0;
        const switchState = consumer.switch ? this.hass!.states[consumer.switch] : undefined;
        const switchKnown = Boolean(switchState && switchState.state !== "unavailable");
        const toggleable = consumer.toggle && switchKnown;
        // On by its switch, or without one that answers by its draw, as the card counts a consumer in use.
        const on = switchKnown ? switchState!.state === "on" : power !== null && power >= idleBelow(config);
        const iconState = switchState ?? this.hass!.states[consumer.entity];
        const graph =
            config.row_style === "blocks"
                ? html`<span
                      class="blocks"
                      @pointermove=${(event: PointerEvent) => this.dayTip(event, day, now, 0, true)}
                      @pointerleave=${this.hideTip}
                      >${day.map((v) => html`<i style="background: ${this.heat(v)}"></i>`)}</span
                  >`
                : html`${this.spark(day, now, consumer.chartMax ?? config.chart_max)}<span class="bar"
                          ><i style="width: ${width}%"></i
                      ></span>`;
        const icon = html`<ha-state-icon .hass=${this.hass} .stateObj=${iconState} .icon=${consumer.icon}></ha-state-icon>`;
        // With toggles, the round icon is the consumer's power button, coloured by whether it is on, and faded where it
        // can't be turned.
        const button = config.toggles
            ? html`<button
                  class="icon power-button ${on ? "on" : "off"} ${toggleable ? "" : "fixed"}"
                  ?disabled=${!toggleable}
                  aria-pressed=${toggleable ? String(on) : nothing}
                  aria-label=${this.format(this.text("common.toggle"), { name: consumer.name })}
                  title=${toggleable ? this.format(this.text("common.toggle"), { name: consumer.name }) : nothing}
                  @click=${() => this.toggle(consumer.switch!)}
              >
                  ${icon}
              </button>`
            : html`<span class="icon">${icon}</span>`;
        return html`<div class="row ${kind}">
            ${button}
            <button class="main" @click=${() => this.moreInfo(consumer.entity)}>
                <span class="name" title=${consumer.name}>
                    ${consumer.name}${
                        consumer.areaName && this.showAreas ? html`<small>${consumer.areaName}</small>` : nothing
                    }${power === null ? html`<span class="badge err">${this.text("common.unavailable")}</span>` : nothing}
                </span>
                <span class="power">${power === null ? "–" : this.powerHtml(power)}</span>
                <span class="graph ${config.row_style === "blocks" ? "" : "stacked"}">${graph}</span>
                <span class="energy">${this.energy(energy)}</span>
            </button>
            ${this.cycle(consumer)}
        </div>`;
    }

    /**
     * A WashData appliance's cycle while it runs: its program, or its state without one, the time left, the phase and
     * how far it has got.
     */
    private cycle(consumer: Consumer): TemplateResult | typeof nothing {
        const wd = consumer.washdata;
        const states = this.hass!.states;
        if (!wd?.running || states[wd.running]?.state !== "on") return nothing;
        const shown = (entity?: string) => {
            const state = entity ? states[entity] : undefined;
            if (!state || ["unknown", "unavailable", ""].includes(state.state)) return undefined;
            return this.hass!.formatEntityState?.(state) ?? state.state;
        };
        // Between programs, or before it knows one, WashData's program reads as one of these, which name no program.
        const program = wd.program ? states[wd.program]?.state : undefined;
        const title = (program && !NO_PROGRAM.includes(program) ? shown(wd.program) : undefined) ?? shown(wd.state);
        const number = (entity?: string) => (entity ? parseFloat(states[entity]?.state ?? "") : NaN);
        const minutes = number(wd.remaining);
        // Progress means something only with a time left, which a program gives. An appliance without programs, such as a
        // threshold device, shows how long it has run instead.
        const known = Number.isFinite(minutes);
        const progress = known ? number(wd.progress) : NaN;
        const elapsed = number(wd.elapsed);
        const phase = shown(wd.phase);
        const side = known
            ? this.format(this.text("common.minutes_left"), { minutes: Math.round(minutes) })
            : Number.isFinite(elapsed)
              ? this.format(this.text("common.minutes_running"), { minutes: Math.round(elapsed) })
              : undefined;
        return html`<button class="cycle" @click=${() => this.moreInfo(wd.state ?? wd.running!)}>
            <span class="cycle-top">
                <span>${title ?? this.text("common.running")}</span>
                ${side ? html`<span class="cycle-left">${side}</span>` : nothing}
            </span>
            ${
                phase || Number.isFinite(progress)
                    ? html`<span class="cycle-sub">
                          <span>${phase ?? ""}</span>${Number.isFinite(progress) ? html`<span>${Math.round(progress)} %</span>` : nothing}
                      </span>`
                    : nothing
            }
            ${Number.isFinite(progress) ? html`<span class="cycle-bar"><i style="width: ${Math.min(100, Math.max(0, progress))}%"></i></span>` : nothing}
        </button>`;
    }

    private extra(extra: Extra, all: Consumer[], now: number, house: number | null): TemplateResult {
        if (extra === "devices") return this.devices(all);
        if (extra === "baseline") return this.baselineExtra(all, now);
        if (extra === "share") return this.shareExtra(all, now, house);
        return this.alerts(all, now);
    }

    /** The consumers given a running sensor, running first, each with how long it has run or stood. */
    private devices(all: Consumer[]): TemplateResult {
        const items = everyone(all)
            .filter((c) => c.running && this.hass!.states[c.running])
            .map((c) => ({ consumer: c, state: this.hass!.states[c.running!]! }))
            .sort((a, b) => Number(b.state.state === "on") - Number(a.state.state === "on"));
        if (!items.length) return html`<div class="note">${this.text("extras.devices_none")}</div>`;
        return html`${items.map(({ consumer, state }) => {
            const running = state.state === "on";
            return html`<button class="device ${running ? "running" : ""}" @click=${() => this.moreInfo(consumer.running!)}>
                <span class="icon"><ha-icon icon=${running ? "mdi:play-circle" : "mdi:stop-circle-outline"}></ha-icon></span>
                <span class="device-text">
                    <b>${consumer.name}</b>
                    <span
                        >${this.format(this.text(running ? "extras.running_since" : "extras.idle_since"), { time: this.since(state.last_changed) })}</span
                    >
                </span>
                ${consumer.power !== null ? html`<span class="power">${this.powerHtml(consumer.power)}</span>` : nothing}
            </button>`;
        })}`;
    }

    /** What the consumers draw at night, those always on only when asked, and what that adds up to in a year. */
    private baselineExtra(all: Consumer[], now: number): TemplateResult {
        const items = all
            .filter((c) => this.config!.baseline_always_on || !c.alwaysOn)
            .map((c) => ({ consumer: c, watts: baseline(this.hours.get(c.entity) ?? new Map(), now) }))
            .filter((item): item is { consumer: Consumer; watts: number } => item.watts !== undefined && item.watts >= 0.5)
            .sort((a, b) => b.watts - a.watts);
        if (!items.length) return html`<div class="note">${this.text("extras.no_history")}</div>`;
        const total = items.reduce((sum, item) => sum + item.watts, 0);
        return html`<div class="figure">
                <b>${this.powerHtml(total)}</b>
                <span>${this.format(this.text("extras.baseline_year"), { energy: this.energy((total * 8760) / 1000) })}</span>
            </div>
            ${items.slice(0, 5).map((item) => html`<div class="kv"><span>${item.consumer.name}</span><span>${this.power(item.watts)}</span></div>`)}`;
    }

    /** The consumers' energy over the last 24 hours as a share of the home's, the largest by name. */
    private shareExtra(all: Consumer[], now: number, house: number | null): TemplateResult {
        const config = this.config!;
        if (!config.house_total) return html`<div class="note">${this.text("extras.share_needs_total")}</div>`;
        const home = lastDayEnergy(lastDay(this.hours.get(config.house_total) ?? new Map(), now, house), now);
        if (home <= 0) return html`<div class="note">${this.text("extras.no_history")}</div>`;
        const items = all
            .map((c) => ({ consumer: c, energy: lastDayEnergy(lastDay(this.hours.get(c.entity) ?? new Map(), now, c.power), now) }))
            .sort((a, b) => b.energy - a.energy);
        const mine = items.reduce((sum, item) => sum + item.energy, 0);
        const top = items.slice(0, 4);
        const others = mine - top.reduce((sum, item) => sum + item.energy, 0);
        return html`<div class="figure">
                <b>${Math.round((mine / home) * 100)} %</b>
                <span>${this.format(this.text("extras.share_of"), { mine: this.energy(mine), home: this.energy(home) })}</span>
            </div>
            <div class="share">
                ${top.map((item, i) => html`<i style="width: ${(item.energy / home) * 100}%; background: var(--pc-color-${i})"></i>`)}
                <i style="width: ${(others / home) * 100}%; background: var(--pc-color-5)"></i>
            </div>
            <div class="legend">
                ${top.map((item, i) => html`<span><i style="background: var(--pc-color-${i})"></i>${item.consumer.name}</span>`)}
                <span><i style="background: var(--pc-color-5)"></i>${this.text("extras.others")}</span>
            </div>`;
    }

    /**
     * What needs a look, of the kinds configured: consumers without a reading, and those whose last 24 hours used more or
     * less than the days before. A consumer whose alerts are turned off is left out.
     */
    private alerts(all: Consumer[], now: number): TemplateResult {
        const types = this.config!.alert_types ?? ["unavailable", "more", "less"];
        const items: TemplateResult[] = [];
        for (const consumer of everyone(all).filter((c) => c.alerts)) {
            if (consumer.power === null) {
                if (types.includes("unavailable")) {
                    items.push(
                        html`<button class="kv" @click=${() => this.moreInfo(consumer.entity)}>
                            <span class="kv-name"><ha-icon class="err" icon="mdi:alert-circle"></ha-icon>${consumer.name}</span
                            ><span class="err">${this.text("common.unavailable")}</span>
                        </button>`,
                    );
                }
                continue;
            }
            const hours = this.hours.get(consumer.entity) ?? new Map();
            const energy = lastDayEnergy(lastDay(hours, now, consumer.power), now);
            const ratio = unusual(hours, now, energy);
            if (ratio === undefined || !types.includes(ratio > 1 ? "more" : "less")) continue;
            const up = ratio > 1;
            items.push(
                html`<button class="kv" @click=${() => this.moreInfo(consumer.entity)}>
                    <span class="kv-name"
                        ><ha-icon class="warn" icon=${up ? "mdi:trending-up" : "mdi:trending-down"}></ha-icon>${consumer.name}</span
                    >
                    <span
                        >${this.format(this.text(up ? "extras.more_than_usual" : "extras.less_than_usual"), { percent: Math.round(Math.abs(ratio - 1) * 100) })}</span
                    >
                </button>`,
            );
        }
        return items.length ? html`${items}` : html`<div class="note">${this.text("extras.nothing_stands_out")}</div>`;
    }

    /** The line of the last 24 hours, its top at the most drawn or at the consumer's soft maximum, whichever is higher. */
    private spark(values: number[], now: number, softMax = 0): TemplateResult {
        const max = Math.max(1, softMax, ...values);
        const points = values.map((v, i) => `${((i / 23) * 60).toFixed(1)},${(17 - (v / max) * 15).toFixed(1)}`).join(" ");
        return html`<svg
            class="spark"
            viewBox="0 0 60 18"
            preserveAspectRatio="none"
            aria-hidden="true"
            @pointermove=${(event: PointerEvent) => this.dayTip(event, values, now, max)}
            @pointerleave=${this.hideTip}
        >
            ${chartGrid(60, 18, [0.5])}
            ${svg`<polyline class="fill" points="0,18 ${points} 60,18" /><polyline class="line" points=${points} />`}
        </svg>`;
    }

    /** An hour's colour in the blocks: none for nothing drawn, then the theme's accent, and warm from about 60 W up. */
    private heat(value: number): string {
        if (value < 1) return "var(--pc-block-empty)";
        const t = Math.min(1, Math.log10(value) / Math.log10(1500));
        return t < 0.55
            ? `color-mix(in srgb, var(--pc-accent) ${Math.round((0.2 + t * 1.2) * 100)}%, transparent)`
            : `color-mix(in srgb, var(--pc-warm) ${Math.round(Math.min(1, 0.4 + (t - 0.55) * 1.4) * 100)}%, transparent)`;
    }

    /** A row's popup, with a dot on its line scaled to `max`, or with none on its blocks. */
    private dayTip(event: PointerEvent, day: number[], now: number, max: number, cells = false): void {
        this.tip(
            event,
            (i) => [`${this.hourLabel(now, i)} · ${this.power(day[i]!)}`],
            (i) => (cells ? [] : [`${((17 - (day[i]! / max) * 15) / 18) * 100}%`]),
            cells,
        );
    }

    private toggle(entity: string): void {
        void this.hass!.callService(entity.split(".")[0]!, "toggle", {}, { entity_id: entity });
    }

    private moreInfo(entityId: string): void {
        this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    private format(text: string, values: Record<string, string | number>): string {
        return text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
    }

    private number(value: number, digits: number): string {
        return new Intl.NumberFormat(this.language(), { maximumFractionDigits: digits }).format(value);
    }

    private power(value: number): string {
        return value >= 1000 ? `${this.number(value / 1000, 2)} kW` : `${this.number(value, value < 10 ? 1 : 0)} W`;
    }

    private powerHtml(value: number): TemplateResult {
        return value >= 1000
            ? html`${this.number(value / 1000, 2)}<small class="unit">kW</small>`
            : html`${this.number(value, value < 10 ? 1 : 0)}<small class="unit">W</small>`;
    }

    private energy(kwh: number): string {
        return kwh < 0.1 ? `${this.number(kwh * 1000, 0)} Wh` : `${this.number(kwh, kwh < 10 ? 2 : kwh < 100 ? 1 : 0)} kWh`;
    }

    private since(time: string): string {
        const minutes = Math.max(0, Math.round((Date.now() - Date.parse(time)) / 60_000));
        const format = new Intl.RelativeTimeFormat(this.language(), { numeric: "auto" });
        if (minutes < 60) return format.format(-minutes, "minute");
        if (minutes < 48 * 60) return format.format(-Math.round(minutes / 60), "hour");
        return format.format(-Math.round(minutes / 1440), "day");
    }

    static get styles(): CSSResultGroup {
        return [
            fadeStyles,
            sideScrollStyles,
            css`
                :host {
                    --pc-accent: var(--primary-color);
                    --pc-warm: var(--warning-color, #ffa600);
                    --pc-tile: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
                    --pc-block-empty: color-mix(in srgb, var(--secondary-text-color) 10%, transparent);
                    /* The charts' faint ground and edge, so a flat line still reads as a chart. */
                    --pc-chart-bg: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                    --pc-chart-border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
                    --pc-color-0: var(--primary-color);
                    --pc-color-1: var(--info-color, #a58bff);
                    --pc-color-2: var(--success-color, #43a047);
                    --pc-color-3: var(--warning-color, #ffa600);
                    --pc-color-4: var(--error-color, #db4437);
                    --pc-color-5: color-mix(in srgb, var(--secondary-text-color) 55%, transparent);
                }
                ha-card {
                    position: relative;
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    padding: 12px 12px 10px;
                    box-sizing: border-box;
                    transition: none;
                    container-type: inline-size;
                    justify-content: space-between;
                }
                ha-card.charted,
                ha-card.tabbed {
                    justify-content: flex-start;
                }
                /* Held, the list scrolls with a thin scrollbar, its room kept so the rows don't move when it shows. */
                ha-card.held .list {
                    flex: 1 1 0;
                    min-height: 0;
                    overflow-y: auto;
                    scrollbar-width: thin;
                    scrollbar-gutter: stable;
                }
                ha-card.held .list-body {
                    padding-right: 6px;
                }
                .list-body {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }
                button {
                    font: inherit;
                    color: inherit;
                    background: none;
                    border: 0;
                    padding: 0;
                    cursor: pointer;
                    text-align: inherit;
                }
                small {
                    color: var(--secondary-text-color);
                    font-weight: 500;
                }
                small.unit {
                    margin-left: 2px;
                }
                .hd {
                    display: flex;
                    align-items: baseline;
                    gap: 8px;
                    min-width: 0;
                }
                .hd-title {
                    flex: 1;
                    font-size: 16px;
                    font-weight: 600;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .hd-total {
                    font-size: 20px;
                    font-weight: 700;
                    white-space: nowrap;
                }
                .hd-total small {
                    font-size: 12px;
                    margin-left: 2px;
                }
                .hd-sub {
                    margin-top: -6px;
                    font-size: 12px;
                    color: var(--secondary-text-color);
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .tip {
                    position: absolute;
                    z-index: 2;
                    transform: translate(-50%, -100%);
                    pointer-events: none;
                    white-space: nowrap;
                    padding: 4px 8px;
                    border-radius: 6px;
                    font-size: 12px;
                    line-height: 1.4;
                    background: var(--card-background-color, #fff);
                    color: var(--primary-text-color);
                    border: var(--pc-chart-border);
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
                }
                .tip[hidden],
                .marker[hidden] {
                    display: none;
                }
                /* The hovered hour's line down the chart and the dot on each of the chart's lines. */
                .marker {
                    position: absolute;
                    z-index: 1;
                    width: 0;
                    pointer-events: none;
                }
                .marker span {
                    position: absolute;
                    inset: 0 auto 0 -0.5px;
                    width: 1px;
                    background: color-mix(in srgb, var(--primary-text-color) 45%, transparent);
                }
                .marker b {
                    position: absolute;
                    left: -3.5px;
                    width: 7px;
                    height: 7px;
                    margin-top: -3.5px;
                    border-radius: 50%;
                    background: var(--pc-accent);
                    box-shadow: 0 0 0 2px var(--card-background-color, #fff);
                }
                .marker b.second {
                    background: var(--secondary-text-color);
                }
                .chart svg {
                    display: block;
                    box-sizing: border-box;
                    background: var(--pc-chart-bg);
                    border: var(--pc-chart-border);
                    border-radius: 6px;
                    width: 100%;
                    height: calc(${CHART_PX - 28}px + var(--pc-spare, 0px));
                }
                /* A faint grid behind the lines, in the 24 hours' chart and each row's. */
                svg .grid {
                    stroke: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    stroke-width: 1;
                    vector-effect: non-scaling-stroke;
                }
                .chart polyline.mine {
                    fill: color-mix(in srgb, var(--pc-accent) 25%, transparent);
                    stroke: var(--pc-accent);
                    stroke-width: 1.5;
                    vector-effect: non-scaling-stroke;
                }
                .chart polyline.home {
                    fill: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                    stroke: color-mix(in srgb, var(--secondary-text-color) 60%, transparent);
                    stroke-width: 1;
                    vector-effect: non-scaling-stroke;
                }
                .legend {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 4px 12px;
                    font-size: 11px;
                    color: var(--secondary-text-color);
                }
                .legend i {
                    display: inline-block;
                    width: 8px;
                    height: 8px;
                    border-radius: 2px;
                    margin-right: 5px;
                }
                .legend i.mine {
                    background: var(--pc-accent);
                }
                .legend i.home {
                    background: color-mix(in srgb, var(--secondary-text-color) 60%, transparent);
                }
                .axis {
                    display: flex;
                    justify-content: space-between;
                    font-size: 10px;
                    color: var(--secondary-text-color);
                    margin-top: 2px;
                }
                .chart .legend {
                    margin-bottom: 4px;
                }
                .pills {
                    gap: 6px;
                }
                .pills button {
                    flex: none;
                    font-size: 12px;
                    padding: 4px 10px;
                    border-radius: 999px;
                    background: var(--pc-tile);
                    color: var(--secondary-text-color);
                    white-space: nowrap;
                }
                .pills button b {
                    color: var(--primary-text-color);
                    margin-left: 4px;
                }
                .pills button.on,
                .pills button.on b {
                    color: var(--pc-accent);
                    background: color-mix(in srgb, var(--pc-accent) 18%, transparent);
                }
                .pills button.on b {
                    background: none;
                }
                .tiles {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
                    gap: 6px;
                }
                .tile {
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                    padding: 8px 10px;
                    border-radius: 12px;
                    background: var(--pc-tile);
                    border: 1px solid transparent;
                }
                .tile.on {
                    border-color: var(--pc-accent);
                }
                .tile-name {
                    display: flex;
                    justify-content: space-between;
                    gap: 6px;
                    font-size: 12px;
                    color: var(--secondary-text-color);
                    font-weight: 600;
                }
                .tile-name span:first-child {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .tile-power {
                    font-size: 17px;
                    font-weight: 700;
                }
                .tile-power small {
                    font-size: 11px;
                }
                .stack,
                .share {
                    display: flex;
                    height: 5px;
                    gap: 1px;
                    border-radius: 3px;
                    overflow: hidden;
                    background: rgba(0, 0, 0, 0.2);
                }
                .stack i,
                .share i {
                    display: block;
                    height: 100%;
                }
                .share {
                    height: 10px;
                    margin: 6px 0 4px;
                }
                /* The divider is drawn inside the row, as a row that scrolls sideways clips what hangs below it. */
                .tabs {
                    gap: 4px;
                    box-shadow: inset 0 -1px var(--divider-color);
                }
                /* The tabs share the width when they fit, and keep to their text and scroll when they don't. */
                .tabs.side-scroll > button {
                    flex: 1 0 auto;
                }
                .tabs button {
                    font-size: 13px;
                    padding: 6px 10px;
                    color: var(--secondary-text-color);
                    border-bottom: 2px solid transparent;
                }
                .tabs button.on {
                    color: var(--pc-accent);
                    border-color: var(--pc-accent);
                    font-weight: 600;
                }
                .group {
                    display: flex;
                    justify-content: space-between;
                    font-size: 11px;
                    font-weight: 700;
                    letter-spacing: 0.06em;
                    text-transform: uppercase;
                    color: var(--secondary-text-color);
                    margin: 8px 2px 2px;
                }
                .group:first-child {
                    margin-top: 0;
                }
                /* The consumers measured inside another, set in under it. */
                .nested {
                    margin-left: 22px;
                    padding-left: 8px;
                    border-left: 1px solid var(--divider-color);
                }
                .row {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    gap: 0 10px;
                    padding-left: 2px;
                }
                /* A WashData appliance's cycle, under the row's texts, past its icon. */
                /* It ends where the bar and the line do, short of the column of watts and energy, at least 5.2em of the 12 px energy wide, its 10 px gap and the row's 2 px padding. */
                .cycle {
                    flex: 1 0 100%;
                    box-sizing: border-box;
                    margin: 0 calc(5.2 * 12px + 12px) 6px 42px;
                    max-width: calc(100% - 42px - 5.2 * 12px - 12px);
                    padding: 6px 8px;
                    border-radius: 8px;
                    background: color-mix(in srgb, var(--pc-accent) 8%, transparent);
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                    font-size: 12px;
                }
                .cycle-top,
                .cycle-sub {
                    display: flex;
                    justify-content: space-between;
                    gap: 8px;
                }
                .cycle-top {
                    font-weight: 600;
                }
                .cycle-left {
                    color: var(--pc-accent);
                    white-space: nowrap;
                }
                .cycle-sub {
                    color: var(--secondary-text-color);
                }
                .cycle-bar {
                    display: block;
                    height: 4px;
                    margin-top: 3px;
                    border-radius: 2px;
                    background: var(--pc-tile);
                    overflow: hidden;
                }
                .cycle-bar i {
                    display: block;
                    height: 100%;
                    background: var(--pc-accent);
                }
                .row .main {
                    flex: 1;
                    min-width: 0;
                    display: grid;
                    grid-template-columns: minmax(0, 1fr) auto;
                    grid-template-areas: "name power" "graph energy";
                    gap: 2px 10px;
                    align-items: center;
                    padding: 6px 2px 6px 0;
                    border-radius: 10px;
                }
                .icon {
                    flex: none;
                    box-sizing: border-box;
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    display: grid;
                    place-items: center;
                    background: var(--pc-tile);
                    color: var(--state-icon-color);
                    --mdc-icon-size: 18px;
                    /* The icon's own line box, deep in its shadow root, would set it a pixel low in the circle. */
                    line-height: 0;
                }
                .row.active .icon {
                    background: color-mix(in srgb, var(--pc-accent) 16%, transparent);
                    color: var(--pc-accent);
                }
                .row.hot .icon {
                    background: color-mix(in srgb, var(--pc-warm) 16%, transparent);
                    color: var(--pc-warm);
                }
                .row.na .icon {
                    background: color-mix(in srgb, var(--error-color) 14%, transparent);
                    color: var(--error-color);
                }
                /* The icon as the power button: green while the switch is on, the accent while it is off, faded without one. */
                .row .power-button.on {
                    background: color-mix(in srgb, var(--success-color, #43a047) 20%, transparent);
                    color: var(--success-color, #43a047);
                }
                .row .power-button.off {
                    background: color-mix(in srgb, var(--pc-accent) 16%, transparent);
                    color: var(--pc-accent);
                }
                /* One that can't be turned keeps its state in its icon alone, on a plain circle, so a tinted circle means a button. */
                .row .power-button.fixed {
                    background: color-mix(in srgb, var(--secondary-text-color) 20%, transparent);
                    cursor: default;
                }
                .name {
                    grid-area: name;
                    font-size: 14px;
                    font-weight: 600;
                    overflow-wrap: break-word;
                }
                /* Held to a height, the card keeps its texts to one line, so its height depends on its width alone. */
                ha-card.held .name {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .name small {
                    font-size: 12px;
                    margin-left: 6px;
                }
                .badge {
                    font-size: 11px;
                    font-weight: 700;
                    padding: 1px 6px;
                    border-radius: 999px;
                    margin-left: 6px;
                }
                .badge.err {
                    color: var(--error-color);
                    background: color-mix(in srgb, var(--error-color) 14%, transparent);
                }
                .power {
                    grid-area: power;
                    font-size: 15px;
                    font-weight: 700;
                    text-align: right;
                    font-variant-numeric: tabular-nums;
                    white-space: nowrap;
                }
                .power small {
                    font-size: 11px;
                    margin-left: 2px;
                }
                .graph {
                    grid-area: graph;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-width: 0;
                }
                .energy {
                    grid-area: energy;
                    /* As wide as the widest usual figure, so every row's bar and line end at the same place. */
                    min-width: 5.2em;
                    font-size: 12px;
                    color: var(--secondary-text-color);
                    text-align: right;
                    white-space: nowrap;
                    font-variant-numeric: tabular-nums;
                }
                .bar {
                    flex: 1;
                    height: 4px;
                    border-radius: 2px;
                    background: var(--pc-tile);
                    overflow: hidden;
                }
                .bar i {
                    display: block;
                    height: 100%;
                    border-radius: 2px;
                    background: var(--pc-accent);
                }
                .row.hot .bar i {
                    background: var(--pc-warm);
                }
                /* With a bar, the 24 hours' line takes the graph's whole width and the bar goes under it. */
                .graph.stacked {
                    flex-direction: column;
                    align-items: stretch;
                    gap: 3px;
                }
                .graph.stacked .bar {
                    flex: none;
                }
                .spark {
                    display: block;
                    box-sizing: border-box;
                    width: 100%;
                    height: 18px;
                    background: var(--pc-chart-bg);
                    border: var(--pc-chart-border);
                    border-radius: 4px;
                }
                .spark .fill {
                    fill: color-mix(in srgb, var(--pc-accent) 12%, transparent);
                }
                .spark .line {
                    fill: none;
                    stroke: var(--pc-accent);
                    stroke-width: 1.4;
                    vector-effect: non-scaling-stroke;
                }
                .blocks {
                    flex: 1;
                    display: grid;
                    grid-template-columns: repeat(24, 1fr);
                    gap: 1px;
                    height: 12px;
                }
                .blocks i {
                    border-radius: 2px;
                }
                .rest {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    padding: 8px 10px;
                    border-radius: 10px;
                    font-size: 13px;
                    line-height: 18px;
                    color: var(--pc-accent);
                }
                .rest.idle-line {
                    justify-content: space-between;
                    background: var(--pc-tile);
                    color: var(--secondary-text-color);
                }
                .rest-label {
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                }
                .chev {
                    --mdc-icon-size: 18px;
                    display: flex;
                    transition: transform var(--ha-animation-duration-normal, 250ms) ease;
                }
                .chev.open {
                    transform: rotate(180deg);
                }
                .fold {
                    display: grid;
                    grid-template-rows: 0fr;
                    min-width: 0;
                    transition: grid-template-rows var(--ha-animation-duration-normal, 250ms) ease;
                }
                .fold.open {
                    grid-template-rows: 1fr;
                }
                .fold-in {
                    min-height: 0;
                    overflow: hidden;
                }
                /* The rows the card fills change along with a slide, not on ha-card's own timing. */
                ha-card.sliding {
                    transition: min-height var(--ha-animation-duration-normal, 250ms) ease;
                }
                @media (prefers-reduced-motion: reduce) {
                    .fold,
                    .chev,
                    ha-card.sliding {
                        transition: none;
                    }
                }
                .empty,
                .note {
                    color: var(--secondary-text-color);
                    font-size: 13px;
                    padding: 6px 2px;
                }
                .extras {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }
                .extra {
                    border-top: 1px solid var(--divider-color);
                    padding-top: 8px;
                }
                .extra h3 {
                    margin: 0 0 4px;
                    font-size: 11px;
                    font-weight: 700;
                    letter-spacing: 0.06em;
                    text-transform: uppercase;
                    color: var(--secondary-text-color);
                }
                .kv {
                    display: flex;
                    justify-content: space-between;
                    gap: 8px;
                    box-sizing: border-box;
                    width: 100%;
                    padding: 4px 2px;
                    font-size: 13px;
                }
                .kv span:last-child {
                    font-weight: 600;
                    white-space: nowrap;
                    font-variant-numeric: tabular-nums;
                }
                .kv-name {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    min-width: 0;
                    text-align: left;
                }
                .kv ha-icon {
                    --mdc-icon-size: 16px;
                    display: flex;
                    flex: none;
                }
                .err {
                    color: var(--error-color);
                }
                .warn {
                    color: var(--pc-warm);
                }
                .figure {
                    display: flex;
                    align-items: baseline;
                    flex-wrap: wrap;
                    gap: 4px 8px;
                }
                .figure b {
                    font-size: 24px;
                }
                .figure b small {
                    font-size: 12px;
                }
                .figure span {
                    color: var(--secondary-text-color);
                    font-size: 12px;
                }
                .device {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    box-sizing: border-box;
                    width: 100%;
                    padding: 2px;
                }
                /* Running reads green like a switch that is on, stopped dimmed, as nothing here can be turned. */
                .device .icon {
                    color: var(--secondary-text-color);
                }
                .device.running .icon {
                    background: color-mix(in srgb, var(--success-color, #43a047) 20%, transparent);
                    color: var(--success-color, #43a047);
                }
                .device-text {
                    flex: 1;
                    min-width: 0;
                    display: flex;
                    flex-direction: column;
                    font-size: 12px;
                    color: var(--secondary-text-color);
                }
                .device-text b {
                    font-size: 14px;
                    color: var(--primary-text-color);
                }
                /* A card under 280 px wide (254 of content, less its padding and border) drops the 24 hours' line and the area beside the name, for the name's room. */
                @container (max-width: 254px) {
                    .spark,
                    .name small {
                        display: none;
                    }
                    /* The name gets the row's width beside the icon, the watts and the energy go under it and the bar under them. */
                    .row .main {
                        grid-template-columns: auto minmax(0, 1fr);
                        grid-template-areas: "name name" "power energy" "graph graph";
                    }
                    .row .power,
                    .row .energy {
                        text-align: left;
                    }
                    .cycle {
                        margin-right: 0;
                        max-width: calc(100% - 42px);
                    }
                }
                button:focus-visible {
                    outline: 2px solid var(--pc-accent);
                    outline-offset: -2px;
                }
            `,
        ];
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "power-consumers-card": PowerConsumersCard;
    }
}
