import { afterEach, describe, expect, it, vi } from "vitest";

import type { HomeAssistant } from "../src/hass";
import { browserLanguage, translate } from "../src/localize/localize";
import type { PowerConsumersCard } from "../src/power-consumers-card";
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

const power = (entity_id: string, state: string) => ({
    entity_id,
    state,
    last_changed: new Date().toISOString(),
    attributes: { device_class: "power", unit_of_measurement: "W", friendly_name: entity_id.slice(7) },
});

const HOUR = 3_600_000;

/** A kettle and a lamp with a day of statistics, a plug without a reading, and the home's total. */
const hass = (statistics = true) =>
    ({
        language: "en",
        locale: { language: "en" },
        states: Object.fromEntries(
            [
                power("sensor.kettle", "1200"),
                power("sensor.lamp", "0"),
                power("sensor.dead", "unavailable"),
                power("sensor.home", "2400"),
            ].map((state) => [state.entity_id, state]),
        ),
        callWS: ({ statistic_ids }: { statistic_ids: string[] }) => {
            const rows = Array.from({ length: 23 }, (_, i) => ({ start: Math.floor(Date.now() / HOUR - i - 1) * HOUR, mean: 100 }));
            return Promise.resolve(statistics ? Object.fromEntries(statistic_ids.map((id) => [id, rows])) : {});
        },
    }) as unknown as HomeAssistant;

async function card(more: Partial<PowerConsumersCardConfig>, home = hass()): Promise<ShadowRoot> {
    const element = document.createElement("power-consumers-card") as PowerConsumersCard;
    element.setConfig(config({ entities: ["sensor.kettle"], ...more }));
    element.hass = home;
    document.body.append(element);
    await element.updateComplete;
    await new Promise((done) => setTimeout(done));
    await element.updateComplete;
    return element.shadowRoot!;
}

const text = (element: Element | null): string => (element?.textContent ?? "").replace(/\s+/g, " ").trim();

afterEach(() => document.body.replaceChildren());

describe("the icon", () => {
    it.each(["full", "line"] as const)(
        "is the card's own, coloured while something draws, a custom one, or none in the %s layout",
        async (layout) => {
            const disc = async (more: Partial<PowerConsumersCardConfig>) =>
                (await card({ layout, ...more })).querySelector<HTMLElement>(".look-disc");
            const own = (await disc({}))!;
            expect(own.querySelector("ha-icon")!.getAttribute("icon")).toBe("mdi:flash");
            expect(own.getAttribute("style")).toContain("--pc-data");
            expect((await disc({ entities: ["sensor.lamp"] }))!.getAttribute("style")).toBeNull();
            const custom = (await disc({ icon: "mdi:home", icon_color: false }))!;
            expect(custom.querySelector("ha-icon")!.getAttribute("icon")).toBe("mdi:home");
            expect(custom.getAttribute("style")).toBeNull();
            expect(await disc({ icon: "" })).toBeNull();
        },
    );

    it("refuses a colour setting that is neither on nor off", () => {
        const element = document.createElement("power-consumers-card") as PowerConsumersCard;
        expect(() => element.setConfig({ ...config(), icon_color: "yes" } as unknown as PowerConsumersCardConfig)).toThrow(
            translate(browserLanguage(), "common.invalid_icon_color"),
        );
    });
});

describe("a card with nothing to show", () => {
    it.each(["full", "line"] as const)("says why, in the %s layout", async (layout) => {
        const said = async (more: Partial<PowerConsumersCardConfig>) => {
            const root = await card({ layout, ...more });
            expect(root.querySelector(".reading, .list, .chart, .rooms, .tabs")).toBeNull();
            return [root.querySelector(".look-message ha-icon")!.getAttribute("icon"), text(root.querySelector(".look-message-words"))];
        };
        expect(await said({ entities: [] })).toEqual(["mdi:cog-outline", "Add the consumers in the card's settings"]);
        expect(await said({ entities: [], areas: ["attic"], chart: true })).toEqual([
            "mdi:help-circle-outline",
            "No consumers found to show",
        ]);
        expect(await said({ entities: ["sensor.gone"] })).toEqual(["mdi:help-circle-outline", "Sensor not found"]);
    });
});

