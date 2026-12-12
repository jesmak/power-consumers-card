import { describe, expect, it } from "vitest";

import { fillPlan, minRows, niceStep, squeezed } from "../src/power-consumers-card";
import type { FillInput } from "../src/power-consumers-card";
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

describe("fillPlan", () => {
    // 100 px down to the list, a list of up to 200 px, and a card that may drop to a row: 120 px is two whole rows.
    const plan = (more: Partial<FillInput>) =>
        fillPlan({ rest: 100, content: 20, most: 200, rows: 1, gaps: 0, tabbed: false, charted: false, least: 56, ...more });

    it("places nothing when the content ends on a whole row", () => {
        expect(plan({})).toEqual({ card: 120, spare: 0, stretch: 0, loose: 0, lead: 0 });
    });

    it("gives the room to the chart, leaving half a pixel", () => {
        expect(plan({ content: 10, charted: true })).toEqual({ card: 120, spare: 9.5, stretch: 0, loose: 0, lead: 0 });
    });

    it("stretches the rows up to 8 px a side, the rest between the list's parts or above a list of one part", () => {
        expect(plan({ content: 30, gaps: 1 })).toEqual({ card: 184, spare: 0, stretch: 8, loose: 37.5, lead: 0 });
        expect(plan({ content: 30 })).toEqual({ card: 184, spare: 0, stretch: 8, loose: 0, lead: 37.5 });
        expect(plan({ content: 10, rows: 0 })).toEqual({ card: 120, spare: 0, stretch: 0, loose: 0, lead: 9.5 });
    });

    it("takes a row less a few pixels over a whole row, squeezing the rows, but not under the least rows", () => {
        expect(plan({ content: 22, rows: 2 })).toEqual({ card: 120, spare: 0, stretch: -0.5, loose: 0, lead: 0 });
        expect(plan({ content: 22, rows: 2, least: 184 }).card).toBe(184);
    });

    it("lets a list over list_rows scroll in the room the row leaves", () => {
        expect(plan({ content: 300 })).toEqual({ card: 312, list: 212, spare: 0, stretch: 0, loose: 0, lead: 0 });
    });

    it("keeps a tabbed list as high on every tab, the chart and the card too", () => {
        const tabs = [50, 200, 260].map((content) => plan({ content, tabbed: true, charted: true }));
        expect(tabs.map(({ card, list, spare }) => [card, list, spare])).toEqual([
            [312, 212, 0],
            [312, 212, 0],
            [312, 212, 0],
        ]);
        expect(plan({ content: 214, rows: 2, tabbed: true }).stretch).toBe(-0.5);
    });

    it("never places more than the row leaves, less half a pixel", () => {
        for (let content = 0; content < 400; content += 7.3) {
            for (const rows of [0, 1, 3, 9]) {
                for (const gaps of [0, 1, 2]) {
                    const input = { content, rows, gaps };
                    const { card, list, spare, stretch, loose, lead } = plan(input);
                    if (list !== undefined || stretch < 0) continue;
                    expect(spare + 2 * rows * stretch + gaps * loose + lead).toBeLessThanOrEqual(card - 100 - content - 0.5 + 1e-9);
                }
            }
        }
    });
});
