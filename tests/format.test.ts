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

    it("leave a chart's scale line only the decimals it has", () => {
        expect([5000, 2500, 200].map((watts) => formatScale(watts, "en"))).toEqual(["5 kW", "2.5 kW", "200 W"]);
    });
});
