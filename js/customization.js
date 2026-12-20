/* =========================================================
   customization.js  –  The "Customize" pop-up (modal)
   ---------------------------------------------------------
   One pop-up is shared by the Menu, Deals, Home, Break-Time,
   Budget Bites and Group Ordering pages.
   It reads the "options" array of the chosen item, shows
   radio buttons (choose one) or checkboxes (choose many),
   and updates the price every time the student changes
   something.
   ========================================================= */

// Remembers what is currently open in the pop-up
let customizer = {
  product: null,     // the menu item or deal object
  type: "menu",      // "menu" or "deal"
  quantity: 1,
  onConfirm: null    // function to run when the student clicks the button
};

// Base price of a product (deals use dealPrice, menu items use price)
function getBasePrice(product, type) {
  return type === "deal" ? product.dealPrice : product.price;
}

// Is this product available right now?
function isAvailable(product, type) {
  return type === "deal" ? product.active === true : product.available === true;
}

// Default selection: the FIRST choice of every "single" group, nothing in "multiple" groups
function getDefaultOptions(product) {
  const selected = [];
  const groups = product.options || [];
  for (let i = 0; i < groups.length; i++) {
    if (groups[i].type === "single" && groups[i].choices.length > 0) {
      const choice = groups[i].choices[0];
      selected.push({ group: groups[i].title, label: choice.label, price: choice.price });
    }
  }
  return selected;
}

// Base price + all extra prices
function calculateUnitPrice(basePrice, selectedOptions) {
  let total = basePrice;
  for (let i = 0; i < selectedOptions.length; i++) {
    total += selectedOptions[i].price;
  }
  return total;
}

// Create the pop-up HTML once and add it to the page
function createCustomizerModal() {
  if (document.getElementById("customizer")) return;
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.id = "customizer";
  overlay.innerHTML =
    '<div class="modal modal-customizer" role="dialog" aria-modal="true" aria-labelledby="cz-name">' +
      '<button class="modal-close" type="button" id="cz-close" aria-label="Close">' + ICONS.close + '</button>' +
      '<div class="cz-body">' +
        '<div id="cz-info"></div>' +
        '<form id="cz-form"></form>' +
      '</div>' +
      '<div class="cz-footer">' +
        '<div class="cz-summary" id="cz-summary"></div>' +
        '<div class="cz-actions">' +
          '<div class="qty-stepper">' +
            '<button type="button" id="cz-minus" aria-label="Decrease quantity">&minus;</button>' +
            '<span id="cz-qty">1</span>' +
            '<button type="button" id="cz-plus" aria-label="Increase quantity">+</button>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-block" id="cz-confirm">Add to Cart</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(overlay);

  // Close when clicking the X, the dark background, or pressing Escape
  document.getElementById("cz-close").addEventListener("click", closeCustomizer);
  overlay.addEventListener("click", function (event) {
    if (event.target === overlay) closeCustomizer();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeCustomizer();
  });

  // Any change in the form = recalculate the price
  document.getElementById("cz-form").addEventListener("change", updateCustomizerPrice);

  document.getElementById("cz-minus").addEventListener("click", function () {
    if (customizer.quantity > 1) customizer.quantity--;
    updateCustomizerPrice();
  });
  document.getElementById("cz-plus").addEventListener("click", function () {
    if (customizer.quantity < MAX_QUANTITY) customizer.quantity++;
    updateCustomizerPrice();
  });
  document.getElementById("cz-confirm").addEventListener("click", confirmCustomizer);
}

/* Open the pop-up.
   settings (optional): { onConfirm: function, buttonText: "Add for Ali" } */
