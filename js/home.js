/* =========================================================
   home.js  –  Fills the homepage sections with live data
   (featured food, student deals, Food of the Day, poll, queue)
   ========================================================= */

// Hero picture + live queue chip
function renderHero() {
  const fotd = getFoodOfTheDay();
  const heroImage = document.getElementById("hero-image");
  if (heroImage) {
    heroImage.innerHTML = imageTag(fotd ? fotd.image : "assets/images/zinger-burger.svg", "Today's special");
    document.getElementById("hero-fotd-name").textContent = fotd ? fotd.name : "Zinger Burger";
    document.getElementById("hero-fotd-price").textContent = fotd ? formatPrice(fotd.price) : "";
  }
  const queue = calculateQueue();
  const chip = document.getElementById("hero-queue");
  if (chip) {
    chip.className = "hero-chip queue-" + queue.levelClass;
    chip.innerHTML = '<span class="pulse-dot"></span><div><strong>' + queue.level + '</strong><small>~' + queue.waitMinutes + ' min estimated wait</small></div>';
  }
}

// The 8 most popular available items (two full rows)
function renderFeatured() {
  const grid = document.getElementById("featured-grid");
  const items = getMenu()
    .filter(function (item) { return item.available; })
    .sort(function (a, b) { return b.popularity - a.popularity; })
    .slice(0, 8);
  grid.innerHTML = items.length
    ? items.map(function (item) { return renderMenuCard(item); }).join("")
    : '<div class="empty-state wide"><h3>The menu is being updated</h3></div>';
}

// The first 4 active deals
function renderHomeDeals() {
  const grid = document.getElementById("home-deals");
  const deals = getDeals().filter(function (deal) { return deal.active; }).slice(0, 4);
  grid.innerHTML = deals.length
    ? deals.map(renderDealCard).join("")
    : '<div class="empty-state wide"><h3>No deals running right now</h3><p>Check back soon!</p></div>';
}

document.addEventListener("DOMContentLoaded", function () {
  renderHero();
  renderFeatured();
  renderHomeDeals();
  renderFoodOfTheDay("fotd-box");
  setupPoll("poll-box");

  // All "Customize" / "Add" buttons on the page
  attachCardEvents(document.getElementById("featured-grid"));
  attachCardEvents(document.getElementById("home-deals"));
  attachCardEvents(document.getElementById("fotd-box"));

  // If the admin changes things in another tab, refresh the page sections
  window.addEventListener("storage", function (event) {
    if (event.key === KEYS.orders) renderHero();
    if (event.key === KEYS.menu || event.key === KEYS.foodOfTheDay) {
      renderHero();
      renderFeatured();
      renderFoodOfTheDay("fotd-box");
    }
    if (event.key === KEYS.deals) renderHomeDeals();
    if (event.key === KEYS.poll) renderPoll("poll-box");
  });
});
