/* =========================================================
   queue.js  –  Smart Queue (estimated waiting time)
   ---------------------------------------------------------
   This is an ESTIMATE, not a real sensor or live system.
   It uses the orders saved in this browser.

   Formula (simple on purpose):
     1. Active orders = orders that are Pending, Accepted or Preparing
     2. Each order takes as long as its SLOWEST item
        (items in one order are cooked at the same time)
     3. Add those times together = total kitchen work (minutes)
     4. The café has KITCHEN_STAFF people cooking at once,
        so waiting time = total work / KITCHEN_STAFF
     5. Rush level: under 10 min = Low, 10–20 min = Moderate, over 20 = Busy
   ========================================================= */

const KITCHEN_STAFF = 2;
const ACTIVE_STATUSES = ["Pending", "Accepted", "Preparing"];

// Longest prep time inside one order
function getOrderPrepTime(order) {
  let longest = 0;
  for (let i = 0; i < order.items.length; i++) {
    const prep = Number(order.items[i].prepTime) || 0;
    if (prep > longest) longest = prep;
  }
  return longest;
}

// Returns an object with all queue information
function calculateQueue() {
  const orders = getOrders();
  let activeOrders = 0;
  let totalWorkMinutes = 0;

  for (let i = 0; i < orders.length; i++) {
    if (ACTIVE_STATUSES.indexOf(orders[i].status) !== -1) {
      activeOrders++;
      totalWorkMinutes += getOrderPrepTime(orders[i]);
    }
  }

  const waitMinutes = Math.ceil(totalWorkMinutes / KITCHEN_STAFF);

  let level = "Low Rush";
  let levelClass = "low";
  if (waitMinutes >= 20) {
    level = "Busy";
    levelClass = "busy";
  } else if (waitMinutes >= 10) {
    level = "Moderate Rush";
    levelClass = "moderate";
  }

  return {
    activeOrders: activeOrders,
    totalWorkMinutes: totalWorkMinutes,
    waitMinutes: waitMinutes,
    level: level,
    levelClass: levelClass
  };
}

// Draw the queue box inside the element with this id
function renderQueueWidget(containerId) {
  const box = document.getElementById(containerId);
  if (!box) return;
  const queue = calculateQueue();
  // The bar is full at 30 minutes
  const barPercent = Math.min(100, Math.round(queue.waitMinutes / 30 * 100));

  box.innerHTML =
    '<div class="queue-widget queue-' + queue.levelClass + '">' +
      '<div class="queue-head">' +
        '<span class="queue-title">' + ICONS.queue + ' Smart Queue</span>' +
        '<span class="queue-level"><span class="pulse-dot"></span>' + queue.level + '</span>' +
      '</div>' +
      '<div class="queue-numbers">' +
        '<div><strong>~' + queue.waitMinutes + ' min</strong><span>estimated wait</span></div>' +
        '<div><strong>' + queue.activeOrders + '</strong><span>active orders</span></div>' +
      '</div>' +
      '<div class="queue-bar"><span style="width:' + barPercent + '%"></span></div>' +
      '<details class="queue-explain">' +
        '<summary>How is this calculated?</summary>' +
        '<p>We add up the preparation time of every order that is Pending, Accepted or Preparing ' +
        '(' + queue.totalWorkMinutes + ' min of kitchen work) and divide it by ' + KITCHEN_STAFF +
        ' kitchen staff. This is only an estimate based on orders saved in this browser, not a guaranteed time.</p>' +
      '</details>' +
    '</div>';
}

// Re-draw every queue widget on the page if orders change in another tab (e.g. admin)
window.addEventListener("storage", function (event) {
  if (event.key !== KEYS.orders) return;
  const widgets = document.querySelectorAll("[data-queue-widget]");
  for (let i = 0; i < widgets.length; i++) renderQueueWidget(widgets[i].id);
});

// Any element with the attribute data-queue-widget gets a queue box automatically
document.addEventListener("DOMContentLoaded", function () {
  const widgets = document.querySelectorAll("[data-queue-widget]");
  for (let i = 0; i < widgets.length; i++) renderQueueWidget(widgets[i].id);
});
