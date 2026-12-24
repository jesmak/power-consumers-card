/**
 * Which consumers the card shows and what it knows of each: the power sensors from the configured areas and entities, the
 * switch that turns each, and from the recorder's hourly means the last 24 hours, the energy they add up to, the draw at
 * night and whether a day stands out. Energy comes from the power's own statistics, never from an energy sensor's, as
 * some plugs report energy that their own power doesn't add up to.
 */
import { DEFAULT_IDLE_BELOW, DEFAULT_TOP_COUNT, HISTORY_DAYS, NIGHT_HOURS, UNUSUAL_MIN_KWH, UNUSUAL_RATIO } from "./const";
import type { HassEntity, HomeAssistant, StatisticRow } from "./hass";
import type { GroupConfig, ItemConfig, PowerConsumersCardConfig } from "./types";

const HOUR_MS = 3_600_000;

export interface Consumer {
    entity: string;
    name: string;
    icon?: string;
    iconOff?: string;
    area?: string;
    areaName?: string;
    /** Watts now, or null while the sensor is unavailable. */
    power: number | null;
    /** The switch or light that turns it, if any, whose state the row's icon shows. */
    switch?: string;
    /** Whether the row's icon may turn the switch, false where the configuration keeps it from that. */
    toggle: boolean;
    alwaysOn: boolean;
    running?: string;
    /** Whether the alerts extra looks at it. */
    alerts: boolean;
    /** The entities of the WashData appliance that runs on it, by their translation keys. */
    washdata?: WashData;
    /** The watts the line of the last 24 hours reaches its top at at the least. */
    chartMax?: number;
    /** The power sensor of the consumer it is measured inside, such as the wall socket a plug sits in. */
    inside?: string;
    /** The consumers measured inside it, whose draw its own reading already holds. */
    children?: Consumer[];
    /** Its place in the configuration, for the fixed order. */
    order: number;
}

/** The entities of a WashData appliance the card shows, found on its device by their translation keys. */
export interface WashData {
    running?: string;
    state?: string;
    program?: string;
    remaining?: string;
    progress?: string;
    phase?: string;
    elapsed?: string;
}

const WASHDATA_KEYS: Record<string, keyof WashData> = {
    running: "running",
    washer_state: "state",
    washer_program: "program",
    time_remaining: "remaining",
    cycle_progress: "progress",
    current_phase: "phase",
    elapsed_time: "elapsed",
};

type Entities = NonNullable<HomeAssistant["entities"]>;
type Entry = NonNullable<Entities[string]>;

/** Each device's entities, gone through once for each registry, as Home Assistant hands the cards a new one when it changes. */
const deviceEntities = new WeakMap<Entities, Map<string, Entry[]>>();

function entitiesOf(hass: HomeAssistant, device: string): Entry[] {
    if (!hass.entities) return [];
    let devices = deviceEntities.get(hass.entities);
    if (!devices) {
        devices = new Map();
        for (const entry of Object.values(hass.entities)) {
            if (!entry?.device_id) continue;
            const entries = devices.get(entry.device_id);
            if (entries) entries.push(entry);
            else devices.set(entry.device_id, [entry]);
        }
        deviceEntities.set(hass.entities, devices);
    }
    return devices.get(device) ?? [];
}

/**
 * A WashData appliance's entities, on the device given, or on the power sensor's own device when that is WashData's.
 * Undefined when neither is.
 */
export function washdataOf(hass: HomeAssistant, entity: string, device?: string): WashData | undefined {
    const own = hass.entities?.[entity];
    const id = device ?? (own?.platform === "ha_washdata" ? own.device_id : undefined);
    if (!id) return undefined;
    const found: WashData = {};
    for (const entry of entitiesOf(hass, id)) {
        if (entry.platform !== "ha_washdata" || !entry.translation_key) continue;
        const key = WASHDATA_KEYS[entry.translation_key];
        if (key && (key !== "running" || entry.entity_id.startsWith("binary_sensor."))) found[key] = entry.entity_id;
    }
    return Object.keys(found).length ? found : undefined;
}

const WATTS: Record<string, number> = { mW: 0.001, W: 1, kW: 1000, MW: 1_000_000 };

