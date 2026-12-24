/**
 * The card's visual editor, in the order the card is read: its layout, title and icon, where its consumers come from (the
 * areas, every consumer the card finds, each opening its own settings, hidden or shown, the groups they are shown in, and
 * the home's total), then the parts it shows with each part's settings, and the list's greatest height. A setting the chosen layout or a hidden part
 * has no use for is hidden. The card's rows where there is no layout tab, and its height in pixels, are set in YAML only.
 */
import { LitElement, css, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { DEFAULT_ICON, DEFAULT_IDLE_BELOW, DEFAULT_TOP_COUNT, iconOf } from "./const";
import { byArea, consumersOf, deviceName, everyone, grouped, groupName, groupsOf } from "./consumers";
import type { Consumer } from "./consumers";
import {
    dropdown,
    editorHelperStyle,
    editorList,
    editorListStyle,
    editorTools,
    helperOf,
    layoutField,
    listRowsField,
    shownField,
    Typing,
    typedOnly,
} from "./editor-parts";
import type { ItemRow, Text } from "./editor-parts";
import { formatPower } from "./format";
import type { HomeAssistant } from "./hass";
import { heightStyle } from "./list-size";
import { browserLanguage, translate } from "./localize/localize";
import { EXTRAS } from "./types";
import type { GroupConfig, ItemConfig, PowerConsumersCardConfig } from "./types";

interface SchemaEntry {
    name: string;
}

const POWER = { domain: "sensor", device_class: "power" };
const LAYOUTS = ["full", "line"];

/** The full layout's parts to tick, in the order the card shows them. */
const PARTS = ["chart", "rooms", "list", ...EXTRAS];

/** A consumer's own settings, as the list of consumers opens them. */
const ITEM_SCHEMA = [
    { name: "name", selector: { text: {} } },
    { name: "icon", selector: { icon: {} } },
    { name: "icon_off", selector: { icon: {} } },
    { name: "inside", selector: { entity: { filter: POWER } } },
    { name: "chart_max", selector: { number: { min: 1, mode: "box", unit_of_measurement: "W" } } },
    { name: "toggle", selector: { boolean: {} } },
    { name: "switch", selector: { entity: { filter: { domain: ["switch", "light"] } } } },
    { name: "always_on", selector: { boolean: {} } },
    { name: "alerts", selector: { boolean: {} } },
    { name: "running", selector: { entity: { filter: { domain: "binary_sensor" } } } },
    { name: "washdata", selector: { device: { filter: { integration: "ha_washdata" } } } },
];

/** A group's settings, its consumers picked from those the card has. */
function groupSchema(consumers: Consumer[]): unknown[] {
    return [
        { name: "name", selector: { text: {} } },
        { name: "areas", selector: { area: { multiple: true, entity: POWER } } },
        { name: "entities", selector: { entity: { multiple: true, include_entities: consumers.map((c) => c.entity) } } },
        { name: "switch", selector: { entity: { filter: { domain: ["switch", "light", "input_boolean"] } } } },
    ];
}

/** The layout, the title, the icon, whose colour is offered only while there is an icon, and the areas. */
export function topSchema(config: PowerConsumersCardConfig, text: Text): unknown[] {
    return [
        layoutField(LAYOUTS, text),
        { name: "title", selector: { text: {} } },
        { name: "icon", selector: { icon: {} } },
        ...(iconOf(config) ? [{ name: "icon_color", selector: { boolean: {} } }] : []),
        { name: "areas", selector: { area: { multiple: true, entity: POWER } } },
    ];
}

/** The home's total and the idle limit, then the full layout's parts, each part's settings while it is shown, and the rest. */
function restSchema(config: PowerConsumersCardConfig, shown: string[], text: Text): unknown[] {
    const full = config.layout !== "line";
    const has = (part: string) => full && shown.includes(part);
    const extras = EXTRAS.filter(has);
    const tabs = extras.length > 0 && config.extras_position === "tabs";
    const number = (name: string, options: Record<string, unknown>) => ({ name, selector: { number: { mode: "box", ...options } } });
    return [
        { name: "house_total", selector: { entity: { filter: POWER } } },
        number("idle_below", { min: 0, unit_of_measurement: "W" }),
        ...(full ? [shownField(PARTS, (part) => text(`editor.part_${part}`))] : []),
        ...(has("chart") ? [dropdown("chart_rows", ["1", "2", "3"], text)] : []),
        ...(has("rooms") ? [dropdown("rooms", ["pills", "tiles"], text)] : []),
        ...(has("list")
            ? [
                  dropdown("show", ["all", "top", "fold"], text),
                  ...(config.show === "top" ? [number("count", { min: 1, max: 50 })] : []),
                  dropdown("sort", ["power", "fixed"], text),
                  dropdown("row_style", ["bar", "blocks"], text),
                  { name: "toggles", selector: { boolean: {} } },
                  number("chart_max", { min: 1, unit_of_measurement: "W" }),
              ]
            : []),
        ...(extras.length ? [dropdown("extras_position", ["below", "tabs"], text)] : []),
        ...(tabs ? [dropdown("default_tab", [...(has("list") ? ["consumers"] : []), ...extras], text)] : []),
        ...(has("baseline") ? [{ name: "baseline_always_on", selector: { boolean: {} } }] : []),
        ...(has("alerts")
            ? [
                  {
                      name: "alert_types",
                      selector: {
                          select: {
                              multiple: true,
                              mode: "list",
                              options: ["unavailable", "more", "less"].map((value) => ({
                                  value,
                                  label: text(`editor.alert_types_${value}`),
                              })),
                          },
                      },
                  },
              ]
            : []),
        ...(full ? listRowsField(heightStyle(config, "grid") !== "") : []),
    ];
}

const DEFAULTS: Record<string, unknown> = {
    layout: "full",
    icon: DEFAULT_ICON,
    icon_color: true,
    show: "all",
    sort: "power",
    row_style: "bar",
    extras_position: "below",
    chart_rows: "1",
    count: DEFAULT_TOP_COUNT,
    idle_below: DEFAULT_IDLE_BELOW,
};

/** The parts the configuration shows, as the form's ticks. */
export function shownParts(config: PowerConsumersCardConfig): string[] {
    const on: Record<string, boolean> = {
        chart: Boolean(config.chart),
        rooms: (config.rooms ?? "none") !== "none",
        list: config.show !== "none",
        ...Object.fromEntries(EXTRAS.map((extra) => [extra, (config.extras ?? []).includes(extra)])),
    };
    return PARTS.filter((part) => on[part]);
}

/**
 * The settings of the rooms and the list as they were when those parts were unticked. The configuration then says only
 * `none`, so the editor keeps them while it is open, and ticking a part again brings them back.
 */
export interface Kept {
    rooms?: unknown;
    show?: unknown;
    count?: unknown;
}

/** The settings to keep from the forms' data, for the parts it leaves unticked. */
export function keptFrom(data: Record<string, unknown>, kept: Kept): Kept {
    const shown = data.shown;
    if (!Array.isArray(shown) || data.layout === "line") return kept;
    return {
        ...kept,
        ...(shown.includes("rooms") ? {} : { rooms: data.rooms }),
        ...(shown.includes("list") ? {} : { show: data.show, count: data.count }),
    };
}

/** The configuration as the forms' data, with the defaults in force shown and the parts as ticks. */
export function formData(config: PowerConsumersCardConfig, kept: Kept = {}): Record<string, unknown> {
    const rest: Partial<PowerConsumersCardConfig> = { ...config };
    // The consumers and their groups are edited in lists of their own.
    for (const key of ["entities", "exclude", "groups", "group_by_area"] as const) delete rest[key];
    return {
        ...DEFAULTS,
        ...rest,
        icon: iconOf(config),
        icon_color: config.icon_color ?? true,
        show: config.show === "none" ? (kept.show ?? "all") : (config.show ?? "all"),
        ...(config.show === "none" && kept.count !== undefined ? { count: kept.count } : {}),
        rooms: (config.rooms ?? "none") === "none" ? (kept.rooms ?? "pills") : config.rooms,
        chart_rows: String(config.chart_rows ?? 1),
        default_tab: config.default_tab ?? "consumers",
        shown: shownParts(config),
    };
}

/**
 * The forms' data as the configuration, the consumers kept as they were, with the defaults and empty fields left out, so
 * it stays as short as one written by hand. A part's settings stay while it is hidden, so ticking it again finds them.
 */
export function configFromForm(data: Record<string, unknown>, before: PowerConsumersCardConfig): PowerConsumersCardConfig {
    const { shown, ...rest } = data;
    // The form shows the default icon, so an icon that is gone was cleared, which is no icon.
    const { entities, exclude, groups, group_by_area } = before;
    const config: Record<string, unknown> = { ...rest, icon: rest.icon ?? "", entities, exclude, groups, group_by_area };
    if (Array.isArray(shown) && config.layout !== "line") {
        const ticked = shown as string[];
        config.chart = ticked.includes("chart");
        config.rooms = ticked.includes("rooms") ? config.rooms : "none";
        config.show = ticked.includes("list") ? config.show : "none";
        config.extras = EXTRAS.filter((extra) => ticked.includes(extra));
    } else {
        config.rooms = before.rooms;
        config.show = before.show;
    }
    config.chart_rows = Number(config.chart_rows);
    for (const [key, value] of Object.entries(DEFAULTS)) if (config[key] === value || config[key] === Number(value)) delete config[key];
    if (config.rooms === "none" || config.rooms === undefined) delete config.rooms;
    if (config.show === "all") delete config.show;
    if (config.show !== "top") delete config.count;
    if (config.default_tab === "consumers" || config.extras_position !== "tabs") delete config.default_tab;
    // All three kinds are the default, so a full list is left out.
    if ((config.alert_types as unknown[] | undefined)?.length === 3) delete config.alert_types;
    for (const key of ["toggles", "chart", "baseline_always_on"]) if (config[key] === false) delete config[key];
    const empty = (value: unknown) => value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0);
    for (const key of ["areas", "entities", "exclude", "groups", "group_by_area", "house_total", "extras", "chart_max", "list_rows"]) {
        if (empty(config[key])) delete config[key];
    }
    // A cleared title is unset, which brings the default back. A space is kept, as it is the way to have none.
    if (!config.title) delete config.title;
    return config as unknown as PowerConsumersCardConfig;
}

