/* =========================================================
   admin-deals.js  –  Manage Student Deals (admin/deals.html)
   Add, edit, delete, activate/deactivate deals.
   Saved to "campusbite_deals"; shown on the Home and Deals pages.
   ========================================================= */

let editingDealId = null;

function renderDealsTable() {
  const deals = getDeals();
  const body = document.getElementById("deals-table-body");
  document.getElementById("deal-count").textContent = deals.length + " deal" + (deals.length === 1 ? "" : "s") + " (" +
    deals.filter(function (d) { return d.active; }).length + " active)";

  if (deals.length === 0) {
    body.innerHTML = '<tr><td colspan="6" class="center-text muted">No deals yet. Click "Add Deal" to create one.</td></tr>';
    return;
  }

  let html = "";
  for (let i = 0; i < deals.length; i++) {
    const deal = deals[i];
    const percent = getSavingPercent(deal);
    html += '<tr>' +
      '<td data-label="Deal"><div class="table-item">' + imageTag(deal.image, deal.name) +
        '<div><strong>' + escapeHTML(deal.name) + '</strong><small>' + escapeHTML(deal.items.join(", ")) + '</small></div></div></td>' +
      '<td data-label="Serves">' + escapeHTML(deal.serves) + '</td>' +
      '<td data-label="Price"><span class="old-price">' + formatPrice(deal.originalPrice) + '</span><br><strong>' + formatPrice(deal.dealPrice) + '</strong>' +
        (percent > 0 ? ' <span class="tag tag-deal">-' + percent + '%</span>' : '') + '</td>' +
      '<td data-label="Options">' + deal.options.length + ' group(s)</td>' +
      '<td data-label="Active"><label class="switch"><input type="checkbox" data-toggle="' + deal.id + '"' + (deal.active ? ' checked' : '') + '><span></span></label></td>' +
      '<td class="table-actions">' +
        '<button type="button" class="btn btn-outline btn-sm" data-edit="' + deal.id + '">Edit</button>' +
        '<button type="button" class="btn btn-ghost btn-sm danger" data-delete="' + deal.id + '">Delete</button>' +
      '</td></tr>';
  }
  body.innerHTML = html;
}

function openDealForm(dealId) {
  const form = document.getElementById("deal-form");
  form.reset();
  clearFieldErrors(form);
  editingDealId = dealId;
  const deal = dealId ? findDeal(dealId) : null;

  document.getElementById("deal-form-title").textContent = deal ? "Edit " + deal.name : "Add Student Deal";
  document.getElementById("deal-name").value = deal ? deal.name : "";
  document.getElementById("deal-tagline").value = deal ? deal.tagline : "";
  document.getElementById("deal-serves").value = deal ? deal.serves : "";
  document.getElementById("deal-items").value = deal ? deal.items.join("\n") : "";
  document.getElementById("deal-original").value = deal ? deal.originalPrice : "";
  document.getElementById("deal-price").value = deal ? deal.dealPrice : "";
  document.getElementById("deal-prep").value = deal ? deal.prepTime : "";
  document.getElementById("deal-active").checked = deal ? deal.active : true;
  document.getElementById("deal-options").value = deal ? optionsToText(deal.options) : "";
  fillImageSelect(document.getElementById("deal-image"), deal ? deal.image : "assets/images/combo-solo.svg");
  updateDealPreview();
  openModal("deal-modal");
}

function updateDealPreview() {
  document.getElementById("deal-image-preview").innerHTML = imageTag(document.getElementById("deal-image").value, "Preview");
  const original = Number(document.getElementById("deal-original").value);
  const price = Number(document.getElementById("deal-price").value);
  const text = document.getElementById("deal-saving-preview");
  if (original > 0 && price > 0 && price < original) {
    text.textContent = "Students save " + formatPrice(original - price) + " (" + Math.round((original - price) / original * 100) + "%)";
  } else {
    text.textContent = "";
  }
}