/** Whether a state is a power sensor the card can read: device class power in a unit it knows. */
export function isPowerSensor(state: HassEntity | undefined): boolean {
    return (
        !!state &&
        state.entity_id.startsWith("sensor.") &&
        state.attributes.device_class === "power" &&
        String(state.attributes.unit_of_measurement) in WATTS
    );
}

/** A power sensor's reading in watts, or null when it has none. */
export function watts(state: HassEntity | undefined): number | null {
    if (!state) return null;
    const value = parseFloat(state.state);
    const factor = WATTS[String(state.attributes.unit_of_measurement)];
    return Number.isFinite(value) && factor ? value * factor : null;
}

/** The area an entity is in: its own, or its device's. */
export function areaOf(hass: HomeAssistant, entity: string): string | undefined {
    const entry = hass.entities?.[entity];
    if (entry?.area_id) return entry.area_id;
    const device = entry?.device_id ? hass.devices?.[entry.device_id] : undefined;
    return device?.area_id ?? undefined;
}

/**
 * The switch that turns a power sensor's device: its switch or light that is no setting and has no name of its own, as the
 * device's main switch has none. A light is taken only when there is no such switch, as a light made of a plug's switch
 * sits on the same device. A device with several, such as a two-gang wall switch, has none the card could pick.
 */
export function switchOf(hass: HomeAssistant, entity: string): string | undefined {
    const device = hass.entities?.[entity]?.device_id;
    if (!device) return undefined;
    const main = entitiesOf(hass, device).filter(
        (entry) => /^(switch|light)\./.test(entry.entity_id) && !entry.entity_category && !entry.name && !entry.hidden,
    );
    const switches = main.filter((entry) => entry.entity_id.startsWith("switch."));
    const pick = switches.length ? switches : main;
    return pick.length === 1 ? pick[0]!.entity_id : undefined;
}

/**
 * A power sensor's name as the card shows it by default: its device's, or its own without a device. A device with more than
 * one consumer in the card, such as a meter reader with a sensor for each phase, adds each sensor's own name to its own.
 */
export function deviceName(hass: HomeAssistant, state: HassEntity, shared = false): string {
    if (hass.formatEntityName && hass.entities?.[state.entity_id]?.device_id) {
        return hass.formatEntityName(state, shared ? [{ type: "device" }, { type: "entity" }] : [{ type: "device" }]);
    }
    return String(state.attributes.friendly_name ?? state.entity_id);
}

/** The sensors found in each registry by the areas asked, with the devices they were found by. */
const areaSensors = new WeakMap<Entities, Map<string, { devices: HomeAssistant["devices"]; found: string[] }>>();

/**
 * The visible sensors in these areas, in their order. Looked up again only when the registry or the devices change, not on
 * every state change in the house: a sensor in no registry is in no area.
 */
function sensorsIn(hass: HomeAssistant, areas: string[]): string[] {
    const entities = hass.entities;
    if (!entities) return [];
    const byAreas = areaSensors.get(entities) ?? new Map();
    areaSensors.set(entities, byAreas);
    const key = areas.join(",");
    const kept = byAreas.get(key);
    if (kept && kept.devices === hass.devices) return kept.found;
    const found = Object.keys(entities)
        .filter((entity) => entity.startsWith("sensor.") && !entities[entity]?.hidden)
        .map((entity) => ({ entity, area: areaOf(hass, entity) }))
        .filter((sensor) => sensor.area && areas.includes(sensor.area))
        .sort((a, b) => areas.indexOf(a.area!) - areas.indexOf(b.area!) || a.entity.localeCompare(b.entity))
        .map((sensor) => sensor.entity);
    byAreas.set(key, { devices: hass.devices, found });
    return found;
}

/** What the configuration names and Home Assistant doesn't have: its consumers, less the excluded, the home's total and the groups' switches. */
export function missingOf(hass: HomeAssistant, config: PowerConsumersCardConfig): string[] {
    const excluded = new Set(config.exclude ?? []);
    const named = (config.entities ?? []).map((entry) => (typeof entry === "string" ? entry : entry?.entity));
    const switches = (config.groups ?? []).map((group) => group.switch);
    const wanted = [...named.filter((entity) => !excluded.has(entity)), config.house_total, ...switches];
    return [...new Set(wanted)].filter((entity): entity is string => Boolean(entity) && !hass.states[entity!]);
}

