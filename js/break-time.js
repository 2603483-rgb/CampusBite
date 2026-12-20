/* =========================================================
   break-time.js  –  Break-Time Mode
   ---------------------------------------------------------
   The student says how many minutes they have.
   We show food whose prep time (plus, optionally, the current
   queue estimate) fits inside that break.
   Simple rule:   prepTime + queueWait <= breakMinutes
   These are estimates, not guaranteed pickup times.
   ========================================================= */

let selectedBreak = 10;

function findFoodForBreak(breakMinutes, includeQueue) {
  const queueWait = includeQueue ? calculateQueue().waitMinutes : 0;
  const results = [];
  const menu = getMenu();

  for (let i = 0; i < menu.length; i++) {
    const item = menu[i];
    const readyIn = item.prepTime + queueWait;
    if (item.available && readyIn <= breakMinutes) {
      results.push({ item: item, readyIn: readyIn });
    }
  }
  // Fastest food first
  results.sort(function (a, b) { return a.readyIn - b.readyIn; });
  return { results: results, queueWait: queueWait };
}

function renderBreakResults() {
  const includeQueue = document.getElementById("include-queue").checked;
  const found = findFoodForBreak(selectedBreak, includeQueue);
  const grid = document.getElementById("break-results");
  const summary = document.getElementById("break-summary");

  summary.innerHTML = 'You have <strong>' + selectedBreak + ' minutes</strong>. ' +
    (includeQueue ? 'Including the current queue estimate of <strong>~' + found.queueWait + ' min</strong>, ' : '') +
    '<strong>' + found.results.length + '</strong> item' + (found.results.length === 1 ? '' : 's') + ' should be ready in time.';

  if (found.results.length === 0) {
    grid.innerHTML = '<div class="empty-state wide">' +
      '<h3>Nothing fits into ' + selectedBreak + ' minutes right now</h3>' +
      '<p>' + (includeQueue && found.queueWait > 0
        ? 'The café is busy (~' + found.queueWait + ' min queue). Try a longer break, untick "Include current queue", or pre-order now for a later pickup.'
        : 'Try choosing a longer break, or pre-order now and pick up later.') + '</p>' +
      '<a class="btn btn-outline" href="menu.html">Browse full menu</a></div>';
    return;
  }

  let html = "";
  for (let i = 0; i < found.results.length; i++) {
    const result = found.results[i];
    const spare = selectedBreak - result.readyIn;
    const extra = '<div class="fit-info"><span class="fit-ready">Ready in ~' + result.readyIn + ' min</span>' +
      '<span class="fit-spare">' + spare + ' min to spare</span></div>';
    html += renderMenuCard(result.item, extra);
  }
  grid.innerHTML = html;
}

function selectBreak(minutes) {
  selectedBreak = minutes;
  const buttons = document.querySelectorAll("#break-options .break-option");
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].classList.toggle("active", Number(buttons[i].dataset.minutes) === minutes);
  }
  renderBreakResults();
}

document.addEventListener("DOMContentLoaded", function () {
  if (!document.getElementById("break-results")) return;

  document.getElementById("break-options").addEventListener("click", function (event) {
    const button = event.target.closest(".break-option");
    if (!button) return;
    document.getElementById("custom-break").value = "";
    selectBreak(Number(button.dataset.minutes));
  });

  // Custom number of minutes
  document.getElementById("custom-break-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const input = document.getElementById("custom-break");
    const minutes = Number(input.value);
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 120) {
      showToast("Enter a whole number of minutes between 1 and 120.", "error");
      input.focus();
      return;
    }
    selectBreak(minutes);
  });

  document.getElementById("include-queue").addEventListener("change", renderBreakResults);
  attachCardEvents(document.getElementById("break-results"));
  selectBreak(10);

  // Orders changed in another tab -> queue changed -> refresh results
  window.addEventListener("storage", function (event) {
    if (event.key === KEYS.orders || event.key === KEYS.menu) renderBreakResults();
  });
});
