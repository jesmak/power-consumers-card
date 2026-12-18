import { describe, expect, it } from "vitest";

import { configFromForm, formData, keptFrom, shownParts, tidyItem, topSchema } from "../src/editor";
import type { PowerConsumersCardConfig } from "../src/types";

const base: PowerConsumersCardConfig = { type: "custom:power-consumers-card", areas: ["office"] };

describe("the editor's form", () => {
    it("ticks the parts the configuration shows, in the card's order", () => {
        expect(shownParts(base)).toEqual(["list"]);
        expect(shownParts({ ...base, chart: true, rooms: "tiles", show: "none", extras: ["alerts", "baseline"] })).toEqual([
            "chart",
            "rooms",
            "baseline",
            "alerts",
        ]);
    });

    it("gives back a configuration with only what differs from the defaults", () => {
        expect(configFromForm(formData(base), base)).toEqual(base);
    });

    it("turns the ticks into the card's own options", () => {
        const data = { ...formData(base), shown: ["chart", "share"], chart_rows: "2", rooms: "tiles" };
        expect(configFromForm(data, base)).toEqual({ ...base, chart: true, chart_rows: 2, show: "none", extras: ["share"] });
    });

    it("keeps the extras in their fixed order, whatever order they were ticked in", () => {
        const data = { ...formData(base), shown: ["list", "devices", "share"] };
        expect(configFromForm(data, base).extras).toEqual(["share", "devices"]);
    });

    it("keeps the hidden list's and rooms' settings, so ticking them again finds them", () => {
        const before = { ...base, show: "top" as const, count: 3, sort: "fixed" as const, rooms: "tiles" as const };
        const unticked = { ...formData(before), shown: [] };
        const kept = keptFrom(unticked, {});
        const hidden = configFromForm(unticked, before);
        expect(hidden).toMatchObject({ show: "none", sort: "fixed" });
        expect(hidden).not.toHaveProperty("rooms");
        const ticked = { ...formData(hidden, kept), shown: ["rooms", "list"] };
        expect(configFromForm(ticked, hidden)).toMatchObject({ show: "top", count: 3, sort: "fixed", rooms: "tiles" });
    });

    it("leaves the parts alone in the line, which has none to tick", () => {
        const before = { ...base, layout: "line" as const, chart: true, rooms: "pills" as const, show: "fold" as const };
        const data = formData(before);
        delete data.shown;
        expect(configFromForm(data, before)).toEqual(before);
    });

    it("keeps a title of spaces, the way to have none, and drops a cleared one", () => {
        expect(configFromForm({ ...formData(base), title: " " }, base).title).toBe(" ");
        expect(configFromForm({ ...formData(base), title: "" }, base)).not.toHaveProperty("title");
    });

    it("shows the default icon, leaves it out of the configuration, and saves a cleared one as none", () => {
        expect(formData(base)).toMatchObject({ icon: "mdi:flash", icon_color: true });
        const cleared = { ...formData(base) };
        delete cleared.icon;
        expect(configFromForm(cleared, base)).toEqual({ ...base, icon: "" });
        expect(formData({ ...base, icon: "" }).icon).toBe("");
        expect(configFromForm({ ...formData(base), icon_color: false }, base)).toEqual({ ...base, icon_color: false });
    });

    it("offers the icon's colour only while there is an icon", () => {
        const names = (config: PowerConsumersCardConfig) =>
            topSchema(config, (key) => key).map((field) => (field as { name: string }).name);
        expect(names(base)).toEqual(["layout", "title", "icon", "icon_color", "areas"]);
        expect(names({ ...base, icon: "" })).toEqual(["layout", "title", "icon", "areas"]);
    });
});

describe("tidyItem", () => {
    it("writes a consumer with nothing set as its entity alone", () => {
        expect(tidyItem({ entity: "sensor.plug", toggle: true, alerts: true, always_on: false, name: "" })).toBe("sensor.plug");
    });

    it("keeps what differs from the defaults", () => {
        expect(tidyItem({ entity: "sensor.fridge", toggle: false, always_on: true })).toEqual({
            entity: "sensor.fridge",
            toggle: false,
            always_on: true,
        });
    });
});
