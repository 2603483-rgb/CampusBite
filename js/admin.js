/* =========================================================
   admin.js  –  Shared code for ALL admin pages
   ---------------------------------------------------------
   - checks that an admin is logged in (demo check only)
   - draws the sidebar and top bar
   - helpers for pop-up forms, image choice, options text
   - sales helpers used by the dashboard and reports
   Load order on admin pages:
     data.js, storage.js, common.js, admin.js, then the page file
   ========================================================= */

// ---------- Demo admin check ----------
// Not real security: anyone could change LocalStorage. It just keeps
// students out of the dashboard during the demo.
function requireAdmin() {
  const user = getCurrentUser();
  if (!user || user.role !== "admin") {
    window.location.href = "../login.html?admin=1";
    return null;
  }
  return user;
}
const ADMIN_USER = requireAdmin();

// ---------- Sidebar ----------
const ADMIN_LINKS = [
  { page: "dashboard", href: "index.html", text: "Dashboard Overview" },
  { page: "orders", href: "orders.html", text: "Manage Orders" },
  { page: "students", href: "students.html", text: "Students" },
  { page: "menu", href: "menu.html", text: "Manage Menu" },
  { page: "deals", href: "deals.html", text: "Student Deals" },
  { page: "voting", href: "voting.html", text: "Food of the Day & Voting" },
  { page: "reports", href: "reports.html", text: "Sales & Reports" }
];

function renderAdminLayout() {
  const sidebar = document.getElementById("admin-sidebar");
  if (!sidebar || !ADMIN_USER) return;
  const activePage = document.body.dataset.adminPage;
  const pendingCount = getOrders().filter(function (o) { return o.status === "Pending"; }).length;

  let links = "";
  for (let i = 0; i < ADMIN_LINKS.length; i++) {
    const link = ADMIN_LINKS[i];
    links += '<a class="side-link' + (link.page === activePage ? ' active' : '') + '" href="' + link.href + '">' + link.text +
      (link.page === "orders" && pendingCount > 0 ? '<span class="side-badge">' + pendingCount + '</span>' : '') + '</a>';
  }

  sidebar.innerHTML =
    '<a class="logo logo-light" href="index.html">' + LOGO_SVG + '<span>Campus<b>Bite</b></span></a>' +
    '<span class="side-label">Café Admin</span>' +
    '<nav class="side-nav">' + links + '</nav>' +
    '<div class="side-bottom">' +
      '<a class="side-link" href="../index.html" target="_blank">View Student Site &#8599;</a>' +
      '<button type="button" class="side-link" id="admin-reset">Reset All Data</button>' +
      '<button type="button" class="side-link" id="admin-logout">Logout</button>' +
    '</div>';

  document.getElementById("admin-user").innerHTML =
    '<span class="avatar">A</span><span><strong>' + escapeHTML(ADMIN_USER.name) + '</strong><small>Administrator</small></span>';

  document.getElementById("admin-logout").addEventListener("click", logout);
  document.getElementById("admin-reset").addEventListener("click", confirmResetAll);
}

// The menu button for phones (set up ONCE, because renderAdminLayout runs many times)
function setupSidebarToggle() {
  const toggle = document.getElementById("sidebar-toggle");
  if (!toggle) return;
  toggle.addEventListener("click", function (event) {
    event.stopPropagation();
    document.body.classList.toggle("sidebar-open");
  });
  // Tapping outside the open sidebar closes it
  document.querySelector(".admin-main").addEventListener("click", function () {
    document.body.classList.remove("sidebar-open");
  });
}

// Delete all saved data (students, orders, votes, menu changes). Asks twice.
function confirmResetAll() {
  if (!confirm("Reset ALL data? This deletes every registered student, all orders, votes and menu/deal changes. Download the students CSV first if you want to keep the accounts.")) return;
  if (!confirm("Are you sure? This cannot be undone.")) return;
  resetAllData();
  window.location.href = "../index.html";
}

