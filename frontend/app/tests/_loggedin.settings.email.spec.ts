import { test, expect, type Page } from "@playwright/test";
import { BatchEmailOpts, optionMap } from "~/models/Option";

type Key = keyof typeof BatchEmailOpts;
const option = (key: Key) => optionMap.get(BatchEmailOpts[key])!;
const keys = Object.keys(BatchEmailOpts).filter((k) => isNaN(Number(k))) as Key[];
// Two different frequencies, taken from your own model
const [FIRST, SECOND] = [...keys.filter((k) => k !== "NO_BATCH"), "NO_BATCH" as Key];

const makeUser = (batch_type: string = FIRST, subscribed = true) => ({
    threshold: 30,
    subscribed_countries: ["Japan"],
    relevant_airports: ["YOW"],
    email_config: { subscribed, batch_type },
});

const toggle = (page: Page) => page.getByRole("switch");
// Assumes BatchEmailSingleSelect is a react-select with inputId={name}
const frequency = (page: Page) => page.locator("#batch_type");
const shown = (page: Page, key: Key) => page.getByText(option(key).label, { exact: true });
const save = (page: Page) => page.getByRole("button", { name: "Save Preferences" }).click();

async function choose(page: Page, key: Key) {
    await frequency(page).focus();
    await frequency(page).press("ArrowDown"); // opens the menu
    await page.getByRole("option", { name: option(key).label, exact: true }).click();
}

async function switchAwayAndBack(page: Page) {
    await page.getByRole("button", { name: /^General/ }).click();
    await page.getByRole("button", { name: /^Email/ }).click();
}

async function openEmail(page: Page, { user = makeUser(), status = 200 } = {}) {
    const saves: Record<string, unknown>[] = [];
    const headers = () => ({
        "access-control-allow-origin": new URL(page.url()).origin,
        "access-control-allow-credentials": "true",
    });

    await page.route(/\/user(\?|$)/, (route) =>
        ["xhr", "fetch"].includes(route.request().resourceType())
            ? route.fulfill({ json: { user }, headers: headers() })
            : route.fallback(),
    );
    await page.route(/\/settings\/email\/update/, (route) => {
        saves.push(route.request().postDataJSON());
        return route.fulfill({ status, json: {}, headers: headers() });
    });

    await page.goto("/settings", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: /^Email/ }).click({ timeout: 15_000 });
    await expect(toggle(page)).toBeVisible();
    return saves;
}

test.describe("email settings form", () => {
    test.beforeEach(async ({ page }) => {
        // Same auth setup as your other specs
    });

    test("shows the saved settings", async ({ page }) => {
        await openEmail(page);

        await expect(toggle(page)).toBeChecked();
        await expect(shown(page, FIRST)).toBeVisible();
        await expect(frequency(page)).toBeEnabled();
    });

    test("falls back to no batching for an unknown frequency", async ({ page }) => {
        await openEmail(page, { user: makeUser("NOT_A_REAL_TYPE") });

        await expect(shown(page, "NO_BATCH")).toBeVisible();
    });

    test("disables the frequency while unsubscribed", async ({ page }) => {
        await openEmail(page);

        await toggle(page).click();
        await expect(toggle(page)).not.toBeChecked();
        await expect(frequency(page)).toBeDisabled();

        await toggle(page).click();
        await expect(frequency(page)).toBeEnabled();
    });

    test("saves a new frequency", async ({ page }) => {
        const saves = await openEmail(page);

        await choose(page, SECOND);
        await save(page);

        await expect(page.getByText("settings successfully updated!")).toBeVisible();
        expect(saves).toEqual([{ subscribed: true, batch_type: String(option(SECOND).value) }]);
    });

    test("saves unsubscribing", async ({ page }) => {
        const saves = await openEmail(page);

        await toggle(page).click();
        await save(page);

        await expect.poll(() => saves).toEqual([
            { subscribed: false, batch_type: String(option(FIRST).value) },
        ]);
    });

    test("keeps saved values after switching tabs", async ({ page }) => {
        await openEmail(page);
        await choose(page, SECOND);
        await save(page);
        await expect(page.getByText("settings successfully updated!")).toBeVisible();

        await switchAwayAndBack(page);

        // Fails on the current code: the user is updated with "[object Object]"
        await expect(shown(page, SECOND)).toBeVisible();
    });

    test("discards unsaved changes after switching tabs", async ({ page }) => {
        const saves = await openEmail(page);
        await toggle(page).click();

        await switchAwayAndBack(page);

        await expect(toggle(page)).toBeChecked();
        expect(saves).toHaveLength(0);
    });

    test("handles a failed save", async ({ page }) => {
        const errors: Error[] = [];
        page.on("pageerror", (e) => errors.push(e));
        await openEmail(page, { status: 500 });
        await toggle(page).click();

        await save(page);

        await expect(page.getByText("update failed. Please try again later.")).toBeVisible();
        await expect(toggle(page)).not.toBeChecked(); // the edit is not lost
        // Likely fails unless the rejected request is caught
        expect(errors).toEqual([]);
    });
});