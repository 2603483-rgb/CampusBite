# CampusBite – Your Campus. Your Food. Your Time.

A university café pre-ordering and management website, built with **HTML, CSS and vanilla JavaScript only**. All data is saved in the browser's **LocalStorage**.

> **Frontend-only project.** There is no server and no real payment. The website works offline in the browser. Data is kept in LocalStorage, and the admin can **download student records (and orders) as CSV files** and import students back.

---

## 1. Introduction

CampusBite lets students order food from the university café **before** their break starts. They browse the menu, customize their food, check how busy the café is, choose a pickup time, and track the order until it is *Ready for Pickup*.

A separate **admin dashboard** lets the café manage orders, menu items, student deals, the Food of the Day, the student poll, and view sales reports.

## 2. Problem Statement

Breaks between lectures are short, often 10–15 minutes. Students lose a large part of that time standing in the café queue, and sometimes skip a meal or arrive late to class. The café also has no simple way to see upcoming demand.

## 3. Objectives

1. Let students pre-order and customize food so it is ready when they arrive.
2. Help students choose food that fits their **time** (Break-Time Mode) and **money** (Budget Bites).
3. Show an estimated café waiting time (Smart Queue).
4. Make ordering together easy (Group Ordering) and give students a voice (Voting).
5. Give the café admin one place to manage orders, menu, deals and reports.
6. Build all of this with only HTML, CSS and JavaScript that first-semester students can explain.

## 4. Features

### Student website
| Feature | Page |
|---|---|
| Homepage with hero, Student Deals, Food of the Day, voting, featured food, features, live queue | `index.html` |
| Menu with search, category filter, price/popularity/prep-time sorting, "available only" filter | `menu.html` |
| **Food customization** pop-up (variants + extras, live price) | used on every page with food |
| Student Deals with people-count filter and customizable deals | `deals.html` |
| Cart (quantities, remove, discounts, unavailable-item check) | `cart.html` |
| Checkout (details, pickup time, payment options incl. **simulated** online payment) | `checkout.html` |
| Order confirmation with order number | `confirmation.html` |
| My Orders with status tracker and "Order again" | `my-orders.html` |
| Student registration and login (passwords saved as SHA-256 hashes) | `register.html`, `login.html` |

### Five special features
1. **Break-Time Mode** (`break-time.html`): shows food that will be ready within your break.
2. **Smart Queue** (`js/queue.js`): estimated waiting time and rush level, shown on Home, Menu, Break-Time, Checkout and the admin dashboard.
3. **Budget Bites** (`budget.html`): single items, combos and deals that never exceed your budget.
4. **Group Ordering** (`group-order.html`): several friends, one order, per-person bill, one `GRP-` order number.
5. **Food of the Day and Student Voting** (homepage + `admin/voting.html`).

### Admin dashboard (`admin/`)
| Page | What it does |
|---|---|
| `index.html` | Live stats, recent orders, 7-day sales chart, popular items, café workload |
| `orders.html` | Search and filter orders, then Accept, Reject, Preparing, Ready, Collected |
| `students.html` | List of registered students; **Download CSV**, **Import CSV**, delete account |
| `menu.html` | Add, edit, delete items, toggle availability, edit customization options |
| `deals.html` | Add, edit, delete, activate or deactivate Student Deals |
| `voting.html` | Choose Food of the Day; add or remove poll options; reset poll |
| `reports.html` | Sales by period, popular food and deals, daily sales, **export orders CSV**, print report |

## 5. Technologies Used

- **HTML5**: page structure
- **CSS3**: all design (variables, flexbox, grid, **media queries for responsive design**, print styles); no CSS framework
- **Vanilla JavaScript**: arrays, objects, functions, loops, conditions, DOM, events
- **LocalStorage**: saving data between visits
- **CSV files**: exporting/importing student records and exporting orders (Blob download + FileReader)
- **Web Crypto (`crypto.subtle`)**: SHA-256 password hashing, built into the browser
- **SVG**: food illustrations (local files in `assets/images/`)
- Google Font *Poppins* (optional). If there is no internet, the site uses Segoe UI or the system font automatically.

## 6. Folder Structure

