/* =========================================================
   admin-orders.js  –  Manage Orders (admin/orders.html)
   ---------------------------------------------------------
   Orders can only move forward in this order:
     Pending -> Accepted -> Preparing -> Ready for Pickup -> Collected
   Pending or Accepted orders can also be Rejected.
   The new status is saved in LocalStorage, so the student's
   "My Orders" page shows it.
   ========================================================= */

// Which buttons each status shows
const NEXT_ACTIONS = {
  "Pending": [{ text: "Accept", status: "Accepted", style: "btn-primary" }, { text: "Reject", status: "Rejected", style: "btn-danger" }],
  "Accepted": [{ text: "Mark Preparing", status: "Preparing", style: "btn-primary" }, { text: "Reject", status: "Rejected", style: "btn-danger" }],
  "Preparing": [{ text: "Mark Ready for Pickup", status: "Ready for Pickup", style: "btn-primary" }],
  "Ready for Pickup": [{ text: "Mark Collected", status: "Collected", style: "btn-success" }],
  "Collected": [],
  "Rejected": []
};

let orderStatusFilter = "All";

// Is moving from oldStatus to newStatus allowed?
function isValidStatusChange(oldStatus, newStatus) {
  const actions = NEXT_ACTIONS[oldStatus] || [];
  return actions.some(function (action) { return action.status === newStatus; });
}

function updateOrderStatus(orderNumber, newStatus) {
  const orders = getOrders();
  const order = orders.find(function (o) { return o.orderNumber === orderNumber; });
  if (!order) {
    showToast("Order not found.", "error");
    return;
  }
  if (!isValidStatusChange(order.status, newStatus)) {
    showToast("Cannot change a " + order.status + " order to " + newStatus + ".", "error");
    return;
  }
  if (newStatus === "Rejected" && !confirm("Reject order " + orderNumber + "? The student will see it as rejected.")) {
    return;
  }
  order.status = newStatus;
  order.updatedAt = new Date().toISOString();
  saveOrders(orders);
  showToast(orderNumber + " is now " + newStatus + ".", "success");
  renderOrders();
  renderAdminLayout(); // update the pending badge in the sidebar
}

function renderStatusChips() {
  const orders = getOrders();
  const filters = ["All"].concat(ORDER_STATUSES);
  let html = "";
  for (let i = 0; i < filters.length; i++) {
    const count = filters[i] === "All" ? orders.length : orders.filter(function (o) { return o.status === filters[i]; }).length;
    html += '<button type="button" class="chip' + (filters[i] === orderStatusFilter ? ' active' : '') + '" data-status="' + filters[i] + '">' +
      filters[i] + ' <span class="chip-count">' + count + '</span></button>';
  }
  document.getElementById("status-chips").innerHTML = html;
}

function renderOrders() {
  renderStatusChips();
  const search = document.getElementById("order-search").value.trim().toLowerCase();
  const sortBy = document.getElementById("order-sort").value;

  let orders = getOrders().filter(function (o) {
    const matchesStatus = orderStatusFilter === "All" || o.status === orderStatusFilter;
    const matchesSearch = o.orderNumber.toLowerCase().includes(search) ||
      o.studentName.toLowerCase().includes(search) ||
      o.studentId.toLowerCase().includes(search);
    return matchesStatus && matchesSearch;
  });

  orders.sort(function (a, b) {
    if (sortBy === "pickup") return a.pickupTime.localeCompare(b.pickupTime);
    if (sortBy === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
    return new Date(b.createdAt) - new Date(a.createdAt); // newest first
  });

  const box = document.getElementById("orders-board");
  if (orders.length === 0) {
    box.innerHTML = '<div class="empty-state wide"><h3>No orders found</h3><p>Try another status or search term.</p></div>';
    return;
  }

  let html = "";
  for (let i = 0; i < orders.length; i++) {
    const o = orders[i];
    const actions = NEXT_ACTIONS[o.status] || [];
    let buttons = "";
    for (let a = 0; a < actions.length; a++) {
      buttons += '<button type="button" class="btn btn-sm ' + actions[a].style + '" data-order="' + escapeHTML(o.orderNumber) + '" data-status="' + actions[a].status + '">' + actions[a].text + '</button>';
    }
    if (buttons === "") buttons = '<span class="muted small">No further actions (' + o.status.toLowerCase() + ')</span>';

    html += '<article class="admin-order-card status-border-' + o.status.toLowerCase().replace(/ /g, "-") + '">' +
      '<div class="admin-order-head">' +
        '<div><h3>' + escapeHTML(o.orderNumber) + (o.isGroup ? ' <span class="tag tag-person">Group' + (o.groupName ? ': ' + escapeHTML(o.groupName) : '') + '</span>' : '') + '</h3>' +
        '<span class="muted small">' + formatDate(o.createdAt) + '</span></div>' +
        statusBadge(o.status) +
      '</div>' +
      '<div class="admin-order-student">' +
        '<div><span class="muted small">Student</span><strong>' + escapeHTML(o.studentName) + '</strong><small>' + escapeHTML(o.studentId) + ' &middot; ' + escapeHTML(o.contact) + '</small></div>' +
        '<div><span class="muted small">Pickup</span><strong>' + formatTime(o.pickupTime) + '</strong><small>~' + o.estimatedPrep + ' min prep</small></div>' +
        '<div><span class="muted small">Total</span><strong>' + formatPrice(o.total) + '</strong><small>' + escapeHTML(o.payment) + '</small></div>' +
      '</div>' +
      buildItemsListHTML(o.items) +
      (o.instructions ? '<div class="notice notice-info small"><strong>Note from student:</strong> ' + escapeHTML(o.instructions) + '</div>' : '') +
      '<div class="admin-order-actions">' + buttons + '</div>' +
    '</article>';
  }
  box.innerHTML = html;
}

document.addEventListener("DOMContentLoaded", function () {
  if (!ADMIN_USER) return;

  // Allow links like orders.html?status=Pending
  const statusFromUrl = getUrlParam("status");
  if (statusFromUrl && ORDER_STATUSES.indexOf(statusFromUrl) !== -1) orderStatusFilter = statusFromUrl;

  renderOrders();

  document.getElementById("status-chips").addEventListener("click", function (event) {
    const chip = event.target.closest(".chip");
    if (!chip) return;
    orderStatusFilter = chip.dataset.status;
    renderOrders();
  });
  document.getElementById("order-search").addEventListener("input", renderOrders);
  document.getElementById("order-sort").addEventListener("change", renderOrders);

  document.getElementById("orders-board").addEventListener("click", function (event) {
    const button = event.target.closest("button[data-order]");
    if (button) updateOrderStatus(button.dataset.order, button.dataset.status);
  });

  // New order placed in a student tab of this browser
  window.addEventListener("storage", function (event) {
    if (event.key === KEYS.orders) {
      renderOrders();
      renderAdminLayout();
      showToast("Orders updated.", "info");
    }
  });
});