function openCustomizer(product, type, settings) {
  createCustomizerModal();
  settings = settings || {};
  customizer.product = product;
  customizer.type = type;
  customizer.quantity = 1;
  customizer.onConfirm = settings.onConfirm || null;
  customizer.buttonText = settings.buttonText || "Add to Cart";

  // Information section (different for deals and menu items)
  let info = '<div class="cz-head">' +
    '<div class="cz-thumb">' + imageTag(product.image, product.name) + '</div>' +
    '<div><span class="tag">' + (type === "deal" ? "Student Deal &middot; Serves " + escapeHTML(product.serves) : escapeHTML(product.category)) + '</span>' +
    '<h2 id="cz-name">' + escapeHTML(product.name) + '</h2>' +
    '<p class="muted">' + escapeHTML(type === "deal" ? product.tagline : product.description) + '</p></div>' +
  '</div>';
  if (type === "deal") {
    info += '<ul class="deal-items">';
    for (let i = 0; i < product.items.length; i++) info += '<li>' + escapeHTML(product.items[i]) + '</li>';
    info += '</ul>';
  }
  info += '<div class="cz-meta"><span>' + ICONS.clock + ' ~' + product.prepTime + ' min prep</span><span>Base price ' + formatPrice(getBasePrice(product, type)) + '</span></div>';
  document.getElementById("cz-info").innerHTML = info;

  // Build one fieldset per option group
  const groups = product.options || [];
  let formHTML = "";
  if (groups.length === 0) {
    formHTML = '<p class="muted small">This item has no customization options.</p>';
  }
  for (let g = 0; g < groups.length; g++) {
    const group = groups[g];
    const inputType = group.type === "single" ? "radio" : "checkbox";
    formHTML += '<fieldset class="option-group"><legend>' + escapeHTML(group.title) +
      '<small>' + (group.type === "single" ? "Choose 1" : "Optional") + '</small></legend>';
    for (let c = 0; c < group.choices.length; c++) {
      const choice = group.choices[c];
      const checked = group.type === "single" && c === 0 ? " checked" : "";
      let priceText = "";
      if (choice.price > 0) priceText = "+" + formatPrice(choice.price);
      if (choice.price < 0) priceText = "-" + formatPrice(-choice.price);
      formHTML += '<label class="option-choice">' +
        '<input type="' + inputType + '" name="group-' + g + '" value="' + c + '"' + checked + '>' +
        '<span class="option-label">' + escapeHTML(choice.label) + '</span>' +
        '<span class="option-price">' + priceText + '</span>' +
      '</label>';
    }
    formHTML += '</fieldset>';
  }
  document.getElementById("cz-form").innerHTML = formHTML;

  updateCustomizerPrice();
  document.getElementById("customizer").classList.add("open");
  document.body.classList.add("no-scroll");
}

function closeCustomizer() {
  const modal = document.getElementById("customizer");
  if (modal) modal.classList.remove("open");
  document.body.classList.remove("no-scroll");
}

// Read which radio buttons/checkboxes are ticked
function readSelectedOptions() {
  const selected = [];
  const groups = customizer.product.options || [];
  for (let g = 0; g < groups.length; g++) {
    const inputs = document.querySelectorAll('#cz-form input[name="group-' + g + '"]:checked');
    for (let i = 0; i < inputs.length; i++) {
      const choice = groups[g].choices[Number(inputs[i].value)];
      selected.push({ group: groups[g].title, label: choice.label, price: choice.price });
    }
  }
  return selected;
}

// Make sure every "Choose 1" group has a choice
function validateSelections() {
  const groups = customizer.product.options || [];
  for (let g = 0; g < groups.length; g++) {
    if (groups[g].type === "single") {
      const picked = document.querySelector('#cz-form input[name="group-' + g + '"]:checked');
      if (!picked) return "Please choose an option for \"" + groups[g].title + "\".";
    }
  }
  return "";
}

// Recalculate and show the live price
function updateCustomizerPrice() {
  const selected = readSelectedOptions();
  const unitPrice = calculateUnitPrice(getBasePrice(customizer.product, customizer.type), selected);
  const total = unitPrice * customizer.quantity;

  document.getElementById("cz-qty").textContent = customizer.quantity;
  const summaryText = formatOptions(selected);
  document.getElementById("cz-summary").innerHTML = summaryText
    ? '<span class="muted small">Your selection:</span> ' + summaryText
    : '<span class="muted small">Standard item, no changes.</span>';

  const button = document.getElementById("cz-confirm");
  if (!isAvailable(customizer.product, customizer.type)) {
    button.disabled = true;
    button.textContent = "Currently unavailable";
  } else {
    button.disabled = false;
    button.textContent = customizer.buttonText + " · " + formatPrice(total);
  }
}

function confirmCustomizer() {
  const error = validateSelections();
  if (error) {
    showToast(error, "error");
    return;
  }
  const selected = readSelectedOptions();
  const unitPrice = calculateUnitPrice(getBasePrice(customizer.product, customizer.type), selected);
  const result = { selectedOptions: selected, unitPrice: unitPrice, quantity: customizer.quantity };

  if (customizer.onConfirm) {
    // A page gave its own action (e.g. Group Ordering adds to a friend)
    customizer.onConfirm(result);
  } else {
    // Normal action: add to the cart
    const added = addToCart(customizer.product, customizer.type, selected, customizer.quantity, "");
    if (added) showToast(customizer.product.name + " added to cart.", "success");
  }
  closeCustomizer();
}

// Open the pop-up using only an id (used by buttons on cards)
function openCustomizerById(type, id) {
  const product = type === "deal" ? findDeal(id) : findMenuItem(id);
  if (!product) {
    showToast("Sorry, this item no longer exists.", "error");
    return;
  }
  openCustomizer(product, type);
}
