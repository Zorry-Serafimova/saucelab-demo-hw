const PRODUCTS = [
  { name: "Sauce Labs Backpack", price: 29.99 },
  { name: "Sauce Labs Bike Light", price: 9.99 },
  { name: "Sauce Labs Bolt T-Shirt", price: 15.99 },
  { name: "Sauce Labs Fleece Jacket", price: 49.99 },
  { name: "Sauce Labs Onesie", price: 7.99 },
  { name: "Test.allTheThings() T-Shirt (Red)", price: 15.99 },
];
/** @param {string} name */
function getProduct(name) {
  const product = PRODUCTS.find((p) => p.name === name);
  if (!product) throw new Error(`${name} is not in PRODUCTS`);
  return product;
}

export { PRODUCTS, getProduct };
