/* =========================================================
   common.js  –  Small helpers used on EVERY page
   (student pages and admin pages)
   - price / date formatting
   - current user, login check, logout
   - navbar + footer (student pages)
   - toast messages
   - shared HTML for order items and status badges
   Must be loaded after data.js and storage.js
   ========================================================= */

// The 6 order statuses, in their normal order
const ORDER_STATUSES = ["Pending", "Accepted", "Preparing", "Ready for Pickup", "Collected", "Rejected"];

// Validation patterns shared by registration and the admin CSV import
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_PATTERN = /^[A-Za-z .'-]{3,50}$/;
const STUDENT_ID_PATTERN = /^[A-Za-z0-9-]{4,20}$/;

// Small inline icons (SVG) so we don't need any icon library
const ICONS = {
  cart: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>',
  clock: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
  users: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></svg>',
  wallet: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="14" rx="2"/><path d="M16 13h2M2 10h20M6 6V4h12v2"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9z"/></svg>',
  queue: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>',
  vote: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'
};

const LOGO_SVG = '<svg class="logo-mark" viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#E8590C"/><path d="M11 23a9 9 0 0 0 18 0z" fill="#fff"/><path d="M15 18c0-3 2-3 2-6M20 18c0-3 2-3 2-6M25 18c0-3 2-3 2-6" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none"/><circle cx="29" cy="23" r="3.2" fill="#E8590C"/></svg>';

// ---------- Formatting ----------

// 1250 -> "Rs. 1,250"
function formatPrice(amount) {
  return "Rs. " + Math.round(Number(amount) || 0).toLocaleString("en-US");
}

// ISO date text -> "19 Dec 2026, 2:35 PM"
function formatDate(isoText) {
  const date = new Date(isoText);
  if (isNaN(date)) return "-";
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return date.getDate() + " " + months[date.getMonth()] + " " + date.getFullYear() + ", " + formatTime(date.getHours() + ":" + date.getMinutes());
}

// "14:05" -> "2:05 PM"
function formatTime(timeText) {
  if (!timeText) return "-";
  const parts = String(timeText).split(":");
  let hours = Number(parts[0]);
  const minutes = String(Number(parts[1])).padStart(2, "0");
  const suffix = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  if (hours === 0) hours = 12;
  return hours + ":" + minutes + " " + suffix;
}

/* Turn text typed by users into safe text before putting it in HTML.
   Without this, someone could type <script> into a form field. */
function escapeHTML(text) {
  return String(text === undefined || text === null ? "" : text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Make a simple unique id, e.g. "c-lq2x8f-k3j9"
function generateId(prefix) {
  return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
}

// Read a value from the page address, e.g. ?category=Burgers
function getUrlParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

// ---------- Paths (admin pages live one folder deeper) ----------

// Admin pages have <body data-base="../"> so links and images still work
function basePath() {
  return document.body.dataset.base || "";
}

function imageTag(path, altText, className) {
  const src = basePath() + (path || "assets/images/placeholder.svg");
  const fallback = basePath() + "assets/images/placeholder.svg";
  return '<img src="' + escapeHTML(src) + '" alt="' + escapeHTML(altText) + '" class="' + (className || "") +
    '" loading="lazy" onerror="this.onerror=null;this.src=\'' + fallback + '\'">';
}

// ---------- Customization text ----------

// [{group:"Extras", label:"Extra Cheese", price:60}] -> "Extras: Extra Cheese (+Rs. 60)"
function formatOptions(selectedOptions) {
  if (!selectedOptions || selectedOptions.length === 0) return "";
  const groups = {};      // group title -> list of labels
  const groupOrder = [];  // keep the original order of groups
  for (let i = 0; i < selectedOptions.length; i++) {
    const option = selectedOptions[i];
    if (!groups[option.group]) {
      groups[option.group] = [];
      groupOrder.push(option.group);
    }
    let label = escapeHTML(option.label);
    if (option.price > 0) label += " (+" + formatPrice(option.price) + ")";
    if (option.price < 0) label += " (-" + formatPrice(-option.price) + ")";
    groups[option.group].push(label);
  }
  const lines = [];
  for (let i = 0; i < groupOrder.length; i++) {
    lines.push("<strong>" + escapeHTML(groupOrder[i]) + ":</strong> " + groups[groupOrder[i]].join(", "));
  }
  return lines.join(" &middot; ");
}

// HTML list of ordered items (used in cart summary, confirmation, my orders, admin)
function buildItemsListHTML(items) {
  let html = '<ul class="order-items">';
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const optionsText = formatOptions(item.selectedOptions);
    html += '<li>' +
      '<div class="order-item-main">' +
        '<span class="order-item-qty">' + item.quantity + '&times;</span>' +
        '<span class="order-item-name">' + escapeHTML(item.name) +
          (item.type === "deal" ? ' <span class="tag tag-deal">Deal</span>' : '') +
          (item.participant ? ' <span class="tag tag-person">for ' + escapeHTML(item.participant) + '</span>' : '') +
        '</span>' +
        '<span class="order-item-price">' + formatPrice(item.unitPrice * item.quantity) + '</span>' +
      '</div>' +
      (optionsText ? '<div class="order-item-options">' + optionsText + '</div>' : '') +
    '</li>';
  }
  return html + '</ul>';
}

// For group orders: how much each friend has to pay
function buildGroupBreakdownHTML(items) {
  const totals = {};   // person name -> amount
  const names = [];
  for (let i = 0; i < items.length; i++) {
    const person = items[i].participant || "Shared";
    if (totals[person] === undefined) {
      totals[person] = 0;
      names.push(person);
    }
    totals[person] += items[i].unitPrice * items[i].quantity;
  }
  let html = '<div class="group-breakdown"><h4>' + ICONS.users + ' Per-person subtotals</h4>';
  for (let i = 0; i < names.length; i++) {
    html += '<div class="summary-row"><span>' + escapeHTML(names[i]) + '</span><span>' + formatPrice(totals[names[i]]) + '</span></div>';
  }
  return html + '<p class="muted small">Before any discount. Split the final bill as you like.</p></div>';
}

// ---------- Form errors ----------
// Show a red message under an input
function showFieldError(input, message) {
  input.classList.add("invalid");
  let errorText = input.parentElement.querySelector(".field-error");
  if (!errorText) {
    errorText = document.createElement("small");
    errorText.className = "field-error";
    input.parentElement.appendChild(errorText);
  }
  errorText.textContent = message;
}

// Remove all red messages in a form
function clearFieldErrors(form) {
  const inputs = form.querySelectorAll(".invalid");
  for (let i = 0; i < inputs.length; i++) inputs[i].classList.remove("invalid");
  const messages = form.querySelectorAll(".field-error");
  for (let i = 0; i < messages.length; i++) messages[i].remove();
}

// "Ready for Pickup" -> <span class="status status-ready-for-pickup">Ready for Pickup</span>
function statusBadge(status) {
  const className = "status-" + status.toLowerCase().replace(/ /g, "-");
  return '<span class="status ' + className + '">' + escapeHTML(status) + '</span>';
}

// ---------- Users ----------

function getCurrentUser() {
  const userId = getData(KEYS.currentUser, null);
  if (!userId) return null;
  const user = getUsers().find(function (u) { return u.id === userId; });
  return user || null;
}

function logout() {
  localStorage.removeItem(KEYS.currentUser);
  window.location.href = basePath() + "index.html";
}

// If nobody is logged in, send them to the login page and come back afterwards
function requireLogin() {
  const user = getCurrentUser();
  if (!user) {
    const currentPage = window.location.pathname.split("/").pop() + window.location.search;
    window.location.href = "login.html?redirect=" + encodeURIComponent(currentPage);
    return null;
  }
  return user;
}

// ---------- Toast messages ----------
// type: "success", "error" or "info"
function showToast(message, type) {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    document.body.appendChild(container);
  }
  const toast = document.createElement("div");
  toast.className = "toast toast-" + (type || "info");
  toast.textContent = message;
  container.appendChild(toast);
  // Remove after 3 seconds
  setTimeout(function () {
    toast.classList.add("toast-hide");
    setTimeout(function () { toast.remove(); }, 300);
  }, 3000);
}

// ---------- Passwords ----------
/* Turn a password into a SHA-256 "hash": a long code that cannot be turned
   back into the password. We save only the hash, never the real password.
   To check a login we hash what was typed and compare the two hashes.
   crypto.subtle is built into every modern browser. It is "async",
   which means we wait for the answer with "await".                       */
async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", bytes);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
}

