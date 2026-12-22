import { test, expect, type Page } from "@playwright/test";
import type { Deal } from "../models/Deal";

// ASSUMPTIONS: adjust these to match your app
const PAGE_URL = "/deals"; // relative to `use.baseURL` in playwright.config.ts
const BRAZIL = "Brazil";    // must be real keys in countryGeoMap
const CANADA = "Canada";
const dealItems = (page: Page) => page.getByTestId("deal-item"); // add data-testid in DealList
const markers = (page: Page) => page.locator(".leaflet-marker-icon");

// 25 deals. Every third one is Brazil, so page one has 4 Brazil and 6 Canada.
const DEALS: Deal[] = Array.from({ length: 25 }, (_, i) => {
    const isBrazil = i % 3 === 0;
    return {
        id: i + 1,
        name: `City ${i + 1}`,
        country: isBrazil ? BRAZIL : CANADA,
        thumbnail: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
        latlng: isBrazil ? [-14, -52] : [56, -106],
        outbound_date: "2027-03-01",
        return_date: "2027-03-08",
        price: 500 + i,
        stops: 1,
        flight_duration: 600,
        discount_percentage: 20,
        flight_link: "https://example.com/flight",
        departure_airport_code: "YOW",
        arrival_airport_code: isBrazil ? "GRU" : "YVR",
    };
});

// Markers are added in data order: Brazil first, then Canada.
// The popup text confirms that the right one was clicked.
async function clickCountry(page: Page, country: string) {
    await markers(page).nth([BRAZIL, CANADA].indexOf(country)).click();
    await expect(page.locator(".leaflet-popup-content")).toHaveText(country);
}

// Clicking the same marker again also closes its popup
async function deselectCountry(page: Page, country: string) {
    await markers(page).nth([BRAZIL, CANADA].indexOf(country)).click();
    await expect(page.locator(".leaflet-popup-content")).toHaveCount(0);
}

type Query = { limit: number; offset: number; country: string | null };

async function mockApi(page: Page, gate: Promise<void> = Promise.resolve()) {
    const queries: Query[] = [];

    // Keep the test off the real tile server
    await page.route("https://tiles.stadiamaps.com/**", (route) => route.abort());

    await page.route(/\/deals\/recommend(\?|$)/, async (route) => {
        const params = new URL(route.request().url()).searchParams;
        const query: Query = {
            limit: Number(params.get("limit")),
            offset: Number(params.get("offset")),
            country: params.get("country"),
        };
        queries.push(query);
        await gate;

        const matching = DEALS.filter((d) => !query.country || d.country === query.country);
        await route.fulfill({
            json: { deals: matching.slice(query.offset, query.offset + query.limit) },
            headers: {
                // needed if the API is on a different origin
                "access-control-allow-origin": new URL(page.url()).origin,
                "access-control-allow-credentials": "true",
            },
        });
    });

    return queries;
}

test.describe("deals page", () => {
    test.beforeEach(async ({ page }) => {
        // This route is under _loggedin. Set up auth here (or use storageState),
        // e.g. mock the "who am I" request that your layout loader makes.
    });

    test("shows the fallback while the client loader runs", async ({ page }) => {
        let release!: () => void;
        const gate = new Promise<void>((resolve) => (release = resolve));
        await mockApi(page, gate);

        await page.goto(PAGE_URL);
        await expect(page.getByText("Loading...")).toBeVisible();

        release();
        await expect(page.locator(".leaflet-container")).toBeVisible();
        await expect(page.getByText("Loading...")).toBeHidden();
    });

    test("loads the first page and shows one marker per country", async ({ page }) => {
        const queries = await mockApi(page);
        await page.goto(PAGE_URL);

        await expect(markers(page)).toHaveCount(2);
        await expect(dealItems(page)).toHaveCount(10);
        expect(queries[0]).toEqual({ limit: 10, offset: 0, country: null });
    });

    test("selecting a country requests deals after the ones already shown", async ({ page }) => {
        const queries = await mockApi(page);
        await page.goto(PAGE_URL);
        await expect(markers(page)).toHaveCount(2);

        await clickCountry(page, BRAZIL);

        // Fails on the current code: it sends offset 10 instead of 4
        await expect
            .poll(() => queries.find((q) => q.country === BRAZIL))
            .toEqual({ limit: 10, offset: 4, country: BRAZIL });
        await expect(dealItems(page)).toHaveCount(9);
    });

    test("clicking the same country again closes the list", async ({ page }) => {
        await mockApi(page);
        await page.goto(PAGE_URL);
        await expect(markers(page)).toHaveCount(2);
        await expect(dealItems(page)).toHaveCount(10); // list is open on load

        const response = page.waitForResponse((r) => r.url().includes(`country=${BRAZIL}`));
        await clickCountry(page, BRAZIL);
        await response;
        await deselectCountry(page, BRAZIL);

        // Assumes DealList removes its items when closed
        await expect(dealItems(page)).toHaveCount(0);
    });

    test("scrolling to the end loads the next page", async ({ page }) => {
        const queries = await mockApi(page);
        await page.goto(PAGE_URL);
        await expect(dealItems(page)).toHaveCount(10);

        // Assumes infinite scroll. For a button, click it here instead.
        await dealItems(page).last().scrollIntoViewIfNeeded();

        await expect.poll(() => queries[1]).toEqual({ limit: 10, offset: 10, country: null });
        await expect(dealItems(page)).toHaveCount(20);
    });

    test("scroll wheel zoom is off while a country is selected, on after deselecting", async ({ page }) => {
        await mockApi(page);
        const zooms = new Set<string>();
        page.on("request", (r) => {
            const z = r.url().match(/alidade_smooth_dark\/(\d+)\//)?.[1];
            if (z) zooms.add(z);
        });
        await page.goto(PAGE_URL);
        await expect(markers(page)).toHaveCount(2);

        const wheelOverMap = async () => {
            await page.locator(".leaflet-container").hover({ position: { x: 100, y: 200 } });
            await page.mouse.wheel(0, -500);
        };

        await clickCountry(page, BRAZIL); // select
        await wheelOverMap();
        await page.waitForTimeout(1000); // allow time for an unwanted zoom
        expect([...zooms]).toEqual(["2"]);

        await deselectCountry(page, BRAZIL); // deselect
        await wheelOverMap();
        await expect.poll(() => zooms.size).toBeGreaterThan(1);
    });
});