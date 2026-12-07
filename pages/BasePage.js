// tests/pages/BasePage.js
import { SideMenu } from "./components/SideMenu.js";
export class BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.title = page.getByTestId("title");
    this.cartLink = page.getByTestId("shopping-cart-link");
    this.cartBadge = page.getByTestId("shopping-cart-badge");
    this.menu = new SideMenu(page);
  }

  async openCart() {
    await this.cartLink.click();
  }
  /** @param {string} testid */
  socialLink(testid) {
    return this.page.getByTestId(testid);
  }
}
