// @ts-check
import { test, expect } from "@playwright/test";
import { getProduct, PRODUCTS } from "../data/products.js";
import { LoginPage } from "../pages/LoginPage.js";
import { InventoryPage } from "../pages/InventoryPage.js";
import { ProductPage } from "../pages/ProductPage.js";

test.describe("Products test", () => {
  /** @type {InventoryPage} */
  let inventoryPage;
  /** @type {ProductPage} */
  let productPage;

  test.beforeEach(async ({ page }) => {
    await new LoginPage(page).loginAs();
    inventoryPage = new InventoryPage(page);
    productPage = new ProductPage(page);
  });

  test("PR-01 - All products shown", async () => {
    await expect(inventoryPage.items).toHaveCount(PRODUCTS.length);
  });

  test("PR-02- Names and prices", async () => {
    await expect(inventoryPage.items).toHaveCount(PRODUCTS.length);
    await expect(inventoryPage.itemNames).toHaveText(
      PRODUCTS.map((p) => p.name),
    );
    await expect(inventoryPage.itemPrices).toHaveText(
      PRODUCTS.map((p) => `$${p.price}`),
    );
  });

  test("PR-03 Product detail page", async ({ page }) => {
    const product = getProduct("Sauce Labs Backpack");
    await inventoryPage.openProduct(product.name);
    await expect(productPage.name).toHaveText(product.name);
    await expect(productPage.price).toHaveText(`$${product.price}`);
  });

  test("PR-04 - Back to products", async ({ page }) => {
    const product = getProduct("Sauce Labs Backpack");
    await inventoryPage.openProduct(product.name);

    await expect(productPage.name).toHaveText(product.name);

    await productPage.backToProducts();
    await expect(page).toHaveURL(inventoryPage.url);
    await expect(inventoryPage.title).toHaveText("Products");
  });

  test("PR-05 - Add to cart from list", async () => {
    const product = getProduct("Sauce Labs Backpack");
    await inventoryPage.addToCart(product.name);
    await expect(inventoryPage.removeButton(product.name)).toBeVisible();
    await expect(inventoryPage.cartBadge).toHaveText("1");
  });

  test("PR-06 - Add to cart from product page", async () => {
    const product = getProduct("Sauce Labs Backpack");
    await inventoryPage.openProduct(product.name);

    await expect(productPage.name).toHaveText(product.name);

    await productPage.addToCart();
    await expect(productPage.removeCartButton).toBeVisible();
    await expect(productPage.cartBadge).toHaveText("1");
    await productPage.backToProducts();
    await expect(inventoryPage.page).toHaveURL(inventoryPage.url);
    await expect(inventoryPage.removeButton(product.name)).toBeVisible();
  });
});
