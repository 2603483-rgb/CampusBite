/* =========================================================
   group-order.js  –  Group Ordering
   ---------------------------------------------------------
   Friends sitting together build ONE order on ONE device.
   (There is no online invite or multi-device sharing — this
   is a frontend-only project.)

   The group is saved while you build it ("campusbite_group_draft"):
     { groupName: "CS Section B", participants: [
         { id, name, items: [ cart-style lines ] } ] }

   "Proceed to Checkout" copies every friend's items into the
   cart, each marked with the friend's name (participant).
   Checkout then creates one GRP- order number.
   ========================================================= */

const MAX_PARTICIPANTS = 10;
let pickerParticipantId = null;   // which friend we are choosing food for

function getGroup() {
  const group = getData(KEYS.groupDraft, null);
  if (group && Array.isArray(group.participants)) return group;
  return { groupName: "", participants: [] };
}

function saveGroup(group) {
  saveData(KEYS.groupDraft, group);
}

function participantSubtotal(person) {
  let total = 0;
  for (let i = 0; i < person.items.length; i++) total += person.items[i].unitPrice * person.items[i].quantity;
  return total;
}

// ---------------- Drawing the page ----------------
function renderGroup() {
  const group = getGroup();
  document.getElementById("group-name").value = group.groupName;
  const list = document.getElementById("participants");

  if (group.participants.length === 0) {
    list.innerHTML = '<div class="empty-state wide"><img src="assets/images/combo-group.svg" alt=""><h3>No one in the group yet</h3>' +
      '<p>Add the names of the friends ordering with you, then add food for each person.</p></div>';
  } else {
    let html = "";
    for (let p = 0; p < group.participants.length; p++) {
      const person = group.participants[p];
      html += '<div class="participant-card">' +
        '<div class="participant-head">' +
          '<span class="avatar">' + escapeHTML(person.name.charAt(0).toUpperCase()) + '</span>' +
          '<h3>' + escapeHTML(person.name) + '</h3>' +
          '<button type="button" class="link-btn danger" data-remove-person="' + person.id + '">Remove</button>' +
        '</div>';

      if (person.items.length === 0) {
        html += '<p class="muted small">No food added yet.</p>';
      } else {
        html += '<ul class="participant-items">';
        for (let i = 0; i < person.items.length; i++) {
          const line = person.items[i];
          const optionsText = formatOptions(line.selectedOptions);
          html += '<li><div><strong>' + line.quantity + '&times; ' + escapeHTML(line.name) + '</strong>' +
            (optionsText ? '<small>' + optionsText + '</small>' : '') + '</div>' +
            '<span>' + formatPrice(line.unitPrice * line.quantity) + '</span>' +
            '<button type="button" class="icon-btn" aria-label="Remove item" data-remove-item="' + line.cartId + '" data-person="' + person.id + '">' + ICONS.close + '</button></li>';
        }
        html += '</ul>';
      }
      html += '<div class="participant-foot">' +
          '<button type="button" class="btn btn-outline btn-sm" data-add-food="' + person.id + '">+ Add food</button>' +
          '<span>Subtotal <strong>' + formatPrice(participantSubtotal(person)) + '</strong></span>' +
        '</div>' +
      '</div>';
    }
    list.innerHTML = html;
  }
  renderGroupSummary(group);
}

function renderGroupSummary(group) {
  const box = document.getElementById("group-summary");
  const allItems = [];
  for (let p = 0; p < group.participants.length; p++) {
    for (let i = 0; i < group.participants[p].items.length; i++) allItems.push(group.participants[p].items[i]);
  }
  const totals = calculateTotals(allItems);

  let rows = "";
  for (let p = 0; p < group.participants.length; p++) {
    const person = group.participants[p];
    rows += '<div class="summary-row"><span>' + escapeHTML(person.name) + ' <small class="muted">(' + person.items.length + ' item' + (person.items.length === 1 ? '' : 's') + ')</small></span><span>' + formatPrice(participantSubtotal(person)) + '</span></div>';
  }

  box.innerHTML =
    '<h3>Group Bill</h3>' +
    '<p class="muted small">' + group.participants.length + ' ' + (group.participants.length === 1 ? 'person' : 'people') + (group.groupName ? ' &middot; ' + escapeHTML(group.groupName) : '') + '</p>' +
    (rows || '<p class="muted small">Add people to see the bill.</p>') +
    '<div class="summary-totals">' + buildTotalsHTML(totals) + '</div>' +
    '<button type="button" class="btn btn-primary btn-block" id="group-checkout">Proceed to Checkout</button>' +
    '<button type="button" class="link-btn danger center-text" id="group-clear">Start over</button>';

  document.getElementById("group-checkout").addEventListener("click", proceedToCheckout);
  document.getElementById("group-clear").addEventListener("click", function () {
    if (confirm("Remove the whole group and all selected food?")) {
      localStorage.removeItem(KEYS.groupDraft);
      renderGroup();
    }
  });
}