describe("a sensor that isn't there", () => {
    it("is counted over the list, with the IDs in a popup, the home's total among them", async () => {
        const root = await card({
            entities: ["sensor.kettle", "sensor.gone", "sensor.hidden"],
            exclude: ["sensor.hidden"],
            house_total: "sensor.grid",
        });
        const line = root.querySelector(".list-body > .look-message")!;
        expect(text(line.querySelector(".look-message-words"))).toBe("2 sensors not found");
        expect([...line.querySelectorAll(".look-ids div")].map(text)).toEqual(["sensor.gone", "sensor.grid"]);
        expect(root.querySelectorAll(".row")).toHaveLength(1);
    });

    it("is told on the line", async () => {
        const root = await card({ layout: "line", entities: ["sensor.kettle", "sensor.gone"] });
        expect(text(root.querySelector(".line-sub"))).toBe("Power consumers · Sensor not found · 1 drawing");
    });

    it("shows once it comes back", async () => {
        const root = await card({ entities: ["sensor.kettle", "sensor.gone"] });
        const element = root.host as PowerConsumersCard;
        const home = hass();
        element.hass = {
            ...element.hass!,
            states: { ...element.hass!.states, "sensor.gone": home.states["sensor.kettle"]! },
        } as HomeAssistant;
        await element.updateComplete;
        expect(root.querySelector(".list-body > .look-message")).toBeNull();
    });
});

describe("without data", () => {
    it("the chart says so once the recorder has answered", async () => {
        expect(text((await card({ chart: true }, hass(false))).querySelector(".chart"))).toBe("No data");
        expect((await card({ chart: true })).querySelector(".chart polyline.mine")).not.toBeNull();
    });

    it("the draw is a dash when no consumer has a reading", async () => {
        expect(text((await card({ entities: ["sensor.dead"] })).querySelector(".reading"))).toBe("–");
        expect(text((await card({ entities: ["sensor.dead", "sensor.lamp"] })).querySelector(".reading"))).toBe("0.0W");
    });

    it("the night-time draw tells no history from nothing to count", async () => {
        const note = async (more: Partial<PowerConsumersCardConfig>, home?: HomeAssistant) =>
            text((await card({ extras: ["baseline"], ...more }, home)).querySelector(".panel .look-message-words"));
        expect(await note({}, hass(false))).toBe("Not enough history yet");
        expect(await note({ entities: [{ entity: "sensor.kettle", always_on: true }] })).toBe("No draw at night to count");
    });
});

describe("the alerts", () => {
    const said = async (more: Partial<PowerConsumersCardConfig>, home: HomeAssistant) =>
        text((await card({ extras: ["alerts"], ...more }, home)).querySelector(".panel .look-message-words"));

    it("say that nothing stands out only with statistics to compare", async () => {
        expect(await said({}, hass())).toBe("Nothing stands out");
        expect(await said({}, hass(false))).toBe("Not enough history yet");
        expect(await said({ alert_types: ["unavailable"] }, hass(false))).toBe("Nothing stands out");
    });

    it("don't take a failed query for good news", async () => {
        const warned = vi.spyOn(console, "warn").mockImplementation(() => undefined);
        const home = { ...hass(), callWS: () => Promise.reject(new Error("recorder")) } as unknown as HomeAssistant;
        expect(await said({}, home)).toBe("Not enough history yet");
        expect(warned).toHaveBeenCalled();
        warned.mockRestore();
    });
});

describe("a row", () => {
    it("shows only the popup on a touch on its graph, and opens the details on the next click", async () => {
        const root = await card({});
        const opened = vi.fn();
        root.host.addEventListener("hass-more-info", opened);
        const graph = root.querySelector(".spark")!;
        // happy-dom gives an SVG no size of its own, not even 0.
        Object.assign(graph, { clientLeft: 0, clientTop: 0, clientWidth: 230, clientHeight: 18 });
        graph.dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", bubbles: true, composed: true }));
        expect(root.querySelector<HTMLElement>(".look-tip")!.hidden).toBe(false);
        const row = root.querySelector<HTMLElement>(".main.tap")!;
        row.click();
        expect(opened).not.toHaveBeenCalled();
        row.click();
        expect(opened).toHaveBeenCalledTimes(1);
    });

    it("opens its power sensor's details on a click and on Enter", async () => {
        const root = await card({});
        const opened = vi.fn();
        root.host.addEventListener("hass-more-info", (event) => opened((event as CustomEvent<{ entityId: string }>).detail.entityId));
        const row = root.querySelector<HTMLElement>(".main.tap")!;
        row.click();
        row.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
        expect(opened.mock.calls).toEqual([["sensor.kettle"], ["sensor.kettle"]]);
    });
});