/** The consumers the configuration names: its entities in their order, then each area's power sensors, less the excluded. */
export function consumersOf(
    hass: HomeAssistant,
    config: PowerConsumersCardConfig,
    name: (state: HassEntity, shared: boolean) => string,
): Consumer[] {
    const excluded = new Set(config.exclude ?? []);
    const items = new Map<string, ItemConfig>();
    for (const entry of config.entities ?? []) {
        const item = typeof entry === "string" ? { entity: entry } : entry;
        if (item?.entity && !items.has(item.entity)) items.set(item.entity, item);
    }
    const areas = config.areas ?? [];
    if (areas.length) {
        for (const entity of sensorsIn(hass, areas)) {
            if (isPowerSensor(hass.states[entity]) && !items.has(entity)) items.set(entity, { entity });
        }
    }
    const shown = [...items.values()].filter((item) => !excluded.has(item.entity) && hass.states[item.entity]);
    const perDevice = new Map<string, number>();
    for (const item of shown) {
        const device = hass.entities?.[item.entity]?.device_id;
        if (device) perDevice.set(device, (perDevice.get(device) ?? 0) + 1);
    }
    const consumers: Consumer[] = [];
    for (const item of shown) {
        const state = hass.states[item.entity]!;
        const device = hass.entities?.[item.entity]?.device_id;
        const area = areaOf(hass, item.entity);
        const areaName = area ? (hass.areas?.[area]?.name ?? area) : undefined;
        const washdata = washdataOf(hass, item.entity, item.washdata);
        consumers.push({
            entity: item.entity,
            name: item.name || name(state, !!device && perDevice.get(device)! > 1),
            icon: item.icon,
            iconOff: item.icon_off,
            area,
            areaName,
            power: state.state === "unavailable" || state.state === "unknown" ? null : watts(state),
            switch: item.switch ?? switchOf(hass, item.entity),
            toggle: item.toggle !== false,
            alwaysOn: item.always_on === true,
            running: item.running ?? washdata?.running,
            alerts: item.alerts !== false,
            washdata,
            chartMax: typeof item.chart_max === "number" && item.chart_max > 0 ? item.chart_max : undefined,
            inside: item.inside,
            order: consumers.length,
        });
    }
    return nest(consumers);
}

/**
 * The consumers with those measured inside another, such as a plug in a measured wall socket, moved under it as its children,
 * as its reading already holds theirs. A consumer is nested only when the one it is inside is among them, and always under
 * the outermost. Consumers inside each other in a loop stay as they are.
 */
export function nest(consumers: Consumer[]): Consumer[] {
    const byEntity = new Map(consumers.map((c) => [c.entity, c]));
    const outermost = (consumer: Consumer): Consumer | undefined => {
        let at = consumer;
        const seen = new Set([consumer.entity]);
        while (at.inside && byEntity.has(at.inside)) {
            if (seen.has(at.inside)) return undefined;
            seen.add(at.inside);
            at = byEntity.get(at.inside)!;
        }
        return at === consumer ? undefined : at;
    };
    const top: Consumer[] = [];
    for (const consumer of consumers) {
        const outer = outermost(consumer);
        if (outer) (outer.children ??= []).push(consumer);
        else top.push(consumer);
    }
    return top;
}

/** Every consumer, those nested under another included. */
export function everyone(consumers: Consumer[]): Consumer[] {
    return consumers.flatMap((c) => [c, ...(c.children ?? [])]);
}

/** What the outer one draws besides those inside it, hour by hour, never below nothing as two meters seldom agree. */
export function rest(outer: number[], inner: number[][]): number[] {
    return outer.map((value, i) => Math.max(0, value - inner.reduce((sum, values) => sum + (values[i] ?? 0), 0)));
}

/**
 * The start of the recorder's hour a moment is in, in milliseconds. The recorder's hours are UTC's, whatever the zone, so
 * in a zone half an hour off UTC they start at half past.
 */
export function hourStart(ms: number): number {
    return Math.floor(ms / HOUR_MS) * HOUR_MS;
}

/** Hourly means by their hour's start, from the recorder's rows. */
export function hourlyOf(rows: StatisticRow[] | undefined): Map<number, number> {
    const hours = new Map<number, number>();
    for (const row of rows ?? []) {
        if (typeof row.mean === "number" && Number.isFinite(row.mean)) hours.set(row.start, row.mean);
    }
    return hours;
}

