// @ts-check
import { ProductListPage } from "./ProductListPage.js";

export class CartPage extends ProductListPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.continueShoppingButton = page.getByRole('button',{name:'Continue Shopping'});
    this.checkoutButton = page.getByRole('button', {name:'Checkout'});
    this.url = /cart\.html/;
  }

  async checkout(){
    await this.checkoutButton.click();
  }

  async continueShopping(){
    await this.continueShoppingButton.click();
  }
  /**@param {string} name */
  quantityof(name){
    return this.item(name).getByTestId('item-quantity');
  }
/**@param {string} name */
  async remove(name){
    await this.removeButton(name).click()
  }

}
