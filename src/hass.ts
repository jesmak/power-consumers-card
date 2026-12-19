/** The little of Home Assistant a card needs, so the unmaintained custom-card-helpers isn't a dependency. */

export interface HassEntity {
    entity_id: string;
    state: string;
    last_changed: string;
    attributes: Record<string, unknown>;
}

/** An entity's entry in the registry, as the frontend hands it to cards. It carries no unique id. */
interface HassEntityEntry {
    entity_id: string;
    device_id?: string | null;
    area_id?: string | null;
    platform?: string;
    /** The key the integration names the entity by, the same in every language. */
    translation_key?: string;
    hidden?: boolean;
    entity_category?: "config" | "diagnostic" | null;
    /** The entity's own name. Missing when it is named after its device alone, as a plug's main switch is. */
    name?: string | null;
}

interface HassDevice {
    id: string;
    name: string | null;
    name_by_user: string | null;
    area_id: string | null;
}

interface HassArea {
    area_id: string;
    name: string;
    icon?: string | null;
}

/** One part of an entity's name, as `formatEntityName` puts them together. */
interface NamePart {
    type: "entity" | "device" | "area" | "floor";
}

/** One row of `recorder/statistics_during_period`: an hour's mean, its start in milliseconds. */
export interface StatisticRow {
    start: number;
    mean?: number | null;
}

export interface HomeAssistant {
    states: Record<string, HassEntity | undefined>;
    entities?: Record<string, HassEntityEntry | undefined>;
    devices?: Record<string, HassDevice | undefined>;
    areas?: Record<string, HassArea | undefined>;
    language?: string;
    /** `time_zone` is the user's choice between the browser's zone and the server's. */
    locale?: { language?: string; time_zone?: "local" | "server" };
    config?: { time_zone?: string };
    callService(
        domain: string,
        service: string,
        data?: Record<string, unknown>,
        target?: { entity_id: string | string[] },
    ): Promise<unknown>;
    callWS<T>(message: Record<string, unknown>): Promise<T>;
    /** Present in Home Assistant 2025.10 and later. */
    formatEntityName?(state: HassEntity, parts: NamePart[]): string;
    /** A state as the frontend shows it, translated. */
    formatEntityState?(state: HassEntity): string;
}
