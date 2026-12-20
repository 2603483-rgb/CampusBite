/* =========================================================
   checkout.js  –  Checkout form and placing an order
   ---------------------------------------------------------
   Steps when "Place Order" is clicked:
     1. Validate the form
     2. Build an order object from the cart
     3. Give it a unique order number
     4. Save it in "campusbite_orders"
     5. Empty the cart and open the confirmation page
   Online payment is a SIMULATION. No card details are asked
   for or saved.
   ========================================================= */

const PHONE_PATTERN = /^03\d{2}-?\d{7}$/;   // Pakistani mobile, e.g. 0300-1234567

// "CB-1219-0009" (normal) or "GRP-1219-0009" (group order)
function generateOrderNumber(isGroup) {
  const counter = getData(KEYS.orderCounter, 0) + 1;
  saveData(KEYS.orderCounter, counter);
  const now = new Date();
  const datePart = String(now.getMonth() + 1).padStart(2, "0") + String(now.getDate()).padStart(2, "0");
  return (isGroup ? "GRP-" : "CB-") + datePart + "-" + String(counter).padStart(4, "0");
}

// Longest prep time in the cart = how long the whole order takes
function getLongestPrep(cart) {
  let longest = 0;
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].prepTime > longest) longest = cart[i].prepTime;
  }
  return longest;
}

// Fill the pickup-time dropdown with times every 5 minutes
function fillPickupTimes(cart) {
  const select = document.getElementById("pickup-time");
  const queue = calculateQueue();
  const earliestMinutes = queue.waitMinutes + getLongestPrep(cart);

  // Earliest time, rounded UP to the next 5 minutes
  const time = new Date(Date.now() + earliestMinutes * 60000);
  time.setSeconds(0, 0);
  const extra = (5 - (time.getMinutes() % 5)) % 5;
  time.setMinutes(time.getMinutes() + extra);

  let html = "";
  for (let i = 0; i < 36; i++) { // next 3 hours
    const value = String(time.getHours()).padStart(2, "0") + ":" + String(time.getMinutes()).padStart(2, "0");
    html += '<option value="' + value + '">' + formatTime(value) + (i === 0 ? " (earliest)" : "") + '</option>';
    time.setMinutes(time.getMinutes() + 5);
  }
  select.innerHTML = html;
  document.getElementById("pickup-hint").textContent =
    "Earliest pickup is based on your slowest item (~" + getLongestPrep(cart) + " min) plus the current queue estimate (~" + queue.waitMinutes + " min).";
}

function renderCheckoutSummary(cart) {
  const totals = calculateTotals(cart);
  const isGroup = cart.some(function (line) { return line.participant; });
  const groupInfo = getData(KEYS.groupCheckout, null);

  document.getElementById("checkout-summary").innerHTML =
    '<h3>Your Order</h3>' +
    (isGroup ? '<div class="notice notice-info small"><strong>Group order' + (groupInfo ? ': ' + escapeHTML(groupInfo.groupName) : '') + '</strong><br>One order number will be created for everyone.</div>' : '') +
    buildItemsListHTML(cart) +
    (isGroup ? buildGroupBreakdownHTML(cart) : '') +
    '<div class="summary-totals">' + buildTotalsHTML(totals) + '</div>' +
    '<p class="muted small">' + ICONS.clock + ' Estimated preparation: ~' + getLongestPrep(cart) + ' min after the café accepts your order.</p>';
}

function validateCheckout() {
  const form = document.getElementById("checkout-form");
  clearFieldErrors(form);
  let valid = true;

  const nameInput = document.getElementById("co-name");
  const idInput = document.getElementById("co-student-id");
  const phoneInput = document.getElementById("co-phone");
  const pickupInput = document.getElementById("pickup-time");
  const notesInput = document.getElementById("co-notes");

  if (nameInput.value.trim().length < 3) {
    showFieldError(nameInput, "Please enter your name.");
    valid = false;
  }
  if (idInput.value.trim().length < 4) {
    showFieldError(idInput, "Please enter your student ID.");
    valid = false;
  }
  if (!PHONE_PATTERN.test(phoneInput.value.trim())) {
    showFieldError(phoneInput, "Enter a valid mobile number, e.g. 0300-1234567.");
    valid = false;
  }
  if (!pickupInput.value) {
    showFieldError(pickupInput, "Please choose a pickup time.");
    valid = false;
  }
  if (notesInput.value.length > 200) {
    showFieldError(notesInput, "Special instructions can be at most 200 characters.");
    valid = false;
  }
  if (!document.querySelector('input[name="payment"]:checked')) {
    showToast("Please choose a payment method.", "error");
    valid = false;
  }
  return valid;
}

