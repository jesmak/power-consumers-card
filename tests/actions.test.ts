import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GestureDetector, isTappable } from "../src/actions";
import type { Gesture } from "../src/actions";
import type { ActionsConfig } from "../src/types";

describe("isTappable", () => {
    it("takes a tap by default, and a hold or a double tap while the tap does nothing", () => {
        expect(isTappable({})).toBe(true);
        expect(isTappable({ tap_action: { action: "none" } })).toBe(false);
        expect(isTappable({ tap_action: { action: "none" }, hold_action: { action: "more-info" } })).toBe(true);
        expect(isTappable({ tap_action: { action: "none" }, double_tap_action: { action: "toggle" } })).toBe(true);
        expect(isTappable({ tap_action: { action: "none" }, hold_action: { action: "none" } })).toBe(false);
    });
});

describe("GestureDetector", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    function detector(config: ActionsConfig): { gestures: Gesture[]; detector: GestureDetector } {
        const gestures: Gesture[] = [];
        return {
            gestures,
            detector: new GestureDetector(
                () => config,
                (gesture) => gestures.push(gesture),
            ),
        };
    }
    const press = { button: 0 } as PointerEvent;

    it("taps at once when nothing waits for a hold or a double tap", () => {
        const { gestures, detector: d } = detector({});
        d.pointerDown(press);
        d.pointerUp();
        d.click();
        expect(gestures).toEqual(["tap"]);
    });

    it("holds after half a second, and the click that ends the hold does nothing", () => {
        const { gestures, detector: d } = detector({ hold_action: { action: "toggle" } });
        d.pointerDown(press);
        vi.advanceTimersByTime(500);
        d.pointerUp();
        d.click();
        vi.runAllTimers();
        expect(gestures).toEqual(["hold"]);
    });

    it("double taps once, without a tap, and taps when no second click comes", () => {
        const { gestures, detector: d } = detector({ double_tap_action: { action: "toggle" } });
        d.click();
        vi.advanceTimersByTime(100);
        d.click();
        vi.runAllTimers();
        expect(gestures).toEqual(["double_tap"]);
        d.click();
        vi.advanceTimersByTime(250);
        expect(gestures).toEqual(["double_tap", "tap"]);
    });
});