// ---------- Cart badge ----------
function getCartCount() {
  const cart = getData(KEYS.cart, []);
  let count = 0;
  for (let i = 0; i < cart.length; i++) count += cart[i].quantity;
  return count;
}

function updateCartBadge() {
  const badge = document.getElementById("cart-badge");
  if (!badge) return;
  const count = getCartCount();
  badge.textContent = count;
  badge.style.display = count > 0 ? "flex" : "none";
}

// ---------- Navbar (student pages) ----------
function renderNavbar() {
  const header = document.getElementById("site-header");
  if (!header) return;

  const activePage = document.body.dataset.page || "";
  const user = getCurrentUser();

  // Helper that marks the current page's link as active
  function link(href, text, pageName) {
    const active = pageName === activePage ? " active" : "";
    return '<li><a class="nav-link' + active + '" href="' + href + '">' + text + '</a></li>';
  }

  const smartPages = ["break-time", "budget", "group-order"];
  const smartActive = smartPages.indexOf(activePage) !== -1 ? " active" : "";

  let accountHTML;
  if (user) {
    const initials = user.name.split(" ").map(function (w) { return w[0]; }).join("").slice(0, 2).toUpperCase();
    accountHTML =
      '<div class="dropdown account-dropdown">' +
        '<button class="account-btn dropdown-toggle" type="button">' +
          '<span class="avatar">' + escapeHTML(initials) + '</span>' +
          '<span class="account-name">' + escapeHTML(user.name.split(" ")[0]) + '</span>' + ICONS.chevron +
        '</button>' +
        '<div class="dropdown-menu dropdown-right">' +
          '<div class="dropdown-header">' + escapeHTML(user.name) + '<small>' + escapeHTML(user.studentId) + '</small></div>' +
          '<a href="my-orders.html">My Orders</a>' +
          (user.role === "admin" ? '<a href="admin/index.html">Admin Dashboard</a>' : '') +
          '<button type="button" id="logout-btn">Log out</button>' +
        '</div>' +
      '</div>';
  } else {
    accountHTML = '<a class="btn btn-primary btn-sm" href="login.html">Login</a>';
  }

  header.innerHTML =
    '<nav class="navbar">' +
      '<div class="container nav-inner">' +
        '<a class="logo" href="index.html">' + LOGO_SVG + '<span>Campus<b>Bite</b></span></a>' +
        '<button class="nav-toggle" id="nav-toggle" type="button" aria-label="Open menu">' + ICONS.menu + '</button>' +
        '<div class="nav-collapse" id="nav-collapse">' +
          '<ul class="nav-links">' +
            link("index.html", "Home", "home") +
            link("menu.html", "Menu", "menu") +
            link("deals.html", "Student Deals", "deals") +
            '<li class="dropdown">' +
              '<button class="nav-link dropdown-toggle' + smartActive + '" type="button">Smart Picks ' + ICONS.chevron + '</button>' +
              '<div class="dropdown-menu">' +
                '<a href="break-time.html"><b>Break-Time Mode</b><small>Food that fits your break</small></a>' +
                '<a href="budget.html"><b>Budget Bites</b><small>Meals within your budget</small></a>' +
                '<a href="group-order.html"><b>Group Ordering</b><small>One order for your friends</small></a>' +
              '</div>' +
            '</li>' +
            link("my-orders.html", "My Orders", "orders") +
          '</ul>' +
          '<div class="nav-actions">' +
            '<a class="cart-btn" href="cart.html" aria-label="Cart">' + ICONS.cart + '<span class="cart-badge" id="cart-badge">0</span></a>' +
            accountHTML +
          '</div>' +
        '</div>' +
      '</div>' +
    '</nav>';

  // Mobile menu button
  document.getElementById("nav-toggle").addEventListener("click", function () {
    document.getElementById("nav-collapse").classList.toggle("open");
  });

  const logoutButton = document.getElementById("logout-btn");
  if (logoutButton) logoutButton.addEventListener("click", logout);

  updateCartBadge();
}

