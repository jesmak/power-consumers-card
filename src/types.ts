import type { SizeConfig } from "./list-size";

/** One consumer named in the configuration, by its power sensor, with what the card can't work out by itself. */
export interface ItemConfig {
    entity: string;
    name?: string;
    icon?: string;
    /** The icon in place of it while the consumer is off, by its switch or else by drawing next to nothing. */
    icon_off?: string;
    /** The switch or light the row's toggle turns, when the device's own isn't the one or there is none. */
    switch?: string;
    /** False keeps the row's toggle away even when the card shows toggles. */
    toggle?: boolean;
    /** Runs all the time by design, such as a fridge, so the baseline leaves it out. */
    always_on?: boolean;
    /** A binary sensor that is on while the appliance runs, for the devices extra. Run Cycle Planner's has the run for the row. */
    running?: string;
    /** False leaves the consumer out of the alerts extra, such as an appliance not used every day. */
    alerts?: boolean;
    /** A WashData appliance's device id, whose cycle the row shows. A consumer that is WashData's own power sensor needs none. */
    washdata?: string;
    /** Watts the line of the last 24 hours reaches its top at, unless more was drawn, so a standby's few watts stay flat. */
    chart_max?: number;
    /** The power sensor of the consumer it is measured inside, such as the wall socket a plug sits in, to nest it under that. */
    inside?: string;
}

/** Consumers shown together under a title, picked from those the card has by their areas or one by one. */
export interface GroupConfig {
    /** Its areas' names when left out, or without areas its switch's. */
    name?: string;
    areas?: string[];
    /** Power sensors, which come to this group even when another has their area. */
    entities?: string[];
    /** What the switch beside the title turns, such as a helper that all the group's own switches follow. */
    switch?: string;
}

type ShowMode = "all" | "top" | "fold" | "none";
type SortMode = "power" | "fixed";
type RowStyle = "bar" | "blocks";
type RoomsMode = "pills" | "tiles" | "none";
export type Extra = "devices" | "baseline" | "share" | "alerts";

/** The extras in the order the card shows them, below the list or as tabs, whatever order the configuration names them in. */
export const EXTRAS: Extra[] = ["share", "baseline", "alerts", "devices"];
type ExtrasPosition = "below" | "tabs";
type AlertType = "unavailable" | "more" | "less";
type Layout = "full" | "line";

export interface PowerConsumersCardConfig extends SizeConfig {
    type: string;
    /** `line` is one row of a sections view: the draw now, the title and the last 24 hours. */
    layout?: Layout;
    title?: string;
    /** An icon before the title, and on the line's disc. The card's own when left out, and none when empty. */
    icon?: string;
    /** Whether the icon is coloured while something is drawing. */
    icon_color?: boolean;
    /** Every power sensor in these areas, its own or its device's, so new devices come along by themselves. */
    areas?: string[];
    /** Power sensors added one by one, or with settings of their own. */
    entities?: (string | ItemConfig)[];
    exclude?: string[];
    show?: ShowMode;
    count?: number;
    idle_below?: number;
    sort?: SortMode;
    row_style?: RowStyle;
    groups?: GroupConfig[];
    /** The option before `groups`, read as a group for each area. The editor writes it as such. */
    group_by_area?: boolean;
    toggles?: boolean;
    rooms?: RoomsMode;
    chart?: boolean;
    /** The chart's height in a sections view's rows, its hours under it included. */
    chart_rows?: number;
    /** The whole home's power, such as a meter reader's, which the chart and the header compare the consumers with. */
    house_total?: string;
    extras?: Extra[];
    extras_position?: ExtrasPosition;
    /** The tab open at first with the extras in tabs, the consumers' or an extra's. */
    default_tab?: "consumers" | Extra;
    /** Watts every consumer's line of the last 24 hours reaches its top at, at the least, unless it sets its own. */
    chart_max?: number;
    /** Whether the night-time draw counts the consumers marked always on. */
    baseline_always_on?: boolean;
    /** What the alerts extra lists: consumers without a reading, and those that used more or less than usual. */
    alert_types?: AlertType[];
}
