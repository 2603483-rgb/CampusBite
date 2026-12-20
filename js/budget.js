/* =========================================================
   budget.js  –  Budget Bites
   ---------------------------------------------------------
   1. Single items that cost <= budget
   2. Combos that cost <= budget:
        main + drink   and   main + snack + drink
   3. Student deals that cost <= budget
   Prices use the item's default options (the first choice of
   each "choose 1" group), which is exactly what "Add" puts in
   the cart. Nothing above the budget is ever shown.
   ========================================================= */

const MAIN_CATEGORIES = ["Parathas & Rolls", "Burgers", "Desi Food", "Pizza & Pasta"];
const MAX_COMBOS = 6;

// Price of an item with its default options
function getDefaultPrice(item) {
  return calculateUnitPrice(item.price, getDefaultOptions(item));
}

// Build every main+drink and main+snack+drink combo that fits the budget
function findCombos(budget, menu) {
  const mains = menu.filter(function (i) { return MAIN_CATEGORIES.indexOf(i.category) !== -1; });
  const snacks = menu.filter(function (i) { return i.category === "Snacks"; });
  const drinks = menu.filter(function (i) { return i.category === "Drinks"; });
  const combos = [];

  for (let m = 0; m < mains.length; m++) {
    for (let d = 0; d < drinks.length; d++) {
      const pairTotal = getDefaultPrice(mains[m]) + getDefaultPrice(drinks[d]);
      if (pairTotal <= budget) {
        combos.push({ items: [mains[m], drinks[d]], total: pairTotal });
      }
      for (let s = 0; s < snacks.length; s++) {
        const tripleTotal = pairTotal + getDefaultPrice(snacks[s]);
        if (tripleTotal <= budget) {
          combos.push({ items: [mains[m], snacks[s], drinks[d]], total: tripleTotal });
        }
      }
    }
  }

  // Best use of the budget first (closest to the budget), then more items
  combos.sort(function (a, b) { return b.total - a.total || b.items.length - a.items.length; });

  // Keep variety: don't use the same main dish twice
  const chosen = [];
  const usedMains = [];
  for (let i = 0; i < combos.length && chosen.length < MAX_COMBOS; i++) {
    const mainId = combos[i].items[0].id;
    if (usedMains.indexOf(mainId) === -1) {
      chosen.push(combos[i]);
      usedMains.push(mainId);
    }
  }
  return chosen;
}

