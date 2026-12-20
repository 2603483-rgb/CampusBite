/* =========================================================
   cart.js  –  Shopping cart
   ---------------------------------------------------------
   Part 1: cart functions used on many pages (add, remove,
           change quantity, calculate totals)
   Part 2: drawing the cart page (only runs on cart.html)
   The cart is an array saved in LocalStorage under
   "campusbite_cart".
   ========================================================= */

const MAX_QUANTITY = 20;          // most of one item per order
const DISCOUNT_THRESHOLD = 1500;  // spend this much on menu items...
const DISCOUNT_RATE = 0.10;       // ...and get 10% off them (deals are already discounted)

// ================= Part 1: cart functions =================

function getCart() {
  return getData(KEYS.cart, []);
}

function saveCart(cart) {
  saveData(KEYS.cart, cart);
  updateCartBadge();
}

// Two cart lines are "the same" only if the item AND every option AND the person match
function isSameCartLine(line, itemId, type, selectedOptions, participant) {
  return line.itemId === itemId &&
    line.type === type &&
    (line.participant || "") === (participant || "") &&
    JSON.stringify(line.selectedOptions) === JSON.stringify(selectedOptions);
}

/* Add a product to the cart.
   product         – menu item or deal object
   type            – "menu" or "deal"
   selectedOptions – array from the customizer
   quantity        – number
   participant     – friend's name for group orders, otherwise ""
   Returns true if it worked. */
function addToCart(product, type, selectedOptions, quantity, participant) {
  if (!isAvailable(product, type)) {
    showToast(product.name + " is currently unavailable.", "error");
    return false;
  }
  quantity = Number(quantity);
  if (!Number.isInteger(quantity) || quantity < 1) {
    showToast("Please choose a valid quantity.", "error");
    return false;
  }

  const cart = getCart();
  const existing = cart.find(function (line) {
    return isSameCartLine(line, product.id, type, selectedOptions, participant);
  });

  if (existing) {
    // Same item with the same options: just increase the quantity
    if (existing.quantity + quantity > MAX_QUANTITY) {
      showToast("You can order at most " + MAX_QUANTITY + " of the same item.", "error");
      return false;
    }
    existing.quantity += quantity;
  } else {
    cart.push({
      cartId: generateId("c"),
      itemId: product.id,
      type: type,
      name: product.name,
      image: product.image,
      basePrice: getBasePrice(product, type),
      originalPrice: type === "deal" ? product.originalPrice : null,
      prepTime: product.prepTime,
      selectedOptions: selectedOptions,
      unitPrice: calculateUnitPrice(getBasePrice(product, type), selectedOptions),
      quantity: Math.min(quantity, MAX_QUANTITY),
      participant: participant || ""
    });
  }
  saveCart(cart);
  return true;
}

// Quick "Add to Cart" button: uses the default options
function quickAddToCart(type, id) {
  const product = type === "deal" ? findDeal(id) : findMenuItem(id);
  if (!product) {
    showToast("Sorry, this item no longer exists.", "error");
    return;
  }
  if (addToCart(product, type, getDefaultOptions(product), 1, "")) {
    showToast(product.name + " added to cart.", "success");
  }
}

// change = +1 or -1
function changeQuantity(cartId, change) {
  const cart = getCart();
  const line = cart.find(function (l) { return l.cartId === cartId; });
  if (!line) return;
  const newQuantity = line.quantity + change;
  if (newQuantity < 1) {
    removeFromCart(cartId);
    return;
  }
  if (newQuantity > MAX_QUANTITY) {
    showToast("Maximum " + MAX_QUANTITY + " per item.", "error");
    return;
  }
  line.quantity = newQuantity;
  saveCart(cart);
}

function removeFromCart(cartId) {
  const cart = getCart().filter(function (l) { return l.cartId !== cartId; });
  saveCart(cart);
}

// Is the product still in the menu/deals and available? (admin may have changed it)
function isCartLineAvailable(line) {
  const product = line.type === "deal" ? findDeal(line.itemId) : findMenuItem(line.itemId);
  return product !== undefined && isAvailable(product, line.type);
}

/* Calculate all money values for a list of cart lines.
   Rule: 10% off MENU items when menu items reach Rs. 1,500.
   Deals are not discounted again (they already have a deal price). */
function calculateTotals(lines) {
  let menuSubtotal = 0;
  let dealSubtotal = 0;
  let dealSavings = 0;
  for (let i = 0; i < lines.length; i++) {
    const lineTotal = lines[i].unitPrice * lines[i].quantity;
    if (lines[i].type === "deal") {
      dealSubtotal += lineTotal;
      if (lines[i].originalPrice) {
        dealSavings += (lines[i].originalPrice - lines[i].basePrice) * lines[i].quantity;
      }
    } else {
      menuSubtotal += lineTotal;
    }
  }
  let discount = 0;
  if (menuSubtotal >= DISCOUNT_THRESHOLD) {
    discount = Math.round(menuSubtotal * DISCOUNT_RATE);
  }
  const subtotal = menuSubtotal + dealSubtotal;
  return {
    subtotal: subtotal,
    menuSubtotal: menuSubtotal,
    discount: discount,
    dealSavings: Math.max(0, dealSavings),
    total: subtotal - discount,
    amountForDiscount: Math.max(0, DISCOUNT_THRESHOLD - menuSubtotal)
  };
}

