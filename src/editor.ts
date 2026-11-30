/**
 * The card's visual editor: its sources (areas, and every consumer the card finds, each with settings of its own, hidden
 * or shown), how the rows are shown, what sits above them, the extras, how the card rounds its height to the rows of a
 * sections view and how a list that scrolls shows that there is more. Its height mode is set in YAML only.
 */
import { LitElement, css, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { DEFAULT_IDLE_BELOW, DEFAULT_SCROLL_INDICATOR, DEFAULT_TOP_COUNT } from "./const";
import { consumersOf, deviceName, everyone } from "./consumers";
import { scrollIndicatorData, scrollIndicatorSchema, tidyScrollIndicator } from "./fade";
import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { rowStepData, rowStepSchema, tidyRowStep } from "./rows";
import type { ItemConfig, PowerConsumersCardConfig } from "./types";

interface SchemaEntry {
    name: string;
}

const POWER = { domain: "sensor", device_class: "power" };

/** How long typing pauses before the change goes to Home Assistant. */
const TYPING_MS = 350;

/** A consumer's own settings, as the list of consumers opens them. */
const ITEM_SCHEMA = [
    { name: "name", selector: { text: {} } },
    { name: "icon", selector: { icon: {} } },
    { name: "inside", selector: { entity: { filter: POWER } } },
    { name: "chart_max", selector: { number: { min: 1, mode: "box", unit_of_measurement: "W" } } },
    { name: "toggle", selector: { boolean: {} } },
    { name: "switch", selector: { entity: { filter: { domain: ["switch", "light"] } } } },
    { name: "always_on", selector: { boolean: {} } },
    { name: "alerts", selector: { boolean: {} } },
    { name: "running", selector: { entity: { filter: { domain: "binary_sensor" } } } },
    { name: "washdata", selector: { device: { filter: { integration: "ha_washdata" } } } },
];

const TOP_SCHEMA = [
    { name: "title", selector: { text: {} } },
    { name: "areas", selector: { area: { multiple: true, entity: POWER } } },
];

function schema(config: PowerConsumersCardConfig, text: (key: string) => string) {
    const choice = (name: string, values: string[]) => ({
        name,
        selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } },
    });
    return [
        {
            type: "expandable",
            name: "rows_section",
            flatten: true,
            schema: [
                choice("show", ["all", "top", "fold", "none"]),
                ...(config.show === "top" ? [{ name: "count", selector: { number: { min: 1, max: 50, mode: "box" } } }] : []),
                ...(config.show === "fold"
                    ? [{ name: "idle_below", selector: { number: { min: 0, mode: "box", unit_of_measurement: "W" } } }]
                    : []),
                choice("sort", ["power", "fixed"]),
                choice("row_style", ["bar", "blocks"]),
                { name: "group_by_area", selector: { boolean: {} } },
                { name: "toggles", selector: { boolean: {} } },
                { name: "chart_max", selector: { number: { min: 1, mode: "box", unit_of_measurement: "W" } } },
            ],
        },
        {
            type: "expandable",
            name: "top_section",
            flatten: true,
            schema: [
                choice("rooms", ["pills", "tiles", "none"]),
                { name: "chart", selector: { boolean: {} } },
                { name: "house_total", selector: { entity: { filter: POWER } } },
            ],
        },
        {
            type: "expandable",
            name: "extras_section",
            flatten: true,
            schema: [
                {
                    name: "extras",
                    selector: {
                        select: {
                            multiple: true,
                            mode: "list",
                            options: ["devices", "baseline", "share", "alerts"].map((value) => ({ value, label: text(`extras.${value}`) })),
                        },
                    },
                },
                choice("extras_position", ["below", "tabs"]),
                ...(config.extras_position === "tabs"
                    ? [
                          {
                              name: "default_tab",
                              selector: {
                                  select: {
                                      mode: "dropdown",
                                      options: [...(config.show === "none" ? [] : ["consumers"]), ...(config.extras ?? [])].map(
                                          (value) => ({
                                              value,
                                              label: text(value === "consumers" ? "common.consumers" : `extras.${value}`),
                                          }),
                                      ),
                                  },
                              },
                          },
                      ]
                    : []),
                { name: "baseline_always_on", selector: { boolean: {} } },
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
            ],
        },
        ...rowStepSchema(config, text),
        ...scrollIndicatorSchema(text),
    ];
}

