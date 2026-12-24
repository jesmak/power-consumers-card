import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
    baseline,
    byArea,
    consumersOf,
    deviceName,
    everyone,
    grouped,
    groupName,
    groupsOf,
    hourStart,
    lastDay,
    lastDayEnergy,
    nest,
    quietHours,
    rest,
    split,
    sorted,
    switchOf,
    unusual,
    washdataOf,
    watts,
} from "../src/consumers";
import type { Consumer } from "../src/consumers";
import type { HassEntity, HomeAssistant } from "../src/hass";

const HOUR = 3_600_000;

function power(entity_id: string, state: string, unit = "W"): HassEntity {
    return {
        entity_id,
        state,
        last_changed: "",
        attributes: { device_class: "power", unit_of_measurement: unit, friendly_name: entity_id },
    };
}

function plain(entity_id: string, state = "on"): HassEntity {
    return { entity_id, state, last_changed: "", attributes: {} };
}

/** A home of made-up devices: a plug with a setting switch beside its main one, a two-gang wall switch and a lamp plug. */
function home(): HomeAssistant {
    const states = [
        power("sensor.kettle_power", "1800"),
        plain("switch.kettle"),
        plain("switch.kettle_child_lock", "off"),
        power("sensor.wall_power", "4"),
        plain("switch.wall_left"),
        plain("switch.wall_right"),
        power("sensor.lamp_power", "0.005", "kW"),
        plain("switch.lamp_plug"),
        plain("light.lamp"),
        power("sensor.tv_power", "unavailable"),
        power("sensor.grid_power", "2.5", "kW"),
    ];
    return {
        states: Object.fromEntries(states.map((s) => [s.entity_id, s])),
        entities: {
            "sensor.kettle_power": { entity_id: "sensor.kettle_power", device_id: "kettle", name: "Power" },
            "switch.kettle": { entity_id: "switch.kettle", device_id: "kettle" },
            "switch.kettle_child_lock": {
                entity_id: "switch.kettle_child_lock",
                device_id: "kettle",
                entity_category: "config",
                name: "Lock",
            },
            "sensor.wall_power": { entity_id: "sensor.wall_power", device_id: "wall", name: "Power" },
            "switch.wall_left": { entity_id: "switch.wall_left", device_id: "wall", name: "Left" },
            "switch.wall_right": { entity_id: "switch.wall_right", device_id: "wall", name: "Right" },
            "sensor.lamp_power": { entity_id: "sensor.lamp_power", device_id: "lamp", name: "Power" },
            "switch.lamp_plug": { entity_id: "switch.lamp_plug", device_id: "lamp" },
            "light.lamp": { entity_id: "light.lamp", device_id: "lamp" },
            "sensor.tv_power": { entity_id: "sensor.tv_power", area_id: "living", name: "Power" },
            "sensor.grid_power": { entity_id: "sensor.grid_power", name: "Grid" },
        },
        devices: {
            kettle: { id: "kettle", name: "Kettle", name_by_user: null, area_id: "kitchen" },
            wall: { id: "wall", name: "Wall switch", name_by_user: null, area_id: "hall" },
            lamp: { id: "lamp", name: "Lamp", name_by_user: null, area_id: "living" },
        },
        areas: {
            kitchen: { area_id: "kitchen", name: "Kitchen" },
            hall: { area_id: "hall", name: "Hall" },
            living: { area_id: "living", name: "Living room" },
        },
        callService: async () => undefined,
        callWS: async <T>() => ({}) as T,
    };
}

const name = (state: HassEntity) => state.entity_id;

describe("switchOf", () => {
    it("takes the device's main switch, not a setting", () => {
        expect(switchOf(home(), "sensor.kettle_power")).toBe("switch.kettle");
    });

    it("finds none on a two-gang switch, whose switches have names of their own", () => {
        expect(switchOf(home(), "sensor.wall_power")).toBeUndefined();
    });

    it("takes the plug's switch over a light made of it", () => {
        expect(switchOf(home(), "sensor.lamp_power")).toBe("switch.lamp_plug");
    });

    it("finds none for a sensor without a device", () => {
        expect(switchOf(home(), "sensor.tv_power")).toBeUndefined();
    });
});