// HTML for the money summary box (used on cart and checkout pages)
function buildTotalsHTML(totals) {
  let html = '<div class="summary-row"><span>Subtotal</span><span>' + formatPrice(totals.subtotal) + '</span></div>';
  if (totals.discount > 0) {
    html += '<div class="summary-row discount"><span>Student discount (10% on menu items)</span><span>-' + formatPrice(totals.discount) + '</span></div>';
  } else if (totals.menuSubtotal > 0) {
    html += '<div class="summary-hint">Add ' + formatPrice(totals.amountForDiscount) + ' more in menu items to get 10% off.</div>';
  }
  if (totals.dealSavings > 0) {
    html += '<div class="summary-row discount"><span>Already saved with deals</span><span>' + formatPrice(totals.dealSavings) + '</span></div>';
  }
  html += '<div class="summary-row total"><span>Total</span><span>' + formatPrice(totals.total) + '</span></div>';
  return html;
}

// ================= Part 2: the cart page =================

function renderCartPage() {
  const listBox = document.getElementById("cart-items");
  const summaryBox = document.getElementById("cart-summary");
  const cart = getCart();

  if (cart.length === 0) {
    document.getElementById("cart-layout").innerHTML =
      '<div class="empty-state">' +
        '<img src="assets/images/combo-solo.svg" alt="">' +
        '<h3>Your cart is empty</h3>' +
        '<p>Hungry between lectures? Pick something from the menu or grab a student deal.</p>' +
        '<div class="btn-row center"><a class="btn btn-primary" href="menu.html">Browse Menu</a><a class="btn btn-outline" href="deals.html">See Deals</a></div>' +
      '</div>';
    return;
  }

  let html = "";
  let hasUnavailable = false;
  let isGroupCart = false;

  for (let i = 0; i < cart.length; i++) {
    const line = cart[i];
    const available = isCartLineAvailable(line);
    if (!available) hasUnavailable = true;
    if (line.participant) isGroupCart = true;
    const optionsText = formatOptions(line.selectedOptions);

    html += '<div class="cart-line' + (available ? '' : ' unavailable') + '">' +
      imageTag(line.image, line.name, "cart-line-img") +
      '<div class="cart-line-info">' +
        '<h3>' + escapeHTML(line.name) +
          (line.type === "deal" ? ' <span class="tag tag-deal">Deal</span>' : '') +
          (line.participant ? ' <span class="tag tag-person">for ' + escapeHTML(line.participant) + '</span>' : '') +
        '</h3>' +
        (optionsText ? '<p class="cart-line-options">' + optionsText + '</p>' : '') +
        '<p class="muted small">' + formatPrice(line.unitPrice) + ' each</p>' +
        (available ? '' : '<p class="error-text small">This item is no longer available. Please remove it to continue.</p>') +
      '</div>' +
      '<div class="cart-line-controls">' +
        '<div class="qty-stepper small">' +
          '<button type="button" data-action="minus" data-id="' + line.cartId + '" aria-label="Decrease">&minus;</button>' +
          '<span>' + line.quantity + '</span>' +
          '<button type="button" data-action="plus" data-id="' + line.cartId + '" aria-label="Increase">+</button>' +
        '</div>' +
        '<strong class="cart-line-total">' + formatPrice(line.unitPrice * line.quantity) + '</strong>' +
        '<button type="button" class="link-btn danger" data-action="remove" data-id="' + line.cartId + '">Remove</button>' +
      '</div>' +
    '</div>';
  }
  listBox.innerHTML = html;

  const totals = calculateTotals(cart);
  summaryBox.innerHTML =
    '<h3>Order Summary</h3>' +
    (isGroupCart ? '<div class="notice notice-info small">This cart contains a group order. It will be placed as one group order at checkout.</div>' : '') +
    buildTotalsHTML(totals) +
    (hasUnavailable ? '<div class="notice notice-error small">Remove unavailable items before checkout.</div>' : '') +
    '<button type="button" class="btn btn-primary btn-block" id="checkout-btn"' + (hasUnavailable ? ' disabled' : '') + '>Proceed to Checkout</button>' +
    '<a class="btn btn-ghost btn-block" href="menu.html">Continue Shopping</a>' +
    '<button type="button" class="link-btn danger center-text" id="clear-cart-btn">Clear cart</button>';

  document.getElementById("checkout-btn").addEventListener("click", function () {
    window.location.href = "checkout.html";
  });
  document.getElementById("clear-cart-btn").addEventListener("click", function () {
    if (confirm("Remove all items from your cart?")) {
      saveCart([]);
      localStorage.removeItem(KEYS.groupCheckout);
      renderCartPage();
    }
  });
}

// Only run on cart.html
document.addEventListener("DOMContentLoaded", function () {
  if (!document.getElementById("cart-layout")) return;
  renderCartPage();

  // One click listener for all +, - and Remove buttons (event delegation)
  document.getElementById("cart-layout").addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const id = button.dataset.id;
    if (button.dataset.action === "plus") changeQuantity(id, 1);
    if (button.dataset.action === "minus") changeQuantity(id, -1);
    if (button.dataset.action === "remove") {
      removeFromCart(id);
      showToast("Item removed from cart.", "info");
    }
    renderCartPage();
  });
});