/** A consumer's entry with its defaults left out, written as its entity alone when nothing else is set. */
export function tidyItem(item: ItemConfig): string | ItemConfig {
    const defaults: Record<string, unknown> = { toggle: true, always_on: false, alerts: true };
    const kept = Object.fromEntries(
        Object.entries(item).filter(([key, value]) => value !== undefined && value !== null && value !== "" && defaults[key] !== value),
    ) as unknown as ItemConfig;
    return Object.keys(kept).length === 1 ? kept.entity : kept;
}

/** A group with its empty fields left out. */
export function tidyGroup(group: GroupConfig): GroupConfig {
    const empty = (value: unknown) => value == null || value === "" || (Array.isArray(value) && value.length === 0);
    return Object.fromEntries(Object.entries(group).filter(([, value]) => !empty(value)));
}

@customElement("power-consumers-card-editor")
export class PowerConsumersCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: PowerConsumersCardConfig = { type: "custom:power-consumers-card" };
    /** The consumer whose settings are open in the list, one at a time. */
    @state() private open?: string;
    /** The group whose settings are open, by its place. */
    @state() private openGroup?: number;
    /** Whether the picker of a consumer to add is shown. */
    @state() private adding = false;
    private typing = new Typing(this, () => this.send());
    private kept: Kept = {};

    public setConfig(config: PowerConsumersCardConfig): void {
        this.config = { ...config };
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) return nothing;
        const text = (key: string) => this.text(key);
        const data = formData(this.config, this.kept);
        const form = (schema: unknown[]) =>
            html`<ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${schema}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => helperOf(text, entry.name, text("common.title"))}
                @value-changed=${this.valueChanged}
            ></ha-form>`;
        return html`${form(topSchema(this.config, text))} ${this.consumers()}
            <p class="editor-helper">${this.text("editor.consumers_helper")}</p>
            ${this.config.layout !== "line" && this.config.show !== "none" ? this.groups() : nothing}
            ${form(restSchema(this.config, shownParts(this.config), text))}`;
    }

    private get items(): ItemConfig[] {
        return (this.config.entities ?? []).map((entry) => (typeof entry === "string" ? { entity: entry } : entry));
    }

    /**
     * Every consumer the card finds, hidden ones in their place, each opening its own settings under it. Settings are
     * written for a consumer only once one differs from its default, so an area still brings its new devices by itself.
     */
    private consumers(): TemplateResult {
        const hass = this.hass!;
        const config = this.config;
        const items = this.items;
        const hidden = new Set(config.exclude ?? []);
        const name = (state: Parameters<typeof deviceName>[1], shared: boolean) => deviceName(hass, state, shared);
        // A row is named as the card names it, where a device's hidden consumers don't count. A hidden one is named as it
        // would be shown.
        const shown = new Map(everyone(consumersOf(hass, config, name)).map((c) => [c.entity, c.name]));
        const found = everyone(consumersOf(hass, { ...config, exclude: [] }, name)).map((c) => ({
            ...c,
            name: shown.get(c.entity) ?? c.name,
        }));
        // In the areas' order and then those added on their own, so a row stays where it was when its settings change.
        const areaOrder = consumersOf(hass, { ...config, entities: [], exclude: [] }, name).map((c) => c.entity);
        const fromAreas = new Set(areaOrder);
        const all = [
            ...areaOrder.map((entity) => found.find((c) => c.entity === entity)!).filter(Boolean),
            ...found.filter((c) => !fromAreas.has(c.entity)),
        ];
        const nested = new Set(found.flatMap((c) => c.children?.map((child) => child.entity) ?? []));
        const row = (c: (typeof all)[number]): ItemRow => {
            const item = items.find((i) => i.entity === c.entity);
            const single = !fromAreas.has(c.entity);
            const off = hidden.has(c.entity);
            const edited = item && Object.keys(item).length > 1;
            const where =
                c.inside && nested.has(c.entity)
                    ? this.format("editor.consumer_inside", { name: all.find((o) => o.entity === c.inside)?.name ?? c.inside })
                    : c.areaName;
            const watts = c.power === null ? this.text("common.unavailable") : formatPower(c.power, this.language());
            const sub = off
                ? this.text("editor.consumer_hidden")
                : [watts, where, edited ? this.text("editor.consumer_edited") : "", single ? this.text("editor.consumer_single") : ""]
                      .filter(Boolean)
                      .join(" · ");
            const open = this.open === c.entity && !off;
            const label = this.text(single ? "editor.consumer_remove" : off ? "editor.consumer_show" : "editor.consumer_hide");
            return {
                icon: c.icon ?? (hass.states[c.switch ?? c.entity]?.attributes.icon as string | undefined) ?? "mdi:flash",
                title: c.name,
                sub,
                open,
                toggle: () => (this.open = open || off ? undefined : c.entity),
                tools: html`<button
                    class="editor-act"
                    title=${label}
                    aria-label=${label}
                    @click=${() => (single ? this.removeConsumer(c.entity) : this.hide(c.entity, !off))}
                >
                    <ha-icon icon=${single ? "mdi:delete-outline" : off ? "mdi:eye-off-outline" : "mdi:eye-outline"}></ha-icon>
                </button>`,
                form: () => this.itemForm(c.entity, item, c.name, single),
            };
        };
        const adding = this.adding
            ? html`<ha-form
                  class="add"
                  .hass=${hass}
                  .data=${{}}
                  .schema=${[{ name: "add", selector: { entity: { filter: POWER } } }]}
                  .computeLabel=${() => this.text("editor.consumer_add")}
                  @value-changed=${(event: CustomEvent<{ value: { add?: string } }>) => this.add(event.detail.value.add)}
              ></ha-form>`
            : nothing;
        return editorList(
            all.map(row),
            { heading: this.text("editor.consumers"), none: this.text("editor.consumers_none"), add: this.text("editor.consumer_add") },
            () => (this.adding = !this.adding),
            { adding: this.adding, after: adding },
        );
    }

    /** A consumer's settings, its switches shown at their defaults when not set. */
    private itemForm(entity: string, item: ItemConfig | undefined, shown: string, single: boolean): TemplateResult {
        return html`<ha-form
                .hass=${this.hass}
                .data=${{ toggle: true, alerts: true, always_on: false, ...item }}
                .schema=${ITEM_SCHEMA}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.item_${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) =>
                    entry.name === "name" && !item?.name
                        ? this.format("editor.item_name_default", { name: shown })
                        : helperOf((key) => this.text(key), `item_${entry.name}`)}
                @value-changed=${(event: CustomEvent<{ value: ItemConfig }>) => this.setItem({ ...event.detail.value, entity }, item)}
            ></ha-form>
            ${
                item && Object.keys(item).length > 1
                    ? html`<button class="reset" @click=${() => this.setItem({ entity }, item, !single)}>
                          <ha-icon icon="mdi:restore"></ha-icon>${this.text("editor.consumer_reset")}
                      </button>`
                    : nothing
            }`;
    }

    /** Writes a consumer's settings in its place, or with `drop` takes its entry out, as an area brings it anyway. */
    private setItem(item: ItemConfig, before: ItemConfig | undefined, drop = false): void {
        const entries = [...(this.config.entities ?? [])];
        const at = entries.findIndex((entry) => (typeof entry === "string" ? entry : entry.entity) === item.entity);
        // The entity first, as it reads in YAML.
        const { entity, ...settings } = item;
        const tidy = tidyItem({ entity, ...settings });
        if (drop) entries.splice(at, 1);
        else if (at >= 0) entries[at] = tidy;
        else entries.push(tidy);
        this.commit({ ...this.config, entities: entries }, typedOnly(item, before, ["name", "chart_max"]));
    }

    /** The groups, each a row that opens its settings under it, and while there are none a button for one of each area. */
    private groups(): TemplateResult {
        const hass = this.hass!;
        const consumers = this.found();
        const groups = groupsOf(this.config, consumers);
        const parts = grouped(consumers, groups, true);
        const row = (group: GroupConfig, index: number): ItemRow => {
            const count = parts[index]!.consumers.length;
            const name = groupName(hass, group);
            const move = (by: number) => {
                const moved = groups.filter((_, i) => i !== index);
                moved.splice(index + by, 0, group);
                if (this.openGroup === index) this.openGroup = index + by;
                else if (this.openGroup === index + by) this.openGroup = index;
                this.setGroups(moved);
            };
            const remove = () => {
                if (this.openGroup !== undefined && this.openGroup >= index) {
                    this.openGroup = this.openGroup === index ? undefined : this.openGroup - 1;
                }
                this.setGroups(groups.filter((_, i) => i !== index));
            };
            return {
                icon: group.switch ? "mdi:toggle-switch-outline" : "mdi:format-list-group",
                title: name ?? this.format("editor.group_unnamed", { number: String(index + 1) }),
                sub: this.format(`editor.group_consumers_${count === 1 ? "one" : "other"}`, { count: String(count) }),
                open: this.openGroup === index,
                toggle: () => (this.openGroup = this.openGroup === index ? undefined : index),
                tools: editorTools(
                    index,
                    groups.length,
                    { up: this.text("editor.move_up"), down: this.text("editor.move_down"), remove: this.text("editor.consumer_remove") },
                    move,
                    remove,
                ),
                form: () =>
                    html`<ha-form
                        .hass=${hass}
                        .data=${group}
                        .schema=${groupSchema(consumers)}
                        .computeLabel=${(entry: SchemaEntry) => this.text(`editor.group_${entry.name}`)}
                        .computeHelper=${(entry: SchemaEntry) =>
                            entry.name === "name" && !group.name && name
                                ? this.format("editor.item_name_default", { name })
                                : helperOf((key) => this.text(key), `group_${entry.name}`)}
                        @value-changed=${(event: CustomEvent<{ value: GroupConfig }>) =>
                            this.setGroups(
                                groups.map((g, i) => (i === index ? tidyGroup(event.detail.value) : g)),
                                typedOnly(event.detail.value, group, ["name"]),
                            )}
                    ></ha-form>`,
            };
        };
        const areas = groups.length ? [] : byArea(consumers).filter((g) => g.area);
        const each =
            areas.length > 1
                ? html`<button class="reset" @click=${() => this.setGroups(areas.map((g) => ({ areas: [g.area!] })))}>
                      <ha-icon icon="mdi:floor-plan"></ha-icon>${this.text("editor.groups_by_area")}
                  </button>`
                : nothing;
        return html`${editorList(
                groups.map(row),
                { heading: this.text("editor.groups"), none: this.text("editor.groups_none"), add: this.text("editor.group_add") },
                () => {
                    this.openGroup = groups.length;
                    this.setGroups([...groups, {}]);
                },
                { after: each },
            )}
            <p class="editor-helper">${this.text("editor.groups_helper")}</p>`;
    }

    /** The consumers the card shows, as the groups pick from them. */
    private found(config = this.config): Consumer[] {
        return consumersOf(this.hass!, config, (state, shared) => deviceName(this.hass!, state, shared));
    }

    private setGroups(groups: GroupConfig[], typed = false): void {
        this.commit({ ...this.config, groups }, typed);
    }

    private hide(entity: string, hide: boolean): void {
        const exclude = (this.config.exclude ?? []).filter((e) => e !== entity);
        if (this.open === entity) this.open = undefined;
        this.commit({ ...this.config, exclude: hide ? [...exclude, entity] : exclude });
    }

    private removeConsumer(entity: string): void {
        const entities = (this.config.entities ?? []).filter((entry) => (typeof entry === "string" ? entry : entry.entity) !== entity);
        if (this.open === entity) this.open = undefined;
        this.commit({ ...this.config, entities, exclude: (this.config.exclude ?? []).filter((e) => e !== entity) });
    }

    private add(entity?: string): void {
        if (!entity) return;
        this.adding = false;
        const known = this.items.some((item) => item.entity === entity);
        this.commit({ ...this.config, entities: known ? this.config.entities : [...(this.config.entities ?? []), entity] });
    }

    private valueChanged(event: CustomEvent<{ value: Record<string, unknown> }>): void {
        this.kept = keptFrom(event.detail.value, this.kept);
        const config = configFromForm(event.detail.value, this.config);
        this.commit(
            { ...config, type: this.config.type },
            typedOnly(config, this.config, ["title", "idle_below", "count", "chart_max", "list_rows"]),
        );
    }

    private commit(config: PowerConsumersCardConfig, typed = false): void {
        const tidy = { ...config };
        // The option from before the groups becomes them at the first change.
        if (tidy.group_by_area) tidy.groups ??= groupsOf(tidy, this.found(tidy));
        delete tidy.group_by_area;
        for (const key of ["entities", "exclude", "groups"] as const) if (!tidy[key]?.length) delete tidy[key];
        this.config = tidy;
        this.typing.changed(typed);
    }

    private send(): void {
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
    }

    private format(key: string, values: Record<string, string>): string {
        return Object.entries(values).reduce((text, [name, value]) => text.replace(`{${name}}`, value), this.text(key));
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    static styles = [
        editorListStyle,
        editorHelperStyle,
        css`
            .add {
                display: block;
                margin-top: 8px;
            }
            .reset {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                margin-top: 8px;
                padding: 6px 12px;
                font: inherit;
                border-radius: 999px;
                background: none;
                color: var(--primary-text-color);
                border: 1px solid var(--divider-color);
                cursor: pointer;
                --mdc-icon-size: 18px;
            }
            @media (hover: hover) {
                .reset:hover {
                    border-color: var(--secondary-text-color);
                }
            }
        `,
    ];
}

declare global {
    interface HTMLElementTagNameMap {
        "power-consumers-card-editor": PowerConsumersCardEditor;
    }
}
