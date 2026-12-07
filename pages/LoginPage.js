import { expect } from "@playwright/test";
import { USERS, PASSWORD } from "../data/users.js";

export class LoginPage {
  /** @param {import('playwright/test').Page} page*/
  constructor(page) {
    this.page = page;
    this.userName = page.getByTestId("username");
    this.password = page.getByTestId("password");
    this.loginBtn = page.getByTestId("login-button");
    this.error = page.getByTestId("error");
    this.url = /saucedemo\.com\/$/;
    this.closeErrorButton = page.getByTestId("error-button");
  }

  async goto() {
    await this.page.goto("/");
  }

  /**Fills form and clicks login, does not check results*/
  async login(user, pass) {
    if (user) await this.userName.fill(user);
    if (pass) await this.password.fill(pass);
    await this.loginBtn.click();
  }

  /**Logs in and checks it worked, for tests that just need to be logged in */
  async loginAs(user = USERS.standard) {
    await this.goto();
    this.login(user, PASSWORD);
    await expect(this.page).toHaveURL(/inventory\.html/);
    await expect(this.page.getByTestId("inventory-item").first()).toBeVisible(); // ← new: products have loaded
  }

  closeError() {
    this.closeErrorButton.click();
  }
}