function placeOrder(user) {
  const cart = getCart();

  // Safety checks: never save an empty or invalid order
  if (cart.length === 0) {
    showToast("Your cart is empty.", "error");
    return;
  }
  for (let i = 0; i < cart.length; i++) {
    if (!isCartLineAvailable(cart[i])) {
      showToast(cart[i].name + " is no longer available. Please update your cart.", "error");
      return;
    }
  }

  const totals = calculateTotals(cart);
  const isGroup = cart.some(function (line) { return line.participant; });
  const groupInfo = getData(KEYS.groupCheckout, null);
  const payment = document.querySelector('input[name="payment"]:checked').value;
  const now = new Date().toISOString();

  const order = {
    orderNumber: generateOrderNumber(isGroup),
    userId: user.id,
    studentName: document.getElementById("co-name").value.trim(),
    studentId: document.getElementById("co-student-id").value.trim().toUpperCase(),
    contact: document.getElementById("co-phone").value.trim(),
    items: cart,
    subtotal: totals.subtotal,
    discount: totals.discount,
    total: totals.total,
    pickupTime: document.getElementById("pickup-time").value,
    payment: payment,
    paymentStatus: payment === "Simulated Online Payment" ? "Paid (simulated)" : "To be paid at pickup",
    instructions: document.getElementById("co-notes").value.trim(),
    status: "Pending",
    createdAt: now,
    updatedAt: now,
    estimatedPrep: getLongestPrep(cart),
    isGroup: isGroup,
    groupName: isGroup && groupInfo ? groupInfo.groupName : ""
  };

  const orders = getOrders();
  orders.push(order);
  saveOrders(orders);

  // Each ordered item becomes a little more "popular" (used for sorting the menu)
  increasePopularity(cart);

  // Empty the cart and any group order draft
  saveCart([]);
  localStorage.removeItem(KEYS.groupCheckout);
  if (isGroup) localStorage.removeItem(KEYS.groupDraft);

  window.location.href = "confirmation.html?order=" + encodeURIComponent(order.orderNumber);
}

function increasePopularity(cart) {
  const menu = getMenu();
  const deals = getDeals();
  for (let i = 0; i < cart.length; i++) {
    const list = cart[i].type === "deal" ? deals : menu;
    const product = list.find(function (p) { return p.id === cart[i].itemId; });
    if (product) product.popularity = (product.popularity || 0) + cart[i].quantity;
  }
  saveMenu(menu);
  saveDeals(deals);
}

document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("checkout-form");
  if (!form) return;

  const user = requireLogin();
  if (!user) return;

  const cart = getCart();
  if (cart.length === 0) {
    document.getElementById("checkout-layout").innerHTML =
      '<div class="empty-state"><img src="assets/images/combo-solo.svg" alt=""><h3>Nothing to check out</h3>' +
      '<p>Your cart is empty. Add some food first.</p><a class="btn btn-primary" href="menu.html">Browse Menu</a></div>';
    return;
  }
  if (cart.some(function (line) { return !isCartLineAvailable(line); })) {
    showToast("Some items are unavailable. Please update your cart.", "error");
    setTimeout(function () { window.location.href = "cart.html"; }, 1200);
    return;
  }

  // Pre-fill from the logged-in account
  document.getElementById("co-name").value = user.name;
  document.getElementById("co-student-id").value = user.role === "admin" ? "" : user.studentId;

  fillPickupTimes(cart);
  renderCheckoutSummary(cart);

  // Show the "simulated payment" note only when that option is chosen
  const paymentBox = document.getElementById("payment-options");
  paymentBox.addEventListener("change", function () {
    const online = document.querySelector('input[name="payment"]:checked').value === "Simulated Online Payment";
    document.getElementById("online-note").hidden = !online;
  });

  // Character counter for instructions
  const notes = document.getElementById("co-notes");
  notes.addEventListener("input", function () {
    document.getElementById("notes-count").textContent = notes.value.length + "/200";
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!validateCheckout()) return;

    const button = document.getElementById("place-order-btn");
    const payment = document.querySelector('input[name="payment"]:checked').value;
    button.disabled = true;

    if (payment === "Simulated Online Payment") {
      // Pretend to contact a payment gateway for 1.5 seconds
      button.textContent = "Processing demo payment...";
      document.getElementById("payment-overlay").classList.add("open");
      setTimeout(function () { placeOrder(user); }, 1500);
    } else {
      button.textContent = "Placing order...";
      placeOrder(user);
    }
  });
});
