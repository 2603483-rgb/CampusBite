/* =========================================================
   menu.js  –  Food cards + the Menu page
   ---------------------------------------------------------
   renderMenuCard() builds the HTML for one food card.
   It is reused on Home, Menu, Break-Time and Budget pages.
   The rest of the file runs the filters on menu.html.
   ========================================================= */

// Build the HTML for one food card. extraHTML is optional (e.g. "Ready in 6 min").
function renderMenuCard(item, extraHTML) {
  const available = item.available === true;
  const hasOptions = item.options && item.options.length > 0;
  return '<article class="food-card' + (available ? '' : ' sold-out') + '">' +
    '<div class="food-card-media">' +
      imageTag(item.image, item.name) +
      '<span class="availability ' + (available ? 'in' : 'out') + '">' + (available ? 'Available' : 'Sold out') + '</span>' +
      (item.popularity >= 85 ? '<span class="badge-popular">Popular</span>' : '') +
    '</div>' +
    '<div class="food-card-body">' +
      '<span class="food-card-cat">' + escapeHTML(item.category) + '</span>' +
      '<h3>' + escapeHTML(item.name) + '</h3>' +
      '<p class="food-card-desc">' + escapeHTML(item.description) + '</p>' +
      '<div class="food-card-meta">' +
        '<span>' + ICONS.clock + ' ~' + item.prepTime + ' min</span>' +
        (hasOptions ? '<span class="customizable">Customizable</span>' : '') +
      '</div>' +
      (extraHTML || '') +
      '<div class="food-card-footer">' +
        '<span class="price">' + formatPrice(item.price) + '</span>' +
        '<div class="btn-row">' +
          '<button type="button" class="btn btn-outline btn-sm" data-action="customize" data-type="menu" data-id="' + item.id + '">' + (hasOptions ? 'Customize' : 'Details') + '</button>' +
          '<button type="button" class="btn btn-primary btn-sm" data-action="add" data-type="menu" data-id="' + item.id + '"' + (available ? '' : ' disabled') + '>' + (available ? 'Add' : 'Sold out') + '</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
  '</article>';
}

/* One click listener for a whole container of cards (event delegation).
   Works for both food cards and deal cards because buttons carry
   data-action, data-type and data-id.                               */
function attachCardEvents(container) {
  if (!container) return;
  container.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const type = button.dataset.type;
    const id = button.dataset.id;
    if (button.dataset.action === "customize") openCustomizerById(type, id);
    if (button.dataset.action === "add") quickAddToCart(type, id);
  });
}

// ================= Menu page =================

// The current filter settings
const menuFilters = {
  category: "All",
  search: "",
  sort: "recommended",
  availableOnly: false
};

function renderCategoryChips() {
  const chipBox = document.getElementById("category-chips");
  const allCategories = ["All"].concat(CATEGORIES).concat(["Deals & Combos"]);
  let html = "";
  for (let i = 0; i < allCategories.length; i++) {
    const name = allCategories[i];
    const active = name === menuFilters.category ? " active" : "";
    html += '<button type="button" class="chip' + active + '" data-category="' + escapeHTML(name) + '">' + escapeHTML(name) + '</button>';
  }
  chipBox.innerHTML = html;
}

// Sort a copy of the list according to the chosen option
function sortItems(items, sortBy, priceField) {
  const sorted = items.slice(); // copy, so the original order stays the same
  if (sortBy === "price-low") sorted.sort(function (a, b) { return a[priceField] - b[priceField]; });
  if (sortBy === "price-high") sorted.sort(function (a, b) { return b[priceField] - a[priceField]; });
  if (sortBy === "popular") sorted.sort(function (a, b) { return b.popularity - a.popularity; });
  if (sortBy === "fastest") sorted.sort(function (a, b) { return a.prepTime - b.prepTime; });
  return sorted;
}