@customElement("power-consumers-card-editor")
export class PowerConsumersCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: PowerConsumersCardConfig = { type: "custom:power-consumers-card" };
    /** The consumer whose settings are open in the list, one at a time. */
    @state() private open?: string;
    /** A typed change waiting to go to Home Assistant, so the card isn't rebuilt on every key. */
    private pending?: number;

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        // A dialog closed right after typing still saves what was typed.
        if (this.pending !== undefined) this.send();
    }

    public setConfig(config: PowerConsumersCardConfig): void {
        this.config = { ...config };
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) return nothing;
        // The object selector edits objects, so a consumer named by its entity alone is shown as one.
        const data = {
            show: "all",
            sort: "power",
            row_style: "bar",
            rooms: "none",
            extras_position: "below",
            count: DEFAULT_TOP_COUNT,
            idle_below: DEFAULT_IDLE_BELOW,
            ...this.config,
            entities: (this.config.entities ?? []).map((entry) => (typeof entry === "string" ? { entity: entry } : entry)),
        };
        const form = (schema: unknown[]) =>
            html`<ha-form
                .hass=${this.hass}
                .data=${scrollIndicatorData(rowStepData(data), DEFAULT_SCROLL_INDICATOR)}
                .schema=${schema}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => this.helper(entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>`;
        return html`${form(TOP_SCHEMA)} ${this.consumers()} ${form(schema(this.config, (key) => this.text(key)))}`;
    }

    /**
     * Every consumer the card finds, hidden ones greyed in their place, each opening its own settings under it. Settings are
     * written for a consumer only once one differs from its default, so an area still brings its new devices by itself.
     */
    private consumers(): TemplateResult {
        const hass = this.hass!;
        const config = this.config;
        const items = (config.entities ?? []).map((entry) => (typeof entry === "string" ? { entity: entry } : entry));
        const hidden = new Set(config.exclude ?? []);
        const name = (state: Parameters<typeof deviceName>[1]) => deviceName(hass, state);
        const found = everyone(consumersOf(hass, { ...config, exclude: [] }, name));
        // In the areas' order and then those added on their own, so a row stays where it was when its settings change.
        const areaOrder = consumersOf(hass, { ...config, entities: [], exclude: [] }, name).map((c) => c.entity);
        const fromAreas = new Set(areaOrder);
        const all = [
            ...areaOrder.map((entity) => found.find((c) => c.entity === entity)!).filter(Boolean),
            ...found.filter((c) => !fromAreas.has(c.entity)),
        ];
        const nested = new Set(found.flatMap((c) => c.children?.map((child) => child.entity) ?? []));
        const row = (c: (typeof all)[number]) => {
            const item = items.find((i) => i.entity === c.entity);
            const single = !fromAreas.has(c.entity);
            const off = hidden.has(c.entity);
            const edited = item && Object.keys(item).length > 1;
            const open = this.open === c.entity && !off;
            const where = off
                ? this.text("editor.consumer_hidden")
                : c.inside && nested.has(c.entity)
                  ? this.format("editor.consumer_inside", { name: all.find((o) => o.entity === c.inside)?.name ?? c.inside })
                  : (c.areaName ?? "");
            const watts = c.power === null ? this.text("common.unavailable") : `${Math.round(c.power * 10) / 10} W`;
            return html`<div class="consumer ${off ? "off" : ""} ${open ? "open" : ""}">
                    <button class="pick" ?disabled=${off} @click=${() => (this.open = open ? undefined : c.entity)}>
                        <span class="icon"
                            ><ha-state-icon
                                .hass=${hass}
                                .stateObj=${hass.states[c.switch ?? c.entity]}
                                .icon=${c.icon ?? (c.switch ? undefined : "mdi:flash")}
                            ></ha-state-icon
                        ></span>
                        <span class="text">
                            <b
                                >${c.name}${edited ? html`<span class="chip">${this.text("editor.consumer_edited")}</span>` : nothing}${
                                    single ? html`<span class="chip single">${this.text("editor.consumer_single")}</span>` : nothing
                                }</b
                            >
                            <small>${off ? where : [watts, where].filter(Boolean).join(" · ")}</small>
                        </span>
                        ${off ? nothing : html`<ha-icon class="chev" icon=${open ? "mdi:chevron-up" : "mdi:chevron-down"}></ha-icon>`}
                    </button>
                    <button
                        class="eye"
                        title=${this.text(single ? "editor.consumer_remove" : off ? "editor.consumer_show" : "editor.consumer_hide")}
                        @click=${() => (single ? this.removeConsumer(c.entity) : this.hide(c.entity, !off))}
                    >
                        <ha-icon icon=${single ? "mdi:delete-outline" : off ? "mdi:eye-off-outline" : "mdi:eye-outline"}></ha-icon>
                    </button>
                </div>
                ${open ? this.itemForm(c.entity, item, c.name, single) : nothing}`;
        };
        return html`<div class="consumers">
            <div class="heading">${this.text("editor.consumers")}<span>${all.length - hidden.size} / ${all.length}</span></div>
            ${all.length ? all.map(row) : html`<div class="none">${this.text("editor.consumers_none")}</div>`}
            <ha-form
                class="add"
                .hass=${hass}
                .data=${{}}
                .schema=${[{ name: "add", selector: { entity: { filter: POWER } } }]}
                .computeLabel=${() => this.text("editor.consumer_add")}
                @value-changed=${(event: CustomEvent<{ value: { add?: string } }>) => this.add(event.detail.value.add)}
            ></ha-form>
        </div>`;
    }

    /** A consumer's settings, its switches shown at their defaults when not set. */
    private itemForm(entity: string, item: ItemConfig | undefined, shown: string, single: boolean): TemplateResult {
        return html`<div class="item-form">
            <ha-form
                .hass=${this.hass}
                .data=${{ toggle: true, alerts: true, always_on: false, ...item }}
                .schema=${ITEM_SCHEMA}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.item_${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) =>
                    entry.name === "name" && !item?.name
                        ? this.format("editor.item_name_default", { name: shown })
                        : this.helper(`item_${entry.name}`)}
                @value-changed=${(event: CustomEvent<{ value: ItemConfig }>) => this.setItem({ ...event.detail.value, entity })}
            ></ha-form>
            ${
                item && Object.keys(item).length > 1
                    ? html`<button class="reset" @click=${() => this.setItem({ entity }, !single)}>
                          <ha-icon icon="mdi:restore"></ha-icon>${this.text("editor.consumer_reset")}
                      </button>`
                    : nothing
            }
        </div>`;
    }

    /** Writes a consumer's settings, or with `drop` takes its entry out, as an area brings it anyway. */
    private setItem(item: ItemConfig, drop = false): void {
        const entries = (this.config.entities ?? []).filter((entry) => (typeof entry === "string" ? entry : entry.entity) !== item.entity);
        // The entity first, as it reads in YAML.
        const { entity, ...settings } = item;
        this.commit({ ...this.config, entities: drop ? entries : [...entries, { entity, ...settings }] }, entity, !drop);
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
        const known = (this.config.entities ?? []).some((entry) => (typeof entry === "string" ? entry : entry.entity) === entity);
        this.commit({ ...this.config, entities: known ? this.config.entities : [...(this.config.entities ?? []), entity] });
    }

    private valueChanged(event: CustomEvent<{ value: PowerConsumersCardConfig }>): void {
        // The forms show their defaults and the consumers as objects. What they hand back is what the card is configured with.
        this.commit({ ...event.detail.value, entities: this.config.entities, exclude: this.config.exclude }, undefined, true);
    }

    /** Tidies a configuration and hands it to Home Assistant, keeping the order of a consumer whose entry was rewritten. */
    private commit(value: PowerConsumersCardConfig, rewritten?: string, typed = false): void {
        if (rewritten) {
            const before = (this.config.entities ?? []).findIndex(
                (entry) => (typeof entry === "string" ? entry : entry.entity) === rewritten,
            );
            const entries = [...(value.entities ?? [])];
            const now = entries.findIndex((entry) => (typeof entry === "string" ? entry : entry.entity) === rewritten);
            if (before >= 0 && now >= 0 && before !== now) entries.splice(before, 0, entries.splice(now, 1)[0]!);
            value = { ...value, entities: entries };
        }
        const config: PowerConsumersCardConfig = tidyScrollIndicator(tidyRowStep({ ...value }), DEFAULT_SCROLL_INDICATOR);
        const empty = (value: unknown) =>
            value === undefined || value === null || String(value) === "" || (Array.isArray(value) && value.length === 0);
        // A consumer with nothing but its entity is written as the entity alone, so the configuration stays short.
        config.entities = (config.entities ?? [])
            .map((entry) => (typeof entry === "string" ? { entity: entry } : entry))
            .filter((item): item is ItemConfig => Boolean(item?.entity))
            .map((item) => {
                // A switch turned back to its default is left out too, so the consumer still collapses to its entity.
                const defaultItem: Record<string, unknown> = { toggle: true, always_on: false, alerts: true };
                const kept = Object.fromEntries(
                    Object.entries(item).filter(([key, value]) => !empty(value) && defaultItem[key] !== value),
                ) as unknown as ItemConfig;
                return Object.keys(kept).length === 1 ? kept.entity : kept;
            });
        // The defaults are left out, and so is what an option not chosen would only carry along.
        const defaults: Record<string, unknown> = { show: "all", sort: "power", row_style: "bar", rooms: "none", extras_position: "below" };
        for (const [key, value] of Object.entries(defaults)) {
            if (config[key as keyof PowerConsumersCardConfig] === value) delete config[key as keyof PowerConsumersCardConfig];
        }
        if (config.show !== "top" || config.count === DEFAULT_TOP_COUNT) delete config.count;
        if (config.show !== "fold" || config.idle_below === DEFAULT_IDLE_BELOW) delete config.idle_below;
        // All three kinds are the default, so a full list is left out.
        if (config.alert_types?.length === 3) delete config.alert_types;
        if (config.extras_position !== "tabs") delete config.default_tab;
        for (const key of ["group_by_area", "toggles", "chart", "baseline_always_on"] as const) {
            if (config[key] === false) delete config[key];
        }
        // An empty title is kept, as it hides the header. Only a title never set is left out.
        if (config.title == null) delete config.title;
        for (const key of ["areas", "entities", "exclude", "house_total", "extras", "chart_max"] as const) {
            if (empty(config[key])) delete config[key];
        }
        this.config = config;
        // A typed change goes once typing pauses, a click at once, along with anything typed before it.
        window.clearTimeout(this.pending);
        if (typed) this.pending = window.setTimeout(() => this.send(), TYPING_MS);
        else this.send();
    }

    private send(): void {
        window.clearTimeout(this.pending);
        this.pending = undefined;
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
    }

    private format(key: string, values: Record<string, string>): string {
        return Object.entries(values).reduce((text, [name, value]) => text.replace(`{${name}}`, value), this.text(key));
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    private helper(name: string): string | undefined {
        const key = `editor.${name}_helper`;
        const helper = translate(this.language(), key);
        return helper === key ? undefined : helper;
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    static styles = css`
        .consumers {
            margin: 16px 0;
        }
        .heading {
            display: flex;
            justify-content: space-between;
            font-weight: 500;
            margin-bottom: 6px;
        }
        .heading span,
        .none {
            color: var(--secondary-text-color);
            font-weight: 400;
        }
        .consumer {
            display: flex;
            align-items: center;
            border-radius: 8px;
        }
        .consumer.open {
            background: var(--secondary-background-color);
            border-radius: 8px 8px 0 0;
        }
        .consumer.off .pick {
            opacity: 0.45;
        }
        .consumer.off b {
            text-decoration: line-through;
        }
        button {
            font: inherit;
            color: inherit;
            background: none;
            border: 0;
            cursor: pointer;
        }
        .pick {
            flex: 1;
            min-width: 0;
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 6px;
            text-align: left;
            border-radius: 8px;
        }
        .pick:disabled {
            cursor: default;
        }
        .consumer:not(.open) .pick:not(:disabled):hover {
            background: var(--secondary-background-color);
        }
        .icon {
            flex: none;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            display: grid;
            place-items: center;
            background: var(--secondary-background-color);
            color: var(--state-icon-color);
            --mdc-icon-size: 18px;
            /* The icon's own line box, deep in its shadow root, would set it a pixel low in the circle. */
            line-height: 0;
        }
        .text {
            flex: 1;
            min-width: 0;
            display: flex;
            flex-direction: column;
        }
        .text b {
            font-weight: 500;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .text small {
            color: var(--secondary-text-color);
            font-size: 12px;
        }
        .chip {
            margin-left: 6px;
            padding: 1px 7px;
            border-radius: 999px;
            font-size: 11px;
            font-weight: 400;
            background: color-mix(in srgb, var(--primary-color) 20%, transparent);
            color: var(--primary-color);
        }
        .chip.single {
            background: color-mix(in srgb, var(--warning-color, #ffa600) 20%, transparent);
            color: var(--warning-color, #ffa600);
        }
        .chev,
        .eye {
            color: var(--secondary-text-color);
        }
        .eye {
            flex: none;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            display: grid;
            place-items: center;
        }
        .eye:hover {
            background: var(--secondary-background-color);
            color: var(--primary-text-color);
        }
        .item-form {
            background: var(--secondary-background-color);
            border-radius: 0 0 8px 8px;
            padding: 4px 12px 12px;
            margin-bottom: 6px;
        }
        .reset {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            margin-top: 8px;
            padding: 6px 12px;
            border-radius: 999px;
            color: var(--primary-color);
            border: 1px solid color-mix(in srgb, var(--primary-color) 40%, transparent);
            --mdc-icon-size: 18px;
        }
        .add {
            display: block;
            margin-top: 8px;
        }
    `;
}

declare global {
    interface HTMLElementTagNameMap {
        "power-consumers-card-editor": PowerConsumersCardEditor;
    }
}
