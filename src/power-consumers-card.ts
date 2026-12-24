/**
 * A dashboard card for what is drawing power: any power sensors, from whole areas or one by one, with each one's draw now,
 * its last 24 hours and the energy they add up to. Optionally the rooms as pills or tiles that filter the list, a chart of
 * the consumers against the whole home, toggles for their switches, and extras below the list or in tabs: running
 * appliances, the draw at night, the consumers' share of the home and what stands out. As a line it is one row of a
 * sections view, which opens the whole card over itself.
 */
import { LitElement, css, html, nothing, svg } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import { styleMap } from "lit/directives/style-map.js";

import { CARD_VERSION, HOT_W, iconOf } from "./const";
import {
    areaOf,
    baseline,
    byArea,
    consumersOf,
    deviceName,
    everyone,
    grouped,
    groupName,
    groupsOf,
    hasDay,
    hourlyOf,
    hourStart,
    idleBelow,
    isPowerSensor,
    lastDay,
    lastDayEnergy,
    missingOf,
    rest,
    sorted,
    split,
    totalPower,
    unusual,
    watts,
} from "./consumers";
import type { Consumer, WashData } from "./consumers";
import "./editor";
import { ScrollFade, fadeStyles } from "./fade";
import type { HomeAssistant, StatisticRow } from "./hass";
import {
    cardSize,
    filledHeights,
    gridRows,
    heightStyle,
    listHeight,
    removedOptions,
    rowsHeight,
    validHeight,
    validListRows,
    validRows,
    wholeRows,
} from "./list-size";
import { formatEnergy, formatHour, formatPower, formatScale, formatSince, hourOfDay, powerParts } from "./format";
import { browserLanguage, translate } from "./localize/localize";
import {
    idsInfo,
    lookDialog,
    lookHeader,
    lookLine,
    lookMessage,
    lookPills,
    lookPlot,
    lookScroll,
    lookSwitch,
    lookTip,
    markBar,
    nothingToShow,
    placeDialog,
    problem,
    slideSwitch,
} from "./look";
import { SideScroll, sideScrollStyles } from "./side-scroll";
import { EXTRAS } from "./types";
import type { Extra, PowerConsumersCardConfig } from "./types";

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL?: string;
    preview?: boolean;
}

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

/** How often the hourly statistics are fetched again, besides at each new hour. */
const REFETCH_MS = 15 * 60_000;
/**
 * How long after the hour its statistics are fetched. The recorder writes an ended hour's means in its five-minute task,
 * 10 seconds past the hour, and storing them takes a moment more.
 */
const STATISTICS_DELAY_MS = 90_000;

/** The days of statistics fetched: the last 24 hours and the days the baseline and the alerts compare with. */
const FETCH_DAYS = 8;

const LAYOUTS = ["full", "line"];
const CHART_ROWS = [1, 2, 3];

/** An appliance's cycle as its row shows it, the times in minutes. */
interface Cycle {
    entity: string;
    title?: string;
    left?: number;
    progress?: number;
    elapsed?: number;
    phase?: string;
}

/** WashData's program states that name no program (its sensor.py, 0.6.2). */
const NO_PROGRAM = ["off", "none", "unknown", "unavailable", "starting", "detecting...", ""];

/** A sections view's row with its gap, and the gap between a card's parts. */
const ROW_STEP_PX = 64;
const GAP_PX = 8;

/**
 * The least height of the card's parts, for the least rows it can be held to: its padding, the header with the line under
 * it, the room pills, the tabs and one consumer's row, each with its gap. Measured live.
 */
const LEAST = { padding: 32, header: 54, pills: 26, tabs: 34, row: 50 };

/** The chart's hours under its plot. */
const AXIS_PX = 18;

/** The line's chart of the last 24 hours, on a card under 400 px and on a wider one, and its height. */
const LINE_CHART_PX = { narrow: 80, wide: 130, height: 30 };

/** Under this many pixels of card the padding is 12 px, as card-look.md has it. */
const NARROW_PX = 400;

/** The least room between two of the chart's numbers, a plate's height and a little air. */
const SCALE_ROOM_PX = 18;

/** How far the chart's plates keep from its edge. */
const PLATE_GAP_PX = 3;

/** Room for a height measured in fractions of a pixel. */
const SLACK_PX = 0.01;
/** A tab's padding on both sides, its icon, the gap after the icon, and the gap between tabs. */
const TAB_PAD_PX = 20;
const TAB_ICON_PX = 18;
const TAB_ICON_GAP_PX = 6;
const TAB_GAP_PX = 4;
/** How much wider the chosen tab's bolder name is at most. */
const BOLD_ROOM = 1.06;
const TAB_ICONS: Record<string, string> = {
    list: "mdi:power-plug-outline",
    devices: "mdi:washing-machine",
    baseline: "mdi:weather-night",
    share: "mdi:chart-donut",
    alerts: "mdi:alert-circle-outline",
};
/** How much a row's padding may grow above and below, so a bar row's 58 px may become 74. */
const STRETCH_PX = 8;
/** How much a row's or an extra's line's padding may shrink above and below, so a list a few pixels over its room fits. */
const SQUEEZE_PX = 3;

/** The stretch, as a negative one, that fits rows `over` pixels past their room, or none when squeezing can't. */
export function squeezed(over: number, rows: number): number {
    if (over <= 0 || !rows || over > rows * 2 * SQUEEZE_PX) return 0;
    return -Math.min(SQUEEZE_PX, Math.ceil((over / (2 * rows)) * 64) / 64);
}

/** The icon of a sensor that isn't there, as the shared problems have it, and of a setting still to be made. */
const MISSING_ICON = "mdi:help-circle-outline";
const SETUP_ICON = "mdi:cog-outline";

const px = (value: string) => parseFloat(value) || 0;

/** What the card measured of itself, without what the last plan added. */
export interface FillInput {
    /** The card's height down to its list, and its foot under it. */
    rest: number;
    /** The list's content. */
    content: number;
    /** The list's greatest height, `list_rows`. */
    most: number;
    /** The rows and lines whose padding stretches or squeezes. */
    rows: number;
    /** The gaps between the list's parts. */
    gaps: number;
    tabbed: boolean;
    charted: boolean;
    /** The card's height at its least rows. */
    least: number;
}

/** Where a card that follows its content puts what its last whole row leaves over. */
export interface FillPlan {
    card: number;
    /** The list's height, when it is set: a list over `list_rows`, or one in tabs. */
    list?: number;
    /** The chart's growth. */
    spare: number;
    /** Each row's padding's growth a side, or a squeeze when negative. */
    stretch: number;
    /** Each gap's growth between the list's parts. */
    loose: number;
    /** The room above a list of one part. */
    lead: number;
}

/** Rounded down to the 1/64 px a browser lays out in. */
const floor64 = (value: number) => Math.max(0, Math.floor(value * 64) / 64);

/**
 * The card's plan on whole rows. The room left over goes to the chart, or without one to the rows' padding, up to
 * STRETCH_PX a side, and what they can't take between the list's parts, or above a list of one part. Half a pixel is left
 * unplaced, so it can't feed back. A card a few pixels over a whole row takes a row less and squeezes its rows. With the
 * extras in tabs the list is as high on every tab, and only a list a few pixels over it squeezes.
 */
export function fillPlan(input: FillInput): FillPlan {
    const { rest, content, most, rows, gaps, tabbed, charted, least } = input;
    const none = { spare: 0, stretch: 0, loose: 0, lead: 0 };
    if (tabbed) {
        const card = filledHeights(rest, Math.max(content, most), most).card;
        const list = card - rest;
        return { ...none, card, list, stretch: squeezed(content - list, rows) };
    }
    const fill = filledHeights(rest, content, most);
    const fewer = fill.card - ROW_STEP_PX;
    if (fill.list === undefined && fewer >= least && squeezed(rest + content - fewer, rows) < 0) {
        return { ...none, card: fewer, stretch: squeezed(rest + content - fewer, rows) };
    }
    if (fill.list !== undefined) {
        const left = fill.list - content;
        return { ...none, card: fill.card, list: fill.list, stretch: left < 0 ? squeezed(-left, rows) : 0 };
    }
    const left = fill.card - rest - content;
    if (charted) return { ...none, card: fill.card, spare: floor64(left - 0.5) };
    const stretch = rows ? Math.min(STRETCH_PX, floor64((left - 0.5) / (2 * rows))) : 0;
    const unused = floor64(left - rows * 2 * stretch - 0.5);
    return { ...none, card: fill.card, stretch, loose: gaps ? floor64(unused / gaps) : 0, lead: gaps ? 0 : unused };
}

/** A step for a chart's scale that gives about three lines: 1, 2, 2.5 or 5 times a power of ten. */
export function niceStep(max: number): number {
    const rough = Math.max(1, max) / 3;
    const power = 10 ** Math.floor(Math.log10(rough));
    return [1, 2, 2.5, 5, 10].map((m) => m * power).find((step) => step >= rough) ?? 10 * power;
}

/**
 * A chart's faint grid, behind its lines: across it at the values given, as shares of its height, and down it at its
 * quarters, where the 24 hours' axis has its labels.
 */
