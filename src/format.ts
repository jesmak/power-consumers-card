/**
 * The card's figures. A figure has a fixed number of decimals by its size, so the figures in a column keep theirs whatever
 * they come to. A chart's scale line is a round step and shows only the decimals it has.
 */

// The formatters made so far, as making one takes far longer than using it and a redraw has hundreds of figures.
const formatters = new Map<string, unknown>();

function kept<T>(key: string, make: () => T): T {
    if (!formatters.has(key)) formatters.set(key, make());
    return formatters.get(key) as T;
}

function fixed(value: number, digits: number, language: string): string {
    const options = { minimumFractionDigits: digits, maximumFractionDigits: digits };
    return kept(`fixed ${digits} ${language}`, () => new Intl.NumberFormat(language, options)).format(value);
}

/** The value as it shows with the decimals given, so the decimals and the unit are picked by what the figure rounds to. */
function rounded(value: number, digits: number): number {
    const options = { maximumFractionDigits: digits, useGrouping: false };
    return Number(kept(`rounded ${digits}`, () => new Intl.NumberFormat("en", options)).format(value));
}

/** A draw as its number and its unit, for a unit set smaller than the number. */
export function powerParts(watts: number, language: string): [string, string] {
    if (rounded(watts, 1) < 10) return [fixed(watts, 1, language), "W"];
    if (rounded(watts, 0) < 1000) return [fixed(watts, 0, language), "W"];
    return [fixed(watts / 1000, 2, language), "kW"];
}

export function formatPower(watts: number, language: string): string {
    return powerParts(watts, language).join(" ");
}

export function formatEnergy(kwh: number, language: string): string {
    if (rounded(kwh * 1000, 0) < 100) return `${fixed(kwh * 1000, 0, language)} Wh`;
    const digits = rounded(kwh, 2) < 10 ? 2 : rounded(kwh, 1) < 100 ? 1 : 0;
    return `${fixed(kwh, digits, language)} kWh`;
}

export function formatScale(watts: number, language: string): string {
    const format = kept(`scale ${language}`, () => new Intl.NumberFormat(language, { maximumFractionDigits: 2 }));
    return watts >= 1000 ? `${format.format(watts / 1000)} kW` : `${format.format(watts)} W`;
}

export function formatHour(time: number, language: string): string {
    return kept(`hour ${language}`, () => new Intl.DateTimeFormat(language, { hour: "2-digit", minute: "2-digit" })).format(time);
}

/** How long ago a moment was, in minutes, hours or days. */
export function formatSince(time: string, language: string): string {
    const minutes = Math.max(0, Math.round((Date.now() - Date.parse(time)) / 60_000));
    const format = kept(`since ${language}`, () => new Intl.RelativeTimeFormat(language, { numeric: "auto" }));
    if (minutes < 60) return format.format(-minutes, "minute");
    if (minutes < 48 * 60) return format.format(-Math.round(minutes / 60), "hour");
    return format.format(-Math.round(minutes / 1440), "day");
}