describe("watts", () => {
    it("converts kilowatts", () => {
        expect(watts(power("sensor.x", "2.5", "kW"))).toBe(2500);
    });

    it("gives null for a state that isn't a number", () => {
        expect(watts(power("sensor.x", "unavailable"))).toBeNull();
    });
});

describe("deviceName", () => {
    const hass = (): HomeAssistant => ({
        ...home(),
        formatEntityName: (state, parts) => `${state.entity_id}: ${parts.map((part) => part.type).join(" + ")}`,
    });

    it("names a consumer by its device, and by its device and sensor when the device has more than one", () => {
        const state = home().states["sensor.kettle_power"]!;
        expect([deviceName(hass(), state), deviceName(hass(), state, true)]).toEqual([
            "sensor.kettle_power: device",
            "sensor.kettle_power: device + entity",
        ]);
    });

    it("names a sensor with no device, or without Home Assistant's naming, by its friendly name", () => {
        expect(deviceName(hass(), home().states["sensor.grid_power"]!)).toBe("sensor.grid_power");
        expect(deviceName(home(), home().states["sensor.kettle_power"]!, true)).toBe("sensor.kettle_power");
    });
});

describe("consumersOf", () => {
    it("takes the areas' power sensors, by the device's area or the entity's own, in the areas' order", () => {
        const found = consumersOf(home(), { type: "x", areas: ["living", "kitchen"] }, name).map((c) => c.entity);
        expect(found).toEqual(["sensor.lamp_power", "sensor.tv_power", "sensor.kettle_power"]);
    });

    it("puts single entities first, in their order, and leaves out the excluded", () => {
        const found = consumersOf(
            home(),
            {
                type: "x",
                entities: ["sensor.grid_power", { entity: "sensor.wall_power", name: "Hall lights" }],
                areas: ["living"],
                exclude: ["sensor.tv_power"],
            },
            name,
        );
        expect(found.map((c) => c.entity)).toEqual(["sensor.grid_power", "sensor.wall_power", "sensor.lamp_power"]);
        expect(found[1]!.name).toBe("Hall lights");
    });

    it("names the consumers of a device with more than one in the card by the sensor's name too", () => {
        const hass = home();
        hass.states["sensor.kettle_phase_power"] = power("sensor.kettle_phase_power", "600");
        hass.entities!["sensor.kettle_phase_power"] = { entity_id: "sensor.kettle_phase_power", device_id: "kettle", name: "Phase" };
        const named = (state: HassEntity, shared: boolean) => `${state.entity_id}${shared ? " shared" : ""}`;
        const entities = ["sensor.kettle_power", "sensor.kettle_phase_power", "sensor.wall_power"];
        expect(consumersOf(hass, { type: "x", entities }, named).map((c) => c.name)).toEqual([
            "sensor.kettle_power shared",
            "sensor.kettle_phase_power shared",
            "sensor.wall_power",
        ]);
        const one = consumersOf(hass, { type: "x", entities, exclude: ["sensor.kettle_phase_power"] }, named);
        expect(one.map((c) => c.name)).toEqual(["sensor.kettle_power", "sensor.wall_power"]);
    });

    it("finds an area's sensor again in a new registry, and by a device moved to another area", () => {
        const hass = home();
        expect(consumersOf(hass, { type: "x", areas: ["hall"] }, name).map((c) => c.entity)).toEqual(["sensor.wall_power"]);
        const added = {
            ...hass,
            states: { ...hass.states, "sensor.heater_power": power("sensor.heater_power", "900") },
            entities: { ...hass.entities, "sensor.heater_power": { entity_id: "sensor.heater_power", area_id: "hall", name: "Power" } },
        };
        expect(consumersOf(added, { type: "x", areas: ["hall"] }, name).map((c) => c.entity)).toEqual([
            "sensor.heater_power",
            "sensor.wall_power",
        ]);
        const moved = { ...added, devices: { ...added.devices, wall: { ...added.devices!.wall!, area_id: "kitchen" } } };
        expect(consumersOf(moved, { type: "x", areas: ["hall"] }, name).map((c) => c.entity)).toEqual(["sensor.heater_power"]);
    });

    it("keeps an unavailable consumer, with no power", () => {
        const tv = consumersOf(home(), { type: "x", areas: ["living"] }, name).find((c) => c.entity === "sensor.tv_power");
        expect(tv?.power).toBeNull();
    });

    it("keeps the switch of a consumer whose toggle is turned off, for its state, but not to turn it", () => {
        const [kettle] = consumersOf(home(), { type: "x", entities: [{ entity: "sensor.kettle_power", toggle: false }] }, name);
        expect(kettle!.switch).toBe("switch.kettle");
        expect(kettle!.toggle).toBe(false);
    });
});

