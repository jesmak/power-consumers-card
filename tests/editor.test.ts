import { afterEach, describe, expect, it } from "vitest";

import type { HomeAssistant } from "../src/hass";
import { configFromForm, formData, keptFrom, shownParts, tidyGroup, tidyItem, topSchema } from "../src/editor";
import type { PowerConsumersCardEditor } from "../src/editor";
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

describe("the groups in the editor", () => {
    const sensor = (entity_id: string) => ({
        entity_id,
        state: "5",
        last_changed: "",
        attributes: { device_class: "power", unit_of_measurement: "W", friendly_name: entity_id.slice(7) },
    });
    const hass = {
        language: "en",
        states: Object.fromEntries(["sensor.desk", "sensor.fan", "sensor.oven"].map((id) => [id, sensor(id)])),
        entities: {
            "sensor.desk": { entity_id: "sensor.desk", area_id: "office" },
            "sensor.fan": { entity_id: "sensor.fan", area_id: "office" },
            "sensor.oven": { entity_id: "sensor.oven", area_id: "kitchen" },
        },
        devices: {},
        areas: { office: { area_id: "office", name: "Office" }, kitchen: { area_id: "kitchen", name: "Kitchen" } },
    } as unknown as HomeAssistant;
    const areas = ["office", "kitchen"];
    const made: PowerConsumersCardEditor[] = [];
    const editor = async (more: Partial<PowerConsumersCardConfig>) => {
        const element = document.createElement("power-consumers-card-editor") as PowerConsumersCardEditor;
        made.push(element);
        element.hass = hass;
        element.setConfig({ ...base, areas, ...more });
        const sent: PowerConsumersCardConfig[] = [];
        element.addEventListener("config-changed", (event) =>
            sent.push((event as CustomEvent<{ config: PowerConsumersCardConfig }>).detail.config),
        );
        document.body.append(element);
        await element.updateComplete;
        const list = () => element.shadowRoot!.querySelectorAll(".editor-list")[1] as HTMLElement | undefined;
        const says = () =>
            [...(list()?.querySelectorAll(".editor-item") ?? [])].map((row) => (row.textContent ?? "").replace(/\s+/g, " ").trim());
        return { element, sent, list, says };
    };

    afterEach(() => made.splice(0).forEach((element) => element.remove()));

    it("show group_by_area as a group for each area, and write them at the first change", async () => {
        const { element, sent, list, says } = await editor({ group_by_area: true });
        expect(says()).toEqual(["Office2 consumers", "Kitchen1 consumer"]);
        list()!.querySelector<HTMLButtonElement>('.editor-act[title="Move down"]')!.click();
        await element.updateComplete;
        expect(sent.at(-1)).toEqual({ ...base, areas, groups: [{ areas: ["kitchen"] }, { areas: ["office"] }] });
        // Any other change writes them too.
        const other = await editor({ group_by_area: true });
        other.element.shadowRoot!.querySelector<HTMLButtonElement>('.editor-act[title="Hide"]')!.click();
        expect(other.sent.at(-1)).not.toHaveProperty("group_by_area");
        expect(other.sent.at(-1)!.groups).toEqual([{ areas: ["office"] }, { areas: ["kitchen"] }]);
        // An area added by that very change gets its group as well.
        const { element: added, sent: after } = await editor({ group_by_area: true, areas: ["office"] });
        const form = added.shadowRoot!.querySelector("ha-form") as HTMLElement & { data: Record<string, unknown> };
        form.dispatchEvent(new CustomEvent("value-changed", { detail: { value: { ...form.data, areas } } }));
        expect(after.at(-1)!.groups).toEqual([{ areas: ["office"] }, { areas: ["kitchen"] }]);
    });

    it("offer a group for each area while there are none, and leave out an emptied list", async () => {
        const { element, sent, list, says } = await editor({});
        list()!.querySelector<HTMLButtonElement>(".reset")!.click();
        await element.updateComplete;
        expect(sent.at(-1)!.groups).toEqual([{ areas: ["office"] }, { areas: ["kitchen"] }]);
        expect(list()!.querySelector(".reset")).toBeNull();
        for (const left of [1, 0]) {
            list()!.querySelector<HTMLButtonElement>('.editor-act[title="Remove"]')!.click();
            await element.updateComplete;
            expect(says()).toHaveLength(left);
        }
        expect(sent.at(-1)).toEqual({ ...base, areas });
    });

    it("are left out where there are no rows to group", async () => {
        expect((await editor({ layout: "line" })).list()).toBeUndefined();
        expect((await editor({ show: "none" })).list()).toBeUndefined();
    });

    it("leave a group's empty fields out", () => {
        expect(tidyGroup({ name: "", areas: [], entities: ["sensor.fan"], switch: undefined })).toEqual({ entities: ["sensor.fan"] });
    });
});
