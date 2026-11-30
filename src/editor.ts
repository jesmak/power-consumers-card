/**
 * The card's visual editor: its sources (areas, single consumers with settings of their own, and what to leave out), how the
 * rows are shown, what sits above them, the extras, how the card rounds its height to the rows of a sections view and how a
 * list that scrolls shows that there is more. Its height mode is set in YAML only.
 */
import { LitElement, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { DEFAULT_IDLE_BELOW, DEFAULT_SCROLL_INDICATOR, DEFAULT_TOP_COUNT } from "./const";
import { scrollIndicatorData, scrollIndicatorSchema, tidyScrollIndicator } from "./fade";
import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { rowStepData, rowStepSchema, tidyRowStep } from "./rows";
import type { ItemConfig, PowerConsumersCardConfig } from "./types";

interface SchemaEntry {
    name: string;
}

const POWER = { domain: "sensor", device_class: "power" };

function schema(config: PowerConsumersCardConfig, text: (key: string) => string) {
    const field = (name: string, selector: Record<string, unknown>) => ({
        label: text(`editor.${name}`),
        description: text(`editor.${name}_helper`),
        selector,
    });
    const choice = (name: string, values: string[]) => ({
        name,
        selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } },
    });
    return [
        { name: "title", selector: { text: {} } },
        { name: "areas", selector: { area: { multiple: true, entity: POWER } } },
        {
            name: "entities",
            selector: {
                object: {
                    multiple: true,
                    label_field: "entity",
                    fields: {
                        entity: field("item_entity", { entity: { filter: POWER } }),
                        name: field("item_name", { text: {} }),
                        icon: field("item_icon", { icon: {} }),
                        switch: field("item_switch", { entity: { filter: { domain: ["switch", "light"] } } }),
                        toggle: field("item_toggle", { boolean: {} }),
                        always_on: field("item_always_on", { boolean: {} }),
                        running: field("item_running", { entity: { filter: { domain: "binary_sensor" } } }),
                        alerts: field("item_alerts", { boolean: {} }),
                        washdata: field("item_washdata", { device: { filter: { integration: "ha_washdata" } } }),
                        chart_max: field("item_chart_max", { number: { min: 1, mode: "box", unit_of_measurement: "W" } }),
                        inside: field("item_inside", { entity: { filter: POWER } }),
                    },
                },
            },
        },
        { name: "exclude", selector: { entity: { multiple: true, filter: POWER } } },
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
        return html`
            <ha-form
                .hass=${this.hass}
                .data=${scrollIndicatorData(rowStepData(data), DEFAULT_SCROLL_INDICATOR)}
                .schema=${schema(this.config, (key) => this.text(key))}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => this.helper(entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>
        `;
    }

    private valueChanged(event: CustomEvent<{ value: PowerConsumersCardConfig }>): void {
        const config: PowerConsumersCardConfig = tidyScrollIndicator(tidyRowStep({ ...event.detail.value }), DEFAULT_SCROLL_INDICATOR);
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
        for (const key of ["group_by_area", "toggles", "chart", "baseline_always_on"] as const) {
            if (config[key] === false) delete config[key];
        }
        // An empty title is kept, as it hides the header. Only a title never set is left out.
        if (config.title == null) delete config.title;
        for (const key of ["areas", "entities", "exclude", "house_total", "extras", "chart_max"] as const) {
            if (empty(config[key])) delete config[key];
        }
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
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
}

declare global {
    interface HTMLElementTagNameMap {
        "power-consumers-card-editor": PowerConsumersCardEditor;
    }
}
