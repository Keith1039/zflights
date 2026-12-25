import { test, expect, type Page } from "@playwright/test";
import type {User} from "~/models/user"
// Add any other fields your User model needs (and the auth setup below)
const USER: User = {
    id: 1,
    email: "some_email",
    email_config: {subscribed: false, batch_type: "NO_BATCH"},
    threshold: 30,
    subscribed_countries: ["Japan", "Brazil"],
    relevant_airports: ["YOW", "YUL"],
};

async function openSettings(page: Page, { user = USER, status = 200 } = {}) {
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
    await page.route(/\/settings\/general\/update/, (route) => {
        saves.push(route.request().postDataJSON());
        return route.fulfill({ status, json: {}, headers: headers() });
    });

    await page.goto("/settings", { waitUntil: "domcontentloaded" });
    await expect(slider(page)).toBeVisible({ timeout: 15_000 });
    return saves;
}

const slider = (page: Page) => page.getByLabel("Deal Threshold");
const save = (page: Page) => page.getByRole("button", { name: "Save Settings" }).click();
// react-select sets each input's id from the `name` prop
const airportInput = (page: Page) => page.locator("#departureAirports");
const countryInput = (page: Page) => page.locator("#interestedCountries");

async function pick(input: ReturnType<Page["locator"]>, query: string) {
    await input.fill(query);
    await input.press("Enter");  // selects the first match
    await input.press("Escape"); // the menu stays open otherwise
}

test.describe("general settings form", () => {
    test.beforeEach(async ({ page }) => {
        // Same auth setup as your other specs

    });

    test("shows the saved settings", async ({ page }) => {
        await openSettings(page);

        await expect(slider(page)).toHaveValue("30");
        await expect(page.getByText("30%", { exact: true })).toBeVisible();
        await expect(page.getByText("2/3")).toBeVisible();
        for (const country of USER.subscribed_countries) {
            await expect(page.getByText(country)).toBeVisible();
        }
    });

    test("saves the edited settings", async ({ page }) => {
        const saves = await openSettings(page);

        await slider(page).fill("70");
        await expect(page.getByText("70%", { exact: true })).toBeVisible();
        await pick(airportInput(page), "YYZ");
        await save(page);

        await expect(page.getByText("settings successfully updated!")).toBeVisible();
        expect(saves).toEqual([{
            threshold: 70,
            subscribed_countries: USER.subscribed_countries,
            relevant_airports: ["YOW", "YUL", "YYZ"],
        }]);
    });

    test("saves an added country", async ({ page }) => {
        const saves = await openSettings(page);

        await pick(countryInput(page), "Canada");
        await save(page);

        await expect.poll(() => saves[0]?.subscribed_countries).toEqual(["Japan", "Brazil", "Canada"]);
    });

    test("can remove an airport", async ({ page }) => {
        const saves = await openSettings(page);

        await airportInput(page).press("Backspace"); // removes the last one
        await expect(page.getByText("1/3")).toBeVisible();
        await save(page);

        await expect.poll(() => saves[0]?.relevant_airports).toEqual(["YOW"]);
    });

    test("does not allow a fourth airport", async ({ page }) => {
        const saves = await openSettings(page, {
            user: { ...USER, relevant_airports: ["YOW", "YUL", "YYZ"] },
        });

        await pick(airportInput(page), "YVR");
        await expect(page.getByText("3/3")).toBeVisible();
        await save(page);

        await expect.poll(() => saves[0]?.relevant_airports).toEqual(["YOW", "YUL", "YYZ"]);
    });

    test("keeps saved values after switching tabs", async ({ page }) => {
        await openSettings(page);
        await slider(page).fill("70");
        await save(page);
        await expect(page.getByText("settings successfully updated!")).toBeVisible();

        await page.getByRole("button", { name: /^Email/ }).click();
        await page.getByRole("button", { name: /^General/ }).click();

        await expect(slider(page)).toHaveValue("70");
    });

    test("discards unsaved changes after switching tabs", async ({ page }) => {
        const saves = await openSettings(page);
        await slider(page).fill("70");

        await page.getByRole("button", { name: /^Email/ }).click();
        await page.getByRole("button", { name: /^General/ }).click();

        await expect(slider(page)).toHaveValue("30");
        expect(saves).toHaveLength(0);
    });

    test("handles a failed save", async ({ page }) => {
        const errors: Error[] = [];
        page.on("pageerror", (e) => errors.push(e));
        await openSettings(page, { status: 500 });
        await slider(page).fill("70");

        await save(page);

        await expect(page.getByText("update failed. Please try again later.")).toBeVisible();
        await expect(slider(page)).toHaveValue("70"); // the edit is not lost
        // Likely fails on the current code: the rejected request is never caught
        expect(errors).toEqual([]);
    });
});