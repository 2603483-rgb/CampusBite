/* =========================================================
   deals.js  –  Student Deals
   ---------------------------------------------------------
   renderDealCard() builds a "ticket" style deal card.
   Used on Home, Deals and Menu ("Deals & Combos") pages.
   The rest of the file runs the filter on deals.html.
   ========================================================= */

// "4-5" -> 4   (smallest number of people a deal serves)
function getMinPeople(deal) {
  return parseInt(deal.serves, 10) || 1;
}

function getSavingPercent(deal) {
  if (!deal.originalPrice || deal.originalPrice <= deal.dealPrice) return 0;
  return Math.round((deal.originalPrice - deal.dealPrice) / deal.originalPrice * 100);
}

function renderDealCard(deal) {
  const saving = deal.originalPrice - deal.dealPrice;
  const percent = getSavingPercent(deal);
  const peopleText = deal.serves === "1" ? "1 person" : escapeHTML(deal.serves) + " people";

  let itemsHTML = "";
  for (let i = 0; i < deal.items.length; i++) {
    itemsHTML += '<li>' + escapeHTML(deal.items[i]) + '</li>';
  }

  return '<article class="deal-card' + (deal.active ? '' : ' sold-out') + '">' +
    '<div class="deal-card-media">' +
      imageTag(deal.image, deal.name) +
      '<span class="deal-serves">' + ICONS.users + ' Serves ' + peopleText + '</span>' +
      (percent > 0 ? '<span class="deal-save">Save ' + percent + '%</span>' : '') +
    '</div>' +
    '<div class="deal-card-body">' +
      '<h3>' + escapeHTML(deal.name) + '</h3>' +
      '<p class="deal-tagline">' + escapeHTML(deal.tagline) + '</p>' +
      '<ul class="deal-items">' + itemsHTML + '</ul>' +
    '</div>' +
    '<div class="deal-card-footer">' +
      '<div class="deal-prices">' +
        (saving > 0 ? '<span class="old-price">' + formatPrice(deal.originalPrice) + '</span>' : '') +
        '<span class="price">' + formatPrice(deal.dealPrice) + '</span>' +
        (saving > 0 ? '<span class="saving-text">You save ' + formatPrice(saving) + '</span>' : '') +
      '</div>' +
      '<button type="button" class="btn btn-primary btn-sm" data-action="customize" data-type="deal" data-id="' + deal.id + '"' + (deal.active ? '' : ' disabled') + '>' +
        (deal.active ? 'Customize Deal' : 'Unavailable') +
      '</button>' +
    '</div>' +
  '</article>';
}

// ================= Deals page =================

let dealPeopleFilter = "all";

function dealMatchesPeople(deal, filter) {
  const people = getMinPeople(deal);
  if (filter === "1") return people === 1;
  if (filter === "2") return people === 2;
  if (filter === "3-5") return people >= 3 && people <= 5;
  if (filter === "6+") return people >= 6;
  return true; // "all"
}

function renderDealsPage() {
  const grid = document.getElementById("deals-grid");
  const deals = getDeals().filter(function (deal) {
    return deal.active && dealMatchesPeople(deal, dealPeopleFilter);
  });
  if (deals.length === 0) {
    grid.innerHTML = '<div class="empty-state wide"><h3>No deals for this group size right now</h3><p>Try another group size or check back later.</p></div>';
    return;
  }
  grid.innerHTML = deals.map(renderDealCard).join("");
}

document.addEventListener("DOMContentLoaded", function () {
  const grid = document.getElementById("deals-grid");
  if (!grid) return; // not on deals.html

  renderDealsPage();
  attachCardEvents(grid);

  document.getElementById("deal-filters").addEventListener("click", function (event) {
    const chip = event.target.closest(".chip");
    if (!chip) return;
    dealPeopleFilter = chip.dataset.people;
    const chips = document.querySelectorAll("#deal-filters .chip");
    for (let i = 0; i < chips.length; i++) chips[i].classList.remove("active");
    chip.classList.add("active");
    renderDealsPage();
  });
});
