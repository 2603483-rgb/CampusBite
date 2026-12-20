/* =========================================================
   storage.js  –  All LocalStorage reading and saving
   ---------------------------------------------------------
   LocalStorage can only store TEXT. So we:
     - save:  turn arrays/objects into text with JSON.stringify
     - read:  turn the text back into arrays/objects with JSON.parse
   Every page uses these two helper functions instead of
   calling localStorage directly.
   Must be loaded AFTER data.js.
   ========================================================= */

// All LocalStorage key names in one place (no spelling mistakes!)
const KEYS = {
  users: "campusbite_users",
  currentUser: "campusbite_current_user",
  menu: "campusbite_menu",
  deals: "campusbite_deals",
  cart: "campusbite_cart",
  orders: "campusbite_orders",
  foodOfTheDay: "campusbite_food_of_the_day",
  poll: "campusbite_poll",
  voted: "campusbite_voted",
  groupDraft: "campusbite_group_draft",
  groupCheckout: "campusbite_group_checkout",
  orderCounter: "campusbite_order_counter",
  dataVersion: "campusbite_data_version"
};

/* Change this number when the structure of the saved data changes.
   Version 2 = no demo students, no sample orders, hashed passwords.
   A browser that still has older data is cleaned once automatically. */
const DATA_VERSION = 2;

// Read a value. If it is missing or broken, return the fallback instead.
function getData(key, fallback) {
  try {
    const text = localStorage.getItem(key);
    if (text === null) {
      return fallback;
    }
    return JSON.parse(text);
  } catch (error) {
    // The saved text was not valid JSON (for example, edited by hand)
    console.warn("Could not read " + key + ", using default value.");
    return fallback;
  }
}

// Save a value (array, object, number or text)
function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Make a deep copy so the original sample data never gets changed by accident
function copyOf(value) {
  return JSON.parse(JSON.stringify(value));
}

/* Put the starting data into LocalStorage, but ONLY for keys that
   are missing or invalid. Existing data is never overwritten,
   so registered students, orders and admin changes survive reloads. */
function initData() {
  // Old data from an earlier version (with demo students/orders): start fresh once
  if (getData(KEYS.dataVersion, null) !== DATA_VERSION) {
    const keyNames = Object.values(KEYS);
    for (let i = 0; i < keyNames.length; i++) localStorage.removeItem(keyNames[i]);
    saveData(KEYS.dataVersion, DATA_VERSION);
  }

  let users = getData(KEYS.users, null);
  if (!Array.isArray(users)) users = [];
  // The admin account must always exist (students are added by registering)
  if (!users.some(function (u) { return u.role === "admin"; })) {
    users.unshift(copyOf(ADMIN_ACCOUNT));
    saveData(KEYS.users, users);
  }
  if (!Array.isArray(getData(KEYS.menu, null))) {
    saveData(KEYS.menu, copyOf(SAMPLE_MENU));
  }
  if (!Array.isArray(getData(KEYS.deals, null))) {
    saveData(KEYS.deals, copyOf(SAMPLE_DEALS));
  }
  if (!Array.isArray(getData(KEYS.orders, null))) {
    saveData(KEYS.orders, []);   // no sample orders: real orders come from students
  }
  if (!Array.isArray(getData(KEYS.cart, null))) {
    saveData(KEYS.cart, []);
  }
  const poll = getData(KEYS.poll, null);
  if (poll === null || !Array.isArray(poll.options)) {
    saveData(KEYS.poll, copyOf(SAMPLE_POLL));
  }
  if (typeof getData(KEYS.foodOfTheDay, null) !== "string") {
    saveData(KEYS.foodOfTheDay, SAMPLE_FOOD_OF_THE_DAY);
  }
  if (typeof getData(KEYS.orderCounter, null) !== "number") {
    saveData(KEYS.orderCounter, getData(KEYS.orders, []).length);
  }
}

/* Delete EVERYTHING CampusBite saved (students, orders, votes, menu changes),
   then load the starting data again. Only the admin can do this.
   Tip: download the students CSV first if you want to keep the accounts. */
function resetAllData() {
  const keyNames = Object.values(KEYS);
  for (let i = 0; i < keyNames.length; i++) {
    localStorage.removeItem(keyNames[i]);
  }
  initData();
}

// ---------- Short helpers used by many pages ----------
function getMenu() { return getData(KEYS.menu, []); }
function saveMenu(menu) { saveData(KEYS.menu, menu); }
function getDeals() { return getData(KEYS.deals, []); }
function saveDeals(deals) { saveData(KEYS.deals, deals); }
function getOrders() { return getData(KEYS.orders, []); }
function saveOrders(orders) { saveData(KEYS.orders, orders); }
function getUsers() { return getData(KEYS.users, []); }
function saveUsers(users) { saveData(KEYS.users, users); }
function getPoll() { return getData(KEYS.poll, { pollId: "poll-1", question: "", options: [] }); }
function savePoll(poll) { saveData(KEYS.poll, poll); }

// Find one menu item or deal by its id (returns undefined if not found)
function findMenuItem(id) {
  return getMenu().find(function (item) { return item.id === id; });
}
function findDeal(id) {
  return getDeals().find(function (deal) { return deal.id === id; });
}

// Run once on every page load
initData();
