/* =========================================================
   admin-menu.js  –  Manage Menu Items (admin/menu.html)
   Add, edit, delete, change availability and options.
   Changes are saved to "campusbite_menu" and appear on the
   student menu straight away.
   ========================================================= */

let editingItemId = null;  // null = adding a new item

function renderMenuTable() {
  const search = document.getElementById("menu-admin-search").value.trim().toLowerCase();
  const category = document.getElementById("menu-admin-category").value;
  const fotdId = getData(KEYS.foodOfTheDay, null);

  const items = getMenu().filter(function (item) {
    return (category === "All" || item.category === category) && item.name.toLowerCase().includes(search);
  });

  document.getElementById("menu-count").textContent = items.length + " item" + (items.length === 1 ? "" : "s");
  const body = document.getElementById("menu-table-body");
  if (items.length === 0) {
    body.innerHTML = '<tr><td colspan="7" class="center-text muted">No items found.</td></tr>';
    return;
  }

  let html = "";
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    html += '<tr>' +
      '<td data-label="Item"><div class="table-item">' + imageTag(item.image, item.name) +
        '<div><strong>' + escapeHTML(item.name) + '</strong>' + (item.id === fotdId ? ' <span class="tag tag-deal">Food of the Day</span>' : '') +
        '<small>' + (item.options.length ? item.options.length + ' option group(s)' : 'No options') + '</small></div></div></td>' +
      '<td data-label="Category">' + escapeHTML(item.category) + '</td>' +
      '<td data-label="Price">' + formatPrice(item.price) + '</td>' +
      '<td data-label="Prep">' + item.prepTime + ' min</td>' +
      '<td data-label="Available"><label class="switch"><input type="checkbox" data-toggle="' + item.id + '"' + (item.available ? ' checked' : '') + '><span></span></label></td>' +
      '<td class="table-actions">' +
        '<button type="button" class="btn btn-outline btn-sm" data-edit="' + item.id + '">Edit</button>' +
        '<button type="button" class="btn btn-ghost btn-sm danger" data-delete="' + item.id + '">Delete</button>' +
      '</td></tr>';
  }
  body.innerHTML = html;
}

function openItemForm(itemId) {
  const form = document.getElementById("item-form");
  form.reset();
  clearFieldErrors(form);
  editingItemId = itemId;
  const item = itemId ? findMenuItem(itemId) : null;

  document.getElementById("item-form-title").textContent = item ? "Edit " + item.name : "Add Menu Item";
  document.getElementById("item-name").value = item ? item.name : "";
  document.getElementById("item-category").value = item ? item.category : CATEGORIES[0];
  document.getElementById("item-description").value = item ? item.description : "";
  document.getElementById("item-price").value = item ? item.price : "";
  document.getElementById("item-prep").value = item ? item.prepTime : "";
  document.getElementById("item-available").checked = item ? item.available : true;
  document.getElementById("item-options").value = item ? optionsToText(item.options) : "";
  fillImageSelect(document.getElementById("item-image"), item ? item.image : IMAGE_LIBRARY[0]);
  updateImagePreview();
  openModal("item-modal");
}

function updateImagePreview() {
  const path = document.getElementById("item-image").value;
  document.getElementById("item-image-preview").innerHTML = imageTag(path, "Preview");
}

