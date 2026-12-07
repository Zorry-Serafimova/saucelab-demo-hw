// @ts-check
import { test, expect } from "@playwright/test";
import { getProduct } from "../data/products.js";
import { LOGIN_ERRORS } from "../data/messages.js";
import { LoginPage } from "../pages/LoginPage.js";
import { InventoryPage } from "../pages/InventoryPage.js";
import { CartPage } from "../pages/CartPage.js";

test.describe("Menu Tests", () => {
  /** @type {LoginPage} */
  let loginPage;
  /** @type {InventoryPage} */
  let inventoryPage;
  /** @type {CartPage} */
  let cartPage;

  const SOCIAL = [
    { testId: "social-facebook", url: /facebook\.com/ },
    { testId: "social-linkedin", url: /linkedin\.com/ },
    { testId: "social-x", url: /x\.com|twitter\.com/ },
  ];

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
    cartPage = new CartPage(page);
    await loginPage.loginAs();
  });

  test("MN-01 Log out", async () => {
    await inventoryPage.menu.logout();
    await expect(loginPage.page).toHaveURL(loginPage.url);
    await expect(loginPage.loginBtn).toBeVisible();
  });

  test("MN-02 Logged out stays out", async ({ page }) => {
    await inventoryPage.menu.logout();
    await expect(loginPage.page).toHaveURL(loginPage.url)
    await expect(loginPage.loginBtn).toBeVisible();

    await page.goto("/inventory.html",{waitUntil:"commit"});
    await expect(loginPage.page).toHaveURL(loginPage.url);
    await expect(loginPage.error).toHaveText(LOGIN_ERRORS.mustLogIn);
  });

  test("MN-03 Reset app state", async () => {
    const products = [
      getProduct("Sauce Labs Backpack"),
      getProduct("Sauce Labs Bike Light"),
    ];
    await inventoryPage.addToCart(...products.map((p) => p.name));
    await expect(inventoryPage.cartBadge).toHaveText(String(products.length));
    await inventoryPage.menu.resetAppState();
    await expect(inventoryPage.cartBadge).toHaveCount(0);
    await inventoryPage.openCart();
    await expect(cartPage.items).toHaveCount(0);
  });

  test("MN-04 All Items", async () => {
    await inventoryPage.openCart();
    await expect(cartPage.page).toHaveURL(cartPage.url);
    await cartPage.menu.goToAllItems();
    await expect(inventoryPage.page).toHaveURL(inventoryPage.url);
    await expect(inventoryPage.title).toHaveText("Products");
  });

  test("MN-05 About link", async ({ page }) => {
    await expect(inventoryPage.page).toHaveURL(inventoryPage.url);
    await inventoryPage.menu.open();
    await expect(inventoryPage.menu.aboutLink).toBeVisible();
    await expect(inventoryPage.menu.aboutLink).toHaveAttribute(
      "href",
      /saucelabs\.com/,
    );
  });

  for (const link of SOCIAL) {
    test(`MN-06 ${link.testId} opens new tab`, async ({ page }) => {
      const popupPromise = page.waitForEvent("popup");
      await inventoryPage.socialLink(link.testId).click();
      const newTab = await popupPromise;
      await expect(newTab).toHaveURL(link.url);
      await newTab.close();
      await expect(inventoryPage.page).toHaveURL(inventoryPage.url);
    });
  }
});
