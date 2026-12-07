import { ProductListPage } from "./ProductListPage";

export class CheckoutOverviewPage extends ProductListPage {
  /** @param {import('@playwright/test').Page} page */

  constructor(page) {
    super(page);
    this.url = /checkout-step-two\.html/;
    this.finishBtn = page.getByRole("button", { name: "Finish" });
    this.cancelButton = page.getByRole("button", { name: "Cancel" });
    this.subtotalLabel = page.getByTestId("subtotal-label");
    this.taxLabel = page.getByTestId("tax-label");
    this.totaLabel = page.getByTestId("total-label");
  }

  async finish() {
    this.finishBtn.click();
  }

  async cancel() {
    this.cancelButton.click();
  }

  async getTax() {
    return this.#readAmount(this.taxLabel);
  }

  async getItemTotal() {
    return this.#readAmount(this.subtotalLabel);
  }
  async getTotal() {
    return this.#readAmount(this.totaLabel);
  }
  /** @param {import('@playwright/test').Locator} label */
  async #readAmount(label) {
    const text = (await label.textContent()) ?? "";
    return Number(text.replace(/[^0-9.]/g, ""));
  }
}
