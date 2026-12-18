/** Replaced at build time with the version in package.json. */
declare const __CARD_VERSION__: string;

export const CARD_VERSION = __CARD_VERSION__;

/** The card's own icon, when the configuration names none. */
export const DEFAULT_ICON = "mdi:flash";

/** The icon shown: the card's own when none is set, and none when the configuration has an empty one. */
export function iconOf(config: { icon?: string | null }): string {
    return config.icon ?? DEFAULT_ICON;
}

/** From this many watts a consumer's icon and bar are drawn warm. */
export const HOT_W = 300;

/** Below this many watts a consumer counts as idle, unless the configuration says otherwise. */
export const DEFAULT_IDLE_BELOW = 10;

/** How many consumers the top-list shows, unless the configuration says otherwise. */
export const DEFAULT_TOP_COUNT = 6;

/** The hours whose lowest draw is a consumer's baseline: from 02 to 05 local time, when nearly everything sleeps. */
export const NIGHT_HOURS = [2, 3, 4];

/** How many past days the baseline and the unusual-draw check look at. */
export const HISTORY_DAYS = 7;

/**
 * A day's energy counts as unusual when it is this many times the average day's, or that fraction of it, and differs from
 * it by at least UNUSUAL_MIN_KWH, so a lamp's few watt-hours more don't raise an alert.
 */
export const UNUSUAL_RATIO = 1.5;
export const UNUSUAL_MIN_KWH = 0.1;