describe("the groups", () => {
    const switched = (state: string) => {
        const home = hass();
        const callService = vi.fn(() => Promise.resolve());
        const heat = { ...power("input_boolean.heat", state), attributes: { friendly_name: "Heating" } };
        return {
            home: { ...home, callService, states: { ...home.states, [heat.entity_id]: heat } } as unknown as HomeAssistant,
            callService,
        };
    };
    const entities = ["sensor.kettle", "sensor.lamp", "sensor.dead"];
    const panels = (root: ShadowRoot) =>
        [...root.querySelectorAll(".rows > .panel")].map((p) => [text(p.querySelector(".panel-name")), p.querySelectorAll(".row").length]);

    it("are panels under their titles with their draw, those in no group last", async () => {
        const root = await card({ entities, groups: [{ name: "Kitchen", entities: ["sensor.kettle", "sensor.lamp"] }] });
        expect(panels(root)).toEqual([
            ["Kitchen 1.20 kW", 2],
            ["Others 0.0 W", 1],
        ]);
    });

    it("leave out the draw of one that has every consumer, as the header has it", async () => {
        expect(panels(await card({ entities, groups: [{ name: "All", entities }] }))).toEqual([["All", 3]]);
    });

    it("turn their switch, which waits for a state to show", async () => {
        const groups = [{ entities, switch: "input_boolean.heat" }];
        const { home, callService } = switched("on");
        const button = (await card({ entities, groups }, home)).querySelector<HTMLButtonElement>(".look-switch")!;
        expect([button.getAttribute("aria-checked"), button.title]).toEqual(["true", "Turn Heating on or off"]);
        button.click();
        expect(callService).toHaveBeenCalledWith("input_boolean", "toggle", {}, { entity_id: "input_boolean.heat" });
        const gone = await card({ entities, groups }, switched("unavailable").home);
        expect(gone.querySelector<HTMLButtonElement>(".look-switch")!.disabled).toBe(true);
    });

    it("follow the switch's state", async () => {
        const root = await card({ entities, groups: [{ entities, switch: "input_boolean.heat" }] }, switched("off").home);
        const element = root.host as PowerConsumersCard;
        // Only the switch changes, so nothing else makes the card draw itself again.
        const { states } = element.hass!;
        const heat = { ...states["input_boolean.heat"]!, state: "on" };
        element.hass = { ...element.hass!, states: { ...states, [heat.entity_id]: heat } };
        await element.updateComplete;
        expect(root.querySelector(".look-switch")!.getAttribute("aria-checked")).toBe("true");
    });

    it("take their own switch along when they change places", async () => {
        const groups = [
            { name: "Kitchen", entities: ["sensor.kettle"], switch: "input_boolean.heat" },
            { name: "Lights", entities: ["sensor.lamp"], switch: "input_boolean.heat" },
        ];
        const root = await card({ entities, groups }, switched("on").home);
        const element = root.host as PowerConsumersCard;
        const titles = () => [...root.querySelectorAll(".rows > .panel .panel-title")].map((title) => title.textContent);
        const switchOf = (index: number) => root.querySelectorAll(".rows > .panel")[index]!.querySelector(".look-switch");
        expect(titles()).toEqual(["Kitchen", "Lights", "Others"]);
        const kitchen = switchOf(0);
        const lamp = power("sensor.lamp", "2000");
        element.hass = { ...element.hass!, states: { ...element.hass!.states, [lamp.entity_id]: lamp } };
        await element.updateComplete;
        expect(titles()).toEqual(["Lights", "Kitchen", "Others"]);
        expect(switchOf(1)).toBe(kitchen);
    });

    it("tell of a switch that doesn't exist, and don't have its ID as the title", async () => {
        const root = await card({ entities, groups: [{ entities: ["sensor.lamp"], switch: "input_boolean.gone" }] }, hass());
        expect(root.querySelector(".look-ids-button")!.getAttribute("aria-label")).toBe("input_boolean.gone");
        expect([root.querySelector(".look-switch"), root.querySelectorAll(".rows .row").length]).toEqual([null, 3]);
        expect(text(root.querySelector(".rows"))).not.toContain("input_boolean.gone");
    });

    it("keep the switch in view when every consumer is folded away, and out of the fold", async () => {
        const groups = [{ name: "Heat", entities: ["sensor.lamp"], switch: "input_boolean.heat" }];
        const root = await card({ entities, groups, show: "fold" }, switched("off").home);
        expect(panels(root)).toEqual([
            ["Heat 0.0 W", 0],
            ["Others 1.20 kW", 2],
        ]);
        expect(root.querySelectorAll(".look-switch")).toHaveLength(1);
        expect(root.querySelectorAll(".fold .row")).toHaveLength(1);
    });

    it("refuse what isn't a list of groups", () => {
        const element = document.createElement("power-consumers-card") as PowerConsumersCard;
        for (const groups of [{}, ["Kitchen"], [{ entities: "sensor.kettle" }]]) {
            expect(() => element.setConfig({ ...config(), groups } as unknown as PowerConsumersCardConfig)).toThrow(
                translate(browserLanguage(), "common.invalid_configuration"),
            );
        }
        expect(() => element.setConfig(config({ groups: [{}] }))).not.toThrow();
    });
});