/**
 * The 24 hours up to now, oldest first: 23 hours' means from the recorder and the hour under way as its reading now, as the
 * recorder writes an hour's mean only once it has ended. An hour with no mean counts as nothing drawn.
 */
export function lastDay(hours: Map<number, number>, now: number, live: number | null): number[] {
    const current = hourStart(now);
    const values: number[] = [];
    for (let i = 23; i >= 1; i--) values.push(hours.get(current - i * HOUR_MS) ?? 0);
    values.push(live ?? 0);
    return values;
}

/** Whether the recorder has anything of the last 24 hours. */
export function hasDay(hours: Map<number, number> | undefined, now: number): boolean {
    const start = hourStart(now) - 23 * HOUR_MS;
    return [...(hours?.keys() ?? [])].some((hour) => hour >= start);
}

/** The energy of the last 24 hours in kWh, the hour under way counted for as much of it as has passed. */
export function lastDayEnergy(day: number[], now: number): number {
    const passed = (now - hourStart(now)) / HOUR_MS;
    const full = day.slice(0, -1).reduce((sum, value) => sum + value, 0);
    return (full + (day[day.length - 1] ?? 0) * passed) / 1000;
}

/**
 * What a consumer draws even at night: the lowest hourly mean of each night's quiet hours, and of those nights the
 * middle one, so one night away or one night of laundry doesn't decide it. Undefined without a night to go by.
 */
export function baseline(hours: Map<number, number>, now: number, timeZone?: string): number | undefined {
    const nights: number[] = [];
    // The recorder has a mean only for an hour that has ended, so a night still under way counts its hours so far.
    for (const night of quietHours(now, timeZone)) {
        const values = night.map((hour) => hours.get(hour)).filter((value): value is number => value !== undefined);
        if (values.length) nights.push(Math.min(...values));
    }
    if (!nights.length) return undefined;
    nights.sort((a, b) => a - b);
    return nights[Math.floor((nights.length - 1) / 2)];
}

/** The quiet hours last worked out, as the same are asked for each consumer and every redraw until the next hour. */
let quiet: { key: string; nights: number[][] } | undefined;

/**
 * The starts of each night's quiet hours (NIGHT_HOURS) in the last week, by the clock of the zone given or the browser's,
 * night by night. A night is the zone's own, so one with a clock change has an hour more or less.
 */
export function quietHours(now: number, timeZone?: string): number[][] {
    const current = hourStart(now);
    const key = `${current} ${timeZone ?? ""}`;
    if (quiet?.key !== key) {
        const format = new Intl.DateTimeFormat("en", {
            timeZone,
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "numeric",
            hourCycle: "h23",
        });
        const nights = new Map<string, number[]>();
        for (let at = current - (HISTORY_DAYS * 24 - 1) * HOUR_MS; at <= current; at += HOUR_MS) {
            const parts = Object.fromEntries(format.formatToParts(at).map((part) => [part.type, part.value]));
            if (!NIGHT_HOURS.includes(Number(parts.hour))) continue;
            const day = `${parts.year}-${parts.month}-${parts.day}`;
            nights.set(day, [...(nights.get(day) ?? []), at]);
        }
        quiet = { key, nights: [...nights.values()] };
    }
    return quiet.nights;
}

/**
 * Whether the last 24 hours stand out from the days before: their energy against the average of the full days in the
 * history, as a ratio, when both the ratio and the difference are large enough to matter. Undefined when they don't.
 */
export function unusual(hours: Map<number, number>, now: number, lastDayKwh: number): number | undefined {
    const end = hourStart(now) - 23 * HOUR_MS;
    const days: number[] = [];
    for (let day = 1; day <= HISTORY_DAYS - 1; day++) {
        let sum = 0;
        let counted = 0;
        for (let hour = 0; hour < 24; hour++) {
            const value = hours.get(end - day * 24 * HOUR_MS + hour * HOUR_MS);
            if (value !== undefined) {
                sum += value;
                counted++;
            }
        }
        if (counted >= 20) days.push(sum / 1000);
    }
    if (days.length < 3) return undefined;
    const average = days.reduce((a, b) => a + b, 0) / days.length;
    if (Math.abs(lastDayKwh - average) < UNUSUAL_MIN_KWH || average <= 0) return undefined;
    const ratio = lastDayKwh / average;
    return ratio >= UNUSUAL_RATIO || ratio <= 1 / UNUSUAL_RATIO ? ratio : undefined;
}