// ---------- Pop-up forms ----------
function openModal(id) {
  document.getElementById(id).classList.add("open");
  document.body.classList.add("no-scroll");
}
function closeModal(id) {
  document.getElementById(id).classList.remove("open");
  document.body.classList.remove("no-scroll");
}

// Every element with data-close="modal-id" closes that pop-up
document.addEventListener("click", function (event) {
  const closer = event.target.closest("[data-close]");
  if (closer) closeModal(closer.dataset.close);
  if (event.target.classList.contains("modal-overlay")) closeModal(event.target.id);
});

// ---------- Image choice ----------
function fillImageSelect(select, currentPath) {
  let html = "";
  for (let i = 0; i < IMAGE_LIBRARY.length; i++) {
    const path = IMAGE_LIBRARY[i];
    const label = path.split("/").pop().replace(".svg", "").replace(/-/g, " ");
    html += '<option value="' + path + '"' + (path === currentPath ? ' selected' : '') + '>' + label + '</option>';
  }
  select.innerHTML = html;
}

// ---------- Options as simple text ----------
/* Admins edit customization options as text, one group per line:
     Group Title | single or multiple | Choice:price, Choice:price
   Example:
     Patty | single | Single Patty:0, Double Patty:180
     Extras | multiple | Extra Cheese:60, Remove Mayonnaise:0       */

function optionsToText(options) {
  const lines = [];
  for (let i = 0; i < (options || []).length; i++) {
    const group = options[i];
    const choices = group.choices.map(function (c) { return c.label + ":" + c.price; });
    lines.push(group.title + " | " + group.type + " | " + choices.join(", "));
  }
  return lines.join("\n");
}

// Returns { options: [...] } or { error: "message" }
function textToOptions(text) {
  const options = [];
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line === "") continue; // skip empty lines
    const lineNumber = i + 1;

    const parts = line.split("|");
    if (parts.length !== 3) {
      return { error: "Line " + lineNumber + ": use the format  Title | single | Choice:price, Choice:price" };
    }
    const title = parts[0].trim();
    const type = parts[1].trim().toLowerCase();
    if (title === "") return { error: "Line " + lineNumber + ": the group title is missing." };
    if (type !== "single" && type !== "multiple") {
      return { error: "Line " + lineNumber + ": type must be \"single\" or \"multiple\"." };
    }

    const choices = [];
    const choiceTexts = parts[2].split(",");
    for (let c = 0; c < choiceTexts.length; c++) {
      const choiceText = choiceTexts[c].trim();
      if (choiceText === "") continue;
      const colon = choiceText.lastIndexOf(":");
      const label = colon === -1 ? choiceText : choiceText.slice(0, colon).trim();
      const price = colon === -1 ? 0 : Number(choiceText.slice(colon + 1).trim());
      if (label === "") return { error: "Line " + lineNumber + ": a choice name is missing." };
      if (!Number.isFinite(price) || Math.abs(price) > 10000) {
        return { error: "Line " + lineNumber + ": \"" + choiceText + "\" needs a valid price, e.g. Extra Cheese:60" };
      }
      choices.push({ label: label, price: Math.round(price) });
    }
    if (choices.length === 0) return { error: "Line " + lineNumber + ": add at least one choice." };
    if (type === "single" && choices.length < 2) {
      return { error: "Line " + lineNumber + ": a \"single\" group needs at least 2 choices." };
    }
    options.push({ title: title, type: type, choices: choices });
  }
  return { options: options };
}

// ---------- Sales helpers (dashboard + reports) ----------

// Orders that count as sales (rejected orders are not money earned)
function getSalesOrders(orders) {
  return orders.filter(function (o) { return o.status !== "Rejected"; });
}

function sumTotals(orders) {
  let total = 0;
  for (let i = 0; i < orders.length; i++) total += orders[i].total;
  return total;
}

/* Count how many of each item were sold.
   type = "menu" or "deal". Returns [{name, quantity, revenue}] sorted by quantity. */