describe("an icon for off", () => {
    it("takes the icon's place while the switch is off, or without one while next to nothing is drawn", async () => {
        const home = hass();
        const plug = (state: string) =>
            ({ ...home, states: { ...home.states, "switch.plug": { ...power("switch.plug", state), attributes: {} } } }) as HomeAssistant;
        const icon = async (item: object, at = home) => {
            const items = [{ icon: "mdi:radiator", icon_off: "mdi:radiator-off", ...item }] as PowerConsumersCardConfig["entities"];
            return ((await card({ entities: items }, at)).querySelector("ha-state-icon") as unknown as { icon?: string }).icon;
        };
        expect(await icon({ entity: "sensor.kettle", switch: "switch.plug" }, plug("off"))).toBe("mdi:radiator-off");
        expect(await icon({ entity: "sensor.lamp", switch: "switch.plug" }, plug("on"))).toBe("mdi:radiator");
        expect(await icon({ entity: "sensor.kettle" })).toBe("mdi:radiator");
        expect(await icon({ entity: "sensor.lamp" })).toBe("mdi:radiator-off");
        expect(await icon({ entity: "sensor.lamp", icon_off: undefined })).toBe("mdi:radiator");
        // Without a reading it isn't known to be off.
        expect(await icon({ entity: "sensor.dead" })).toBe("mdi:radiator");
    });
});

describe("the line's dialog", () => {
    it("is closed when the card leaves the page, so it doesn't come back open", async () => {
        const root = await card({ layout: "line" });
        const dialog = root.querySelector("dialog")!;
        root.querySelector<HTMLElement>(".look-line")!.click();
        expect(dialog.open).toBe(true);
        root.host.remove();
        expect(dialog.open).toBe(false);
    });
});