```
CampusBite/
├── index.html  menu.html  deals.html  cart.html  checkout.html
├── confirmation.html  my-orders.html  login.html  register.html
├── break-time.html  budget.html  group-order.html
├── admin/
│   ├── index.html  orders.html  students.html  menu.html  deals.html  voting.html  reports.html
├── css/
│   ├── style.css      shared design: colours, buttons, cards, forms, pop-up
│   ├── student.css    navbar, footer, homepage and student pages
│   └── admin.css      sidebar layout, stats, charts, print
├── js/
│   ├── data.js            starting data (menu, deals, poll, admin account)
│   ├── storage.js         getData / saveData, first-time setup, reset
│   ├── common.js          navbar, footer, toasts, formatting, login + password hashing
│   ├── menu.js            food cards + menu page filters
│   ├── deals.js           deal cards + deals page
│   ├── customization.js   the customize pop-up and price calculation
│   ├── cart.js            cart functions + cart page
│   ├── checkout.js        checkout form and placing orders
│   ├── orders.js          confirmation + My Orders tracking
│   ├── auth.js            register / login (demo)
│   ├── home.js            fills the homepage
│   ├── queue.js           Smart Queue
│   ├── break-time.js      Break-Time Mode
│   ├── budget.js          Budget Bites
│   ├── group-order.js     Group Ordering
│   ├── voting.js          Food of the Day + voting (student side)
│   ├── admin.js           admin layout, admin check, CSV helpers, shared admin helpers
│   ├── admin-students.js  student records + CSV download/import
│   └── admin-dashboard.js, admin-orders.js, admin-menu.js,
│       admin-deals.js, admin-voting.js, admin-reports.js
├── assets/images/     SVG food illustrations + favicon
└── README.md
```

## 7. How to Run

1. Open the `CampusBite` folder in **VS Code**.
2. Right-click `index.html` and choose **Open with Live Server** (recommended).
   *Or* double-click `index.html` to open it directly in Chrome or Edge.
3. No installation, internet or server is needed.

> Use the **same browser** for the student site and the admin dashboard, because the data lives in that browser's LocalStorage. Opening the admin in a **second tab** lets you see live updates between tabs.

## 8. Accounts

**There are no predefined students and no sample orders.** The website starts empty: students create their own accounts on **Create Account** (`register.html`), and every order comes from a real student.

The **only predefined account is the café admin**:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@campusbite.pk` | `admin123` |

Open the admin login from the footer ("Admin Login") or `login.html?admin=1`. The admin password is not shown anywhere on the website.

*To change the admin password:* open any page, press F12, go to the Console and run `hashPassword("yourNewPassword").then(console.log)`. Copy the long code into `passwordHash` of `ADMIN_ACCOUNT` in `js/data.js`, then use **Reset All Data** (or clear the site data) so the new admin account is loaded. Download the students CSV first, so you can import the students again afterwards.

## 9. Demonstration Script

### Student demo (about 5 minutes)
1. **Home**: point out the live *Smart Queue* chip (Low Rush, because there are no orders yet), Student Deals, Food of the Day and the poll. Cast a vote, then show that a second vote is blocked.
2. **Menu**: search "zinger", filter *Drinks*, sort by price, tick *Available only* (ice cream disappears).
3. Click **Customize** on Zinger Burger, choose *Double Patty* + *Extra Cheese*, and watch the price change to Rs. 690. Add it. Then click **Add** on a plain Zinger to show the two separate cart lines.
4. **Deals**: customize *The Solo Survivor* and add it.
5. **Cart**: change quantities and point out the 10% discount rule and deal savings.
6. **Checkout**: you are asked to log in. Click **Create an account**, register yourself, and you are taken straight back to checkout. Choose a pickup time and *Simulated Online Payment*, then place the order.
7. **Break-Time Mode**: try 5 minutes with and without "Include current queue".
8. **Budget Bites**: enter Rs. 300 and add a combo.
9. **Group Ordering**: click *Load an example group*, add a friend and food, then check out to get one `GRP-` order.
10. **My Orders**: show the status tracker.

### Admin demo (about 5 minutes)
1. Log out, then open **Admin Login** in the footer and log in as admin. The **Dashboard** numbers come from the orders you just placed.
2. **Manage Orders**: Accept the order, then mark it *Preparing* and *Ready for Pickup*. Reject the group order.
3. Go back to the student **My Orders** page (or keep it open in another tab) to see the new statuses.
4. **Students**: show the registered student, click **Download CSV** and open the file in Excel (the password column holds only a hash). Delete the student, then **Import CSV** to bring them back. They can still log in with their old password.
5. **Manage Menu**: add an item (e.g. *Chicken Shawarma* with options), edit a price, mark something sold out.
6. **Student Deals**: add *Proxy Partners*, deactivate *The Entire Backbench*.
7. **Food of the Day & Voting**: change today's special, add a poll option, reset the poll.
8. **Sales & Reports**: change the period, click **Export orders CSV** and **Print report**.
9. **Responsive design**: make the browser window narrow (or press F12, then Ctrl+Shift+M for phone view) to show the hamburger menu, the stacked layouts and the tables turning into cards.

**Before the presentation:** register 2–3 test students and place a few orders, so the dashboard and reports have data. **Reset All Data** (admin sidebar only) deletes everything. Download the students CSV first if you want to keep the accounts.

## 10. How LocalStorage Is Used

LocalStorage stores **text** only, so we convert data with `JSON.stringify` (save) and `JSON.parse` (read). Two helper functions in `js/storage.js` do this for every page:

```js
getData(key, fallback)   // read; returns fallback if missing or broken
saveData(key, value)     // save
```

| Key | What is stored |
|---|---|
| `campusbite_users` | the admin + every registered student (passwords as SHA-256 hashes) |
| `campusbite_current_user` | id of the logged-in user |
| `campusbite_menu` | menu items with their customization options |
| `campusbite_deals` | student deals |
| `campusbite_cart` | cart lines (with selected options) |
| `campusbite_orders` | all orders and their status |
| `campusbite_order_counter` | last order number used |
| `campusbite_food_of_the_day` | id of today's special |
| `campusbite_poll` | poll question, options and vote counts |
| `campusbite_voted` | which poll this browser already voted in |
| `campusbite_group_draft` / `campusbite_group_checkout` | group order being built |
| `campusbite_data_version` | version of the saved data structure (old data is cleaned automatically) |

**First visit:** `initData()` copies the starting data from `data.js` (menu, deals, poll and the admin account) into LocalStorage **only if a key is missing or broken**. It never overwrites saved data, so registered students, orders and admin changes survive page reloads. The admin account is always re-created if it is missing.

### Student records in a CSV file

A web page is **not allowed to write files on your computer by itself**. This is a browser safety rule, so without a server no website can do it. So CampusBite works like this:

1. While the website is running, students are saved in LocalStorage (that is how login works).
2. On **Admin → Students**, **Download CSV** saves all student records as `campusbite-students-YYYY-MM-DD.csv`. You can open it in Excel and keep it as your saved copy.
3. **Import CSV** reads that file back (using `FileReader`) and adds the students again, for example on another computer, in another browser, or after *Reset All Data*. Rows that already exist or have invalid values are skipped.

CSV columns: `id, name, studentId, email, passwordHash, registeredAt`

The real passwords are **never** in the file. Only the SHA-256 hash is stored, so imported students can log in with their old password.

**Student and admin connection:** both read and write the same keys. When the admin changes an order's status, the student's *My Orders* page reads the new status. If both are open in two tabs, the browser's `storage` event refreshes the other tab automatically.

## 11. How Each Feature Works (in simple words)

**Customization:** every menu item has an `options` array. Each group is `"single"` (radio buttons, choose one) or `"multiple"` (checkboxes). Price = base price + the price of each selected choice. The selected options are saved with the cart line, the order, and shown to the admin. Two lines are only merged if the item **and** all options are the same.

```js
{ title: "Patty", type: "single",
  choices: [ { label: "Single Patty", price: 0 }, { label: "Double Patty", price: 180 } ] }
