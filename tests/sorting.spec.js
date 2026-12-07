// @ts-check
import { test, expect } from "@playwright/test";
import { PRODUCTS } from "../data/products.js";
import { InventoryPage } from "../pages/InventoryPage.js";
import { LoginPage } from "../pages/LoginPage.js";

test.describe("sorting test", () => {
  /** @type {InventoryPage} */
  let inventoryPage;

  test.beforeEach(async ({ page }) => {
    await new LoginPage(page).loginAs();
    inventoryPage = new InventoryPage(page);
  });

  test("SO-01 Name A to Z is the default", async () => {
    await expect(inventoryPage.sortDropdown).toHaveValue("az");
    await expect(inventoryPage.itemNames).toHaveCount(PRODUCTS.length);
    const actual = await inventoryPage.itemNames.allTextContents();
    const expected = [...actual].sort((a, b) => a.localeCompare(b));
    expect(actual).toEqual(expected);
    expect(actual[0]).toBe("Sauce Labs Backpack");
  });

  test("SO-02 Name Z to A", async () => {
    await inventoryPage.sortBy("Name (Z to A)");
    await expect(inventoryPage.sortDropdown).toHaveValue("za");
    await expect(inventoryPage.itemNames).toHaveText(
      PRODUCTS.map((p) => p.name).reverse(),
    );
  });

  test("SO-03 Price low to high", async () => {
    await inventoryPage.sortBy("Price (low to high)");
    await expect(inventoryPage.sortDropdown).toHaveValue("lohi");
    const cheapest = Math.min(...PRODUCTS.map((p)=>p.price));
    await expect(inventoryPage.itemPrices.first()).toHaveText(`$${cheapest}`);
    const pricesValues = await inventoryPage.getPrices();
    expect(pricesValues).toEqual([...pricesValues].sort((a, b) => a - b));
  });

  test("SO-04 Price high to low", async () => {
    await inventoryPage.sortBy("Price (high to low)");
    await expect(inventoryPage.sortDropdown).toHaveValue("hilo");
    const mostexpensive = Math.max(...PRODUCTS.map((p)=>p.price));
    await expect(inventoryPage.itemPrices.first()).toHaveText(`$${mostexpensive}`);
    const pricesValues = await inventoryPage.getPrices();
    expect(pricesValues).toEqual([...pricesValues].sort((a, b) => b - a));
  });
});