function renderBudgetResults() {
  const input = document.getElementById("budget-input");
  const budget = Number(input.value);
  const resultsBox = document.getElementById("budget-results");

  if (!input.value || isNaN(budget) || budget < 50 || budget > 20000) {
    showToast("Please enter a budget between Rs. 50 and Rs. 20,000.", "error");
    input.focus();
    return;
  }

  const category = document.getElementById("budget-category").value;
  const sortBy = document.getElementById("budget-sort").value;
  const fillingOnly = document.getElementById("filling-only").checked;
  const availableMenu = getMenu().filter(function (item) { return item.available; });

  // ---- Single items ----
  let singles = availableMenu.filter(function (item) {
    const fitsBudget = getDefaultPrice(item) <= budget;
    const fitsCategory = category === "All" || item.category === category;
    const isFilling = !fillingOnly || MAIN_CATEGORIES.indexOf(item.category) !== -1;
    return fitsBudget && fitsCategory && isFilling;
  });
  singles.sort(function (a, b) {
    return sortBy === "price-low" ? getDefaultPrice(a) - getDefaultPrice(b) : getDefaultPrice(b) - getDefaultPrice(a);
  });

  // ---- Combos and deals ----
  const combos = findCombos(budget, availableMenu);
  const deals = getDeals().filter(function (deal) {
    return deal.active && calculateUnitPrice(deal.dealPrice, getDefaultOptions(deal)) <= budget;
  });

  let html = '<p class="budget-summary">With <strong>' + formatPrice(budget) + '</strong> you can get ' +
    '<strong>' + singles.length + '</strong> single item' + (singles.length === 1 ? '' : 's') + ', ' +
    '<strong>' + combos.length + '</strong> combo' + (combos.length === 1 ? '' : 's') + ' and ' +
    '<strong>' + deals.length + '</strong> deal' + (deals.length === 1 ? '' : 's') + '.</p>';

  if (singles.length === 0 && combos.length === 0 && deals.length === 0) {
    resultsBox.innerHTML = html + '<div class="empty-state wide"><h3>Nothing fits this budget yet</h3>' +
      '<p>The cheapest items start around ' + formatPrice(cheapestPrice(availableMenu)) + '. Try a slightly higher budget or remove filters.</p></div>';
    return;
  }

  // Combos
  if (combos.length > 0) {
    html += '<h3 class="sub-heading">Smart combos within budget</h3><div class="combo-grid">';
    for (let i = 0; i < combos.length; i++) {
      const combo = combos[i];
      const names = combo.items.map(function (item) { return escapeHTML(item.name); });
      const ids = combo.items.map(function (item) { return item.id; }).join(",");
      html += '<div class="combo-card">' +
        '<div class="combo-images">' + combo.items.map(function (item) { return imageTag(item.image, item.name); }).join("") + '</div>' +
        '<h4>' + names.join(" + ") + '</h4>' +
        '<div class="combo-footer"><div><span class="price">' + formatPrice(combo.total) + '</span>' +
        '<span class="muted small">' + formatPrice(budget - combo.total) + ' left over</span></div>' +
        '<button type="button" class="btn btn-primary btn-sm" data-combo="' + ids + '">Add combo</button></div>' +
      '</div>';
    }
    html += '</div>';
  }

  // Deals
  if (deals.length > 0) {
    html += '<h3 class="sub-heading">Student deals within budget</h3><div class="card-grid deal-grid">' + deals.map(renderDealCard).join("") + '</div>';
  }

  // Single items
  if (singles.length > 0) {
    html += '<h3 class="sub-heading">Single items within budget</h3><div class="card-grid">';
    for (let i = 0; i < singles.length; i++) {
      const left = budget - getDefaultPrice(singles[i]);
      html += renderMenuCard(singles[i], '<div class="fit-info"><span class="fit-spare">' + formatPrice(left) + ' left from budget</span></div>');
    }
    html += '</div><p class="muted small">Adding paid extras in "Customize" will increase the price.</p>';
  }

  resultsBox.innerHTML = html;
}

function cheapestPrice(menu) {
  let cheapest = Infinity;
  for (let i = 0; i < menu.length; i++) cheapest = Math.min(cheapest, getDefaultPrice(menu[i]));
  return cheapest === Infinity ? 0 : cheapest;
}

// Add all items of a combo to the cart with default options
function addComboToCart(idList) {
  const ids = idList.split(",");
  let added = 0;
  for (let i = 0; i < ids.length; i++) {
    const item = findMenuItem(ids[i]);
    if (item && addToCart(item, "menu", getDefaultOptions(item), 1, "")) added++;
  }
  if (added === ids.length) showToast("Combo added to cart!", "success");
}

document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("budget-form");
  if (!form) return;

  // Fill the category filter
  const select = document.getElementById("budget-category");
  for (let i = 0; i < CATEGORIES.length; i++) {
    select.innerHTML += '<option value="' + escapeHTML(CATEGORIES[i]) + '">' + escapeHTML(CATEGORIES[i]) + '</option>';
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    renderBudgetResults();
  });

  // Quick budget buttons
  document.getElementById("budget-presets").addEventListener("click", function (event) {
    const button = event.target.closest("[data-budget]");
    if (!button) return;
    document.getElementById("budget-input").value = button.dataset.budget;
    renderBudgetResults();
  });

  // Filters re-run the search if a budget is already entered
  const filters = ["budget-category", "budget-sort", "filling-only"];
  for (let i = 0; i < filters.length; i++) {
    document.getElementById(filters[i]).addEventListener("change", function () {
      if (document.getElementById("budget-input").value) renderBudgetResults();
    });
  }

  const results = document.getElementById("budget-results");
  attachCardEvents(results);
  results.addEventListener("click", function (event) {
    const button = event.target.closest("[data-combo]");
    if (button) addComboToCart(button.dataset.combo);
  });

  // Show results for Rs. 500 straight away so the page isn't empty
  document.getElementById("budget-input").value = 500;
  renderBudgetResults();
});
