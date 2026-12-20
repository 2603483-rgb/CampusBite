/* =========================================================
   admin-dashboard.js  –  Dashboard Overview (admin/index.html)
   Every number is CALCULATED from the saved orders and menu,
   nothing is hard-coded.
   ========================================================= */

function renderStats() {
  const orders = getOrders();
  const menu = getMenu();

  function countStatus(statusList) {
    return orders.filter(function (o) { return statusList.indexOf(o.status) !== -1; }).length;
  }

  const cards = [
    { label: "Total Orders", value: orders.length, note: "all time" },
    { label: "Pending Orders", value: countStatus(["Pending"]), note: "waiting for you", highlight: true },
    { label: "In Kitchen", value: countStatus(["Accepted", "Preparing"]), note: "accepted + preparing" },
    { label: "Completed Orders", value: countStatus(["Collected"]), note: "collected by students" },
    { label: "Total Sales", value: formatPrice(sumTotals(getSalesOrders(orders))), note: "excluding rejected" },
    { label: "Registered Students", value: getUsers().filter(function (u) { return u.role === "student"; }).length, note: "see Students page" },
    { label: "Menu Items", value: menu.length, note: menu.filter(function (m) { return m.available; }).length + " available" }
  ];

  let html = "";
  for (let i = 0; i < cards.length; i++) {
    html += '<div class="stat-card' + (cards[i].highlight && cards[i].value > 0 ? ' highlight' : '') + '">' +
      '<span class="stat-label">' + cards[i].label + '</span>' +
      '<strong class="stat-value">' + cards[i].value + '</strong>' +
      '<span class="stat-note">' + cards[i].note + '</span></div>';
  }
  document.getElementById("stat-cards").innerHTML = html;
}

function renderRecentOrders() {
  const orders = getOrders()
    .slice()
    .sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); })
    .slice(0, 6);
  const box = document.getElementById("recent-orders");
  if (orders.length === 0) {
    box.innerHTML = '<p class="muted">No orders yet. Orders appear here as soon as students place them.</p>';
    return;
  }
  let rows = "";
  for (let i = 0; i < orders.length; i++) {
    const o = orders[i];
    const itemCount = o.items.reduce(function (sum, line) { return sum + line.quantity; }, 0);
    rows += '<tr><td data-label="Order"><strong>' + escapeHTML(o.orderNumber) + '</strong></td>' +
      '<td data-label="Student">' + escapeHTML(o.studentName) + '</td>' +
      '<td data-label="Items">' + itemCount + '</td>' +
      '<td data-label="Total">' + formatPrice(o.total) + '</td>' +
      '<td data-label="Pickup">' + formatTime(o.pickupTime) + '</td>' +
      '<td data-label="Status">' + statusBadge(o.status) + '</td></tr>';
  }
  box.innerHTML = '<div class="table-wrap"><table class="data-table responsive-table"><thead><tr><th>Order</th><th>Student</th><th>Items</th><th>Total</th><th>Pickup</th><th>Status</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
}

function renderPopularItems() {
  const items = countItemSales(getSalesOrders(getOrders()), "menu").slice(0, 5);
  const rows = items.map(function (item) {
    return { label: item.name, value: item.quantity, text: item.quantity + " sold" };
  });
  document.getElementById("popular-items").innerHTML = buildBarListHTML(rows);
}

// Column chart: sales for each of the last 7 days
function renderWeeklySales() {
  const salesOrders = getSalesOrders(getOrders());
  const days = [];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    days.push({ key: dayKey(date.toISOString()), label: i === 0 ? "Today" : dayNames[date.getDay()], total: 0 });
  }
  for (let i = 0; i < salesOrders.length; i++) {
    const key = dayKey(salesOrders[i].createdAt);
    const day = days.find(function (d) { return d.key === key; });
    if (day) day.total += salesOrders[i].total;
  }
  let max = 0;
  for (let i = 0; i < days.length; i++) max = Math.max(max, days[i].total);

  let html = '<div class="column-chart">';
  for (let i = 0; i < days.length; i++) {
    const height = max === 0 ? 0 : Math.round(days[i].total / max * 100);
    html += '<div class="column"><span class="column-value">' + (days[i].total > 0 ? formatPrice(days[i].total).replace("Rs. ", "") : "") + '</span>' +
      '<span class="column-bar" style="height:' + height + '%" title="' + formatPrice(days[i].total) + '"></span>' +
      '<span class="column-label">' + days[i].label + '</span></div>';
  }
  html += '</div>';
  const weekTotal = days.reduce(function (sum, d) { return sum + d.total; }, 0);
  html += '<p class="muted small">Last 7 days: <strong>' + formatPrice(weekTotal) + '</strong></p>';
  document.getElementById("weekly-sales").innerHTML = html;
}

function renderDashboard() {
  renderStats();
  renderRecentOrders();
  renderPopularItems();
  renderWeeklySales();
  renderQueueWidget("admin-queue");
}

document.addEventListener("DOMContentLoaded", function () {
  if (!ADMIN_USER) return;
  renderDashboard();

  // A student placed an order in another tab -> update the numbers
  window.addEventListener("storage", function (event) {
    if (event.key === KEYS.orders || event.key === KEYS.menu || event.key === KEYS.users) {
      renderDashboard();
      renderAdminLayout();
    }
  });
});
