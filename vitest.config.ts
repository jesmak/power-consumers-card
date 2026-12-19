import { defineConfig } from "vitest/config";

export default defineConfig({
    // The build replaces this with the version from package.json; the tests don't care which.
    define: { __CARD_VERSION__: '"0.0.0-test"' },
    // The card is a custom element, so the tests need a DOM to render into.
    // A zone that is neither the tests' Home Assistant's nor UTC, so code that reads the machine's zone fails here and in CI alike.
    test: { environment: "happy-dom", env: { TZ: "America/New_York" }, pool: "forks" },
});
