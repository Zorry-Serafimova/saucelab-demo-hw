// @ts-check
import { test, expect } from "@playwright/test";
import { getProduct } from "../data/products.js";
import { LoginPage } from "../pages/LoginPage.js";
import { CartPage } from "../pages/CartPage.js";
import { InventoryPage } from "../pages/InventoryPage.js";

test.describe("Shopping Card Tests", () => {
  /** @type {CartPage} */
  let cartPage;
  /** @type {InventoryPage} */
  let inventoryPage;

  test.beforeEach(async ({ page }) => {
    await new LoginPage(page).loginAs();
    cartPage = new CartPage(page);
    inventoryPage = new InventoryPage(page);
  });

  test("CA-01 Cart shows added items", async ({ page }) => {
    const products = [
      getProduct("Sauce Labs Backpack"),
      getProduct("Sauce Labs Bike Light"),
    ];
    await inventoryPage.addToCart(...products.map((p) => p.name));
    await inventoryPage.openCart();
    await expect(page).toHaveURL(cartPage.url);
    await expect(cartPage.title).toHaveText("Your Cart");
    await expect(cartPage.items).toHaveCount(products.length);
    //check each items price
    for (const product of products) {
      await expect(cartPage.priceOf(product.name)).toHaveText(
        `$${product.price}`,
      );
      await expect(cartPage.quantityof(product.name)).toHaveText("1");
    }
    await expect(cartPage.cartBadge).toHaveText(String(products.length));
  });

  test("CA-02 Remove from cart", async () => {
    const products = [
      getProduct("Sauce Labs Backpack"),
      getProduct("Sauce Labs Bike Light"),
    ];
    const [backpack, bikeLight] = products;

    await inventoryPage.addToCart(...products.map((p) => p.name));
    await inventoryPage.openCart();
    await expect(cartPage.items).toHaveCount(products.length);

    await cartPage.remove(bikeLight.name);

    await expect(cartPage.items).toHaveCount(products.length - 1);
    await expect(cartPage.item(backpack.name)).toBeVisible();
    await expect(cartPage.item(bikeLight.name)).toHaveCount(0);
    await expect(cartPage.cartBadge).toHaveText("1");
  });

  test("CA-03 Empty cart no badge", async () => {
    const product = getProduct("Sauce Labs Bolt T-Shirt");

    await expect(inventoryPage.cartBadge).toHaveCount(0);

    await inventoryPage.addToCart(product.name);
    await expect(inventoryPage.cartBadge).toHaveText("1");

    await inventoryPage.openCart();
    await cartPage.remove(product.name);

    await expect(cartPage.cartBadge).toHaveCount(0);
    await expect(cartPage.item(product.name)).toHaveCount(0);
  });

  test("CA-04 Continue shopping", async ({ page }) => {
    const products = [
      getProduct("Sauce Labs Backpack"),
      getProduct("Sauce Labs Bike Light"),
    ];
    await inventoryPage.addToCart(...products.map((p) => p.name));
    await inventoryPage.openCart();
    await expect(cartPage.items).toHaveCount(products.length);
    await cartPage.continueShopping();
    await expect(page).toHaveURL(inventoryPage.url);
    await expect(inventoryPage.title).toHaveText("Products");
    await expect(inventoryPage.cartBadge).toHaveText(String(products.length));
    for (const product of products) {
      await expect(inventoryPage.removeButton(product.name)).toBeVisible();
    }
  });

  test("CA-05 Cart survives a re-load", async ({ page }) => {
    const products = [
      getProduct("Sauce Labs Backpack"),
      getProduct("Sauce Labs Bike Light"),
    ];
    await inventoryPage.addToCart(...products.map((p) => p.name));

    await inventoryPage.openCart();
    await expect(page).toHaveURL(cartPage.url);
    await expect(cartPage.title).toHaveText("Your Cart");
    await page.reload();
    await expect(page).toHaveURL(cartPage.url);

    await expect(cartPage.cartBadge).toHaveText(String(products.length));
    await expect(cartPage.items).toHaveCount(products.length);
    for (const product of products) {
      await expect(cartPage.removeButton(product.name)).toBeVisible();
      await expect(cartPage.item(product.name)).toBeVisible();
    }
  });
});