function saveItem(event) {
  event.preventDefault();
  const form = event.target;
  clearFieldErrors(form);

  const nameInput = document.getElementById("item-name");
  const descInput = document.getElementById("item-description");
  const priceInput = document.getElementById("item-price");
  const prepInput = document.getElementById("item-prep");
  const optionsInput = document.getElementById("item-options");

  const name = nameInput.value.trim();
  const description = descInput.value.trim();
  const price = Number(priceInput.value);
  const prepTime = Number(prepInput.value);
  const menu = getMenu();
  let valid = true;

  if (name.length < 2 || name.length > 40) {
    showFieldError(nameInput, "Name must be 2–40 characters.");
    valid = false;
  } else if (menu.some(function (m) { return m.name.toLowerCase() === name.toLowerCase() && m.id !== editingItemId; })) {
    showFieldError(nameInput, "Another item already has this name.");
    valid = false;
  }
  if (description.length < 5) {
    showFieldError(descInput, "Please write a short description (at least 5 characters).");
    valid = false;
  }
  if (!priceInput.value || !Number.isInteger(price) || price < 10 || price > 20000) {
    showFieldError(priceInput, "Price must be a whole number between Rs. 10 and Rs. 20,000.");
    valid = false;
  }
  if (!prepInput.value || !Number.isInteger(prepTime) || prepTime < 1 || prepTime > 60) {
    showFieldError(prepInput, "Preparation time must be 1–60 minutes.");
    valid = false;
  }
  const parsed = textToOptions(optionsInput.value);
  if (parsed.error) {
    showFieldError(optionsInput, parsed.error);
    valid = false;
  }
  if (!valid) {
    showToast("Please fix the highlighted fields.", "error");
    return;
  }

  const itemData = {
    name: name,
    category: document.getElementById("item-category").value,
    description: description,
    price: price,
    prepTime: prepTime,
    available: document.getElementById("item-available").checked,
    image: document.getElementById("item-image").value,
    options: parsed.options
  };

  if (editingItemId) {
    const item = menu.find(function (m) { return m.id === editingItemId; });
    Object.assign(item, itemData); // copy the new values into the existing item
    showToast(name + " updated.", "success");
  } else {
    itemData.id = generateId("m");
    itemData.popularity = 0;
    menu.push(itemData);
    showToast(name + " added to the menu.", "success");
  }
  saveMenu(menu);
  closeModal("item-modal");
  renderMenuTable();
}

function toggleAvailability(itemId, available) {
  const menu = getMenu();
  const item = menu.find(function (m) { return m.id === itemId; });
  if (!item) return;
  item.available = available;
  saveMenu(menu);
  showToast(item.name + (available ? " is now available." : " marked as sold out."), "info");
}

function deleteItem(itemId) {
  const item = findMenuItem(itemId);
  if (!item) return;
  if (getData(KEYS.foodOfTheDay, null) === itemId) {
    showToast("This is the Food of the Day. Choose another Food of the Day first.", "error");
    return;
  }
  if (!confirm("Delete \"" + item.name + "\" from the menu? Past orders will keep their details.")) return;
  saveMenu(getMenu().filter(function (m) { return m.id !== itemId; }));
  showToast(item.name + " deleted.", "success");
  renderMenuTable();
}

document.addEventListener("DOMContentLoaded", function () {
  if (!ADMIN_USER) return;

  // Fill both category dropdowns
  const filter = document.getElementById("menu-admin-category");
  const formSelect = document.getElementById("item-category");
  for (let i = 0; i < CATEGORIES.length; i++) {
    const option = '<option value="' + escapeHTML(CATEGORIES[i]) + '">' + escapeHTML(CATEGORIES[i]) + '</option>';
    filter.innerHTML += option;
    formSelect.innerHTML += option;
  }

  renderMenuTable();
  document.getElementById("menu-admin-search").addEventListener("input", renderMenuTable);
  document.getElementById("menu-admin-category").addEventListener("change", renderMenuTable);
  document.getElementById("add-item-btn").addEventListener("click", function () { openItemForm(null); });
  document.getElementById("item-form").addEventListener("submit", saveItem);
  document.getElementById("item-image").addEventListener("change", updateImagePreview);

  const table = document.getElementById("menu-table-body");
  table.addEventListener("click", function (event) {
    const edit = event.target.closest("[data-edit]");
    const del = event.target.closest("[data-delete]");
    if (edit) openItemForm(edit.dataset.edit);
    if (del) deleteItem(del.dataset.delete);
  });
  table.addEventListener("change", function (event) {
    if (event.target.dataset.toggle) toggleAvailability(event.target.dataset.toggle, event.target.checked);
  });
});
