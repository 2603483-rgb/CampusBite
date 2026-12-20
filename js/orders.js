/* =========================================================
   orders.js  –  Order confirmation + My Orders (tracking)
   ---------------------------------------------------------
   Status updates come from the admin dashboard. Both pages
   read the same "campusbite_orders" list, so a change made by
   the admin shows here (same browser only). If the admin page
   is open in another tab, the "storage" event refreshes this
   page automatically.
   ========================================================= */

// Steps shown in the progress tracker (Rejected is shown separately)
const TRACK_STEPS = ["Pending", "Accepted", "Preparing", "Ready for Pickup", "Collected"];

function findOrder(orderNumber) {
  return getOrders().find(function (o) { return o.orderNumber === orderNumber; });
}

// Progress bar with 5 steps
function buildTrackerHTML(status) {
  if (status === "Rejected") {
    return '<div class="notice notice-error small">Sorry, the café could not accept this order (for example, an item ran out). You have not been charged.</div>';
  }
  const currentIndex = TRACK_STEPS.indexOf(status);
  let html = '<ol class="tracker">';
  for (let i = 0; i < TRACK_STEPS.length; i++) {
    let stepClass = "";
    if (i < currentIndex) stepClass = "done";
    if (i === currentIndex) stepClass = "current";
    html += '<li class="' + stepClass + '"><span class="tracker-dot">' + (i < currentIndex ? ICONS.check : i + 1) + '</span><span class="tracker-label">' + TRACK_STEPS[i] + '</span></li>';
  }
  return html + '</ol>';
}

// Money + pickup details used on both pages
function buildOrderDetailsHTML(order) {
  return '<div class="order-details-grid">' +
    '<div><span class="muted small">Pickup time</span><strong>' + formatTime(order.pickupTime) + '</strong></div>' +
    '<div><span class="muted small">Est. preparation</span><strong>~' + order.estimatedPrep + ' min</strong></div>' +
    '<div><span class="muted small">Payment</span><strong>' + escapeHTML(order.payment) + '</strong><small class="muted">' + escapeHTML(order.paymentStatus) + '</small></div>' +
    '<div><span class="muted small">Total</span><strong class="price">' + formatPrice(order.total) + '</strong>' +
      (order.discount > 0 ? '<small class="success-text">Saved ' + formatPrice(order.discount) + '</small>' : '') + '</div>' +
  '</div>';
}

// ================= Confirmation page =================
function renderConfirmation() {
  const box = document.getElementById("confirmation-box");
  const order = findOrder(getUrlParam("order"));

  if (!order) {
    box.innerHTML = '<div class="empty-state"><h3>Order not found</h3><p>We could not find this order in this browser.</p><a class="btn btn-primary" href="my-orders.html">View My Orders</a></div>';
    return;
  }

  box.innerHTML =
    '<div class="confirm-card">' +
      '<div class="confirm-check">' + ICONS.check + '</div>' +
      '<h1>Order placed!</h1>' +
      '<p class="muted">' + (order.isGroup ? 'Your group order' + (order.groupName ? ' "' + escapeHTML(order.groupName) + '"' : '') + ' has' : 'Your order has') + ' been sent to the café. Show this number at the counter.</p>' +
      '<div class="order-number-ticket"><span>Order number</span><strong>' + escapeHTML(order.orderNumber) + '</strong></div>' +
      buildOrderDetailsHTML(order) +
      buildTrackerHTML(order.status) +
      '<div class="confirm-items"><h3>Items</h3>' + buildItemsListHTML(order.items) +
        (order.isGroup ? buildGroupBreakdownHTML(order.items) : '') +
        '<div class="summary-row"><span>Subtotal</span><span>' + formatPrice(order.subtotal) + '</span></div>' +
        (order.discount > 0 ? '<div class="summary-row discount"><span>Discount</span><span>-' + formatPrice(order.discount) + '</span></div>' : '') +
        '<div class="summary-row total"><span>Total</span><span>' + formatPrice(order.total) + '</span></div>' +
        (order.instructions ? '<p class="small"><strong>Instructions:</strong> ' + escapeHTML(order.instructions) + '</p>' : '') +
      '</div>' +
      '<p class="muted small">Preparation time is an estimate. Your order status will change when the café updates it.</p>' +
      '<div class="btn-row center"><a class="btn btn-primary" href="my-orders.html">Track My Orders</a><a class="btn btn-outline" href="menu.html">Back to Menu</a></div>' +
    '</div>';
}

// ================= My Orders page =================
let ordersTab = "all";
let lastKnownStatuses = {};  // orderNumber -> status (to notice admin changes)

function getMyOrders() {
  const user = getCurrentUser();
  if (!user) return [];
  return getOrders()
    .filter(function (o) { return o.userId === user.id; })
    .sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
}