// Open/close dropdowns with a click (works on phones too)
function setupDropdowns() {
  document.addEventListener("click", function (event) {
    const toggle = event.target.closest(".dropdown-toggle");
    const openDropdowns = document.querySelectorAll(".dropdown.open");
    for (let i = 0; i < openDropdowns.length; i++) {
      if (!toggle || openDropdowns[i] !== toggle.parentElement) {
        openDropdowns[i].classList.remove("open");
      }
    }
    if (toggle) toggle.parentElement.classList.toggle("open");
  });
}

// ---------- Footer (student pages) ----------
function renderFooter() {
  const footer = document.getElementById("site-footer");
  if (!footer) return;
  footer.innerHTML =
    '<footer class="footer">' +
      '<div class="container footer-grid">' +
        '<div class="footer-brand">' +
          '<a class="logo logo-light" href="index.html">' + LOGO_SVG + '<span>Campus<b>Bite</b></span></a>' +
          '<p>Your Campus. Your Food. Your Time.</p>' +
          '<p class="footer-note">A university semester project. A frontend-only website: data is saved in this browser\'s LocalStorage, and student records can be exported to a CSV file by the café admin. Payments are simulated.</p>' +
        '</div>' +
        '<div><h4>Explore</h4><ul>' +
          '<li><a href="menu.html">Menu</a></li><li><a href="deals.html">Student Deals</a></li>' +
          '<li><a href="cart.html">Cart</a></li><li><a href="my-orders.html">My Orders</a></li></ul></div>' +
        '<div><h4>Smart Picks</h4><ul>' +
          '<li><a href="break-time.html">Break-Time Mode</a></li><li><a href="budget.html">Budget Bites</a></li>' +
          '<li><a href="group-order.html">Group Ordering</a></li><li><a href="index.html#vote">Vote for Tomorrow</a></li></ul></div>' +
        '<div><h4>Project</h4><ul>' +
          '<li><a href="login.html">Student Login</a></li><li><a href="register.html">Create Account</a></li>' +
          '<li><a href="login.html?admin=1">Admin Login</a></li></ul></div>' +
      '</div>' +
      '<div class="footer-bottom"><div class="container">&copy; ' + new Date().getFullYear() + ' CampusBite &middot; All prices in PKR &middot; Built with HTML, CSS &amp; JavaScript</div></div>' +
    '</footer>';
}

// ---------- Run on every page ----------
document.addEventListener("DOMContentLoaded", function () {
  renderNavbar();
  renderFooter();
  setupDropdowns();
});

// The "storage" event fires when ANOTHER TAB of this browser changes LocalStorage.
// We use it to keep the cart badge correct if two tabs are open.
window.addEventListener("storage", updateCartBadge);