function countItemSales(orders, type) {
  const stats = {};
  for (let i = 0; i < orders.length; i++) {
    for (let j = 0; j < orders[i].items.length; j++) {
      const line = orders[i].items[j];
      if ((line.type || "menu") !== type) continue;
      if (!stats[line.name]) stats[line.name] = { name: line.name, quantity: 0, revenue: 0 };
      stats[line.name].quantity += line.quantity;
      stats[line.name].revenue += line.unitPrice * line.quantity;
    }
  }
  return Object.values(stats).sort(function (a, b) { return b.quantity - a.quantity; });
}

// "2026-12-19" style key for grouping orders by day (local time)
function dayKey(isoText) {
  const d = new Date(isoText);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

// Horizontal CSS bar list: rows = [{label, value, text}]
function buildBarListHTML(rows) {
  if (rows.length === 0) return '<p class="muted small">No data yet.</p>';
  let max = 0;
  for (let i = 0; i < rows.length; i++) max = Math.max(max, rows[i].value);
  let html = '<div class="bar-list">';
  for (let i = 0; i < rows.length; i++) {
    const width = max === 0 ? 0 : Math.round(rows[i].value / max * 100);
    html += '<div class="bar-row"><span class="bar-label">' + escapeHTML(rows[i].label) + '</span>' +
      '<span class="bar-track"><span class="bar-fill" style="width:' + width + '%"></span></span>' +
      '<span class="bar-value">' + rows[i].text + '</span></div>';
  }
  return html + '</div>';
}

// ---------- CSV files ----------
/* CSV = "comma-separated values": a plain text table that Excel can open.
   One line per row, values separated by commas. A value that contains a
   comma, quote or new line is wrapped in "double quotes".              */

// Make one value safe for a CSV file
function csvCell(value) {
  let text = value === undefined || value === null ? "" : String(value);
  // Stop Excel from treating a value like "=SUM(...)" as a formula
  if (/^[=+\-@]/.test(text)) text = "'" + text;
  if (/[",\r\n]/.test(text)) text = '"' + text.replace(/"/g, '""') + '"';
  return text;
}

// header = ["name", "email"], rows = [["Ali", "ali@x.pk"], ...]  ->  CSV text
function toCSV(header, rows) {
  const lines = [header.map(csvCell).join(",")];
  for (let i = 0; i < rows.length; i++) lines.push(rows[i].map(csvCell).join(","));
  return lines.join("\r\n");
}

// Let the browser download the text as a .csv file
function downloadCSV(fileName, csvText) {
  // "\uFEFF" at the start helps Excel read Urdu/special characters correctly
  const blob = new Blob(["\uFEFF" + csvText], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Free the memory a moment later (after the download has started)
  setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
}

/* Read CSV text and return an array of rows (each row = array of values).
   We go through the text one character at a time so that commas inside
   "quoted values" are not treated as separators.                     */
function parseCSV(text) {
  text = text.replace(/^\uFEFF/, "");  // remove the Excel marker if present
  const rows = [];
  let row = [];
  let value = "";
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (insideQuotes) {
      if (ch === '"' && text[i + 1] === '"') { value += '"'; i++; }   // "" = one quote
      else if (ch === '"') insideQuotes = false;
      else value += ch;
    } else if (ch === '"') {
      insideQuotes = true;
    } else if (ch === ",") {
      row.push(value); value = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;               // Windows line ending
      row.push(value); value = "";
      if (row.join("") !== "") rows.push(row);                    // skip empty lines
      row = [];
    } else {
      value += ch;
    }
  }
  row.push(value);
  if (row.join("") !== "") rows.push(row);
  return rows;
}

// Remove the ' we added in csvCell() when reading a value back
function cleanCSVValue(text) {
  text = String(text || "").trim();
  return /^'[=+\-@]/.test(text) ? text.slice(1) : text;
}

document.addEventListener("DOMContentLoaded", function () {
  renderAdminLayout();
  setupSidebarToggle();
});
