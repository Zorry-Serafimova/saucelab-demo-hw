// @ts-check
import { expect } from "@playwright/test";
import { ProductListPage } from "./ProductListPage.js";

export class InventoryPage extends ProductListPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.sortDropdown = page.getByTestId("product-sort-container");
    this.url = /inventory\.html/;
  }

  /** @param {string} name */
  addToCartButton(name) {
    return this.item(name).getByRole("button", { name: "Add to cart" });
  }

  /** @param {string} name */
  async openProduct(name) {
    await this.item(name).getByTestId("inventory-item-name").click();
    await expect(this.page).toHaveURL(/inventory-item\.html\?id=/);
  }

  /** @param {...string} names */
  async addToCart(...names) {
    for (const name of names) {
      await this.item(name)
        .getByRole("button", { name: "Add to cart" })
        .click();
    }
  }

  /** @param {string} label */
  async sortBy(label) {
    await this.sortDropdown.selectOption({ label });
  }

  async getPrices() {
    const priceTexts = await this.itemPrices.allTextContents();
    return priceTexts.map((t) => Number(t.replace("$", "")));
  }
}
