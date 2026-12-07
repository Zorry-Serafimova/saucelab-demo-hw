// @ts-check
import { test, expect } from "@playwright/test";
import { USERS, PASSWORD } from "../data/users.js";
import { LoginPage } from "../pages/LoginPage.js";
import { InventoryPage } from "../pages/InventoryPage.js";
import { CartPage } from "../pages/CartPage.js";

test.describe("Problem users", () => {
  /** @type {LoginPage} */
  let loginPage;
  /** @type {InventoryPage} */
  let inventoryPage;
  /** @type {CartPage} */
  let cartPage;
  test.beforeEach(async ({ page }) => {
      loginPage = new LoginPage(page);
      inventoryPage = new InventoryPage(page);
      cartPage = new CartPage(page);
    });

  test("PU-01 problem_user: every product has its own image", async ({ page }) => {
    test.fail(); // known bug: problem_user sees the same image on every card

    await loginPage.loginAs(USERS.problem);

    const images = page.getByTestId("inventory-item").locator("img");
    await expect(images).toHaveCount(6);

    const sources = [];
    for (const img of await images.all()) {
      sources.push(await img.getAttribute("src"));
    }

    const unique = new Set(sources);
    expect(unique.size).toBe(6);   // 6 different pictures expected; the bug gives 1
  });

  test("PU-02 problem_user: the last name field keeps what you type", async ({ page }) => {
    test.fail(); // known bug: the checkout form doesn't keep the last name

    await loginPage.loginAs(USERS.problem);
    await inventoryPage.addToCart();
    await inventoryPage.openCart();
    await cartPage.checkout();

    await page.getByTestId("firstName").fill("Zorry");
    await page.getByTestId("lastName").fill("Smith");

    await expect(page.getByTestId("firstName")).toHaveValue("Zorry");
    await expect(page.getByTestId("lastName")).toHaveValue("Smith");
  });

  test("PU-03 performance_glitch_user: login works, just slowly", async ({ page }) => {
    test.slow(); // triples the whole test's time limit

    await page.goto("/");
    await page.getByTestId("username").fill(USERS.performance);
    await page.getByTestId("password").fill(PASSWORD);
    await page.getByTestId("login-button").click();

    await expect(page).toHaveURL(/inventory\.html/, { timeout: 15000 });
    await expect(page.getByTestId("title")).toHaveText("Products");
  });

});