describe("consumers measured inside another", () => {
    const c = (entity: string, inside?: string): Consumer => ({
        entity,
        name: entity,
        power: 0,
        alwaysOn: false,
        alerts: true,
        toggle: true,
        order: 0,
        inside,
    });

    it("moves a consumer under the one it is inside, leaving the outer one where it was", () => {
        const top = nest([c("socket"), c("lamp", "socket"), c("tv")]);
        expect(top.map((x) => x.entity)).toEqual(["socket", "tv"]);
        expect(top[0]!.children?.map((x) => x.entity)).toEqual(["lamp"]);
    });

    it("leaves a consumer as it is when the one it is inside isn't among them", () => {
        expect(nest([c("lamp", "socket")]).map((x) => x.entity)).toEqual(["lamp"]);
    });

    it("puts one inside another inside a third under the outermost", () => {
        const top = nest([c("socket"), c("strip", "socket"), c("lamp", "strip")]);
        expect(top.map((x) => x.entity)).toEqual(["socket"]);
        expect(top[0]!.children?.map((x) => x.entity)).toEqual(["strip", "lamp"]);
    });

    it("nests nothing of a loop", () => {
        expect(nest([c("a", "b"), c("b", "a")]).map((x) => x.entity)).toEqual(["a", "b"]);
    });

    it("lists the nested ones with the rest", () => {
        expect(everyone(nest([c("socket"), c("lamp", "socket")])).map((x) => x.entity)).toEqual(["socket", "lamp"]);
    });

    it("comes from the configuration's inside", () => {
        const found = consumersOf(
            home(),
            { type: "x", entities: ["sensor.kettle_power", { entity: "sensor.lamp_power", inside: "sensor.kettle_power" }] },
            name,
        );
        expect(found.map((x) => x.entity)).toEqual(["sensor.kettle_power"]);
        expect(found[0]!.children?.map((x) => x.entity)).toEqual(["sensor.lamp_power"]);
    });

    it("gives what the outer one draws besides those inside it, never below nothing", () => {
        expect(
            rest(
                [100, 50, 10],
                [
                    [30, 20, 8],
                    [10, 40, 0],
                ],
            ),
        ).toEqual([60, 0, 2]);
    });
});

describe("the last 24 hours", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2026, 10, 30, 12, 30));
    });
    afterEach(() => vi.useRealTimers());

    it("ends with the reading now, after 23 hours of means, an hour without one counting as nothing", () => {
        const now = Date.now();
        const hours = new Map([
            [hourStart(now) - HOUR, 100],
            [hourStart(now) - 23 * HOUR, 50],
        ]);
        const day = lastDay(hours, now, 300);
        expect(day).toHaveLength(24);
        expect(day[0]).toBe(50);
        expect(day[21]).toBe(0);
        expect(day[22]).toBe(100);
        expect(day[23]).toBe(300);
    });

    it("counts the hour under way for as much of it as has passed", () => {
        const day = [...Array(23).fill(1000), 1000];
        // 23 kWh from the full hours and half of the last at 30 minutes past.
        expect(lastDayEnergy(day, Date.now())).toBeCloseTo(23.5);
    });
});

