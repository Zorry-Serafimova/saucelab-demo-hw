// @ts-check
import { test, expect } from "@playwright/test";
import { getProduct } from "../data/products.js";
import { LoginPage } from "../pages/LoginPage.js";
import { CheckoutInfoPage } from "../pages/CheckoutInfoPage.js";
import { InventoryPage } from "../pages/InventoryPage.js";
import { CartPage } from "../pages/CartPage.js";
import { CHECKOUT_ERRORS, ORDER_COMPLETE_MESSAGE } from "../data/messages.js";
import { CheckoutOverviewPage } from "../pages/CheckoutOverviewPage.js";
import { CheckoutCompletePage } from "../pages/CheckoutCompletePage.js";
import { info } from "node:console";

test.describe("Checkout Tests", () => {
  /** @type {CheckoutInfoPage} */
  let infoPage;
  /** @type {InventoryPage} */
  let inventoryPage;
  /** @type {CartPage} */
  let cartPage;
  /** @type {CheckoutOverviewPage} */
  let overviewPage;
  /**@type {CheckoutCompletePage} */
  let completePage;

  test.beforeEach(async ({ page }) => {
    await new LoginPage(page).loginAs();
    infoPage = new CheckoutInfoPage(page);
    inventoryPage = new InventoryPage(page);
    cartPage = new CartPage(page);
    overviewPage = new CheckoutOverviewPage(page);
    completePage = new CheckoutCompletePage(page);
  });

  /** @param {...string} names */
  async function goToCheckout(...names) {
    const list = names.length ? names : ["Sauce Labs Backpack"];
    await inventoryPage.addToCart(...list);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await expect(infoPage.page).toHaveURL(infoPage.url);
    return list.map((name) => getProduct(name));
  }

  /** @param {...string} names */
  async function placeOrder(...names) {
    const products = await goToCheckout(...names);
    await infoPage.fillUserInfo();
    await infoPage.continueToOverview();
    await overviewPage.finish();
    await expect(completePage.page).toHaveURL(completePage.url);
    return products;
  }

  test("CO-01 Go to checkout", async ({ page }) => {
    const product = getProduct("Sauce Labs Backpack");
    await inventoryPage.addToCart(product.name);
    await inventoryPage.openCart();
    await expect(page).toHaveURL(cartPage.url);
    await expect(cartPage.items).toHaveCount(1);
    await cartPage.checkout();
    await expect(infoPage.page).toHaveURL(infoPage.url);
    await expect(infoPage.title).toHaveText("Checkout: Your Information");
  });

  test("CO-02 First name required", async () => {
    //click Continue with all fields empty
    await goToCheckout();
    await infoPage.continueToOverview();
    await expect(infoPage.errorMsg).toHaveText(
      CHECKOUT_ERRORS.firstNameRequired,
    );
    await expect(infoPage.page).toHaveURL(infoPage.url);
  });

  test("CO-03 Last name required", async () => {
    await goToCheckout();
    await infoPage.firstName.fill("Zorry");
    await infoPage.continueToOverview();
    await expect(infoPage.errorMsg).toHaveText(
      CHECKOUT_ERRORS.lastNameRequired,
    );
    await expect(infoPage.page).toHaveURL(infoPage.url);
  });

  test("CO-04 Postal code required", async () => {
    await goToCheckout();
    await infoPage.firstName.fill("Zorry");
    await infoPage.lastName.fill("Smith");
    await infoPage.continueToOverview();
    await expect(infoPage.errorMsg).toHaveText(
      CHECKOUT_ERRORS.postalCodeRequired,
    );
    await expect(infoPage.page).toHaveURL(infoPage.url);
  });

  test("CO-05 Overview Page", async ({ page }) => {
    const products = await goToCheckout();
    await infoPage.fillUserInfo();
    await infoPage.continueToOverview();
    await expect(overviewPage.title).toHaveText("Checkout: Overview");
    await expect(overviewPage.page).toHaveURL(overviewPage.url);
    await expect(overviewPage.items).toHaveCount(products.length);

    for (const product of products) {
      await expect(overviewPage.item(product.name)).toBeVisible();
      await expect(overviewPage.priceOf(product.name)).toHaveText(
        `$${product.price}`,
      );
    }
  });

  test("CO-06 Totals add up", async ({ page }) => {
    const products = await goToCheckout(
      "Sauce Labs Backpack",
      "Sauce Labs Bike Light",
    );
    const expectedItemTotal = products.reduce((sum, p) => sum + p.price, 0);
    await infoPage.fillUserInfo();
    await infoPage.continueToOverview();
    await expect(overviewPage.page).toHaveURL(overviewPage.url);
    await expect(overviewPage.items).toHaveCount(products.length);
    expect(await overviewPage.getItemTotal()).toBeCloseTo(expectedItemTotal, 2);
    const tax = await overviewPage.getTax();
    expect(tax).toBeGreaterThan(0); // fails clearly if the tax couldn't be read
    expect(await overviewPage.getTotal()).toBeCloseTo(
      expectedItemTotal + tax,
      2,
    );
  });

  test("CO-07 Finish the order", async () => {
    await placeOrder();
    await expect(completePage.title).toHaveText("Checkout: Complete!");
    await expect(completePage.completeMsg).toHaveText(ORDER_COMPLETE_MESSAGE);
    await expect(completePage.cartBadge).toBeHidden();
  });

  test("CO-08 Back home", async () => {
    const products = await placeOrder(
      "Sauce Labs Backpack",
      "Sauce Labs Bike Light",
    );
    await expect(completePage.title).toHaveText("Checkout: Complete!");
    await completePage.goBackHome();
    await expect(inventoryPage.page).toHaveURL(inventoryPage.url);
    await expect(inventoryPage.title).toHaveText("Products");
    for (const product of products) {
      await expect(inventoryPage.addToCartButton(product.name)).toBeVisible();
    }
    await expect(inventoryPage.cartBadge).toHaveCount(0);
  });

  test("CO-09a Cancel at shopping cart", async () => {
    await goToCheckout();
    //Step1 - Cancel goes back to Cart
    await infoPage.cancel();
    await expect(cartPage.page).toHaveURL(cartPage.url);
    await expect(cartPage.title).toHaveText("Your Cart");
    await expect(cartPage.cartBadge).toHaveText("1");
  });
  test("CO-09b - Cancel at Overview page", async () => {
    //Step2 - Cancel goes back to Products
    await goToCheckout();
    await infoPage.fillUserInfo();
    await infoPage.continueToOverview();
    await expect(overviewPage.page).toHaveURL(overviewPage.url);
    await overviewPage.cancel();
    await expect(inventoryPage.page).toHaveURL(inventoryPage.url);
    await expect(inventoryPage.title).toHaveText("Products");
    await expect(inventoryPage.cartBadge).toHaveText("1");
  });

  test("CO-10 Full journey - E2E", async ({ page }) => {
    //Start at Inventory page
    await expect(inventoryPage.page).toHaveURL(inventoryPage.url);
    await expect(inventoryPage.title).toHaveText("Products");
    //Sort Items
    await inventoryPage.sortBy("Price (low to high)");
    const itemNames = inventoryPage.itemNames;
    await expect(itemNames.first()).toHaveText("Sauce Labs Onesie"); // the cheapest is now first
    const firstTwo = (await itemNames.allTextContents()).slice(0, 2);
    await inventoryPage.addToCart(...firstTwo);
    await inventoryPage.openCart();
    //Cart Page
    await expect(cartPage.page).toHaveURL(cartPage.url);
    await expect(cartPage.title).toHaveText("Your Cart");
    await cartPage.checkout();
    //InfoPage
    await expect(infoPage.page).toHaveURL(infoPage.url);
    await expect(infoPage.title).toHaveText("Checkout: Your Information");
    await infoPage.fillUserInfo();
    await infoPage.continueToOverview();

    await expect(overviewPage.page).toHaveURL(overviewPage.url);
    await expect(overviewPage.title).toHaveText("Checkout: Overview");
    for (const name of firstTwo) {
      await expect(overviewPage.item(name)).toBeVisible();
    }
    await expect(overviewPage.subtotalLabel).toHaveText("Item total: $17.98"); // 7.99 + 9.99
    await overviewPage.finish();
    await expect(completePage.page).toHaveURL(completePage.url);
    await expect(completePage.title).toHaveText("Checkout: Complete!");

    await completePage.menu.logout();
    await expect(page).toHaveURL(/saucedemo\.com\/$/); // or loginPage.url, if you create a LoginPage here
    await expect(page.getByTestId("login-button")).toBeVisible();
  });
});
