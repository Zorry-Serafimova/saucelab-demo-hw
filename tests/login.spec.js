// @ts-check
import { test, expect } from "@playwright/test";
import { USERS, PASSWORD, CAN_LOG_IN } from "../data/users.js";
import { LoginPage } from "../pages/LoginPage.js";
import { InventoryPage } from "../pages/InventoryPage.js";
import { LOGIN_ERRORS } from "../data/messages.js";

test.describe("Login tests", () => {
  /** @type {LoginPage} */
  let loginPage;
  /** @type {InventoryPage} */
  let inventoryPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
    inventoryPage = new InventoryPage(page);
  });

  test("LG-01. valid login", async ({ page }) => {
    await loginPage.login(USERS.standard, PASSWORD);

    await expect(page).toHaveURL(inventoryPage.url);
    await expect(page).toHaveTitle("Swag Labs");
    await expect(inventoryPage.title).toHaveText("Products");
  });

  test("LG-02.locked out user", async ({ page }) => {
    await loginPage.login(USERS.lockedOut, PASSWORD);

    await expect(page).toHaveURL(loginPage.url);
    await expect(loginPage.error).toHaveText(LOGIN_ERRORS.lockedOut);
  });

  test("LG-03. wrong password", async ({ page }) => {
    await loginPage.login(USERS.standard, "wrongPwd");

    await expect(loginPage.error).toHaveText(LOGIN_ERRORS.wrongCredentials);
    await expect(page).toHaveURL(loginPage.url);
  });

  test("LG-04. empty username", async ({ page }) => {
    await loginPage.login("", PASSWORD);

    await expect(loginPage.error).toHaveText(LOGIN_ERRORS.usernameRequired);
    await expect(page).toHaveURL(loginPage.url);
  });

  test("LG-05. empty password", async ({ page }) => {
    await loginPage.login(USERS.standard, "");

    await expect(loginPage.error).toHaveText(LOGIN_ERRORS.passwordRequired);
    await expect(page).toHaveURL(loginPage.url);
  });

  test("LG-06. close the error msg", async () => {
    await loginPage.login(USERS.standard, "wrongPwd");

    await expect(loginPage.error).toHaveText(LOGIN_ERRORS.wrongCredentials);
    await loginPage.closeError();
    await expect(loginPage.error).toBeHidden();
  });

  test("LG-07. need to login first", async ({ page }) => {
    await page.goto("/inventory.html", { waitUntil: "commit" });

    await expect(page).toHaveURL(loginPage.url);
    await expect(loginPage.error).toHaveText(LOGIN_ERRORS.mustLogIn);
  });

  //A 15-second limit only matters for the slow user; for everyone else the check passes right away
  for (const user of CAN_LOG_IN) {
    test(`LG-08. ${user} can log in`, async ({ page }) => {
      await loginPage.login(user, PASSWORD);

      await expect(page).toHaveURL(inventoryPage.url, { timeout: 15000 });
      await expect(inventoryPage.title).toHaveText("Products");
    });
  }
});