function saveDeal(event) {
  event.preventDefault();
  const form = event.target;
  clearFieldErrors(form);

  const nameInput = document.getElementById("deal-name");
  const taglineInput = document.getElementById("deal-tagline");
  const servesInput = document.getElementById("deal-serves");
  const itemsInput = document.getElementById("deal-items");
  const originalInput = document.getElementById("deal-original");
  const priceInput = document.getElementById("deal-price");
  const prepInput = document.getElementById("deal-prep");
  const optionsInput = document.getElementById("deal-options");

  const name = nameInput.value.trim();
  const serves = servesInput.value.trim();
  const items = itemsInput.value.split("\n").map(function (line) { return line.trim(); }).filter(function (line) { return line !== ""; });
  const originalPrice = Number(originalInput.value);
  const dealPrice = Number(priceInput.value);
  const prepTime = Number(prepInput.value);
  const deals = getDeals();
  let valid = true;

  if (name.length < 3 || name.length > 40) {
    showFieldError(nameInput, "Deal name must be 3–40 characters.");
    valid = false;
  } else if (deals.some(function (d) { return d.name.toLowerCase() === name.toLowerCase() && d.id !== editingDealId; })) {
    showFieldError(nameInput, "Another deal already has this name.");
    valid = false;
  }
  if (taglineInput.value.trim().length < 5) {
    showFieldError(taglineInput, "Write a short tagline (at least 5 characters).");
    valid = false;
  }
  // "1", "2", "4-5", "6-8" ...
  if (!/^\d{1,2}(-\d{1,2})?$/.test(serves) || parseInt(serves, 10) < 1) {
    showFieldError(servesInput, "Enter a number like 2, or a range like 4-5.");
    valid = false;
  }
  if (items.length === 0) {
    showFieldError(itemsInput, "List at least one included item (one per line).");
    valid = false;
  }
  if (!originalInput.value || !Number.isInteger(originalPrice) || originalPrice < 50) {
    showFieldError(originalInput, "Enter the normal price of these items (whole number, at least Rs. 50).");
    valid = false;
  }
  if (!priceInput.value || !Number.isInteger(dealPrice) || dealPrice < 50) {
    showFieldError(priceInput, "Enter a valid deal price (whole number, at least Rs. 50).");
    valid = false;
  } else if (dealPrice > originalPrice) {
    showFieldError(priceInput, "The deal price should not be more than the original price.");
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

  const dealData = {
    name: name,
    tagline: taglineInput.value.trim(),
    serves: serves,
    items: items,
    originalPrice: originalPrice,
    dealPrice: dealPrice,
    prepTime: prepTime,
    active: document.getElementById("deal-active").checked,
    image: document.getElementById("deal-image").value,
    options: parsed.options
  };

  if (editingDealId) {
    Object.assign(deals.find(function (d) { return d.id === editingDealId; }), dealData);
    showToast(name + " updated.", "success");
  } else {
    dealData.id = generateId("d");
    dealData.popularity = 0;
    deals.push(dealData);
    showToast(name + " created.", "success");
  }
  saveDeals(deals);
  closeModal("deal-modal");
  renderDealsTable();
}

function toggleDeal(dealId, active) {
  const deals = getDeals();
  const deal = deals.find(function (d) { return d.id === dealId; });
  if (!deal) return;
  deal.active = active;
  saveDeals(deals);
  showToast(deal.name + (active ? " activated." : " deactivated (hidden from students)."), "info");
  renderDealsTable();
}

function deleteDeal(dealId) {
  const deal = findDeal(dealId);
  if (!deal) return;
  if (!confirm("Delete \"" + deal.name + "\"? Tip: you can deactivate it instead to hide it temporarily.")) return;
  saveDeals(getDeals().filter(function (d) { return d.id !== dealId; }));
  showToast(deal.name + " deleted.", "success");
  renderDealsTable();
}

document.addEventListener("DOMContentLoaded", function () {
  if (!ADMIN_USER) return;
  renderDealsTable();

  document.getElementById("add-deal-btn").addEventListener("click", function () { openDealForm(null); });
  document.getElementById("deal-form").addEventListener("submit", saveDeal);
  document.getElementById("deal-image").addEventListener("change", updateDealPreview);
  document.getElementById("deal-original").addEventListener("input", updateDealPreview);
  document.getElementById("deal-price").addEventListener("input", updateDealPreview);

  const table = document.getElementById("deals-table-body");
  table.addEventListener("click", function (event) {
    const edit = event.target.closest("[data-edit]");
    const del = event.target.closest("[data-delete]");
    if (edit) openDealForm(edit.dataset.edit);
    if (del) deleteDeal(del.dataset.delete);
  });
  table.addEventListener("change", function (event) {
    if (event.target.dataset.toggle) toggleDeal(event.target.dataset.toggle, event.target.checked);
  });
});