function renderMyOrders() {
  const list = document.getElementById("orders-list");
  let orders = getMyOrders();
  const activeStatuses = ["Pending", "Accepted", "Preparing", "Ready for Pickup"];

  // Counts for the tabs
  const activeCount = orders.filter(function (o) { return activeStatuses.indexOf(o.status) !== -1; }).length;
  document.getElementById("count-all").textContent = orders.length;
  document.getElementById("count-active").textContent = activeCount;
  document.getElementById("count-past").textContent = orders.length - activeCount;

  if (ordersTab === "active") orders = orders.filter(function (o) { return activeStatuses.indexOf(o.status) !== -1; });
  if (ordersTab === "past") orders = orders.filter(function (o) { return activeStatuses.indexOf(o.status) === -1; });

  if (orders.length === 0) {
    list.innerHTML = '<div class="empty-state"><img src="assets/images/chai.svg" alt=""><h3>No orders here yet</h3>' +
      '<p>When you place an order it will appear here so you can track it.</p><a class="btn btn-primary" href="menu.html">Order Now</a></div>';
    return;
  }

  let html = "";
  for (let i = 0; i < orders.length; i++) {
    const order = orders[i];
    html += '<article class="order-card' + (order.status === "Ready for Pickup" ? ' ready' : '') + '">' +
      '<div class="order-card-head">' +
        '<div><h3>' + escapeHTML(order.orderNumber) + (order.isGroup ? ' <span class="tag tag-person">Group' + (order.groupName ? ': ' + escapeHTML(order.groupName) : '') + '</span>' : '') + '</h3>' +
        '<span class="muted small">Placed ' + formatDate(order.createdAt) + '</span></div>' +
        statusBadge(order.status) +
      '</div>' +
      (order.status === "Ready for Pickup" ? '<div class="notice notice-success small"><strong>Your food is ready!</strong> Collect it from the counter with your order number.</div>' : '') +
      buildTrackerHTML(order.status) +
      buildItemsListHTML(order.items) +
      buildOrderDetailsHTML(order) +
      '<div class="order-card-actions">' +
        '<button type="button" class="btn btn-outline btn-sm" data-reorder="' + escapeHTML(order.orderNumber) + '">Order again</button>' +
      '</div>' +
    '</article>';
  }
  list.innerHTML = html;
}

// Put the items of an old order back into the cart
function reorder(orderNumber) {
  const order = findOrder(orderNumber);
  if (!order) return;
  let added = 0;
  for (let i = 0; i < order.items.length; i++) {
    const line = order.items[i];
    const product = line.type === "deal" ? findDeal(line.itemId) : findMenuItem(line.itemId);
    if (product && isAvailable(product, line.type)) {
      if (addToCart(product, line.type, line.selectedOptions, line.quantity, "")) added++;
    }
  }
  if (added === 0) {
    showToast("Sorry, none of these items are available right now.", "error");
  } else {
    showToast(added + " item(s) added to your cart.", "success");
  }
}

// Remember statuses, and tell the student if something changed
function checkForStatusChanges(showMessages) {
  const orders = getMyOrders();
  for (let i = 0; i < orders.length; i++) {
    const old = lastKnownStatuses[orders[i].orderNumber];
    if (showMessages && old && old !== orders[i].status) {
      showToast("Order " + orders[i].orderNumber + " is now: " + orders[i].status, "info");
    }
    lastKnownStatuses[orders[i].orderNumber] = orders[i].status;
  }
}

document.addEventListener("DOMContentLoaded", function () {
  if (document.getElementById("confirmation-box")) {
    renderConfirmation();
    return;
  }

  const list = document.getElementById("orders-list");
  if (!list) return;
  if (!requireLogin()) return;

  checkForStatusChanges(false);
  renderMyOrders();

  document.getElementById("order-tabs").addEventListener("click", function (event) {
    const tab = event.target.closest(".chip");
    if (!tab) return;
    ordersTab = tab.dataset.tab;
    const tabs = document.querySelectorAll("#order-tabs .chip");
    for (let i = 0; i < tabs.length; i++) tabs[i].classList.remove("active");
    tab.classList.add("active");
    renderMyOrders();
  });

  document.getElementById("refresh-orders").addEventListener("click", function () {
    checkForStatusChanges(true);
    renderMyOrders();
    showToast("Order statuses refreshed.", "info");
  });

  list.addEventListener("click", function (event) {
    const button = event.target.closest("[data-reorder]");
    if (button) reorder(button.dataset.reorder);
  });

  // Admin changed an order in another tab of this browser -> update now
  window.addEventListener("storage", function (event) {
    if (event.key === KEYS.orders) {
      checkForStatusChanges(true);
      renderMyOrders();
    }
  });
});