const chartGrid = (width: number, height: number, across: number[]) =>
    svg`${across.map((share) => svg`<line class="grid" x1="0" x2=${width} y1=${share * height} y2=${share * height} />`)}${[
        0.25, 0.5, 0.75,
    ].map((share) => svg`<line class="grid" x1=${share * width} x2=${share * width} y1="0" y2=${height} />`)}`;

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
    /**
     * The room whole rows leave over, which goes to the chart, and what each row's padding grows or shrinks by, top and
     * bottom, so the card ends on its row. Set on the card's style without a render, as a render would rewrite the style
     * and drop the height the card is held to for a frame.
     */
    private spare = 0;
    private stretch = 0;
    private loose = 0;
    private lead = 0;
    @state() private narrow = false;
    @state() private legendFits = true;
    /** What the tabs show: their icons and names, their names alone when that is too wide, and their icons alone after that. */
    @state() private tabsShow: "both" | "names" | "icons" = "both";
    /** While the fold slides open or shut, so the rows the card fills move with it. */
    @state() private sliding = false;
    /** Whether the recorder has answered, so what it has nothing of can be said to be without data. */
    @state() private fetched = false;
    /** The sensors last fetched for, or undefined when a fetch is due. */
    private fetchedFor?: string;
    private fetchedAt = 0;
    private fetching = false;
    private timer?: number;
    private frame?: number;
    /** Measures the glyphs for `alignEnds`. */
    private glyphs?: CanvasRenderingContext2D | null;
    /**
     * The last character each value at the right edge was aligned for, and the element it is in, whose font it has. Only a
     * value whose last character or its element changed is measured again, as nothing else moves its last stroke.
     */
    private aligned = new WeakMap<HTMLElement, { char: string; in: Element }>();
    private readonly resizes =
        typeof ResizeObserver === "undefined"
            ? undefined
            : new ResizeObserver(() => {
                  // A new size can bring another font size, so every value is aligned again.
                  this.aligned = new WeakMap();
                  // While the fold slides, the gaps and padding are on their way, so the card measures at the toggle and once
                  // the slide has ended, not every frame between.
                  if (!this.sliding) this.measureSoon();
              });
    private consumers: Consumer[] = [];
    /** The sensors named in the configuration that aren't there. */
    private missing: string[] = [];
    /** The home's total power, when its sensor is there. */
    private house?: string;
    /** Whether a row names its area: not when the rows are filtered to one or all in the same. */
    private showAreas = false;
    private slideTimer?: number;
    private watched: string[] = [];
    /** The part a touch pinned its popup to, which a touch elsewhere lets go. */
    private pinned?: HTMLElement;
    /** Set while a touch on a row's graph shows its popup, so the touch doesn't also act as a tap on the row. */
    private graphTouched = false;
    /** The whole card, drawn in the line's dialog while it is open. */
    private inner?: PowerConsumersCard;

    constructor() {
        super();
        new ScrollFade(this, () => this.renderRoot.querySelectorAll<HTMLElement>(".list"));
        new SideScroll(this, () => this.renderRoot.querySelectorAll<HTMLElement>(".look-side-scroll"));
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
        const fail = (key: string, values: Record<string, string | number> = {}) => {
            throw new Error(this.format(translate(browserLanguage(), `common.${key}`), values));
        };
        if (
            !config ||
            (config.areas !== undefined && !Array.isArray(config.areas)) ||
            (config.entities !== undefined && !Array.isArray(config.entities)) ||
            (config.exclude !== undefined && !Array.isArray(config.exclude)) ||
            (config.extras !== undefined && !Array.isArray(config.extras)) ||
            (config.groups !== undefined && !validGroups(config.groups))
        ) {
            fail("invalid_configuration");
        }
        const removed = removedOptions(config);
        if (removed.length) fail("removed_options", { options: removed.join(", ") });
        if (config.icon_color != null && typeof config.icon_color !== "boolean") fail("invalid_icon_color");
        const choices: [unknown, string[]][] = [
            [config.show, ["all", "top", "fold", "none"]],
            [config.sort, ["power", "fixed"]],
            [config.row_style, ["bar", "blocks"]],
            [config.rooms, ["pills", "tiles", "none"]],
            [config.extras_position, ["below", "tabs"]],
            [config.default_tab, ["consumers", ...EXTRAS]],
        ];
        if (choices.some(([value, allowed]) => value != null && !allowed.includes(String(value)))) fail("invalid_configuration");
        if (config.layout != null && !LAYOUTS.includes(config.layout)) fail("invalid_layout");
        if (config.chart_rows != null && !CHART_ROWS.includes(config.chart_rows)) fail("invalid_chart_rows");
        const least = minRows(config);
        if (!validRows(config, least)) fail("invalid_rows", { min: least });
        if (!validHeight(config, least)) fail("invalid_height", { min: rowsHeight(least) });
        if (!validListRows(config)) fail("invalid_list_rows");
        // The statistics are fetched again only when the sensors change, which willUpdate sees, not on every edit.
        this.config = { ...config };
        // YAML reads a title such as 2026 as a number.
        if (config.title != null) this.config.title = String(config.title);
    }

    private get isLine(): boolean {
        return this.config?.layout === "line";
    }

    public getCardSize(): number {
        return this.isLine ? 2 : cardSize(this.config ?? {}, minRows(this.config ?? {}) - 1);
    }

    /** With no rows or height of its own the card follows its content, which the layout tab calls automatic. The line is one row. */
    public getGridOptions(): Record<string, unknown> {
        if (this.isLine) return { columns: 12, min_columns: 6, max_columns: 12, rows: 1, min_rows: 1, max_rows: 1 };
        const rows = gridRows(this.config ?? {});
        const least = minRows(this.config ?? {});
        return { columns: 12, min_columns: 9, max_columns: 12, min_rows: least, ...(rows === undefined ? {} : { rows }) };
    }

    public connectedCallback(): void {
        super.connectedCallback();
        // At each new hour the recorder has another mean, and every 15 minutes the fetch catches up after a missed one.
        this.timer = window.setInterval(() => {
            const now = Date.now();
            const hourWritten = hourStart(now - STATISTICS_DELAY_MS) + STATISTICS_DELAY_MS;
            if (this.fetchedAt < hourWritten || now - this.fetchedAt > REFETCH_MS) this.fetchedFor = undefined;
            this.requestUpdate();
        }, 60_000);
        document.addEventListener("pointerdown", this.unpin, true);
        // A card moved in edit mode is disconnected and connected again, and its observers start over at the next render.
        this.requestUpdate();
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        window.clearInterval(this.timer);
        this.resizes?.disconnect();
        cancelAnimationFrame(this.frame ?? 0);
        window.clearTimeout(this.slideTimer);
        document.removeEventListener("pointerdown", this.unpin, true);
        this.stopFollowing();
        // Off the page a dialog keeps its `open`, and would come back open but not placed.
        this.renderRoot.querySelector<HTMLDialogElement>("dialog.look-dialog")?.close();
        this.sliding = false;
    }

    protected shouldUpdate(changed: PropertyValues): boolean {
        if (changed.size > 1 || !changed.has("hass")) return true;
        const old = changed.get("hass") as HomeAssistant | undefined;
        if (!old || !this.hass) return true;
        // The consumers in the areas are found by the registries, and their names by the devices.
        if (old.entities !== this.hass.entities || old.devices !== this.hass.devices || old.areas !== this.hass.areas) return true;
        return this.watched.some((entity) => old.states[entity] !== this.hass!.states[entity]) || this.fetchedFor === undefined;
    }

    protected willUpdate(): void {
        if (!this.hass || !this.config) return;
        this.consumers = consumersOf(this.hass, this.config, (state, shared) => deviceName(this.hass!, state, shared));
        this.missing = missingOf(this.hass, this.config);
        const total = this.config.house_total;
        this.house = total && this.hass.states[total] ? total : undefined;
        const each = everyone(this.consumers);
        const extra = [
            ...this.missing,
            this.house,
            ...each.flatMap((c) => [c.switch, c.running, ...Object.values(c.washdata ?? {})]),
            ...groupsOf(this.config, this.consumers).map((g) => g.switch),
        ].filter(Boolean) as string[];
        this.watched = [...each.map((c) => c.entity), ...extra];
        const ids = [...each.map((c) => c.entity), this.house].filter(Boolean).join(",");
        if (ids !== this.fetchedFor && !this.fetching) void this.fetchHours(ids);
        if (this.room && !this.consumers.some((c) => c.area === this.room)) this.room = undefined;
        this.showAreas = !this.room && new Set(this.consumers.map((c) => c.area)).size > 1;
        if (this.inner) this.inner.hass = this.hass;
    }

    /** The recorder's hourly means of every consumer and the home's total for the last days, in watts. */
    private async fetchHours(ids: string): Promise<void> {
        if (!this.hass) return;
        if (!ids) {
            this.fetchedFor = ids;
            this.fetchedAt = Date.now();
            return;
        }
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
            this.fetched = true;
        }
    }

    protected updated(): void {
        const card = this.renderRoot.querySelector("ha-card");
        if (card) this.resizes?.observe(card);
        this.trackEnds();
        this.measureSoon();
    }

    /**
     * The list's scrollbar starts and ends where its content does: inside the padding of a row or an extra's line at its top
     * or bottom, above the margin of a cycle at its bottom, and level with the edge of a panel or the fold.
     */
    private trackEnds(): void {
        const list = this.renderRoot.querySelector<HTMLElement>("ha-card > .list");
        const body = list?.firstElementChild;
        if (!list || !body) return;
        const inset = (edge: "firstElementChild" | "lastElementChild"): string => {
            let at: Element | null = body[edge];
            while (at && !at.matches(".row, .cycle, .kv, .panel, .fold")) at = at[edge];
            if (at?.matches(".row")) return "calc(5px + var(--pc-stretch, 0px))";
            if (at?.matches(".cycle")) return "6px";
            if (at?.matches(".kv")) return "calc(6px + var(--pc-stretch, 0px))";
            return "0px";
        };
        list.style.setProperty("--pc-track-start", inset("firstElementChild"));
        list.style.setProperty("--pc-track-end", inset("lastElementChild"));
    }

    private measureSoon(): void {
        cancelAnimationFrame(this.frame ?? 0);
        this.frame = requestAnimationFrame(() => {
            const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
            if (!card?.offsetWidth) return;
            markBar(this, card.querySelector<HTMLElement>(".look-scroll"));
            const narrow = card.offsetWidth < NARROW_PX;
            if (narrow !== this.narrow) {
                this.narrow = narrow;
                return;
            }
            if (this.isLine) return;
            this.alignEnds();
            if (this.measureLegend() && this.measureTabs()) this.fillRows();
        });
    }

    /** The chart's legend shows only while it fits on one line beside the top number. Returns false when that changed. */
    private measureLegend(): boolean {
        const plot = this.renderRoot.querySelector<HTMLElement>(".chart .look-plot");
        const legend = plot?.querySelector<HTMLElement>(".look-legend");
        if (!plot || !legend) return true;
        const top = plot.querySelector<HTMLElement>(".scale.top");
        const room = plot.clientWidth - 2 * PLATE_GAP_PX - (top ? top.offsetWidth + 2 * PLATE_GAP_PX : 0);
        const fits = legend.scrollWidth <= room + SLACK_PX;
        if (fits === this.legendFits) return true;
        this.legendFits = fits;
        return false;
    }

    /**
     * Picks what the tabs show, from widths measured whatever they show now: a name stays measurable while hidden, and
     * the chosen tab's bolder name is counted for every tab, so choosing one never changes what they show. Returns false
     * when that changed.
     */
    private measureTabs(): boolean {
        const tabs = this.renderRoot.querySelector<HTMLElement>(".tabs");
        const buttons = [...(tabs?.querySelectorAll<HTMLElement>("button") ?? [])];
        if (!tabs || !buttons.length) return true;
        const names = buttons.map((button) => button.querySelector<HTMLElement>(".tab-name")?.getBoundingClientRect().width ?? 0);
        const room = tabs.clientWidth + SLACK_PX;
        const width = (name: (index: number) => number) =>
            buttons.reduce((sum, _, i) => sum + TAB_PAD_PX + name(i), 0) + (buttons.length - 1) * TAB_GAP_PX;
        const bold = (i: number) => names[i]! * BOLD_ROOM;
        const show = width((i) => TAB_ICON_PX + TAB_ICON_GAP_PX + bold(i)) <= room ? "both" : width(bold) <= room ? "names" : "icons";
        if (show === this.tabsShow) return true;
        this.tabsShow = show;
        return false;
    }

    /**
     * A value against the card's right edge ends with its last stroke there, pulled out by the room its font leaves after
     * its last character, as card-look.md has it.
     */
    private alignEnds(): void {
        const context = (this.glyphs ??= document.createElement("canvas").getContext("2d"));
        if (!context) return;
        // All are measured before any is moved, as each measurement after a move would lay the card out again.
        const rooms: [HTMLElement, number][] = [];
        for (const end of this.renderRoot.querySelectorAll<HTMLElement>(".look-header .reading, .row .power, .row .energy, .kv .value")) {
            const walker = document.createTreeWalker(end, NodeFilter.SHOW_TEXT);
            let last: Text | undefined;
            for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                if (node.textContent?.trim()) last = node as Text;
            }
            const text = last?.textContent?.trimEnd() ?? "";
            if (!last?.parentElement || !text) continue;
            const was = this.aligned.get(end);
            if (was?.char === text.slice(-1) && was.in === last.parentElement) continue;
            this.aligned.set(end, { char: text.slice(-1), in: last.parentElement });
            const range = document.createRange();
            range.setStart(last, text.length - 1);
            range.setEnd(last, text.length);
            const style = getComputedStyle(last.parentElement);
            context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            rooms.push([end, range.getBoundingClientRect().width - context.measureText(text.slice(-1)).actualBoundingBoxRight]);
        }
        for (const [end, room] of rooms) end.style.marginInlineEnd = room > 0 ? `${-room}px` : "";
    }

    /**
     * Following its content in a sections view, the card ends on a whole row, by `fillPlan`. It measures itself without
     * what the last plan added, at the height it comes to once its fold has slid, so it slides there with it. Held to a
     * height, the list has the room left and its rows squeeze into it when they are a few pixels over.
     */
    private fillRows(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const list = card?.querySelector<HTMLElement>(":scope > .list");
        if (!card || !list) return;
        const body = list.firstElementChild as HTMLElement | null;
        // The rows and the extras' lines, and their heights without their stretch, those in a fold counted when it ends open.
        const rows = [...list.querySelectorAll<HTMLElement>(".main, .kv")].filter((row) => !row.closest(".fold-body:not(.open)")).length;
        // The gaps between the list's parts, such as its rows and the line of idle ones, which take what the rows can't.
        const gaps = Math.max(0, [...(body?.children ?? [])].filter((part) => part.getBoundingClientRect().height > 0).length - 1);
        const content = (body?.getBoundingClientRect().height ?? 0) + this.foldChange(list) - rows * 2 * this.stretch - gaps * this.loose;
        if (this.layout !== "grid" || this.heightStyle() !== "") {
            card.style.minHeight = "";
            list.style.removeProperty("max-height");
            list.style.removeProperty("min-height");
            this.setSpare(0);
            // Held to a height, the list's room is set, and the rows squeeze into it when they are a few pixels over.
            const listStyle = getComputedStyle(list);
            const room = list.clientHeight - px(listStyle.paddingTop) - px(listStyle.paddingBottom);
            const stretch = this.heightStyle() !== "" ? squeezed(content - room, rows) : 0;
            this.setStretch(stretch);
            this.setLoose(0);
            this.setLead(0);
            return;
        }
        const box = card.getBoundingClientRect();
        const style = getComputedStyle(card);
        const foot = px(style.paddingBottom) + px(style.borderBottomWidth);
        // The chart has grown by the room given to it, and the list moved down by the lead, which are no content.
        const rest = list.getBoundingClientRect().top - box.top - this.spare - this.lead + foot - SLACK_PX;
        const plan = fillPlan({
            rest,
            content,
            most: listHeight(this.config ?? {}),
            rows,
            gaps,
            tabbed: card.classList.contains("tabbed"),
            charted: card.classList.contains("charted"),
            least: rowsHeight(minRows(this.config ?? {})),
        });
        card.style.minHeight = `${plan.card}px`;
        if (plan.list === undefined) {
            list.style.removeProperty("max-height");
            list.style.removeProperty("min-height");
        } else {
            list.style.maxHeight = `${plan.list}px`;
            list.style.minHeight = card.classList.contains("tabbed") ? `${plan.list}px` : "";
        }
        this.setSpare(plan.spare);
        this.setStretch(plan.stretch);
        this.setLoose(plan.loose);
        this.setLead(plan.lead);
    }

    private setLead(lead: number): void {
        this.lead = lead;
        this.setVar("--pc-lead", lead);
    }

    private setLoose(loose: number): void {
        this.loose = loose;
        this.setVar("--pc-loose", loose);
    }

    // Set every time, as a card drawn anew, such as after the line's dialog, starts without them.
    private setSpare(spare: number): void {
        this.spare = spare;
        this.setVar("--pc-spare", spare);
    }

    private setStretch(stretch: number): void {
        this.stretch = stretch;
        this.setVar("--pc-stretch", stretch);
    }

    private setVar(name: string, value: number): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (value) card?.style.setProperty(name, `${value}px`);
        else card?.style.removeProperty(name);
    }

    /**
     * How much the fold will still grow or shrink before its slide ends, so the card is on its rows as a slide begins. Shut,
     * it ends at nothing, open at its content's height.
     */
    private foldChange(list: HTMLElement): number {
        const fold = list.querySelector<HTMLElement>(".fold-body");
        if (!fold) return 0;
        const end = fold.classList.contains("open") ? ((fold.firstElementChild as HTMLElement | null)?.scrollHeight ?? 0) : 0;
        return end - fold.getBoundingClientRect().height;
    }

    private heightStyle(): string {
        return heightStyle(this.config ?? {}, this.layout);
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.config || !this.hass) return nothing;
        return this.isLine ? this.renderLine() : this.renderFull();
    }

    private renderFull(): TemplateResult {
        const config = this.config!;
        const now = Date.now();
        const all = this.consumers;
        const inRoom = this.room ? all.filter((c) => c.area === this.room) : all;
        const extras = EXTRAS.filter((extra) => config.extras?.includes(extra));
        const tabs = config.extras_position === "tabs" && extras.length > 0;
        // With no rows shown, the consumers' tab goes and the extras are all there is.
        const listed = config.show !== "none";
        const keys: string[] = [...(listed ? ["list"] : []), ...(tabs ? extras : [])];
        const preset = config.default_tab === "consumers" ? "list" : config.default_tab;
        const tab = tabs ? ([this.tab, preset].find((key) => key !== undefined && keys.includes(key)) ?? keys[0]!) : "list";
        const house = this.house ? watts(this.hass!.states[this.house]) : null;
        const held = this.heightStyle() !== "";
        // Held, the tiles scroll with the list, as how many rows of them there are depends on the rooms, and the least
        // height on the configuration alone. The pills keep to one line.
        const roomsScroll = held && config.rooms === "tiles";
        const classes = [
            "full",
            held && "held",
            config.chart && "charted",
            tabs && "tabbed",
            this.narrow && "narrow",
            this.sliding && "look-sliding",
        ].filter(Boolean);
        // Only the properties named here are the render's, so the card's min-height and its variables set by measuring stay.
        const style = Object.fromEntries(
            this.heightStyle()
                .split(";")
                .map((part) => part.split(":").map((side) => side.trim()))
                .filter(([name, value]) => name && value),
        );
        if (!all.length) {
            // Following its content, the card is as high as its least rows, as there is no content to follow.
            const least = { "min-height": `${rowsHeight(minRows(config))}px` };
            return html`<ha-card class="trouble ${this.narrow ? "narrow" : ""}" style=${styleMap(held ? style : least)}>
                ${this.troubleHeader()} ${this.trouble()}
            </ha-card>`;
        }
        return html`<ha-card class=${classes.join(" ")} style=${styleMap(style)} @transitionend=${this.slid}>
            ${this.header(all, house)} ${config.chart ? this.chart(inRoom, now) : nothing} ${roomsScroll ? nothing : this.rooms(all)}
            ${
                tabs
                    ? html`<div class="tabs look-side-scroll show-${this.tabsShow}" role="tablist">
                          ${keys.map(
                              (key) =>
                                  html`<button
                                      role="tab"
                                      aria-selected=${tab === key}
                                      class=${tab === key ? "on" : ""}
                                      title=${this.tabsShow === "icons" ? this.text(key === "list" ? "common.consumers" : `extras.${key}`) : nothing}
                                      aria-label=${this.text(key === "list" ? "common.consumers" : `extras.${key}`)}
                                      @click=${() => (this.tab = key)}
                                  >
                                      ${this.tabsShow === "names" ? nothing : html`<ha-icon icon=${TAB_ICONS[key]}></ha-icon>`}
                                      <span class="tab-name">${this.text(key === "list" ? "common.consumers" : `extras.${key}`)}</span>
                                  </button>`,
                          )}
                      </div>`
                    : nothing
            }
            <div class="list look-scroll">
                <div class="list-body">
                    ${this.missingLine()} ${roomsScroll ? this.rooms(all) : nothing}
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
                                          html`<div class="panel">
                                              <div class="panel-name"><span>${this.text(`extras.${extra}`)}</span></div>
                                              ${this.extra(extra, all, now, house)}
                                          </div>`,
                                  )}
                              </div>`
                            : nothing
                    }
                </div>
            </div>
            ${this.tipParts()}
        </ha-card>`;
    }

    /** Why there is no consumer to show: none chosen yet, or none of those chosen is there. */
    private trouble(beside = false): TemplateResult {
        const { areas, entities } = this.config!;
        if (!areas?.length && !entities?.length) return problem("setup", this.text("common.choose_consumers"), { beside });
        if (this.missing.length) return problem("missing", this.missingText(), { ids: this.missing, beside });
        return problem("missing", this.text("common.no_consumers"), { beside });
    }

    /** With no consumers the header is the icon and the title alone, or left out when the card has neither. */
    private troubleHeader(): TemplateResult | typeof nothing {
        const title = this.titleText();
        if (!title && !iconOf(this.config!)) return nothing;
        return html`<div class="look-header">${this.disc(false)}<span class="look-title" title=${title}>${title}</span></div>`;
    }

    private missingText(): string {
        const count = this.missing.length;
        return this.format(this.text(count === 1 ? "common.missing_one" : "common.missing_other"), { count });
    }

    /** The sensors that aren't there, on a line over the list. */
    private missingLine(): TemplateResult | typeof nothing {
        if (!this.missing.length) return nothing;
        return html`<div class="look-message">
            <ha-icon icon=${MISSING_ICON}></ha-icon>
            <div class="look-message-text"><span class="look-message-words">${this.missingText()}</span> ${idsInfo(this.missing)}</div>
        </div>`;
    }

    /** The card's icon, coloured while something is drawing unless that is turned off, or nothing for an emptied icon. */
    private disc(drawing: boolean): TemplateResult | typeof nothing {
        const icon = iconOf(this.config!);
        if (!icon) return nothing;
        const tone = drawing && this.config!.icon_color !== false ? "--look-state: var(--pc-data)" : nothing;
        return html`<span class="look-disc" style=${tone}><ha-icon icon=${icon}></ha-icon></span>`;
    }

    /** The hovered hour's line down a chart, and the popup with what was drawn in it. Drawn by hand, as they follow the pointer. */
    private tipParts(): TemplateResult {
        return html`<div class="marker" hidden></div>
            <div class="look-tip" role="tooltip" hidden></div>`;
    }

    /** The line: the draw now, the title and how many are in use under it, and the last 24 hours at its right. */
    private renderLine(): TemplateResult {
        const config = this.config!;
        const now = Date.now();
        const all = this.consumers;
        if (!all.length) {
            return html`<ha-card class="line"><div class="look-line look-line-inset">${this.trouble(true)}</div></ha-card>`;
        }
        const total = totalPower(all);
        const active = all.filter((c) => c.power !== null && c.power >= idleBelow(config)).length;
        const house = this.house ? watts(this.hass!.states[this.house]) : null;
        const title = this.titleText();
        const sub = [
            title,
            this.missing.length ? this.missingText() : "",
            this.format(this.text("common.active"), { count: active }),
            house !== null && house > 0 ? this.format(this.text("common.of_home"), { share: Math.round((total / house) * 100) }) : "",
        ]
            .filter(Boolean)
            .join(" · ");
        const width = this.narrow ? LINE_CHART_PX.narrow : LINE_CHART_PX.wide;
        return html`<ha-card class="line ${this.narrow ? "narrow" : ""}">
            <div
                class="look-line look-line-inset tap"
                role="button"
                tabindex="0"
                aria-haspopup="dialog"
                aria-label=${[all.some((c) => c.power !== null) ? this.power(total) : this.text("common.unavailable"), sub].join(", ")}
                @click=${this.openDialog}
                @keydown=${(event: KeyboardEvent) => {
                    if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        this.openDialog();
                    }
                }}
            >
                ${this.disc(active > 0)}
                <span class="line-text">
                    <span class="look-line-main">${this.reading(all)}</span>
                    <span class="line-sub" title=${sub}>${sub}</span>
                </span>
                ${
                    this.charted(all, now)
                        ? html`<span class="line-chart" style="width: ${width}px">${this.miniChart(all, now)}</span>`
                        : nothing
                }
            </div>
            <dialog
                class="look-dialog"
                aria-label=${title || this.text("common.title")}
                @close=${this.dialogClosed}
                @click=${this.dialogClick}
            ></dialog>
            ${this.tipParts()}
        </ha-card>`;
    }

    /** The line's chart: the consumers' last 24 hours against the home's, without numbers. */
    private miniChart(consumers: Consumer[], now: number): TemplateResult {
        const { sums, house, max } = this.chartData(consumers, now);
        const points = (values: number[]) =>
            values.map((v, i) => `${((i / 23) * 100).toFixed(2)},${(30 - (v / max) * 28).toFixed(2)}`).join(" ");
        return html`<div class="look-plot" style="height: ${LINE_CHART_PX.height}px">
            <svg
                viewBox="0 0 100 30"
                preserveAspectRatio="none"
                aria-hidden="true"
                @pointermove=${(event: PointerEvent) => this.chartTip(event, now, sums, house, max, 28 / 30)}
                @pointerleave=${this.hideTip}
            >
                ${house ? svg`<polyline class="home" points="0,30 ${points(house)} 100,30" />` : nothing}
                <polyline class="mine" points="0,30 ${points(sums)} 100,30" />
            </svg>
        </div>`;
    }

    /** The whole card in the line's dialog, over the line. Escape, a tap outside it, or its line closes it. */
    private readonly openDialog = (): void => {
        const dialog = this.renderRoot.querySelector<HTMLDialogElement>("dialog.look-dialog");
        const line = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (!dialog || !line || dialog.open || !this.config) return;
        this.hideTip();
        const inner = document.createElement("power-consumers-card") as PowerConsumersCard;
        // The whole card, without what makes it the line or holds it to a height.
        const full: Partial<PowerConsumersCardConfig> = { ...this.config };
        for (const key of ["layout", "rows", "height", "grid_options", "layout_options"] as const) delete full[key];
        inner.setConfig(full as PowerConsumersCardConfig);
        inner.hass = this.hass;
        inner.toggleAttribute("in-dialog", true);
        this.inner = inner;
        dialog.replaceChildren(inner);
        dialog.showModal();
        placeDialog(dialog, line);
        // The whole card draws only once it is in the page, and grows once its statistics come.
        void inner.updateComplete.then(() => dialog.open && placeDialog(dialog, line));
        window.addEventListener("resize", this.place);
        window.addEventListener("scroll", this.place, true);
    };

    private readonly place = (): void => {
        const dialog = this.renderRoot.querySelector<HTMLDialogElement>("dialog.look-dialog");
        const line = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (dialog?.open && line) placeDialog(dialog, line);
    };

    private readonly dialogClosed = (): void => {
        this.stopFollowing();
        this.renderRoot.querySelector<HTMLDialogElement>("dialog.look-dialog")?.replaceChildren();
        this.inner = undefined;
        this.renderRoot.querySelector<HTMLElement>(".look-line")?.focus();
    };

    private stopFollowing(): void {
        window.removeEventListener("resize", this.place);
        window.removeEventListener("scroll", this.place, true);
    }

    /** A tap on the backdrop, outside the dialog's box, closes it. */
    private readonly dialogClick = (event: MouseEvent): void => {
        const dialog = event.currentTarget as HTMLDialogElement;
        const box = dialog.getBoundingClientRect();
        const outside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
        if (event.target === dialog && outside) dialog.close();
    };

    /**
     * The popup over a chart of the last 24 hours: the hour nearest the pointer, what was drawn in it by `lines`, and a
     * line down the chart at that hour with a dot on each of its lines, at `dots` down from the top as a share of its
     * height. A line's hours are its points, a row of blocks' hours its cells. A mouse shows it as it moves, a touch pins
     * it until a touch elsewhere.
     */
    private tip(
        event: PointerEvent,
        lines: (index: number) => { heading?: string; rows: [string, string, string?][] },
        dots: (index: number) => string[] = () => [],
        cells = false,
    ): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const tip = card?.querySelector<HTMLElement>(":scope > .look-tip");
        const marker = card?.querySelector<HTMLElement>(":scope > .marker");
        const chart = event.currentTarget as HTMLElement;
        if (!card || !tip || !marker) return;
        if (event.pointerType === "touch") {
            if (event.type !== "pointerdown") return;
            this.pinned = chart;
        } else if (event.type === "pointerdown") {
            return;
        }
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
        const { heading, rows } = lines(index);
        const element = (tag: string, className: string, text = "") =>
            Object.assign(document.createElement(tag), { className, textContent: text });
        tip.replaceChildren(
            ...(heading ? [element("div", "tip-heading", heading)] : []),
            ...rows.map(([name, value, swatch]) => {
                const line = element("div", "tip-line");
                if (swatch) line.append(Object.assign(element("i", "swatch"), { style: `background: ${swatch}` }));
                line.append(element("span", "tip-name", name), element("b", "", value));
                return line;
            }),
        );
        tip.hidden = false;
        const half = tip.offsetWidth / 2;
        tip.style.left = `${Math.min(cardBox.width - half - 4, Math.max(half + 4, x))}px`;
        tip.style.top = `${box.top - cardBox.top - 6}px`;
    }

    private readonly hideTip = (event?: PointerEvent): void => {
        // A touch's popup stays when its finger lifts, until a touch elsewhere.
        if (event?.pointerType === "touch") return;
        this.pinned = undefined;
        for (const part of this.renderRoot.querySelectorAll<HTMLElement>("ha-card > .look-tip, ha-card > .marker")) part.hidden = true;
    };

    /** A touch outside the chart its popup is pinned to lets the popup go. */
    private readonly unpin = (event: PointerEvent): void => {
        if (!this.pinned || event.composedPath().includes(this.pinned)) return;
        this.hideTip();
    };

    /** An hour of the last 24 by its place, the last being the hour under way. */
    private hourLabel(now: number, index: number): string {
        return formatHour(hourStart(now) - (23 - index) * HOUR_MS, this.language(), this.timeZone());
    }

    /** The title, or none when it is set to spaces. Never set, it is the card's own. */
    private titleText(): string {
        return (this.config?.title ?? this.text("common.title")).trim();
    }

    /**
     * The header: the icon and the title with the draw now at the right, and how many are in use under it. With neither a
     * title nor an icon the row stays for the draw now.
     */
    private header(all: Consumer[], house: number | null): TemplateResult {
        const config = this.config!;
        const total = totalPower(all);
        const active = all.filter((c) => c.power !== null && c.power >= idleBelow(config)).length;
        // With nothing drawing the line would only say so, which the idle ones' fold or the reading already does.
        const parts = active ? [this.format(this.text("common.active"), { count: active })] : [];
        if (house !== null && house > 0) {
            parts.push(this.format(this.text("common.home_share"), { home: this.power(house), share: Math.round((total / house) * 100) }));
        }
        const status = parts.join(" · ");
        const title = this.titleText();
        return html`<div class="look-header">
                ${this.disc(active > 0)}
                <span class="look-title" title=${title}>${title}</span>
                <span class="reading">${this.reading(all)}</span>
            </div>
            ${status ? html`<div class="look-sub" title=${status}>${status}</div>` : nothing}`;
    }

    /** The consumers' draw now, or a dash when none of them has a reading. */
    private reading(all: Consumer[]): TemplateResult | string {
        return all.some((c) => c.power !== null) ? this.powerHtml(totalPower(all)) : "–";
    }

    /** Whether a chart has anything to draw. Until the recorder has answered, it is taken to have. */
    private charted(consumers: Consumer[], now: number): boolean {
        const sensors = [...consumers.map((c) => c.entity), ...(this.house ? [this.house] : [])];
        return !this.fetched || sensors.some((entity) => hasDay(this.hours.get(entity), now));
    }

    /** The consumers' draw and the home's over the last 24 hours, and the top of a chart that holds both. */
    private chartData(consumers: Consumer[], now: number): { sums: number[]; house?: number[]; max: number } {
        const sums = Array.from({ length: 24 }, () => 0);
        for (const consumer of consumers) {
            lastDay(this.hours.get(consumer.entity) ?? new Map(), now, consumer.power).forEach((value, i) => (sums[i]! += value));
        }
        const house = this.house ? lastDay(this.hours.get(this.house) ?? new Map(), now, watts(this.hass!.states[this.house])) : undefined;
        return { sums, house, max: Math.max(1, ...sums, ...(house ?? [])) };
    }

    /** The chart's popup, its dots where the lines are, which reach `height` of the plot at `top`. */
    private chartTip(event: PointerEvent, now: number, sums: number[], house: number[] | undefined, top: number, height = 1): void {
        this.tip(
            event,
            (i) => ({
                heading: this.hourLabel(now, i),
                rows: [
                    [this.text("common.chart_consumers"), this.power(sums[i]!), "var(--pc-data)"],
                    ...(house
                        ? [[this.text("common.chart_home"), this.power(house[i]!), "var(--pc-home)"] as [string, string, string]]
                        : []),
                ],
            }),
            (i) => [sums[i]!, ...(house ? [house[i]!] : [])].map((v) => `${(1 - (v / top) * height) * 100}%`),
        );
    }

    /**
     * The consumers' draw hour by hour over the last 24 hours, against the home's total when there is one: the scale's
     * numbers on plates at its left, the legend at its top right while it fits, and the hours under it.
     */
    private chart(consumers: Consumer[], now: number): TemplateResult {
        const config = this.config!;
        const { sums, house, max } = this.chartData(consumers, now);
        const rows = config.chart_rows ?? 1;
        const plotPx = rows * ROW_STEP_PX - GAP_PX - AXIS_PX;
        if (!this.charted(consumers, now)) {
            // One row's plot is too low for the icon over the text.
            return html`<div class="chart">
                <div class="look-plot" style="height: calc(${plotPx + AXIS_PX}px + var(--pc-spare, 0px))">
                    ${nothingToShow("mdi:chart-line", this.text("common.no_data"), { middle: true, beside: rows === 1 })}
                </div>
            </div>`;
        }
        const step = niceStep(max);
        // Room above the highest value for the legend's plate, a sixth of the plot at least.
        const top = Math.ceil((max * 1.2) / step) * step;
        const lines = Array.from({ length: Math.floor(top / step) - 1 }, (_, i) => (i + 1) * step);
        const every = Math.max(1, Math.ceil(SCALE_ROOM_PX / (plotPx * (step / top))));
        const numbered = lines.filter((value, i) => (lines.length - 1 - i) % every === 0 && (1 - value / top) * plotPx >= 8);
        const points = (values: number[]) =>
            values.map((v, i) => `${((i / 23) * 100).toFixed(2)},${(100 - (v / top) * 100).toFixed(2)}`).join(" ");
        const label = (back: number) => String(hourOfDay(hourStart(now) - back * HOUR_MS, this.timeZone())).padStart(2, "0");
        return html`<div class="chart">
            <div class="look-plot" style="height: calc(${plotPx}px + var(--pc-spare, 0px))">
                <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    @pointermove=${(event: PointerEvent) => this.chartTip(event, now, sums, house, top)}
                    @pointerdown=${(event: PointerEvent) => this.chartTip(event, now, sums, house, top)}
                    @pointerleave=${this.hideTip}
                >
                    ${chartGrid(
                        100,
                        100,
                        lines.map((value) => 1 - value / top),
                    )}
                    ${house ? svg`<polyline class="home" points="0,100 ${points(house)} 100,100" />` : nothing}
                    <polyline class="mine" points="0,100 ${points(sums)} 100,100" />
                </svg>
                ${numbered.map(
                    (value, i) =>
                        html`<span
                            class="look-plate scale ${i === numbered.length - 1 ? "top" : ""}"
                            style="bottom: ${(100 * value) / top}%"
                            >${this.scaleValue(value)}</span
                        >`,
                )}
                <span class="look-plate look-legend ${this.legendFits ? "" : "hidden"}">
                    <span class="key"><i class="swatch" style="background: var(--pc-data)"></i>${this.text("common.chart_consumers")}</span>
                    ${house ? html`<span class="key"><i class="swatch" style="background: var(--pc-home)"></i>${this.text("common.chart_home")}</span>` : nothing}
                </span>
            </div>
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
            return html`<div class="rooms look-pills look-side-scroll" role="group">
                <button class="look-pill ${this.room ? "" : "on"}" aria-pressed=${!this.room} @click=${() => (this.room = undefined)}>
                    ${this.text("common.all")}<span class="pill-value">${this.power(totalPower(all))}</span>
                </button>
                ${groups.map(
                    (g) =>
                        html`<button
                            class="look-pill ${this.room === g.area ? "on" : ""}"
                            aria-pressed=${this.room === g.area}
                            @click=${() => pick(g.area)}
                        >
                            ${g.name}<span class="pill-value">${this.power(totalPower(g.consumers))}</span>
                        </button>`,
                )}
            </div>`;
        }
        return html`<div class="rooms tiles">
            ${groups.map((g) => {
                const drawing = [...g.consumers].filter((c) => (c.power ?? 0) >= 1).sort((a, b) => (b.power ?? 0) - (a.power ?? 0));
                return html`<button
                    class="tile ${this.room === g.area ? "on" : ""}"
                    aria-pressed=${this.room === g.area}
                    @click=${() => pick(g.area)}
                >
                    <span class="tile-name"><span title=${g.name ?? ""}>${g.name}</span><span>${g.consumers.length}</span></span>
                    <span class="tile-power">${this.powerHtml(totalPower(g.consumers))}</span>
                    <span class="stack"
                        >${drawing.map((c, i) => html`<i style="flex: ${c.power}; background: var(--pc-color-${i % 4})"></i>`)}</span
                    >
                </button>`;
            })}
        </div>`;
    }

    /** The rows: those shown, and the rest in a panel under them that folds open. */
    private list(consumers: Consumer[], now: number): TemplateResult {
        const config = this.config!;
        const ordered = sorted(consumers, config);
        const { shown, rest } = split(ordered, config);
        const scale = Math.max(100, ...everyone(ordered).map((c) => c.power ?? 0));
        const rowsOf = (list: Consumer[], areas = this.showAreas) =>
            repeat(
                list,
                (c) => c.entity,
                (c) => html`${this.row(c, scale, now, areas)}${c.children?.length ? this.nested(c, scale, now, areas) : nothing}`,
            );
        const groups = this.room ? [] : groupsOf(config, this.consumers);
        const parts = (list: Consumer[]) => grouped(list, groups, config.sort === "fixed");
        // A group's panel shows the whole group's draw, its idle consumers folded away included. In the fold it shows none,
        // as it would read as the sum of the idle rows under it, and the fold's line has theirs. A group of every consumer
        // shows none either, as the header has it.
        const totals = new Map(
            parts(ordered).map((g) => [g.group, g.consumers.length === ordered.length ? undefined : totalPower(g.consumers)]),
        );
        const rows = (list: Consumer[], inFold = false) =>
            groups.length
                ? // By key, as a group that changes places must take its own switch along, focus and all.
                  repeat(
                      parts(list),
                      ({ group }) => (group ? groups.indexOf(group) : -1),
                      ({ group, consumers }) => {
                          // A switch Home Assistant doesn't have is told of with the other missing entities.
                          const turns = !inFold && group?.switch && this.hass!.states[group.switch] ? group.switch : undefined;
                          if (!consumers.length && !turns) return nothing;
                          const name = group ? groupName(this.hass!, group) : this.text("extras.others");
                          if (!name) return html`<div class="loose">${rowsOf(consumers)}</div>`;
                          const total = inFold ? undefined : totals.get(group);
                          // The rows of an area's own group don't repeat its name.
                          const ownArea = group?.areas?.length === 1 && !group.entities?.length && !group.name;
                          return html`<div class="panel ${inFold ? "plain" : ""}">
                              <div class="panel-name">
                                  <span class="panel-title" title=${name}>${name}</span>
                                  ${total === undefined ? nothing : html`<span class="panel-value">${this.power(total)}</span>`}
                                  ${turns ? this.groupSwitch(turns, name) : nothing}
                              </div>
                              ${rowsOf(consumers, this.showAreas && !ownArea)}
                          </div>`;
                      },
                  )
                : rowsOf(list);
        if (!rest.length) return html`<div class="rows">${rows(shown)}</div>`;
        const fold = config.show === "fold";
        const label = fold
            ? this.format(this.text("common.idle_count"), { count: rest.length })
            : this.text(this.open ? "common.show_less" : "common.show_all").replace("{count}", String(ordered.length));
        return html`<div class="rows">${rows(shown)}</div>
            <div class="panel fold ${this.open ? "open" : ""}">
                <div class="fold-head">
                    <button class="cover" aria-expanded=${this.open} aria-label=${label} @click=${this.toggleRest}></button>
                    <span class="fold-label">${label}</span>
                    ${fold ? html`<span class="fold-total">${this.format(this.text("common.idle_total"), { power: this.power(totalPower(rest)) })}</span>` : nothing}
                    <span class="chev-end"><ha-icon icon="mdi:chevron-right"></ha-icon></span>
                </div>
                <div class="fold-body ${this.open ? "open" : ""}" ?inert=${!this.open}>
                    <div class="fold-in">${rows(rest, true)}</div>
                </div>
            </div>`;
    }

    /** The switch beside a group's title. */
    private groupSwitch(entity: string, name: string): TemplateResult {
        const state = this.hass!.states[entity]?.state;
        const on = state === undefined || state === "unavailable" || state === "unknown" ? undefined : state === "on";
        return slideSwitch(on, this.format(this.text("common.toggle"), { name }), () => this.toggle(entity));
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
        if (event.propertyName !== "grid-template-rows" || !target.classList?.contains("fold-body")) return;
        window.clearTimeout(this.slideTimer);
        this.sliding = false;
    };

    /** The consumers measured inside another, under it one row each, and a row for what it draws besides them. */
    private nested(outer: Consumer, scale: number, now: number, areas: boolean): TemplateResult {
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
                (c) => this.row(c, scale, now, areas),
            )}
            ${this.row(others, scale, now, areas, rest(dayOf(outer), inner.map(dayOf)))}
        </div>`;
    }

    private row(consumer: Consumer, scale: number, now: number, areas: boolean, ownDay?: number[]): TemplateResult {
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
        // Without a state or a reading it isn't known to be off.
        const off = switchKnown ? switchState!.state === "off" : power !== null && !on;
        const iconState = switchState ?? this.hass!.states[consumer.entity];
        const graphTip = (cells: boolean, max: number) => (event: PointerEvent) => {
            if (event.pointerType === "touch" && event.type === "pointerdown") this.graphTouched = true;
            this.dayTip(event, day, now, max, cells);
        };
        const softMax = Math.max(1, consumer.chartMax ?? config.chart_max ?? 0, ...day);
        const graph =
            config.row_style === "blocks"
                ? html`<span
                      class="blocks"
                      @pointermove=${graphTip(true, 0)}
                      @pointerdown=${graphTip(true, 0)}
                      @pointerleave=${this.hideTip}
                      >${day.map((v) => html`<i style="background: ${this.heat(v)}"></i>`)}</span
                  >`
                : html`${this.spark(day, softMax, graphTip(false, softMax))}<span class="bar"><i style="width: ${width}%"></i></span>`;
        const icon = html`<ha-state-icon
            .hass=${this.hass}
            .stateObj=${iconState}
            .icon=${(off && consumer.iconOff) || consumer.icon}
        ></ha-state-icon>`;
        // With toggles, the round icon is the consumer's power button, coloured by whether it is on, and plain where it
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
        const main = html`<span class="name" title=${consumer.name}>
                <span class="name-text">${consumer.name}</span>${
                    consumer.areaName && areas ? html`<small>${consumer.areaName}</small>` : nothing
                }${power === null ? html`<span class="badge err">${this.text("common.unavailable")}</span>` : nothing}
            </span>
            <span class="power">${power === null ? "–" : this.powerHtml(power)}</span>
            <span class="graph ${config.row_style === "blocks" ? "" : "stacked"}">${graph}</span>
            <span class="energy">${this.energy(energy)}</span>`;
        return html`<div class="row ${kind}">${button}${this.tappable(consumer.entity, main)}</div>
            ${this.cycle(consumer)}`;
    }

    /** A row's texts and graph, which open the details of its consumer's power sensor. */
    private tappable(entity: string, content: TemplateResult): TemplateResult {
        return html`<div
            class="main tap"
            role="button"
            tabindex="0"
            @pointercancel=${() => {
                // A touch on the graph that became a scroll ends here, with no click to clear the mark.
                this.graphTouched = false;
            }}
            @click=${() => {
                // A touch on the graph showed its popup instead.
                if (this.graphTouched) this.graphTouched = false;
                else this.moreInfo(entity);
            }}
            @keydown=${(event: KeyboardEvent) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                this.moreInfo(entity);
            }}
        >
            ${content}
        </div>`;
    }

    /** An appliance's cycle while it runs, when Run Cycle Planner or WashData follows it. */
    private cycle(consumer: Consumer): TemplateResult | typeof nothing {
        const cycle = this.plannerCycle(consumer.running) ?? this.washdataCycle(consumer.washdata);
        if (!cycle) return nothing;
        const { entity, title, left, progress = NaN, elapsed = NaN, phase } = cycle;
        const side =
            left !== undefined
                ? this.format(this.text("common.minutes_left"), { minutes: Math.round(left) })
                : Number.isFinite(elapsed)
                  ? this.format(this.text("common.minutes_running"), { minutes: Math.round(elapsed) })
                  : undefined;
        return html`<button class="cycle" @click=${() => this.moreInfo(entity)}>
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

    /** The run under way of a Run Cycle Planner device, from its running sensor's attributes. */
    private plannerCycle(entity?: string): Cycle | undefined {
        const state = entity ? this.hass!.states[entity] : undefined;
        if (state?.state !== "on" || this.hass!.entities?.[entity!]?.platform !== "run_cycle_planner") return undefined;
        const { program, start, end } = state.attributes as { program?: string | null; start?: string; end?: string | null };
        const now = Date.now();
        const from = Date.parse(start ?? "");
        const to = Date.parse(end ?? "");
        const cycle: Cycle = { entity: entity!, title: program ?? undefined, elapsed: (now - from) / 60_000 };
        // A run that has gone on past its end shows how long it has run, like one whose end isn't known.
        return to > now ? { ...cycle, left: Math.ceil((to - now) / 60_000), progress: ((now - from) / (to - from)) * 100 } : cycle;
    }

    /** A WashData appliance's cycle: its program, or its state without one, the time left, the phase and the progress. */
    private washdataCycle(wd?: WashData): Cycle | undefined {
        const states = this.hass!.states;
        if (!wd?.running || states[wd.running]?.state !== "on") return undefined;
        const shown = (entity?: string) => {
            const state = entity ? states[entity] : undefined;
            if (!state || ["unknown", "unavailable", ""].includes(state.state)) return undefined;
            return this.hass!.formatEntityState?.(state) ?? state.state;
        };
        // Between programs, or before it knows one, WashData's program reads as one of these, which name no program.
        const program = wd.program ? states[wd.program]?.state : undefined;
        const number = (entity?: string) => (entity ? parseFloat(states[entity]?.state ?? "") : NaN);
        const minutes = number(wd.remaining);
        // Progress means something only with a time left, which a program gives. An appliance without programs, such as a
        // threshold device, shows how long it has run instead.
        const known = Number.isFinite(minutes);
        return {
            entity: wd.state ?? wd.running,
            title: (program && !NO_PROGRAM.includes(program) ? shown(wd.program) : undefined) ?? shown(wd.state),
            left: known ? minutes : undefined,
            progress: known ? number(wd.progress) : undefined,
            elapsed: number(wd.elapsed),
            phase: shown(wd.phase),
        };
    }

    private extra(extra: Extra, all: Consumer[], now: number, house: number | null): TemplateResult | typeof nothing {
        if (extra === "devices") return this.devices(all);
        if (extra === "baseline") return this.baselineExtra(all, now);
        if (extra === "share") return this.shareExtra(all, now, house);
        return this.alerts(all, now);
    }

    /** What an extra says with nothing to list, once the recorder has answered, its icon green when that is good news. */
    private note(icon: string, key: string, good = false): TemplateResult | typeof nothing {
        if (!this.fetched) return nothing;
        const line = nothingToShow(icon, this.text(`extras.${key}`));
        return good ? html`<div class="good">${line}</div>` : line;
    }

    /** The consumers given a running sensor, running first, each with how long it has run or stood. */
    private devices(all: Consumer[]): TemplateResult | typeof nothing {
        const items = everyone(all)
            .filter((c) => c.running && this.hass!.states[c.running])
            .map((c) => ({ consumer: c, state: this.hass!.states[c.running!]! }))
            .sort((a, b) => Number(b.state.state === "on") - Number(a.state.state === "on"));
        if (!items.length) return this.note(SETUP_ICON, "devices_none");
        return html`${items.map(({ consumer, state }) => {
            const running = state.state === "on";
            return html`<button class="kv device ${running ? "running" : ""}" @click=${() => this.moreInfo(consumer.running!)}>
                <span class="kv-name">
                    <span class="icon small"><ha-icon icon=${running ? "mdi:play-circle" : "mdi:stop-circle-outline"}></ha-icon></span>
                    <span class="device-text">
                        <b>${consumer.name}</b>
                        <span
                            >${this.format(this.text(running ? "extras.running_since" : "extras.idle_since"), { time: formatSince(state.last_changed, this.language()) })}</span
                        >
                    </span>
                </span>
                ${consumer.power !== null ? html`<span class="value">${this.powerHtml(consumer.power)}</span>` : nothing}
            </button>`;
        })}`;
    }

    /** What the consumers draw at night, those always on only when asked, and what that adds up to in a year. */
    private baselineExtra(all: Consumer[], now: number): TemplateResult | typeof nothing {
        const nights = all.map((c) => ({ consumer: c, watts: baseline(this.hours.get(c.entity) ?? new Map(), now, this.timeZone()) }));
        if (nights.every((item) => item.watts === undefined)) return this.note("mdi:history", "no_history");
        const items = nights
            .filter((item) => this.config!.baseline_always_on || !item.consumer.alwaysOn)
            .filter((item): item is { consumer: Consumer; watts: number } => item.watts !== undefined && item.watts >= 0.5)
            .sort((a, b) => b.watts - a.watts);
        if (!items.length) return this.note("mdi:weather-night", "baseline_none");
        const total = items.reduce((sum, item) => sum + item.watts, 0);
        return html`<div class="figure">
                <b>${this.powerHtml(total)}</b>
                <span>${this.format(this.text("extras.baseline_year"), { energy: this.energy((total * 8760) / 1000) })}</span>
            </div>
            ${items
                .slice(0, 5)
                .map(
                    (item) =>
                        html`<div class="kv">
                            <span class="kv-name">${item.consumer.name}</span><span class="value">${this.power(item.watts)}</span>
                        </div>`,
                )}`;
    }

    /** The consumers' energy over the last 24 hours as a share of the home's, the largest by name. */
    private shareExtra(all: Consumer[], now: number, house: number | null): TemplateResult | typeof nothing {
        if (!this.house) return this.note(SETUP_ICON, "share_needs_total");
        const home = lastDayEnergy(lastDay(this.hours.get(this.house) ?? new Map(), now, house), now);
        if (home <= 0) return this.note("mdi:history", "no_history");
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
                <i style="width: ${(others / home) * 100}%; background: var(--pc-color-rest)"></i>
            </div>
            <div class="share-legend">
                ${top.map((item, i) => html`<span><i style="background: var(--pc-color-${i})"></i>${item.consumer.name}</span>`)}
                <span><i style="background: var(--pc-color-rest)"></i>${this.text("extras.others")}</span>
            </div>`;
    }

    /**
     * What needs a look, of the kinds configured: consumers without a reading, and those whose last 24 hours used more or
     * less than the days before. A consumer whose alerts are turned off is left out.
     */
    private alerts(all: Consumer[], now: number): TemplateResult | typeof nothing {
        const types = this.config!.alert_types ?? ["unavailable", "more", "less"];
        const items: TemplateResult[] = [];
        const watched = everyone(all).filter((c) => c.alerts);
        for (const consumer of watched) {
            if (consumer.power === null) {
                if (types.includes("unavailable")) {
                    items.push(
                        html`<button class="kv" @click=${() => this.moreInfo(consumer.entity)}>
                            <span class="kv-name"><ha-icon class="err" icon="mdi:alert-circle"></ha-icon>${consumer.name}</span
                            ><span class="value err">${this.text("common.unavailable")}</span>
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
                    <span class="value"
                        >${this.format(this.text(up ? "extras.more_than_usual" : "extras.less_than_usual"), { percent: Math.round(Math.abs(ratio - 1) * 100) })}</span
                    >
                </button>`,
            );
        }
        if (items.length) return html`${items}`;
        // With no statistics at all nothing was compared, so that isn't good news.
        const compares = types.includes("more") || types.includes("less");
        if (compares && watched.length && watched.every((c) => !this.hours.get(c.entity)?.size)) {
            return this.note("mdi:history", "no_history");
        }
        return this.note("mdi:check-circle-outline", "nothing_stands_out", true);
    }

    /** The line of the last 24 hours, its top at `max`: the most drawn or the consumer's soft maximum, whichever is higher. */
    private spark(values: number[], max: number, tip: (event: PointerEvent) => void): TemplateResult {
        const points = values.map((v, i) => `${((i / 23) * 60).toFixed(1)},${(17 - (v / max) * 15).toFixed(1)}`).join(" ");
        return html`<svg
            class="spark"
            viewBox="0 0 60 18"
            preserveAspectRatio="none"
            aria-hidden="true"
            @pointermove=${tip}
            @pointerdown=${tip}
            @pointerleave=${this.hideTip}
        >
            ${chartGrid(60, 18, [0.5])}
            ${svg`<polyline class="fill" points="0,18 ${points} 60,18" /><polyline class="line" points=${points} />`}
        </svg>`;
    }

    /** An hour's colour in the blocks: none for nothing drawn, then the data's colour, and warm from about 60 W up. */
    private heat(value: number): string {
        if (value < 1) return "var(--pc-block-empty)";
        const t = Math.min(1, Math.log10(value) / Math.log10(1500));
        return t < 0.55
            ? `color-mix(in srgb, var(--pc-data) ${Math.round((0.2 + t * 1.2) * 100)}%, transparent)`
            : `color-mix(in srgb, var(--pc-warm) ${Math.round(Math.min(1, 0.4 + (t - 0.55) * 1.4) * 100)}%, transparent)`;
    }

    /** A row's popup, with a dot on its line scaled to `max`, or with none on its blocks. */
    private dayTip(event: PointerEvent, day: number[], now: number, max: number, cells = false): void {
        this.tip(
            event,
            (i) => ({ rows: [[this.hourLabel(now, i), this.power(day[i]!)]] }),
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

    /** The zone the user's profile tells the times in: the browser's, or the server's. */
    private timeZone(): string | undefined {
        return this.hass?.locale?.time_zone === "server" ? this.hass.config?.time_zone : undefined;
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

    private scaleValue(value: number): string {
        return formatScale(value, this.language());
    }

    private power(value: number): string {
        return formatPower(value, this.language());
    }

    private powerHtml(value: number): TemplateResult {
        const [number, unit] = powerParts(value, this.language());
        return html`${number}<small class="unit">${unit}</small>`;
    }

    private energy(kwh: number): string {
        return formatEnergy(kwh, this.language());
    }

    static get styles(): CSSResultGroup {
        return [
            lookHeader,
            lookScroll,
            lookPills,
            lookPlot,
            lookTip,
            lookLine,
            lookSwitch,
            lookDialog,
            lookMessage,
            fadeStyles,
            sideScrollStyles,
            css`
                :host {
                    /* What is drawn, and what is busy, is in the info colour. The primary colour is for what is chosen. */
                    --pc-data: var(--info-color, #039be5);
                    --pc-warm: var(--warning-color, #ffa600);
                    --pc-home: color-mix(in srgb, var(--secondary-text-color) 60%, transparent);
                    --pc-tint: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                    --pc-track: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                    --pc-block-empty: color-mix(in srgb, var(--secondary-text-color) 10%, transparent);
                    --pc-color-0: var(--pc-data);
                    --pc-color-1: var(--success-color, #43a047);
                    --pc-color-2: var(--warning-color, #ffa600);
                    --pc-color-3: var(--error-color, #db4437);
                    --pc-color-rest: color-mix(in srgb, var(--secondary-text-color) 55%, transparent);
                }
                ha-card {
                    position: relative;
                    display: flex;
                    flex-direction: column;
                    gap: ${GAP_PX}px;
                    padding: 16px;
                    box-sizing: border-box;
                    /* Its own transition: all would animate every change in the card's size. */
                    transition: none;
                    container-type: inline-size;
                }
                ha-card.narrow {
                    padding: 12px;
                    --look-pad: 12px;
                }
                /* The scrollbar is 1 px out of the padding's middle, so it stays off a row's lit area. */
                .narrow .list {
                    --look-before-bar: 5px;
                }
                ha-card.line {
                    padding: 0;
                    overflow: visible;
                }
                ha-card.held .list {
                    flex: 1 1 0;
                    min-height: 0;
                }
                .list::-webkit-scrollbar-track {
                    margin-block: var(--pc-track-start, 0px) var(--pc-track-end, 0px);
                }
                /* A line's lit area and its focus ring reach 6 px past its text, so the list reaches as far into the card's
                   padding, its content where it was. */
                .list {
                    min-height: 0;
                    margin-top: var(--pc-lead, 0px);
                    margin-inline-start: -6px;
                    padding-inline-start: 6px;
                }
                .list-body {
                    display: flex;
                    flex-direction: column;
                    gap: calc(${GAP_PX}px + var(--pc-loose, 0px));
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
                    font-weight: 400;
                }
                small.unit {
                    margin-inline-start: 2px;
                }

                /* The header's reading: the draw now. */
                .reading {
                    flex: none;
                    font-size: 24px;
                    line-height: 30px;
                    font-weight: 500;
                    white-space: nowrap;
                }
                .reading small {
                    font-size: 13px;
                }
                .look-sub {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                /* The popup and the hovered hour's line down the chart, with a dot on each of the chart's lines. */
                .look-tip {
                    transform: translate(-50%, -100%);
                }
                .tip-heading {
                    font-weight: 600;
                }
                .tip-line {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                }
                .tip-name {
                    flex: 1;
                    margin-inline-end: 10px;
                }
                .swatch {
                    display: inline-block;
                    flex: none;
                    width: 8px;
                    height: 8px;
                    border-radius: 2px;
                }
                .marker[hidden] {
                    display: none;
                }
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
                    background: var(--pc-data);
                    box-shadow: 0 0 0 2px var(--card-background-color, #fff);
                }
                .marker b.second {
                    background: var(--secondary-text-color);
                }

                /* The chart. */
                .chart .look-plot svg {
                    position: absolute;
                    inset: 0;
                    width: 100%;
                    height: 100%;
                }
                svg .grid {
                    stroke: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    stroke-width: 1;
                    vector-effect: non-scaling-stroke;
                }
                polyline.mine {
                    fill: color-mix(in srgb, var(--pc-data) 25%, transparent);
                    stroke: var(--pc-data);
                    stroke-width: 1.5;
                    vector-effect: non-scaling-stroke;
                }
                polyline.home {
                    fill: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                    stroke: var(--pc-home);
                    stroke-width: 1;
                    vector-effect: non-scaling-stroke;
                }
                .scale {
                    left: ${PLATE_GAP_PX}px;
                    transform: translateY(50%);
                    font-variant-numeric: tabular-nums;
                }
                .look-legend {
                    top: ${PLATE_GAP_PX}px;
                    right: ${PLATE_GAP_PX}px;
                }
                /* Measured while hidden, so it comes back once it fits. */
                .look-legend.hidden {
                    visibility: hidden;
                }
                .key {
                    display: inline-flex;
                    align-items: center;
                    gap: 5px;
                }
                .axis {
                    display: flex;
                    justify-content: space-between;
                    height: ${AXIS_PX}px;
                    font-size: 10.5px;
                    line-height: ${AXIS_PX}px;
                    color: var(--secondary-text-color);
                }

                /* The rooms. A pill carries its room's draw after its name. */
                .pill-value {
                    margin-inline-start: 5px;
                    color: var(--secondary-text-color);
                }
                .look-pill.on .pill-value {
                    color: inherit;
                }
                .tiles {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
                    gap: 8px;
                }
                .tile {
                    display: flex;
                    flex-direction: column;
                    padding: 8px 10px;
                    border-radius: 12px;
                    background: var(--pc-tint);
                    border: 1px solid transparent;
                }
                .tile.on {
                    border-color: var(--primary-color);
                }
                .tile-name {
                    display: flex;
                    justify-content: space-between;
                    gap: 6px;
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                }
                .tile-name span:first-child {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .tile-power {
                    font-size: 24px;
                    line-height: 30px;
                }
                .tile-power small {
                    font-size: 13px;
                }
                .stack,
                .share {
                    display: flex;
                    height: 4px;
                    gap: 1px;
                    margin-top: 4px;
                    border-radius: 2px;
                    overflow: hidden;
                    background: var(--pc-track);
                }
                .stack i,
                .share i {
                    display: block;
                    height: 100%;
                    transition:
                        flex-grow 0.6s ease-out,
                        width 0.6s ease-out,
                        background-color 0.6s ease-out;
                }
                .share {
                    height: 10px;
                    margin: 6px 0 4px;
                    border-radius: 3px;
                }

                /* The tabs. The divider is drawn inside the row, as a row that scrolls sideways clips what hangs below it. */
                .tabs {
                    gap: 4px;
                    box-shadow: inset 0 -1px var(--divider-color);
                }
                /* The tabs share the width when they fit, and keep to their text and scroll when they don't. */
                .tabs.look-side-scroll > button {
                    flex: 1 0 auto;
                }
                .tabs button {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: ${TAB_ICON_GAP_PX}px;
                    font-size: 13px;
                    line-height: 20px;
                    padding: 6px ${TAB_PAD_PX / 2}px;
                    color: var(--secondary-text-color);
                    border-bottom: 2px solid transparent;
                }
                .tabs ha-icon {
                    --mdc-icon-size: ${TAB_ICON_PX}px;
                    display: flex;
                    flex: none;
                }
                /* Hidden, the name keeps its width to be measured by. The button's label names the tab. */
                .tabs.show-icons .tab-name {
                    position: absolute;
                    visibility: hidden;
                    pointer-events: none;
                }
                .tabs.show-icons button {
                    position: relative;
                }
                .tabs button.on {
                    color: var(--primary-color);
                    border-color: var(--primary-color);
                    font-weight: 500;
                }

                /* A named group is a panel, its rows under its name with a rule between them. */
                .panel {
                    border-radius: 10px;
                    background: var(--pc-tint);
                    padding: 8px 8px 2px;
                }
                .panel + .panel {
                    margin-top: 10px;
                }
                .panel.plain {
                    background: none;
                    padding: 0;
                }
                .panel-name {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding-bottom: 6px;
                    font-size: 14px;
                    line-height: 20px;
                    font-weight: 600;
                }
                .panel-title {
                    flex: 1;
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                /* The consumers of a group with nothing to be named by, which has no panel. */
                .loose:not(:first-child),
                .loose + .panel {
                    margin-top: 10px;
                }
                .panel-value {
                    font-weight: 400;
                    font-size: 13px;
                    color: var(--secondary-text-color);
                }
                .panel .row + .row,
                .panel .kv + .kv,
                .panel .nested + .row {
                    box-shadow: inset 0 1px var(--divider-color);
                }
                .extras {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }

                /* The rest in a panel that folds open under the rows, behind a head as wide as it. */
                .fold {
                    padding: 0 8px;
                }
                .fold-head {
                    position: relative;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 8px 0;
                    font-size: 13px;
                    line-height: 20px;
                    color: var(--secondary-text-color);
                }
                .fold-head > :not(.cover) {
                    pointer-events: none;
                }
                .cover {
                    position: absolute;
                    inset: 0 -8px;
                    border-radius: 10px;
                }
                .fold-label {
                    flex: 1;
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                /* The arrow is narrower than its icon, so it stands in a box that clips: shut it ends 2 px short of the row's end. */
                .chev-end {
                    flex: none;
                    width: 15px;
                    display: flex;
                    justify-content: flex-end;
                    overflow: hidden;
                    --mdc-icon-size: 20px;
                }
                .chev-end ha-icon {
                    display: flex;
                    transition: transform var(--ha-animation-duration-normal, 250ms) ease;
                }
                .fold.open .chev-end ha-icon {
                    transform: rotate(90deg);
                }
                .fold-body {
                    display: grid;
                    grid-template-rows: 0fr;
                    min-width: 0;
                    transition: grid-template-rows var(--ha-animation-duration-normal, 250ms) ease;
                }
                .fold-body.open {
                    grid-template-rows: 1fr;
                }
                /* Clipped for the slide, it reaches as far as its rows' lit areas and focus rings, its rows where they were. */
                .fold-in {
                    min-height: 0;
                    overflow: hidden;
                    margin-inline: -6px;
                    padding-inline: 6px;
                }
                .fold-body.open .fold-in {
                    padding-bottom: 2px;
                }
                /* The rows the card fills change along with a slide, not on ha-card's own timing. */
                ha-card.look-sliding,
                .look-sliding :is(.main, .kv, .list-body, .list) {
                    transition:
                        min-height var(--ha-animation-duration-normal, 250ms) ease,
                        padding var(--ha-animation-duration-normal, 250ms) ease,
                        gap var(--ha-animation-duration-normal, 250ms) ease,
                        margin-top var(--ha-animation-duration-normal, 250ms) ease;
                }

                /* The consumers measured inside another, set in under it. */
                .nested {
                    margin-inline-start: 16px;
                    padding-inline-start: 15px;
                    border-inline-start: 1px solid var(--divider-color);
                }
                .row {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                /* A row's texts and graph, which take the tap, lit inside 2 px of the row and 4 px past its texts. The focus
                   ring is inside the lit area. */
                .main {
                    position: relative;
                    flex: 1;
                    min-width: 0;
                    display: grid;
                    grid-template-columns: minmax(0, 1fr) auto;
                    grid-template-areas: "name power" "graph energy";
                    gap: 2px 10px;
                    align-items: center;
                    padding: calc(5px + var(--pc-stretch, 0px)) 0;
                }
                .main::after {
                    content: "";
                    position: absolute;
                    inset: 2px -4px;
                    border-radius: 8px;
                    pointer-events: none;
                }
                .main.tap {
                    cursor: pointer;
                }
                .icon {
                    flex: none;
                    box-sizing: border-box;
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    color: var(--state-icon-color);
                    --mdc-icon-size: 18px;
                    /* The icon's own line box, deep in its shadow root, would set it a pixel low in the circle. */
                    line-height: 0;
                }
                .icon.small {
                    width: 28px;
                    height: 28px;
                    --mdc-icon-size: 16px;
                }
                .row.active .icon {
                    background: color-mix(in srgb, var(--pc-data) 16%, transparent);
                    color: var(--pc-data);
                }
                .row.hot .icon {
                    background: color-mix(in srgb, var(--pc-warm) 16%, transparent);
                    color: var(--pc-warm);
                }
                .row.na .icon {
                    background: color-mix(in srgb, var(--error-color, #db4437) 15%, transparent);
                    color: var(--error-color, #db4437);
                }
                /* The icon as the power button: green while the switch is on, plain where it can't be turned. */
                .row .power-button.on {
                    background: color-mix(in srgb, var(--success-color, #43a047) 16%, transparent);
                    color: var(--success-color, #43a047);
                }
                .row .power-button.fixed {
                    cursor: default;
                }
                /* The area and a badge go under the name when they don't fit beside it, so the name breaks only between words. */
                .name {
                    grid-area: name;
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    column-gap: 6px;
                    min-width: 0;
                    font-size: 14px;
                    line-height: 20px;
                    font-weight: 500;
                }
                .name-text {
                    min-width: 0;
                    overflow-wrap: anywhere;
                }
                /* Held to a height, the card keeps its texts to one line, so its height depends on its width alone. */
                ha-card.held .name {
                    flex-wrap: nowrap;
                }
                ha-card.held .name-text {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .name small {
                    flex: none;
                    font-size: 12px;
                }
                .badge {
                    flex: none;
                    font-size: 12px;
                    line-height: 18px;
                    font-weight: 400;
                    padding: 0 8px;
                    border-radius: 999px;
                }
                .badge.err {
                    color: var(--error-color, #db4437);
                    background: color-mix(in srgb, var(--error-color, #db4437) 15%, transparent);
                }
                .power {
                    grid-area: power;
                    justify-self: end;
                    font-size: 14px;
                    line-height: 20px;
                    font-weight: 600;
                    white-space: nowrap;
                }
                .power small {
                    font-size: 12px;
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
                    justify-self: end;
                    /* As wide as the widest usual figure, so every row's bar and line end at the same place. */
                    min-width: 4.6em;
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                    text-align: end;
                    white-space: nowrap;
                }
                /* The draw now, a progress line of 4 px under the 24 hours' line rather than a meter, as it is second to it. */
                .bar {
                    flex: 1;
                    height: 4px;
                    border-radius: 2px;
                    background: var(--pc-track);
                    overflow: hidden;
                }
                .bar i {
                    display: block;
                    height: 100%;
                    border-radius: 2px;
                    background: var(--pc-data);
                    transition:
                        width 0.6s ease-out,
                        background-color 0.6s ease-out;
                }
                .row.hot .bar i {
                    background: var(--pc-warm);
                }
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
                    background: var(--pc-tint);
                    border: 1px solid color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
                    border-radius: 4px;
                }
                .spark .fill {
                    fill: color-mix(in srgb, var(--pc-data) 14%, transparent);
                }
                .spark .line {
                    fill: none;
                    stroke: var(--pc-data);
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
                    transition: background-color 0.6s ease-out;
                }

                /* A WashData appliance's cycle, under the row's texts, past its icon, ending where the bar and the line do. Its
                   width is set, as a button is otherwise only as wide as its texts. */
                .cycle {
                    --pc-cycle-end: calc(4.6 * 12px + 10px);
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                    width: calc(100% - 42px - var(--pc-cycle-end));
                    margin: 0 var(--pc-cycle-end) 6px 42px;
                    padding: 6px 8px;
                    border-radius: 8px;
                    background: color-mix(in srgb, var(--pc-data) 10%, transparent);
                    font-size: 12px;
                    line-height: 16px;
                }
                .cycle-top,
                .cycle-sub {
                    display: flex;
                    flex-wrap: wrap;
                    justify-content: space-between;
                    column-gap: 8px;
                }
                .cycle-top {
                    font-weight: 600;
                }
                .cycle-left {
                    color: var(--pc-data);
                    font-weight: 500;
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
                    background: var(--pc-track);
                    overflow: hidden;
                }
                .cycle-bar i {
                    display: block;
                    height: 100%;
                    background: var(--pc-data);
                    transition: width 0.6s ease-out;
                }

                /* A panel's foot is for a row, which has padding of its own. These get theirs here. */
                .panel > :is(.look-message, .good, .share-legend) {
                    padding-bottom: 6px;
                }
                .good .look-message > ha-icon {
                    color: var(--success-color, #43a047);
                }

                /* The extras' lines: a name and its value, lit on hover where they open something. */
                .kv {
                    position: relative;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 8px;
                    box-sizing: border-box;
                    width: 100%;
                    padding: calc(6px + var(--pc-stretch, 0px)) 0;
                    font-size: 13px;
                    line-height: 20px;
                }
                button.kv::after {
                    content: "";
                    position: absolute;
                    inset: 2px -4px;
                    border-radius: 8px;
                    pointer-events: none;
                }
                .kv .value {
                    font-weight: 600;
                    white-space: nowrap;
                }
                .kv-name {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    min-width: 0;
                    text-align: start;
                }
                .kv ha-icon {
                    --mdc-icon-size: 16px;
                    display: flex;
                    flex: none;
                }
                .kv-name .icon ha-icon {
                    --mdc-icon-size: 16px;
                }
                .err {
                    color: var(--error-color, #db4437);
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
                    line-height: 30px;
                    font-weight: 500;
                }
                .figure b small {
                    font-size: 13px;
                }
                .figure span {
                    color: var(--secondary-text-color);
                    font-size: 12px;
                    line-height: 16px;
                }
                .share-legend {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 4px 12px;
                    font-size: 11px;
                    line-height: 18px;
                    color: var(--secondary-text-color);
                }
                .share-legend i {
                    display: inline-block;
                    width: 8px;
                    height: 8px;
                    border-radius: 2px;
                    margin-inline-end: 5px;
                }
                .device.running .icon {
                    background: color-mix(in srgb, var(--pc-data) 16%, transparent);
                    color: var(--pc-data);
                }
                .device-text {
                    display: flex;
                    flex-direction: column;
                    min-width: 0;
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                }
                .device-text b {
                    font-size: 14px;
                    line-height: 20px;
                    font-weight: 500;
                    color: var(--primary-text-color);
                }

                /* The line, with the whole card in its dialog. */
                .look-line.tap {
                    cursor: pointer;
                    border-radius: calc(var(--ha-card-border-radius, 12px) - 1px);
                }
                .line-text {
                    flex: 0 1 auto;
                    min-width: 0;
                    display: flex;
                    flex-direction: column;
                }
                .line .look-line-main {
                    line-height: 16px;
                    font-weight: 500;
                }
                .line .look-line-main small {
                    font-size: 13px;
                }
                .line-sub {
                    margin-top: 2px;
                    font-size: 12px;
                    line-height: 14px;
                    color: var(--secondary-text-color);
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .line-chart {
                    flex: none;
                    margin-inline-start: auto;
                }
                .line-chart svg {
                    display: block;
                    width: 100%;
                    height: 100%;
                }
                /* In the dialog the card shrinks to the dialog's height, and its list scrolls, never the dialog. */
                :host([in-dialog]) {
                    display: flex;
                    flex-direction: column;
                    min-height: 0;
                }
                /* The whole card in the dialog draws no frame of its own, as the dialog is its card. Set on the card, not on the
                   dialog, whose own background reads the same variable. */
                :host([in-dialog]) ha-card {
                    flex: 0 1 auto;
                    min-height: 0;
                    --ha-card-border-width: 0;
                    --ha-card-box-shadow: none;
                    --ha-card-background: transparent;
                }
                :host([in-dialog]) ha-card > * {
                    flex-shrink: 0;
                }
                :host([in-dialog]) ha-card > .list {
                    flex-shrink: 1;
                }
                .look-dialog {
                    padding: 0;
                    overflow: hidden;
                }

                /* A card under 280 px wide (254 of content at its 12 px of padding) drops the 24 hours' line and the area
                   beside the name, for the name's room. */
                @container (max-width: 254px) {
                    .spark,
                    .name small {
                        display: none;
                    }
                    /* The name gets the row's width beside the icon, the watts and the energy go under it and the bar under them. */
                    .main {
                        grid-template-columns: auto minmax(0, 1fr);
                        grid-template-areas: "name name" "power energy" "graph graph";
                    }
                    .power,
                    .energy {
                        justify-self: start;
                        text-align: start;
                    }
                    .cycle {
                        --pc-cycle-end: 0px;
                    }
                }

                button:focus-visible,
                .main.tap:focus-visible::after,
                .kv:focus-visible::after {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }
                .main.tap:focus-visible::after,
                .kv:focus-visible::after {
                    outline-offset: -2px;
                }
                .main.tap:focus-visible,
                .kv:focus-visible {
                    outline: none;
                }
                .cover:focus-visible,
                .tabs button:focus-visible,
                .look-line.tap:focus-visible {
                    outline-offset: -2px;
                }

                @media (hover: hover) {
                    .main.tap:hover::after,
                    button.kv:hover::after,
                    .tile:hover {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    }
                    /* The icon is filled already, so a power button answers with a ring. */
                    .power-button:not(:disabled):hover {
                        box-shadow: inset 0 0 0 1px var(--secondary-text-color);
                    }
                    .tabs button:not(.on):hover {
                        color: var(--primary-text-color);
                    }
                    .fold-head:hover .chev-end,
                    .fold-head:hover .fold-label {
                        color: var(--primary-text-color);
                    }
                    .cycle:hover {
                        background: color-mix(in srgb, var(--pc-data) 18%, transparent);
                    }
                    .look-line.tap:hover {
                        background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .fold-body,
                    .chev-end ha-icon,
                    ha-card.look-sliding,
                    .look-sliding :is(.main, .kv, .list-body, .list),
                    .bar i,
                    .stack i,
                    .share i,
                    .blocks i,
                    .cycle-bar i {
                        transition: none;
                    }
                }
            `,
        ];
    }
}

/** Whether these are groups, each an object whose areas and entities, if any, are lists. */
function validGroups(groups: unknown): boolean {
    const list = (value: unknown) => value == null || Array.isArray(value);
    return Array.isArray(groups) && groups.every((g) => g !== null && typeof g === "object" && list(g.areas) && list(g.entities));
}

/**
 * The least rows the card can be held to: its padding, the header, the chart, the room pills, the tabs and one row. The
 * tiles scroll with the list when the card is held, so they add none.
 */
export function minRows(config: Partial<PowerConsumersCardConfig>): number {
    if (config.layout === "line") return 1;
    const tabs = config.extras_position === "tabs" && (config.extras?.length ?? 0) > 0;
    const parts = [
        LEAST.header,
        ...(config.chart ? [(config.chart_rows ?? 1) * ROW_STEP_PX - GAP_PX] : []),
        ...(config.rooms === "pills" ? [LEAST.pills] : []),
        ...(tabs ? [LEAST.tabs] : []),
        LEAST.row,
    ];
    const height = LEAST.padding + parts.reduce((sum, part) => sum + part, 0) + (parts.length - 1) * GAP_PX;
    return (wholeRows(height) + GAP_PX) / ROW_STEP_PX;
}

if (!customElements.get("power-consumers-card")) {
    customElements.define("power-consumers-card", PowerConsumersCard);
    const registry = window as unknown as { customCards?: CardRegistration[] };
    registry.customCards = registry.customCards ?? [];
    registry.customCards.push({
        type: "power-consumers-card",
        name: translate(browserLanguage(), "common.name"),
        description: translate(browserLanguage(), "common.description"),
        documentationURL: "https://github.com/jesmak/power-consumers-card",
        preview: true,
    });
    console.info(
        `%c  POWER-CONSUMERS-CARD \n%c  ${CARD_VERSION}    `,
        "color: orange; font-weight: bold; background: black",
        "color: white; font-weight: bold; background: dimgray",
    );
}

declare global {
    interface HTMLElementTagNameMap {
        "power-consumers-card": PowerConsumersCard;
    }
}
