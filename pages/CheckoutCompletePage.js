import { BasePage } from "./BasePage";

export class CheckoutCompletePage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.backHomeButton = page.getByRole("button", { name: "Back Home" });
    this.url = /checkout-complete\.html/;
    this.completeMsg = page.getByTestId('complete-header');
  }

  async goBackHome() {
    this.backHomeButton.click();
  }
}
