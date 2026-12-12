import { describe, expect, it } from "vitest";

import { formatEnergy, formatPower, formatScale } from "../src/format";

describe("figures", () => {
    it("give a draw its decimals by its size, trailing zeros kept", () => {
        expect(["en", "fi"].map((language) => [5, 42, 2300].map((watts) => formatPower(watts, language)))).toEqual([
            ["5.0 W", "42 W", "2.30 kW"],
            ["5,0 W", "42 W", "2,30 kW"],
        ]);
    });

    it("give energy its decimals by its size, in Wh under 0.1 kWh", () => {
        expect([0.05, 1, 12.34, 456.7].map((kwh) => formatEnergy(kwh, "en"))).toEqual(["50 Wh", "1.00 kWh", "12.3 kWh", "457 kWh"]);
    });

    it("pick the decimals and the unit by what a figure rounds to, at each boundary", () => {
        expect([9.94, 9.96, 999.4, 999.6].map((watts) => formatPower(watts, "en"))).toEqual(["9.9 W", "10 W", "999 W", "1.00 kW"]);
        expect([0.0994, 0.0996, 9.994, 9.996, 99.94, 99.96].map((kwh) => formatEnergy(kwh, "en"))).toEqual([
            "99 Wh",
            "0.10 kWh",
            "9.99 kWh",
            "10.0 kWh",
            "99.9 kWh",
            "100 kWh",
        ]);
    });

    it("leave a chart's scale line only the decimals it has", () => {
        expect([5000, 2500, 200].map((watts) => formatScale(watts, "en"))).toEqual(["5 kW", "2.5 kW", "200 W"]);
    });
});
