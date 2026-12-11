/**
 * The card's figures. A figure has a fixed number of decimals by its size, so the figures in a column keep theirs whatever
 * they come to. A chart's scale line is a round step and shows only the decimals it has.
 */

function fixed(value: number, digits: number, language: string): string {
    return new Intl.NumberFormat(language, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
}

/** A draw as its number and its unit, for a unit set smaller than the number. */
export function powerParts(watts: number, language: string): [string, string] {
    return watts >= 1000 ? [fixed(watts / 1000, 2, language), "kW"] : [fixed(watts, watts < 10 ? 1 : 0, language), "W"];
}

export function formatPower(watts: number, language: string): string {
    return powerParts(watts, language).join(" ");
}

export function formatEnergy(kwh: number, language: string): string {
    if (kwh < 0.1) return `${fixed(kwh * 1000, 0, language)} Wh`;
    return `${fixed(kwh, kwh < 10 ? 2 : kwh < 100 ? 1 : 0, language)} kWh`;
}

export function formatScale(watts: number, language: string): string {
    const format = (value: number) => new Intl.NumberFormat(language, { maximumFractionDigits: 2 }).format(value);
    return watts >= 1000 ? `${format(watts / 1000)} kW` : `${format(watts)} W`;
}
