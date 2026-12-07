// @ts-check
import { expect } from "@playwright/test";
import { BasePage } from "./BasePage.js";

export class ProductPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.name = page.getByTestId("inventory-item-name");
    this.price = page.getByTestId("inventory-item-price");
    this.addToCartButton = page.getByRole("button", { name: "Add to cart" });
    this.removeCartButton = page.getByRole("button", { name: "Remove" });
    this.backToProductsLink = page.getByTestId("back-to-products");
  }

  async addToCart() {
    await this.addToCartButton.click();
  }
  async removeFromCart() {
    await this.removeCartButton.click();
  }

  async backToProducts() {
    await this.backToProductsLink.click();
  }
}
