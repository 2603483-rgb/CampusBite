/* =========================================================
   admin-voting.js  –  Food of the Day + Poll management
   (admin/voting.html)
   ========================================================= */

// ---------- Food of the Day ----------
function renderFotdAdmin() {
  const select = document.getElementById("fotd-select");
  const currentId = getData(KEYS.foodOfTheDay, null);
  const menu = getMenu();

  let html = "";
  for (let c = 0; c < CATEGORIES.length; c++) {
    const items = menu.filter(function (m) { return m.category === CATEGORIES[c]; });
    if (items.length === 0) continue;
    html += '<optgroup label="' + escapeHTML(CATEGORIES[c]) + '">';
    for (let i = 0; i < items.length; i++) {
      html += '<option value="' + items[i].id + '"' + (items[i].id === currentId ? ' selected' : '') + '>' +
        escapeHTML(items[i].name) + ' – ' + formatPrice(items[i].price) + (items[i].available ? '' : ' (sold out)') + '</option>';
    }
    html += '</optgroup>';
  }
  select.innerHTML = html;
  renderFotdPreview();
}

function renderFotdPreview() {
  const item = findMenuItem(document.getElementById("fotd-select").value);
  const current = getFoodOfTheDay();
  const box = document.getElementById("fotd-preview");
  if (!item) {
    box.innerHTML = "";
    return;
  }
  box.innerHTML = '<div class="table-item large">' + imageTag(item.image, item.name) +
    '<div><strong>' + escapeHTML(item.name) + '</strong><small>' + escapeHTML(item.description) + '</small>' +
    (current && current.id === item.id ? '<span class="tag tag-deal">Currently featured</span>' : '<span class="tag">Not saved yet</span>') +
    (item.available ? '' : ' <span class="tag">Sold out – students will see it as unavailable</span>') +
    '</div></div>';
}

function saveFotd() {
  const id = document.getElementById("fotd-select").value;
  const item = findMenuItem(id);
  if (!item) {
    showToast("Please choose a menu item.", "error");
    return;
  }
  saveData(KEYS.foodOfTheDay, id);
  showToast(item.name + " is now the Food of the Day.", "success");
  renderFotdPreview();
}

// ---------- Poll ----------
function renderPollAdmin() {
  const poll = getPoll();
  const total = getTotalVotes(poll);
  const leader = getLeadingOption(poll);
  document.getElementById("poll-question").value = poll.question || "";

  document.getElementById("poll-summary").innerHTML =
    '<div class="mini-stat"><span>Total votes</span><strong>' + total + '</strong></div>' +
    '<div class="mini-stat"><span>Options</span><strong>' + poll.options.length + '</strong></div>' +
    '<div class="mini-stat"><span>Leading</span><strong>' + (leader && leader.votes > 0 ? escapeHTML(leader.name) : '—') + '</strong></div>';

  const box = document.getElementById("poll-options-admin");
  if (poll.options.length === 0) {
    box.innerHTML = '<p class="muted">No options yet. Add at least two so students can vote.</p>';
    return;
  }
  let html = "";
  for (let i = 0; i < poll.options.length; i++) {
    const option = poll.options[i];
    const percent = total === 0 ? 0 : Math.round(option.votes / total * 100);
    const isLeader = leader && leader.id === option.id && option.votes > 0;
    html += '<div class="poll-admin-row' + (isLeader ? ' leader' : '') + '">' +
      '<div class="poll-admin-info"><strong>' + escapeHTML(option.name) + '</strong>' + (isLeader ? ' <span class="tag tag-deal">Leading</span>' : '') +
        '<span class="bar-track"><span class="bar-fill" style="width:' + percent + '%"></span></span></div>' +
      '<span class="poll-admin-votes">' + option.votes + ' votes &middot; ' + percent + '%</span>' +
      '<button type="button" class="btn btn-ghost btn-sm danger" data-remove-option="' + option.id + '">Remove</button>' +
    '</div>';
  }
  box.innerHTML = html;
}

function addPollOption(event) {
  event.preventDefault();
  const input = document.getElementById("new-option");
  const name = input.value.trim();
  const poll = getPoll();
  if (name.length < 2 || name.length > 40) {
    showToast("Option name must be 2–40 characters.", "error");
    return;
  }
  if (poll.options.some(function (o) { return o.name.toLowerCase() === name.toLowerCase(); })) {
    showToast("This option already exists.", "error");
    return;
  }
  if (poll.options.length >= 8) {
    showToast("A poll can have at most 8 options.", "error");
    return;
  }
  poll.options.push({ id: generateId("p"), name: name, votes: 0 });
  savePoll(poll);
  input.value = "";
  showToast(name + " added to the poll.", "success");
  renderPollAdmin();
}

function removePollOption(optionId) {
  const poll = getPoll();
  const option = poll.options.find(function (o) { return o.id === optionId; });
  if (!option) return;
  if (!confirm("Remove \"" + option.name + "\" and its " + option.votes + " vote(s)?")) return;
  poll.options = poll.options.filter(function (o) { return o.id !== optionId; });
  savePoll(poll);
  showToast(option.name + " removed.", "success");
  renderPollAdmin();
}

function saveQuestion() {
  const question = document.getElementById("poll-question").value.trim();
  if (question.length < 5) {
    showToast("The question should be at least 5 characters.", "error");
    return;
  }
  const poll = getPoll();
  poll.question = question;
  savePoll(poll);
  showToast("Poll question saved.", "success");
}

// New poll: all votes become 0 and the pollId changes, so every browser can vote again
function resetPoll() {
  if (!confirm("Reset the poll? All votes go back to 0 and students can vote again.")) return;
  const poll = getPoll();
  for (let i = 0; i < poll.options.length; i++) poll.options[i].votes = 0;
  poll.pollId = generateId("poll");
  savePoll(poll);
  showToast("Poll reset. A new round of voting has started.", "success");
  renderPollAdmin();
}

document.addEventListener("DOMContentLoaded", function () {
  if (!ADMIN_USER) return;
  renderFotdAdmin();
  renderPollAdmin();

  document.getElementById("fotd-select").addEventListener("change", renderFotdPreview);
  document.getElementById("fotd-save").addEventListener("click", saveFotd);
  document.getElementById("add-option-form").addEventListener("submit", addPollOption);
  document.getElementById("save-question").addEventListener("click", saveQuestion);
  document.getElementById("reset-poll").addEventListener("click", resetPoll);
  document.getElementById("poll-options-admin").addEventListener("click", function (event) {
    const button = event.target.closest("[data-remove-option]");
    if (button) removePollOption(button.dataset.removeOption);
  });

  // Students voting in another tab -> live update
  window.addEventListener("storage", function (event) {
    if (event.key === KEYS.poll) renderPollAdmin();
  });
});
