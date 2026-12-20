/* =========================================================
   admin-reports.js  –  Sales & Reports (admin/reports.html)
   All values are calculated from the saved orders.
   "Sales" = every order that was NOT rejected.
   ========================================================= */

// Returns the orders inside the chosen date range
function getOrdersInRange() {
  const range = document.getElementById("report-range").value;
  const orders = getOrders();
  if (range === "all") return orders;

  let from;
  let to = new Date();
  to.setHours(23, 59, 59, 999);

  if (range === "custom") {
    const fromValue = document.getElementById("report-from").value;
    const toValue = document.getElementById("report-to").value;
    if (!fromValue || !toValue) return orders;
    from = new Date(fromValue + "T00:00:00");
    to = new Date(toValue + "T23:59:59");
  } else {
    // "today" = 0 days back, "7" = last 7 days, "30" = last 30 days
    const daysBack = range === "today" ? 0 : Number(range) - 1;
    from = new Date();
    from.setDate(from.getDate() - daysBack);
    from.setHours(0, 0, 0, 0);
  }
  return orders.filter(function (o) {
    const date = new Date(o.createdAt);
    return date >= from && date <= to;
  });
}

function renderReport() {
  const range = document.getElementById("report-range").value;
  document.getElementById("custom-dates").hidden = range !== "custom";

  if (range === "custom") {
    const fromValue = document.getElementById("report-from").value;
    const toValue = document.getElementById("report-to").value;
    if (fromValue && toValue && fromValue > toValue) {
      showToast("The 'From' date must be before the 'To' date.", "error");
      return;
    }
  }

  const orders = getOrdersInRange();
  const salesOrders = getSalesOrders(orders);
  const totalSales = sumTotals(salesOrders);
  const completed = orders.filter(function (o) { return o.status === "Collected"; }).length;
  const rejected = orders.filter(function (o) { return o.status === "Rejected"; }).length;
  const discounts = salesOrders.reduce(function (sum, o) { return sum + o.discount; }, 0);
  const average = salesOrders.length ? totalSales / salesOrders.length : 0;

  const rangeSelect = document.getElementById("report-range");
  document.getElementById("report-period").textContent = "Period: " + rangeSelect.options[rangeSelect.selectedIndex].text +
    " · Generated " + formatDate(new Date().toISOString());

  // Summary cards
  const cards = [
    { label: "Total Sales", value: formatPrice(totalSales) },
    { label: "Total Orders", value: orders.length },
    { label: "Completed", value: completed },
    { label: "Rejected", value: rejected },
    { label: "Average Order", value: formatPrice(average) },
    { label: "Discounts Given", value: formatPrice(discounts) }
  ];
  document.getElementById("report-cards").innerHTML = cards.map(function (c) {
    return '<div class="stat-card"><span class="stat-label">' + c.label + '</span><strong class="stat-value">' + c.value + '</strong></div>';
  }).join("");

  // Popular food and deals
  document.getElementById("report-items").innerHTML = buildSalesTable(countItemSales(salesOrders, "menu").slice(0, 10), "No food sold in this period.");
  document.getElementById("report-deals").innerHTML = buildSalesTable(countItemSales(salesOrders, "deal"), "No deals sold in this period.");

  // Sales per day
  const byDay = {};
  for (let i = 0; i < salesOrders.length; i++) {
    const key = dayKey(salesOrders[i].createdAt);
    if (!byDay[key]) byDay[key] = { orders: 0, total: 0 };
    byDay[key].orders++;
    byDay[key].total += salesOrders[i].total;
  }
  const dayKeys = Object.keys(byDay).sort().reverse(); // newest day first
  const rows = dayKeys.map(function (key) {
    return { label: formatDate(key + "T12:00:00").split(",")[0] + " (" + byDay[key].orders + " orders)", value: byDay[key].total, text: formatPrice(byDay[key].total) };
  });
  document.getElementById("report-daily").innerHTML = buildBarListHTML(rows);

  // Status breakdown
  const statusRows = ORDER_STATUSES.map(function (status) {
    const count = orders.filter(function (o) { return o.status === status; }).length;
    return { label: status, value: count, text: String(count) };
  });
  document.getElementById("report-status").innerHTML = buildBarListHTML(statusRows);
}

// Download the orders of the chosen period as a CSV file (opens in Excel)
function exportOrdersCSV() {
  const orders = getOrdersInRange();
  if (orders.length === 0) {
    showToast("No orders in this period to export.", "error");
    return;
  }
  const header = ["orderNumber", "date", "studentName", "studentId", "contact", "items", "subtotal", "discount", "total", "pickupTime", "payment", "status", "groupName"];
  const rows = orders.map(function (o) {
    // "2x Zinger Burger (Patty: Double Patty); 1x Chai"
    const items = o.items.map(function (line) {
      const options = line.selectedOptions.map(function (opt) { return opt.group + ": " + opt.label; }).join(", ");
      return line.quantity + "x " + line.name + (options ? " (" + options + ")" : "") + (line.participant ? " for " + line.participant : "");
    }).join("; ");
    return [o.orderNumber, formatDate(o.createdAt), o.studentName, o.studentId, o.contact, items,
      o.subtotal, o.discount, o.total, o.pickupTime, o.payment, o.status, o.groupName || ""];
  });
  downloadCSV("campusbite-orders-" + new Date().toISOString().slice(0, 10) + ".csv", toCSV(header, rows));
  showToast(orders.length + " order(s) downloaded as CSV.", "success");
}

function buildSalesTable(rows, emptyText) {
  if (rows.length === 0) return '<p class="muted small">' + emptyText + '</p>';
  let html = '<table class="data-table compact"><thead><tr><th>#</th><th>Item</th><th>Qty</th><th>Revenue</th></tr></thead><tbody>';
  for (let i = 0; i < rows.length; i++) {
    html += '<tr><td>' + (i + 1) + '</td><td>' + escapeHTML(rows[i].name) + '</td><td>' + rows[i].quantity + '</td><td>' + formatPrice(rows[i].revenue) + '</td></tr>';
  }
  return html + '</tbody></table>';
}

document.addEventListener("DOMContentLoaded", function () {
  if (!ADMIN_USER) return;
  renderReport();
  document.getElementById("report-range").addEventListener("change", renderReport);
  document.getElementById("report-from").addEventListener("change", renderReport);
  document.getElementById("report-to").addEventListener("change", renderReport);
  document.getElementById("print-report").addEventListener("click", function () { window.print(); });
  document.getElementById("export-orders").addEventListener("click", exportOrdersCSV);
});