describe("baseline", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2026, 10, 30, 12, 0));
    });
    afterEach(() => vi.useRealTimers());

    /** Night hours for the days back from today, each night given its lowest mean. */
    function nights(lowest: number[]): Map<number, number> {
        const hours = new Map<number, number>();
        lowest.forEach((low, day) => {
            for (const [hour, value] of [
                [2, low + 5],
                [3, low],
                [4, low + 2],
            ] as const) {
                hours.set(new Date(2026, 10, 30 - day, hour).getTime(), value);
            }
        });
        return hours;
    }

    it("takes the middle of the nights' lowest means, so one odd night doesn't decide", () => {
        expect(baseline(nights([20, 21, 400, 19, 22]), Date.now())).toBe(21);
    });

    it("has none without a night", () => {
        expect(baseline(new Map(), Date.now())).toBeUndefined();
    });

    it("reads the night by the zone given, whose hours start at half past in some zones", () => {
        // 02 to 05 in Kolkata, UTC+5:30, are the recorder's hours from 21 to 23 UTC the evening before.
        const hours = new Map<number, number>();
        for (const [hour, value] of [
            [20, 5],
            [21, 30],
            [22, 25],
            [23, 40],
            [0, 5],
        ] as const) {
            hours.set(Date.UTC(2026, 10, hour === 0 ? 29 : 28, hour), value);
        }
        expect(baseline(hours, Date.now(), "Asia/Kolkata")).toBe(25);
    });

    it("has a night of the zone's own hours when the clocks change, an hour shorter in spring and longer in autumn", () => {
        const helsinki = "Europe/Helsinki";
        const UTC = (month: number, day: number, hour: number) => Date.UTC(2026, month, day, hour);
        // On 29 March 03 EET is skipped to 04 EEST, and on 25 October 04 EEST goes back to 03 EET.
        expect(quietHours(UTC(2, 29, 12), helsinki).at(-1)).toEqual([UTC(2, 29, 0), UTC(2, 29, 1)]);
        expect(quietHours(UTC(9, 25, 12), helsinki).at(-1)).toEqual([UTC(9, 24, 23), UTC(9, 25, 0), UTC(9, 25, 1), UTC(9, 25, 2)]);
        // The hours just outside each night are lower, and don't count.
        const spring = new Map([
            [UTC(2, 28, 23), 1],
            [UTC(2, 29, 0), 40],
            [UTC(2, 29, 1), 30],
            [UTC(2, 29, 2), 2],
        ]);
        expect(baseline(spring, UTC(2, 29, 12), helsinki)).toBe(30);
        const autumn = new Map([
            [UTC(9, 24, 22), 1],
            [UTC(9, 24, 23), 5],
            [UTC(9, 25, 0), 40],
            [UTC(9, 25, 1), 10],
            [UTC(9, 25, 2), 30],
            [UTC(9, 25, 3), 2],
        ]);
        expect(baseline(autumn, UTC(9, 25, 12), helsinki)).toBe(5);
    });

    it("reads only the hours from 02 to 05", () => {
        const hours = nights([20]);
        hours.set(new Date(2026, 10, 30, 1).getTime(), 5);
        hours.set(new Date(2026, 10, 30, 5).getTime(), 5);
        expect(baseline(hours, Date.now())).toBe(20);
    });
});

