// pages/ProductListPage.js
import { BasePage } from "./BasePage.js";

export class ProductListPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);                                            // header from BasePage
    this.items = page.getByTestId("inventory-item");
    this.itemNames = page.getByTestId("inventory-item-name");
    this.itemPrices = page.getByTestId("inventory-item-price");
  }

  /** @param {string} name */
  item(name) {
    return this.items.filter({ hasText: name });
  }

  /** @param {string} name */
  priceOf(name) {
    return this.item(name).getByTestId("inventory-item-price");
  }

  /** @param {string} name */
  removeButton(name) {
    return this.item(name).getByRole("button", { name: "Remove" });
  }
}