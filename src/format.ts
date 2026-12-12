/**
 * The card's figures. A figure has a fixed number of decimals by its size, so the figures in a column keep theirs whatever
 * they come to. A chart's scale line is a round step and shows only the decimals it has.
 */

function fixed(value: number, digits: number, language: string): string {
    return new Intl.NumberFormat(language, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
}

/** The value as it shows with the decimals given, so the decimals and the unit are picked by what the figure rounds to. */
function rounded(value: number, digits: number): number {
    return Number(new Intl.NumberFormat("en", { maximumFractionDigits: digits, useGrouping: false }).format(value));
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
    const format = (value: number) => new Intl.NumberFormat(language, { maximumFractionDigits: 2 }).format(value);
    return watts >= 1000 ? `${format(watts / 1000)} kW` : `${format(watts)} W`;
}