describe("unusual", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2026, 10, 30, 12, 0));
    });
    afterEach(() => vi.useRealTimers());

    /** Days before the last 24 hours, six unless told, each drawing a steady number of watts for so many of its hours. */
    function days(watts: number, count = 6, perDay = 24): Map<number, number> {
        const end = hourStart(Date.now()) - 23 * HOUR;
        const hours = new Map<number, number>();
        for (let day = 1; day <= count; day++) {
            for (let hour = 0; hour < perDay; hour++) hours.set(end - day * 24 * HOUR + hour * HOUR, watts);
        }
        return hours;
    }

    it("flags a day of twice the usual energy", () => {
        // 100 W a day is 2.4 kWh, and 4.8 kWh is twice that.
        expect(unusual(days(100), Date.now(), 4.8)).toBeCloseTo(2);
    });

    it("flags a day of much less", () => {
        expect(unusual(days(100), Date.now(), 1)).toBeCloseTo(1 / 2.4);
    });

    it("leaves an ordinary day alone", () => {
        expect(unusual(days(100), Date.now(), 2.6)).toBeUndefined();
    });

    it("leaves alone a small consumer's large ratio of a few watt-hours", () => {
        expect(unusual(days(1), Date.now(), 0.05)).toBeUndefined();
    });

    it("needs three days to compare with", () => {
        expect(unusual(days(100, 2), Date.now(), 4.8)).toBeUndefined();
        expect(unusual(days(100, 3), Date.now(), 4.8)).toBeCloseTo(2);
    });

    it("counts a day only with at least 20 hours of means", () => {
        expect(unusual(days(100, 6, 19), Date.now(), 4.8)).toBeUndefined();
        // 20 hours of 100 W is 2 kWh, and 4 kWh twice that.
        expect(unusual(days(100, 6, 20), Date.now(), 4)).toBeCloseTo(2);
    });

    it("flags a day of half as much again or more, or two thirds or less", () => {
        // The earlier days drew 2.4 kWh each.
        expect(unusual(days(100), Date.now(), 3.6)).toBeCloseTo(1.5);
        expect(unusual(days(100), Date.now(), 3.55)).toBeUndefined();
        expect(unusual(days(100), Date.now(), 1.59)).toBeCloseTo(1.59 / 2.4);
        expect(unusual(days(100), Date.now(), 1.62)).toBeUndefined();
    });

    it("needs the difference to be at least 0.1 kWh, however large the ratio", () => {
        // 5 W a day is 0.12 kWh.
        expect(unusual(days(5), Date.now(), 0.21)).toBeUndefined();
        expect(unusual(days(5), Date.now(), 0.23)).toBeCloseTo(0.23 / 0.12);
    });
});

describe("sorting and splitting", () => {
    const c = (entity: string, power: number | null, order: number): Consumer => ({
        entity,
        name: entity,
        power,
        alwaysOn: false,
        alerts: true,
        toggle: true,
        order,
    });
    const list = [c("a", 5, 0), c("b", 500, 1), c("c", null, 2), c("d", 40, 3)];

    it("sorts by power now, the unavailable last", () => {
        expect(sorted(list, { type: "x" }).map((x) => x.entity)).toEqual(["b", "d", "a", "c"]);
    });

    it("groups by area in the order they come, those without an area last", () => {
        const placed = (entity: string, area?: string) => ({ ...c(entity, 1, 0), area, areaName: area?.toUpperCase() });
        const groups = byArea([placed("a"), placed("b", "office"), placed("c", "hall"), placed("d", "office")]);
        expect(groups.map((g) => [g.name, g.consumers.map((x) => x.entity)])).toEqual([
            ["OFFICE", ["b", "d"]],
            ["HALL", ["c"]],
            [undefined, ["a"]],
        ]);
    });

    describe("in groups", () => {
        const placed = (entity: string, area?: string) => ({ ...c(entity, 1, 0), area });
        const list = [placed("a"), placed("b", "office"), placed("c", "hall"), placed("d", "office"), placed("e", "attic")];
        const lay = (groups: Parameters<typeof grouped>[1], fixed = false) =>
            grouped(list, groups, fixed).map((g) => [g.group?.name ?? null, g.consumers.map((x) => x.entity).join("")]);

        it("puts each in the group that names it before one that has its area, the rest last", () => {
            expect(
                lay([
                    { name: "Office", areas: ["office"] },
                    { name: "Mine", entities: ["d", "c"] },
                ]),
            ).toEqual([
                ["Office", "b"],
                ["Mine", "cd"],
                [null, "ae"],
            ]);
            // One in two groups stays in the first of them.
            expect(
                lay([
                    { name: "One", entities: ["b"] },
                    { name: "Two", entities: ["b"], areas: ["office"] },
                ]),
            ).toEqual([
                ["One", "b"],
                ["Two", "d"],
                [null, "ace"],
            ]);
        });

        it("orders the groups by their first consumer, or as configured, an empty one too", () => {
            const groups = [{ name: "None" }, { name: "Attic", areas: ["attic"] }, { name: "Office", areas: ["office"] }];
            expect(lay(groups).map(([name]) => name)).toEqual(["Office", "Attic", "None", null]);
            expect(lay(groups, true).map(([name]) => name)).toEqual(["None", "Attic", "Office", null]);
        });

        it("reads group_by_area as a group for each area, unless there are groups", () => {
            expect(groupsOf({ type: "x", group_by_area: true }, list)).toEqual([
                { areas: ["office"] },
                { areas: ["hall"] },
                { areas: ["attic"] },
            ]);
            expect(groupsOf({ type: "x", group_by_area: true, groups: [{ name: "Mine" }] }, list)).toEqual([{ name: "Mine" }]);
            expect(groupsOf({ type: "x" }, list)).toEqual([]);
        });

        it("names a group by its title, its areas or its switch", () => {
            const hass = {
                states: { "input_boolean.heat": { ...plain("input_boolean.heat"), attributes: { friendly_name: "Heating" } } },
                areas: { office: { area_id: "office", name: "Office" } },
            } as unknown as HomeAssistant;
            expect(groupName(hass, { name: "Mine", areas: ["office"] })).toBe("Mine");
            expect(groupName(hass, { name: " ", areas: ["office", "gone"], switch: "input_boolean.heat" })).toBe("Office, gone");
            expect(groupName(hass, { switch: "input_boolean.heat" })).toBe("Heating");
            expect(groupName(hass, { entities: ["a"] })).toBeUndefined();
            expect(groupName(hass, { switch: "input_boolean.gone" })).toBeUndefined();
        });
    });

    it("keeps the configured order when asked", () => {
        expect(sorted(list, { type: "x", sort: "fixed" }).map((x) => x.entity)).toEqual(["a", "b", "c", "d"]);
    });

    it("folds the idle ones but never an unavailable one", () => {
        const { shown, rest } = split(sorted(list, { type: "x" }), { type: "x", show: "fold" });
        expect(shown.map((x) => x.entity)).toEqual(["b", "d", "c"]);
        expect(rest.map((x) => x.entity)).toEqual(["a"]);
    });

    it("shows the top ones by count", () => {
        const { shown, rest } = split(sorted(list, { type: "x" }), { type: "x", show: "top", count: 2 });
        expect(shown.map((x) => x.entity)).toEqual(["b", "d"]);
        expect(rest).toHaveLength(2);
    });
});