function renderMenuPage() {
  const grid = document.getElementById("menu-grid");
  const countText = document.getElementById("results-count");
  const searchText = menuFilters.search.trim().toLowerCase();

  // Special category: show student deals instead of menu items
  if (menuFilters.category === "Deals & Combos") {
    let deals = getDeals().filter(function (deal) {
      const matchesSearch = deal.name.toLowerCase().includes(searchText) || deal.items.join(" ").toLowerCase().includes(searchText);
      return deal.active && matchesSearch;
    });
    deals = sortItems(deals, menuFilters.sort, "dealPrice");
    countText.textContent = deals.length + " deal" + (deals.length === 1 ? "" : "s") + " found";
    grid.className = "card-grid deal-grid";
    grid.innerHTML = deals.length ? deals.map(renderDealCard).join("") : emptyResultsHTML();
    return;
  }

  // Normal menu items: apply all filters one after another
  let items = getMenu().filter(function (item) {
    const matchesCategory = menuFilters.category === "All" || item.category === menuFilters.category;
    const matchesSearch = item.name.toLowerCase().includes(searchText) ||
      item.description.toLowerCase().includes(searchText) ||
      item.category.toLowerCase().includes(searchText);
    const matchesAvailability = !menuFilters.availableOnly || item.available;
    return matchesCategory && matchesSearch && matchesAvailability;
  });
  items = sortItems(items, menuFilters.sort, "price");

  countText.textContent = items.length + " item" + (items.length === 1 ? "" : "s") + " found";
  grid.className = "card-grid";
  grid.innerHTML = items.length ? items.map(function (item) { return renderMenuCard(item); }).join("") : emptyResultsHTML();
}

function emptyResultsHTML() {
  return '<div class="empty-state wide">' +
    '<h3>No food matches your search</h3>' +
    '<p>Try a different word, choose another category or turn off "Available only".</p>' +
    '<button type="button" class="btn btn-outline" id="clear-filters">Clear filters</button>' +
  '</div>';
}

function clearMenuFilters() {
  menuFilters.category = "All";
  menuFilters.search = "";
  menuFilters.sort = "recommended";
  menuFilters.availableOnly = false;
  document.getElementById("menu-search").value = "";
  document.getElementById("menu-sort").value = "recommended";
  document.getElementById("available-only").checked = false;
  renderCategoryChips();
  renderMenuPage();
}

document.addEventListener("DOMContentLoaded", function () {
  const grid = document.getElementById("menu-grid");
  if (!grid) return; // not on menu.html

  // Allow links like menu.html?category=Burgers or menu.html?search=chai
  const categoryFromUrl = getUrlParam("category");
  if (categoryFromUrl && (CATEGORIES.indexOf(categoryFromUrl) !== -1 || categoryFromUrl === "Deals & Combos")) {
    menuFilters.category = categoryFromUrl;
  }
  const searchFromUrl = getUrlParam("search");
  if (searchFromUrl) {
    menuFilters.search = searchFromUrl;
    document.getElementById("menu-search").value = searchFromUrl;
  }

  renderCategoryChips();
  renderMenuPage();
  attachCardEvents(grid);

  document.getElementById("category-chips").addEventListener("click", function (event) {
    const chip = event.target.closest(".chip");
    if (!chip) return;
    menuFilters.category = chip.dataset.category;
    renderCategoryChips();
    renderMenuPage();
  });
  document.getElementById("menu-search").addEventListener("input", function (event) {
    menuFilters.search = event.target.value;
    renderMenuPage();
  });
  document.getElementById("menu-sort").addEventListener("change", function (event) {
    menuFilters.sort = event.target.value;
    renderMenuPage();
  });
  document.getElementById("available-only").addEventListener("change", function (event) {
    menuFilters.availableOnly = event.target.checked;
    renderMenuPage();
  });
  // "Clear filters" button inside the empty message
  grid.addEventListener("click", function (event) {
    if (event.target.id === "clear-filters") clearMenuFilters();
  });
});