```

**Cart discount:** if menu items (not deals) add up to Rs. 1,500 or more, 10% is taken off them. Deals already have a discounted price, so they are not discounted again.

**Smart Queue:** loop through orders that are Pending, Accepted or Preparing. Each order takes as long as its slowest item. Add these times and divide by 2 kitchen staff. Under 10 min = Low Rush, 10–20 = Moderate, over 20 = Busy.

**Break-Time Mode:** show available items where `prepTime + queueWait <= breakMinutes`, fastest first.

**Budget Bites:** filter items with price ≤ budget. Nested loops build *main + drink* and *main + snack + drink* combos and keep only those ≤ budget. Deals ≤ budget are shown too.

**Group Ordering:** a group object holds participants, and each has their own list of items. At checkout all items are copied into the cart with the friend's name, and the order gets a `GRP-` number.

**Voting:** clicking Vote increases that option's `votes` and saves `{ pollId, optionId }` in `campusbite_voted`. If that key matches the current poll, the buttons are replaced by results. Resetting the poll gives it a new `pollId`, so everyone can vote again.

**Passwords (SHA-256):** `hashPassword()` turns a password into a 64-character code that cannot be turned back. On registration we save only this hash. On login we hash what the student typed and compare the two hashes. It uses the browser's built-in `crypto.subtle`, and `async`/`await` waits for the result.

**CSV:** `toCSV()` joins values with commas (and wraps values that contain commas or quotes in "double quotes"). `downloadCSV()` creates a file with `Blob` and clicks a hidden download link. `parseCSV()` reads the file character by character so commas inside quotes are handled correctly.

**Responsive design:** each CSS file ends with a *RESPONSIVE DESIGN (Media Queries)* section using the same breakpoints: **1100px** (small laptops), **900px** (tablets: the navbar becomes a hamburger menu and the admin sidebar slides in), **768px** (portrait tablets: two-column layouts become one column, and admin tables become cards using `data-label`), **480px** (phones: one card per row, full-width buttons, compact order tracker) and **360px** (small phones). Grids use `auto-fill` / `minmax()` so cards also adjust between breakpoints. Every page was checked at 1280, 1024, 768, 600, 390 and 360px wide, with no sideways scrolling.

**Order numbers:** a counter is increased and saved each time: `CB-MMDD-0009` (or `GRP-MMDD-0010`).

**Order status rules:** `Pending → Accepted → Preparing → Ready for Pickup → Collected`. Pending or Accepted orders can be Rejected. Other jumps are blocked by `isValidStatusChange()`.

**Admin options editor:** admins type options as text, one group per line:
`Extras | multiple | Extra Cheese:60, Remove Mayo:0`. `textToOptions()` in `admin.js` splits it with `split("|")`, `split(",")` and `split(":")`, and shows an error if the format is wrong.

## 12. Known Limitations (honest list)

- **Live data is per browser.** LocalStorage is not shared between computers or browsers. Use the students CSV to move accounts; orders are not synchronised.
- **The CSV is not saved automatically.** Browsers do not let websites write files silently, so the admin must click *Download CSV* to save the latest records.
- **Not production-level security.** Password hashes are stored, which is better than plain text. But without a server, someone with access to the browser could still edit LocalStorage, for example to give themselves admin access. A real system needs server-side login.
- **No real payment.** "Simulated Online Payment" never asks for or stores card or bank details.
- **No real-time sync** between devices (updates appear in other tabs of the same browser).
- **Group Ordering and voting are local:** no invitations, no university-wide poll.
- **Waiting times are estimates**, not guarantees.
- LocalStorage has a size limit (about 5 MB), plenty for this project.

A real version would need a backend server, a database, secure authentication and a payment gateway.

## 13. Group Member Responsibilities (3 members)

Files are organised so each member owns separate files and can demonstrate their own part.

### Member 1 – UI/UX, Homepage, Student Deals and Special Features (part 1)
- **Pages:** `index.html`, `deals.html`, `break-time.html`, `budget.html`
- **CSS:** `css/style.css` (design system), `css/student.css`, including the **media queries / responsive design**
- **JS:** `common.js` (navbar, footer, toasts), `home.js`, `deals.js`, `break-time.js`, `budget.js`, `queue.js`
- **Assets:** `assets/images/`
- **Demonstrates:** design, responsive design (media queries), deals, Break-Time Mode, Budget Bites, Smart Queue

### Member 2 – Menu, Customization, Ordering and Group Ordering
- **Pages:** `menu.html`, `cart.html`, `checkout.html`, `confirmation.html`, `my-orders.html`, `group-order.html`, `login.html`, `register.html`
- **JS:** `menu.js`, `customization.js`, `cart.js`, `checkout.js`, `orders.js`, `group-order.js`, `auth.js`
- **Demonstrates:** search/filter, customization and price calculation, cart, checkout, order numbers, tracking, group orders, registration/login with password hashing

### Member 3 – Data, Admin Dashboard, Voting and Reports
- **Pages:** everything in `admin/` (including the Students page)
- **CSS:** `css/admin.css`
- **JS:** `data.js`, `storage.js` (shared data design), `voting.js`, `admin.js` (incl. CSV helpers), `admin-students.js`, `admin-dashboard.js`, `admin-orders.js`, `admin-menu.js`, `admin-deals.js`, `admin-voting.js`, `admin-reports.js`
- **Demonstrates:** LocalStorage design, student records + CSV export/import, order management, menu/deal management, Food of the Day, voting, sales reports

**Shared responsibility:** the LocalStorage keys (`KEYS` in `storage.js`) and the shape of menu items, cart lines and orders. Agree on these first, and tell the team before changing them.

*(For a 2-member group: Member A = Member 1 + Member 2's menu/cart/checkout; Member B = Member 3 + Group Ordering + login.)*

## 14. Possible Viva Questions

- *Why LocalStorage and not a database?* The project rules allow only frontend technology. LocalStorage keeps data in the browser between visits. A real café would need a server and database.
- *Why can't the website save the CSV automatically?* Browsers block websites from writing files on your computer without your action (a security rule). So the admin downloads the CSV and imports it when needed.
- *Why hash passwords?* If someone sees the saved data or the CSV, they still don't learn the real passwords. A hash can't be turned back into the password.
- *What is a media query?* A CSS rule that only applies when the screen fits a condition, e.g. `@media (max-width: 768px) { ... }` applies on screens 768px wide or less.
- *How is the price updated live?* A `change` event on the form calls `updateCustomizerPrice()`, which reads the ticked inputs and adds their prices to the base price.
- *How do you stop duplicate votes?* We save the poll id in `campusbite_voted` and check it before voting.
- *Why `escapeHTML()`?* So text typed by users (names, notes) is shown as text, not run as HTML/JavaScript.
- *What is event delegation?* One click listener on a container (e.g. the menu grid) handles all its buttons using `data-` attributes, instead of one listener per button.