describe("keeping up", () => {
    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    const frame = () => new Promise((done) => requestAnimationFrame(() => setTimeout(done)));

    it("with no sensors found, redraws for nothing else in the house", async () => {
        const root = await card({ entities: [], areas: ["attic"] });
        const element = root.host as PowerConsumersCard & { shouldUpdate(changed: Map<string, unknown>): boolean };
        const before = element.hass!;
        element.hass = { ...before, states: { ...before.states, "sensor.lamp": power("sensor.lamp", "5") } } as HomeAssistant;
        expect(element.shouldUpdate(new Map([["hass", before]]))).toBe(false);
    });

    it("looks for the areas' sensors again when the devices change, as a device moved to an area brings its sensors", async () => {
        const root = await card({ entities: [], areas: ["attic"] });
        const element = root.host as PowerConsumersCard & { shouldUpdate(changed: Map<string, unknown>): boolean };
        const before = element.hass!;
        element.hass = { ...before, devices: {} } as HomeAssistant;
        expect(element.shouldUpdate(new Map([["hass", before]]))).toBe(true);
    });

    it("fetches the hour that ended only once the recorder has written it", async () => {
        vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
        /** The fetches by a card shown `seconds` before 10.00 once two of its minute's ticks have passed. */
        const fetchesAfterTwoTicks = async (seconds: number) => {
            vi.setSystemTime(Date.UTC(2026, 10, 30, 10) - seconds * 1000);
            let fetches = 0;
            const home = hass();
            const answer = home.callWS.bind(home);
            const root = await card({ chart: true }, { ...home, callWS: ((message: never) => (fetches++, answer(message))) as never });
            const element = root.host as PowerConsumersCard;
            expect(fetches).toBe(1);
            vi.advanceTimersByTime(2 * 60_000);
            await element.updateComplete;
            element.remove();
            return fetches;
        };
        // The last tick 85 seconds past the hour, and then 95.
        expect(await fetchesAfterTwoTicks(35)).toBe(1);
        expect(await fetchesAfterTwoTicks(25)).toBe(2);
    });

    it("labels the chart's hours by the profile's zone, across a change of the clocks", async () => {
        vi.useFakeTimers({ toFake: ["Date"] });
        // 10.30 in Helsinki on the morning the clocks went back from 04 to 03.
        vi.setSystemTime(Date.UTC(2026, 9, 25, 8, 30));
        const home = {
            ...hass(),
            locale: { language: "en", time_zone: "server" },
            config: { time_zone: "Europe/Helsinki" },
        } as HomeAssistant;
        const root = await card({ chart: true }, home);
        expect([...root.querySelectorAll(".chart .axis span")].map(text)).toEqual(["12", "18", "00", "05", "10"]);
    });

    it("measures a value at the right edge again only when its last character changes", async () => {
        // happy-dom has no canvas to measure a glyph with.
        const glyphs = { font: "", measureText: () => ({ actualBoundingBoxRight: 0 }) };
        vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(glyphs as never);
        // Nor a layout, and the card measures only once it has a width.
        vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(400);
        const root = await card({});
        const element = root.host as PowerConsumersCard;
        await frame();
        const ranges = vi.spyOn(document, "createRange");
        const draw = async (watts: string) => {
            element.hass = {
                ...element.hass!,
                states: { ...element.hass!.states, "sensor.kettle": power("sensor.kettle", watts) },
            } as HomeAssistant;
            await element.updateComplete;
            await frame();
        };
        await draw("1250");
        expect(ranges).not.toHaveBeenCalled();
        await draw("500");
        expect(ranges).not.toHaveBeenCalled();
        await draw("unavailable");
        expect(ranges).toHaveBeenCalled();
    });
});

describe("a Run Cycle Planner device's run", () => {
    const MINUTE = 60_000;
    const running = (attributes: Record<string, unknown>, platform = "run_cycle_planner") => {
        const home = hass();
        const entity_id = "binary_sensor.kettle_running";
        home.states[entity_id] = { entity_id, state: "on", last_changed: new Date().toISOString(), attributes };
        home.entities = { [entity_id]: { entity_id, platform } };
        return card({ entities: [{ entity: "sensor.kettle", running: entity_id }] }, home);
    };
    const at = (minutes: number) => new Date(Date.now() + minutes * MINUTE).toISOString();

    it("shows its program, the time left and the progress", async () => {
        const root = await running({ program: "Boil", start: at(-30), end: at(90) });
        expect(text(root.querySelector(".cycle"))).toBe("Boil 90 min left 25 %");
    });

    it("shows how long it has run without an end, or past it", async () => {
        expect(text((await running({ program: null, start: at(-30), end: null })).querySelector(".cycle"))).toBe("Running running 30 min");
        expect(text((await running({ program: "Boil", start: at(-30), end: at(-1) })).querySelector(".cycle"))).toBe("Boil running 30 min");
    });

    it("is not looked for in another integration's running sensor", async () => {
        expect((await running({ start: at(-30) }, "template")).querySelector(".cycle")).toBeNull();
    });
});