/** The consumers in the order shown: by their draw now, the unavailable last, or as configured. */
export function sorted(consumers: Consumer[], config: PowerConsumersCardConfig): Consumer[] {
    if (config.sort === "fixed") return [...consumers].sort((a, b) => a.order - b.order);
    return [...consumers].sort((a, b) => (b.power ?? -1) - (a.power ?? -1) || a.order - b.order);
}

/** The idle threshold in watts. */
export function idleBelow(config: PowerConsumersCardConfig): number {
    return typeof config.idle_below === "number" && config.idle_below >= 0 ? config.idle_below : DEFAULT_IDLE_BELOW;
}

/**
 * The consumers shown and those behind the line under them: all, the top ones by the configured count, or with the idle ones
 * folded. An unavailable consumer is never idle, so it stays in view.
 */
export function split(consumers: Consumer[], config: PowerConsumersCardConfig): { shown: Consumer[]; rest: Consumer[] } {
    if (config.show === "top") {
        const count = typeof config.count === "number" && config.count > 0 ? Math.floor(config.count) : DEFAULT_TOP_COUNT;
        return { shown: consumers.slice(0, count), rest: consumers.slice(count) };
    }
    if (config.show === "fold") {
        const below = idleBelow(config);
        const idle = (c: Consumer) => c.power !== null && c.power < below;
        return { shown: consumers.filter((c) => !idle(c)), rest: consumers.filter(idle) };
    }
    return { shown: consumers, rest: [] };
}

/** The consumers by area, in the order of their first consumer, those in no area last. */
export function byArea(consumers: Consumer[]): { area?: string; name?: string; consumers: Consumer[] }[] {
    const groups = new Map<string, { area?: string; name?: string; consumers: Consumer[] }>();
    for (const consumer of consumers) {
        const key = consumer.area ?? "";
        if (!groups.has(key)) groups.set(key, { area: consumer.area, name: consumer.areaName, consumers: [] });
        groups.get(key)!.consumers.push(consumer);
    }
    const list = [...groups.values()];
    return [...list.filter((g) => g.area), ...list.filter((g) => !g.area)];
}

/** The configured groups, or for a card from before them with `group_by_area`, one for each area its consumers are in. */
export function groupsOf(config: PowerConsumersCardConfig, consumers: Consumer[]): GroupConfig[] {
    if (config.groups) return config.groups;
    if (!config.group_by_area) return [];
    return byArea(consumers).flatMap((g) => (g.area ? [{ areas: [g.area] }] : []));
}

/** A group's title: its own, or its areas' names, or without areas its switch's name. None when it has none of these. */
export function groupName(hass: HomeAssistant, group: GroupConfig): string | undefined {
    const own = group.name == null ? "" : String(group.name).trim();
    if (own) return own;
    if (group.areas?.length) return group.areas.map((area) => hass.areas?.[area]?.name ?? area).join(", ");
    const state = group.switch ? hass.states[group.switch] : undefined;
    return state && deviceName(hass, state, true);
}

/** A group's consumers with the group itself, or without one those in no group. */
export interface Group {
    group?: GroupConfig;
    consumers: Consumer[];
}

/**
 * The consumers in their groups, each in the first that names it, or else in the first that has its area. The groups come
 * in the order of their first consumer, as the rows do, or as configured with `fixed`. An empty group is there too, after
 * the others, as it may have a switch to show, and those in no group are last.
 */
export function grouped(consumers: Consumer[], groups: GroupConfig[], fixed: boolean): Group[] {
    const homeOf = (c: Consumer) =>
        groups.find((g) => g.entities?.includes(c.entity)) ?? groups.find((g) => c.area !== undefined && g.areas?.includes(c.area));
    const homes = consumers.map(homeOf);
    const place = (group: GroupConfig) => (homes.includes(group) ? homes.indexOf(group) : consumers.length);
    const ordered = fixed ? groups : [...groups].sort((a, b) => place(a) - place(b));
    const members = (group?: GroupConfig) => consumers.filter((_, i) => homes[i] === group);
    return [...ordered.map((group) => ({ group, consumers: members(group) })), { consumers: members() }];
}

/** Watts added up, the unavailable counting as nothing. */
export function totalPower(consumers: Consumer[]): number {
    return consumers.reduce((sum, consumer) => sum + (consumer.power ?? 0), 0);
}
