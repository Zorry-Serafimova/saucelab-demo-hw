# Sauce Demo – Playwright Test Automation
 
End-to-end UI tests for [Swag Labs (saucedemo.com)](https://www.saucedemo.com/), a demo e-commerce site, written with **Playwright** and **JavaScript** using the **Page Object Model**.
 
The suite covers the full shopping journey (login, browsing and sorting products, the cart, checkout and the side menu) and runs in **Chromium, Firefox and WebKit**.
 
---
 
## What's tested
 
| Area | IDs | Tests | What's covered |
|---|---|---|---|
| Login | LG-01 – LG-08 | `login.spec.js` | valid login, locked-out user, wrong/empty credentials, closing the error, protected pages, every working user (one test per user) |
| Products | PR-01 – PR-06 | `products.spec.js` | product list, names and prices, detail page, back navigation, add to cart from the list and from the detail page |
| Sorting | SO-01 – SO-04 | `sorting.spec.js` | name A–Z / Z–A, price low–high / high–low (the order is checked, not just the first item) |
| Cart | CA-01 – CA-05 | `cart.spec.js` | items and prices in the cart, removing items, empty-cart badge, continue shopping, cart survives a reload |
| Checkout | CO-01 – CO-10 | `checkout.spec.js` | required fields, overview, **totals add up** (item total + tax = total), finishing an order, cancelling at each step, full end-to-end journey |
| Menu & footer | MN-01 – MN-06 | `menu.spec.js` | logout, staying logged out, reset app state, All Items, About link, social links opening in a new tab |
| Problem users | PU-01 – PU-03 | `problem-users.spec.js` | the site's deliberate bugs, marked with `test.fail()`, and the slow `performance_glitch_user` |
 
Each test name starts with its ID from the test plan (e.g. `CO-06 Totals add up`), so the HTML report lines up with the plan.
 
---
 
## Project structure
 
```
├── data/                      # test data and expected results
│   ├── users.js               # usernames, password, users that can log in
│   ├── products.js            # the 6 products and prices, getProduct(name)
│   └── messages.js            # expected error and confirmation messages
├── pages/                     # Page Object Model
│   ├── BasePage.js            # shared by every page after login: title, cart link/badge, menu
│   ├── ProductListPage.js     # shared by pages that list products: rows, names, prices
│   ├── LoginPage.js
│   ├── InventoryPage.js       # extends ProductListPage: sorting, add to cart, open product
│   ├── ProductPage.js         # single product detail
│   ├── CartPage.js            # extends ProductListPage
│   ├── CheckoutInfoPage.js
│   ├── CheckoutOverviewPage.js  # extends ProductListPage: item total, tax, total
│   ├── CheckoutCompletePage.js
│   └── components/
│       └── SideMenu.js        # the ☰ menu, used inside BasePage
├── tests/                     # spec files only
│   ├── login.spec.js
│   ├── products.spec.js
│   ├── sorting.spec.js
│   ├── cart.spec.js
│   ├── checkout.spec.js
│   ├── menu.spec.js
│   └── problem-users.spec.js
└── playwright.config.js
```
 
### Design
 
- **Page objects:** one class per page. Locators are created in the constructor, and user actions are methods (`login()`, `addToCart()`, `sortBy()`).
- **Inheritance:** `BasePage` → `ProductListPage` → `InventoryPage` / `CartPage` / `CheckoutOverviewPage`, so shared parts are written once.
- **Composition:** the side menu is a component (`page.menu.logout()`), because it appears on every page.
- **Data kept apart:** expected messages, products, and users live in `data/`, not in the page objects. Tests decide what's correct, and page objects only know how to use the page.
- **Independent tests:** every test starts fresh from `beforeEach` (logged in, empty cart), so tests can run in any order and in parallel.
 
---
 
## Getting started
 
**Requirements:** [Node.js](https://nodejs.org/) (a current LTS version) and Git.
 
```bash
git clone https://github.com/Zorry-Serafimova/saucelab-demo-hw
cd SauceDemo-Homework
npm install
npx playwright install        # downloads the browsers
```
 
---
 
## Running the tests
 
```bash
npx playwright test                        # all tests, all browsers
npx playwright test --project=chromium     # one browser
npx playwright test tests/cart.spec.js     # one file
npx playwright test -g "CO-06"             # tests whose name matches
npx playwright test --ui                   # interactive UI mode
npx playwright test --headed               # watch the browser while it runs
```
 
**Reports**
 
```bash
npx playwright show-report                 # open the HTML report from the last run
```
 
**Checking for flaky tests**
 
```bash
npx playwright test --repeat-each=3
```
 
---
 
## Configuration
 
Key settings in `playwright.config.js`:
 
| Setting | Value | Why |
|---|---|---|
| `baseURL` | `https://www.saucedemo.com` | tests use short paths: `page.goto("/")` |
| `testIdAttribute` | `data-test` | the site marks elements with `data-test`, so `getByTestId()` uses it |
| `projects` | Chromium, Firefox, WebKit | cross-browser coverage |
| `retries` | `1` on CI, `0` locally | a safety net for a slow public site; flaky tests still show up in the report |
| `trace` | `on-first-retry` | a step-by-step trace of any test that needed a retry |
 
---
 
## Test users
 
All users share the password `secret_sauce` (shown publicly on the site's login page).
 
| User | Behaviour |
|---|---|
| `standard_user` | everything works, used by most tests |
| `locked_out_user` | can't log in |
| `problem_user` | built-in UI bugs (wrong images, checkout form issues) |
| `performance_glitch_user` | slow login |
| `error_user` | some actions fail |
| `visual_user` | visual differences |
 
---
 
## Known site behavior
 
Sauce Demo contains **deliberate bugs** for practicing testing. Tests for them are marked with `test.fail()`, which means "expected to fail". If the site is ever fixed, those tests turn red, so the report shows it.
 
- `problem_user` sees the same product image on every card (PU-01).
- `problem_user`'s checkout form doesn't keep the last name (PU-02).
- `performance_glitch_user` takes several seconds to log in, so PU-03 and LG-08 use longer timeouts.
- External links (social media, About) are checked by their `href` and `target`, or with a new-tab check, rather than by testing the external sites themselves.
 
---
 
## Tech stack
 
- [Playwright Test](https://playwright.dev/)
- JavaScript (ES modules), type-checked in VS Code with `// @ts-check` and JSDoc
- Page Object Model
 
