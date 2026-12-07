import { ProductListPage } from "./ProductListPage";

export class CheckoutInfoPage extends ProductListPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.cancelButton = page.getByRole("button", { name: "Cancel" });
    this.continueButton = page.getByRole("button", { name: "Continue" });
    this.firstName = page.getByTestId("firstName");
    this.lastName = page.getByTestId("lastName");
    this.postalCode = page.getByTestId("postalCode");
    this.errorMsg = page.getByRole("alert");
    this.url = /checkout-step-one\.html/;
  }

  async fillUserInfo(first = "Zorry", last = "Smith", zip = "12345") {
    await this.firstName.fill(first);
    await this.lastName.fill(last);
    await this.postalCode.fill(zip);
  }

  async cancel() {
    this.cancelButton.click();
  }
  async continueToOverview() {
    this.continueButton.click();
  }

  error() {
    return this.errorMsg;
  }
}
