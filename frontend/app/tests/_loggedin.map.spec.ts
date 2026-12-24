import { test, expect, type Page } from "@playwright/test";
import type { Deal } from "../models/Deal";

const makeDeal = (id: number, name: string, country: string, latlng: number[]): Deal => ({
    id, name, country, latlng,
    thumbnail: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
    outbound_date: "2027-03-01",
    return_date: "2027-03-08",
    price: 500,
    stops: 1,
    flight_duration: 600,
    discount_percentage: 20,
    flight_link: "https://example.com/flight",
    departure_airport_code: "YOW",
    arrival_airport_code: "XXX",
});

// The mocked logged-in user must have relevant_airports: ["YOW"]
const OTHER_AIRPORT = "YYZ";

async function openPopup(page: Page, deals: Deal[]) {
    await mockApi(page, deals);
    await page.goto("/map");
    await page.locator(".leaflet-marker-icon").click();
    return page.locator(".leaflet-popup-content");
}

// Add data-testid="airport-warning" to the root element of AirportWarning
const warning = (page: Page) => page.getByTestId("airport-warning");

const vancouver = makeDeal(1, "Vancouver", "Canada", [49.28, -123.12]);
const fromElsewhere = { ...vancouver, departure_airport_code: OTHER_AIRPORT };

// Two deals share a city, to exercise the grouping
const DEALS = [
    makeDeal(1, "Vancouver", "Canada", [49.28, -123.12]),
    makeDeal(2, "Vancouver", "Canada", [49.28, -123.12]),
    makeDeal(3, "Sao Paulo", "Brazil", [-23.55, -46.63]),
];

async function mockApi(page: Page, deals: Deal[], gate: Promise<void> = Promise.resolve()) {
    const requests: string[] = [];
    await page.route("https://tiles.stadiamaps.com/**", (route) => route.abort());
    await page.route(/\/deals(\?|$)/, async (route) => {
        if (!["xhr", "fetch"].includes(route.request().resourceType())) return route.fallback();
        requests.push(route.request().url());
        await gate;
        await route.fulfill({
            json: { deals },
            headers: {
                "access-control-allow-origin": new URL(page.url()).origin,
                "access-control-allow-credentials": "true",
            },
        });
    });
    return requests;
}

test.describe("map page", () => {
    test.beforeEach(async ({ page }) => {
        // Same auth setup as the deals spec. This page also reads `user` from useAuth().
    });

    test("shows the fallback while the client loader runs", async ({ page }) => {
        let release!: () => void;
        const gate = new Promise<void>((resolve) => (release = resolve));
        await mockApi(page, DEALS, gate);

        await page.goto("/map");
        await expect(page.getByText("Loading...")).toBeVisible();

        release();
        await expect(page.locator(".leaflet-container")).toBeVisible();
    });

    test("fetches the deals and renders markers without errors", async ({ page }) => {
        const errors: Error[] = [];
        page.on("pageerror", (e) => errors.push(e));
        const requests = await mockApi(page, DEALS);

        await page.goto("/map");

        await expect(page.locator(".leaflet-marker-icon").first()).toBeVisible();
        expect(requests).toHaveLength(1);
        expect(errors).toEqual([]);
    });

    test("renders an empty map when there are no deals", async ({ page }) => {
        const requests = await mockApi(page, []);
        await page.goto("/map");

        await expect(page.locator(".leaflet-container")).toBeVisible();
        await expect(page.locator(".leaflet-marker-icon")).toHaveCount(0);
        expect(requests).toHaveLength(1);
    });

    test("groups deals from the same city into one popup", async ({ page }) => {
        const popup = await openPopup(page, [vancouver, { ...vancouver, id: 2, price: 650 }]);

        await expect(popup.getByRole("link")).toHaveCount(2);
    });

    test("clusters nearby cities in the same country", async ({ page }) => {
        await mockApi(page, [
            makeDeal(1, "Ottawa", "Canada", [45.42, -75.69]),
            makeDeal(2, "Montreal", "Canada", [45.5, -73.57]),
        ]);
        await page.goto("/map");

        await expect(page.locator(".marker-cluster")).toHaveText("2");
        await page.locator(".marker-cluster").click();
        await expect(page.locator(".marker-cluster")).toHaveCount(0);
        await expect(page.locator(".leaflet-marker-icon")).toHaveCount(2);
    });

    test("opens the flight link for a deal from the user's airport", async ({ page, context }) => {
        await context.route("https://example.com/**", (route) => route.fulfill({ body: "flight" }));
        const popup = await openPopup(page, [vancouver]);

        const newTab = page.waitForEvent("popup");
        await popup.getByText("View deal").click();
        await expect(await newTab).toHaveURL(vancouver.flight_link);
        await expect(warning(page)).toHaveCount(0);
    });

    test("warns about a deal from another airport", async ({ page, context }) => {
        const popup = await openPopup(page, [fromElsewhere]);

        await popup.getByText("View deal").click();
        await expect(warning(page)).toBeVisible();
        expect(context.pages()).toHaveLength(1);
    });

    test("bookmark button removes the bookmark without opening the warning", async ({ page }) => {
        // Accept whatever write request your bookmark helper sends
        await page.route("**/*", (route) => {
            const request = route.request();
            if (request.method() === "GET") return route.fallback();
            return route.fulfill({
                json: {},
                headers: {
                    "access-control-allow-origin": new URL(page.url()).origin,
                    "access-control-allow-credentials": "true",
                },
            });
        });
        const popup = await openPopup(page, [fromElsewhere]);
        const button = popup.getByRole("button", { name: "Bookmark destination" });

        await button.click();

        await expect(button.locator("svg")).toHaveAttribute("fill", "none");
        // Fails on the current code: the click also reaches the card's link
        await expect(warning(page)).toHaveCount(0);
    });

    test("removes an unbookmarked deal after a refresh", async ({ page }) => {
        const saved = [vancouver, { ...vancouver, id: 2, price: 650 }];
        await page.route("**/*", (route) => {
            if (route.request().method() === "GET") return route.fallback();
            saved.shift(); // the server forgets the first deal
            return route.fulfill({
                json: {},
                headers: {
                    "access-control-allow-origin": new URL(page.url()).origin,
                    "access-control-allow-credentials": "true",
                },
            });
        });
        const popup = await openPopup(page, saved);
        await expect(popup.getByRole("link")).toHaveCount(2);

        const button = popup.getByRole("button", { name: "Bookmark destination" }).first();
        await button.click();

        // The card stays until a refresh. The empty icon shows the request finished.
        await expect(button.locator("svg")).toHaveAttribute("fill", "none");
        await expect(popup.getByRole("link")).toHaveCount(2);

        await page.reload();
        await page.locator(".leaflet-marker-icon").click();
        await expect(popup.getByRole("link")).toHaveCount(1);
        await expect(popup.getByText("$650", { exact: true })).toBeVisible();
    });
});