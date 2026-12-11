import { describe, expect, it } from "vitest";

import { minRows, niceStep, squeezed } from "../src/power-consumers-card";
import type { PowerConsumersCardConfig } from "../src/types";

const config = (more: Partial<PowerConsumersCardConfig> = {}): PowerConsumersCardConfig => ({
    type: "custom:power-consumers-card",
    ...more,
});

describe("minRows", () => {
    it("holds the header and one row", () => {
        // 32 of padding, 54 of header, 50 of row and a gap: 144 px, three rows.
        expect(minRows(config())).toBe(3);
    });

    it("adds the chart's rows, the pills and the tabs", () => {
        expect(minRows(config({ chart: true }))).toBe(4);
        expect(minRows(config({ chart: true, chart_rows: 3 }))).toBe(6);
        expect(minRows(config({ chart: true, rooms: "pills", extras: ["baseline"], extras_position: "tabs" }))).toBe(5);
    });

    it("leaves out tiles, which scroll with a held list, and tabs without extras", () => {
        expect(minRows(config({ rooms: "tiles", extras_position: "tabs" }))).toBe(3);
    });

    it("is one row for the line", () => {
        expect(minRows(config({ layout: "line", chart: true }))).toBe(1);
    });
});

describe("niceStep", () => {
    it("gives about three lines in round numbers", () => {
        expect(niceStep(8595)).toBe(5000);
        expect(niceStep(600)).toBe(200);
        expect(niceStep(70)).toBe(25);
        expect(niceStep(3)).toBe(1);
    });
});

describe("squeezed", () => {
    it("shrinks each row's padding just enough to fit a few pixels over", () => {
        // Five lines 2 px over: a fifth of a pixel off each line's top and bottom, rounded up to the 1/64 px.
        expect(squeezed(2, 5)).toBe(-0.203125);
        expect(squeezed(30, 5)).toBe(-3);
    });

    it("leaves a list that fits, has no rows, or is too far over to scroll", () => {
        expect(squeezed(0, 5)).toBe(0);
        expect(squeezed(-4, 5)).toBe(0);
        expect(squeezed(2, 0)).toBe(0);
        expect(squeezed(31, 5)).toBe(0);
    });
});