// ---------------- Actions ----------------
function addParticipant(event) {
  event.preventDefault();
  const input = document.getElementById("participant-name");
  const name = input.value.trim();
  const group = getGroup();

  if (name.length < 2 || name.length > 30) {
    showToast("Enter a name between 2 and 30 characters.", "error");
    return;
  }
  if (group.participants.length >= MAX_PARTICIPANTS) {
    showToast("A group can have at most " + MAX_PARTICIPANTS + " people.", "error");
    return;
  }
  const duplicate = group.participants.some(function (p) { return p.name.toLowerCase() === name.toLowerCase(); });
  if (duplicate) {
    showToast(name + " is already in the group.", "error");
    return;
  }
  group.participants.push({ id: generateId("p"), name: name, items: [] });
  saveGroup(group);
  input.value = "";
  input.focus();
  renderGroup();
}

function removeParticipant(personId) {
  const group = getGroup();
  const person = group.participants.find(function (p) { return p.id === personId; });
  if (!person) return;
  if (person.items.length > 0 && !confirm("Remove " + person.name + " and their food?")) return;
  group.participants = group.participants.filter(function (p) { return p.id !== personId; });
  saveGroup(group);
  renderGroup();
}

function removeItem(personId, cartId) {
  const group = getGroup();
  const person = group.participants.find(function (p) { return p.id === personId; });
  if (!person) return;
  person.items = person.items.filter(function (line) { return line.cartId !== cartId; });
  saveGroup(group);
  renderGroup();
}

// Build one food line for a friend (same shape as a cart line)
function buildGroupLine(product, type, selectedOptions, quantity, personName) {
  return {
    cartId: generateId("g"),
    itemId: product.id,
    type: type,
    name: product.name,
    image: product.image,
    basePrice: getBasePrice(product, type),
    originalPrice: type === "deal" ? product.originalPrice : null,
    prepTime: product.prepTime,
    selectedOptions: selectedOptions,
    unitPrice: calculateUnitPrice(getBasePrice(product, type), selectedOptions),
    quantity: quantity,
    participant: personName
  };
}

// Called by the customizer pop-up when a friend's food is confirmed
function addItemToParticipant(personId, product, type, result) {
  const group = getGroup();
  const person = group.participants.find(function (p) { return p.id === personId; });
  if (!person) return;
  person.items.push(buildGroupLine(product, type, result.selectedOptions, result.quantity, person.name));
  saveGroup(group);
  showToast(product.name + " added for " + person.name + ".", "success");
  renderGroup();
}

// ---------------- Food picker pop-up ----------------
function openPicker(personId) {
  pickerParticipantId = personId;
  const person = getGroup().participants.find(function (p) { return p.id === personId; });
  document.getElementById("picker-title").textContent = "Add food for " + (person ? person.name : "");
  document.getElementById("picker-search").value = "";
  renderPickerList();
  document.getElementById("picker").classList.add("open");
  document.body.classList.add("no-scroll");
  document.getElementById("picker-search").focus();
}

function closePicker() {
  document.getElementById("picker").classList.remove("open");
  document.body.classList.remove("no-scroll");
}

function renderPickerList() {
  const search = document.getElementById("picker-search").value.trim().toLowerCase();
  const items = getMenu().filter(function (item) {
    return item.available && item.name.toLowerCase().includes(search);
  });
  const box = document.getElementById("picker-list");
  if (items.length === 0) {
    box.innerHTML = '<p class="muted center-text">No available food matches "' + escapeHTML(search) + '".</p>';
    return;
  }
  let html = "";
  for (let i = 0; i < items.length; i++) {
    html += '<button type="button" class="picker-item" data-pick="' + items[i].id + '">' +
      imageTag(items[i].image, items[i].name) +
      '<span><strong>' + escapeHTML(items[i].name) + '</strong><small>' + escapeHTML(items[i].category) + '</small></span>' +
      '<span class="price">' + formatPrice(items[i].price) + '</span></button>';
  }
  box.innerHTML = html;
}