describe("washdataOf", () => {
    /** A made-up WashData appliance on a device of its own, beside a plug whose power it follows. */
    function withWasher(): HomeAssistant {
        const hass = home();
        const entries = [
            ["sensor.washer_current_power", "current_power"],
            ["binary_sensor.washer_running", "running"],
            ["binary_sensor.washer_match_ambiguity", "match_ambiguity"],
            ["sensor.washer_state", "washer_state"],
            ["sensor.washer_program", "washer_program"],
            ["sensor.washer_time_remaining", "time_remaining"],
            ["sensor.washer_progress", "cycle_progress"],
            ["sensor.washer_phase", "current_phase"],
        ];
        for (const [entity_id, key] of entries) {
            hass.entities![entity_id!] = { entity_id: entity_id!, device_id: "washdata", platform: "ha_washdata", translation_key: key };
        }
        return hass;
    }

    it("finds the appliance's entities by their translation keys when the power sensor is WashData's own", () => {
        expect(washdataOf(withWasher(), "sensor.washer_current_power")).toEqual({
            running: "binary_sensor.washer_running",
            state: "sensor.washer_state",
            program: "sensor.washer_program",
            remaining: "sensor.washer_time_remaining",
            progress: "sensor.washer_progress",
            phase: "sensor.washer_phase",
        });
    });

    it("finds them on the device given, for a plug's power sensor", () => {
        expect(washdataOf(withWasher(), "sensor.kettle_power", "washdata")?.running).toBe("binary_sensor.washer_running");
    });

    it("finds nothing for a plug without one", () => {
        expect(washdataOf(withWasher(), "sensor.kettle_power")).toBeUndefined();
    });

    it("makes the appliance's running sensor the consumer's, unless one is set", () => {
        const [plug] = consumersOf(withWasher(), { type: "x", entities: [{ entity: "sensor.kettle_power", washdata: "washdata" }] }, name);
        expect(plug!.running).toBe("binary_sensor.washer_running");
        const [own] = consumersOf(
            withWasher(),
            { type: "x", entities: [{ entity: "sensor.kettle_power", washdata: "washdata", running: "binary_sensor.kettle_running" }] },
            name,
        );
        expect(own!.running).toBe("binary_sensor.kettle_running");
    });
});
