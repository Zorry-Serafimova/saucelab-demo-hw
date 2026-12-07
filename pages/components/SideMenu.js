import { expect } from "@playwright/test";

export class SideMenu {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.openMenu = page.getByRole("button", { name: "Open Menu" });
    this.logOutLink = page.getByTestId("logout-sidebar-link");
    this.loginBtn = page.getByTestId("login-button");
    this.resetAppStateLink = page.getByTestId("reset-sidebar-link");
    this.allItemsLink = page.getByTestId("inventory-sidebar-link");
    this.aboutLink = page.getByTestId("about-sidebar-link");
  }

  async open() {
    await expect(async () => {
      await this.openMenu.click();
      await expect(this.logOutLink).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 10000 });
  }

  async logout() {
    this.open();
    this.logOutLink.click();
  }

  async resetAppState() {
    this.open();
    this.resetAppStateLink.click();
  }

  async goToAllItems() {
    this.open();
    this.allItemsLink.click();
  }
}