function pickFood(itemId) {
  const product = findMenuItem(itemId);
  const personId = pickerParticipantId;
  const person = getGroup().participants.find(function (p) { return p.id === personId; });
  if (!product || !person) return;
  closePicker();
  // Re-use the normal customizer, but send the result to this friend instead of the cart
  openCustomizer(product, "menu", {
    buttonText: "Add for " + person.name,
    onConfirm: function (result) { addItemToParticipant(personId, product, "menu", result); }
  });
}

// ---------------- Checkout ----------------
function proceedToCheckout() {
  const group = getGroup();
  const groupName = document.getElementById("group-name").value.trim();

  if (groupName.length < 2) {
    showToast("Please give your group a name.", "error");
    document.getElementById("group-name").focus();
    return;
  }
  if (group.participants.length < 2) {
    showToast("A group order needs at least 2 people.", "error");
    return;
  }
  const emptyPerson = group.participants.find(function (p) { return p.items.length === 0; });
  if (emptyPerson) {
    showToast(emptyPerson.name + " has not chosen any food yet.", "error");
    return;
  }
  // Check nothing became unavailable while building the group
  for (let p = 0; p < group.participants.length; p++) {
    for (let i = 0; i < group.participants[p].items.length; i++) {
      const line = group.participants[p].items[i];
      if (!isCartLineAvailable(line)) {
        showToast(line.name + " (for " + group.participants[p].name + ") is no longer available.", "error");
        return;
      }
    }
  }
  if (getCart().length > 0 && !confirm("Your current cart will be replaced by this group order. Continue?")) {
    return;
  }

  // Copy every friend's items into the cart
  const cart = [];
  for (let p = 0; p < group.participants.length; p++) {
    for (let i = 0; i < group.participants[p].items.length; i++) {
      cart.push(group.participants[p].items[i]);
    }
  }
  group.groupName = groupName;
  saveGroup(group);
  saveCart(cart);
  saveData(KEYS.groupCheckout, { groupName: groupName, people: group.participants.length });
  window.location.href = "checkout.html";
}

// ---------------- Page setup ----------------
document.addEventListener("DOMContentLoaded", function () {
  if (!document.getElementById("participants")) return;

  renderGroup();
  document.getElementById("participant-form").addEventListener("submit", addParticipant);

  // Save the group name as the student types
  document.getElementById("group-name").addEventListener("input", function (event) {
    const group = getGroup();
    group.groupName = event.target.value;
    saveGroup(group);
    renderGroupSummary(group);
  });

  // Buttons inside participant cards
  document.getElementById("participants").addEventListener("click", function (event) {
    const addFood = event.target.closest("[data-add-food]");
    const removePerson = event.target.closest("[data-remove-person]");
    const removeLine = event.target.closest("[data-remove-item]");
    if (addFood) openPicker(addFood.dataset.addFood);
    if (removePerson) removeParticipant(removePerson.dataset.removePerson);
    if (removeLine) removeItem(removeLine.dataset.person, removeLine.dataset.removeItem);
  });

  // Picker pop-up
  document.getElementById("picker-search").addEventListener("input", renderPickerList);
  document.getElementById("picker-close").addEventListener("click", closePicker);
  document.getElementById("picker").addEventListener("click", function (event) {
    if (event.target.id === "picker") closePicker();
    const item = event.target.closest("[data-pick]");
    if (item) pickFood(item.dataset.pick);
  });

  // Demo helper: fill in the example from the project brief
  document.getElementById("group-example").addEventListener("click", loadExampleGroup);
});

// Fills the group with 4 friends so the feature is quick to demonstrate
function loadExampleGroup() {
  if (getGroup().participants.length > 0 && !confirm("Replace the current group with the example group?")) return;
  const example = [
    { name: "Ali", itemId: "m08" },
    { name: "Sara", itemId: "m05" },
    { name: "Usman", itemId: "m16" },
    { name: "Fatima", itemId: "m11" }
  ];
  const group = { groupName: "Lab Partners", participants: [] };
  for (let i = 0; i < example.length; i++) {
    const person = { id: generateId("p"), name: example[i].name, items: [] };
    const product = findMenuItem(example[i].itemId);
    if (product && product.available) {
      person.items.push(buildGroupLine(product, "menu", getDefaultOptions(product), 1, person.name));
    }
    group.participants.push(person);
  }
  // Usman also gets a cold coffee, like in the example
  const coffee = findMenuItem("m26");
  if (coffee && coffee.available) {
    group.participants[2].items.push(buildGroupLine(coffee, "menu", getDefaultOptions(coffee), 1, "Usman"));
  }
  saveGroup(group);
  renderGroup();
  showToast("Example group loaded. Try adding or customizing food!", "success");
}
