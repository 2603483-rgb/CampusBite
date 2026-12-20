/* =========================================================
   voting.js  –  Food of the Day + Student Voting (student side)
   ---------------------------------------------------------
   - Food of the Day: the admin picks a menu item id, saved in
     "campusbite_food_of_the_day". We show that item.
   - Voting: options and vote counts are saved in "campusbite_poll".
     After voting we save {pollId, optionId} in "campusbite_voted"
     so the SAME BROWSER cannot vote twice. (This is a local demo,
     not a real university-wide poll.)
   ========================================================= */

function getFoodOfTheDay() {
  const id = getData(KEYS.foodOfTheDay, null);
  return id ? findMenuItem(id) : undefined;
}

function renderFoodOfTheDay(containerId) {
  const box = document.getElementById(containerId);
  if (!box) return;
  const item = getFoodOfTheDay();

  if (!item) {
    box.innerHTML = '<div class="empty-state"><h3>No Food of the Day yet</h3><p>The café will announce today\'s special soon.</p></div>';
    return;
  }

  box.innerHTML =
    '<div class="fotd-card">' +
      '<div class="fotd-media">' + imageTag(item.image, item.name) + '<span class="fotd-ribbon">Today\'s Special</span></div>' +
      '<div class="fotd-body">' +
        '<span class="eyebrow">Food of the Day</span>' +
        '<h3>' + escapeHTML(item.name) + '</h3>' +
        '<p>' + escapeHTML(item.description) + '</p>' +
        '<div class="fotd-meta">' +
          '<span class="price big">' + formatPrice(item.price) + '</span>' +
          '<span class="muted">' + ICONS.clock + ' ~' + item.prepTime + ' min</span>' +
          (item.available ? '' : '<span class="status status-rejected">Sold out today</span>') +
        '</div>' +
        '<div class="btn-row">' +
          '<button type="button" class="btn btn-primary" data-action="customize" data-type="menu" data-id="' + item.id + '"' + (item.available ? '' : ' disabled') + '>Order Today\'s Special</button>' +
        '</div>' +
      '</div>' +
    '</div>';
}

// What this browser voted for in the CURRENT poll (or null)
function getMyVote() {
  const vote = getData(KEYS.voted, null);
  const poll = getPoll();
  if (vote && vote.pollId === poll.pollId) return vote.optionId;
  return null; // never voted, or the admin started a new poll
}

function getTotalVotes(poll) {
  let total = 0;
  for (let i = 0; i < poll.options.length; i++) total += poll.options[i].votes;
  return total;
}

// The option with the most votes (first one wins a tie)
function getLeadingOption(poll) {
  let leader = null;
  for (let i = 0; i < poll.options.length; i++) {
    if (leader === null || poll.options[i].votes > leader.votes) leader = poll.options[i];
  }
  return leader;
}

function renderPoll(containerId) {
  const box = document.getElementById(containerId);
  if (!box) return;
  const poll = getPoll();
  const myVote = getMyVote();

  if (poll.options.length === 0) {
    box.innerHTML = '<div class="empty-state"><h3>No poll running</h3><p>Voting for tomorrow\'s special will open soon.</p></div>';
    return;
  }

  const totalVotes = getTotalVotes(poll);
  const leader = getLeadingOption(poll);
  let html = '<div class="poll-card">' +
    '<div class="poll-head"><h3>' + escapeHTML(poll.question || "What should be tomorrow's special?") + '</h3>' +
    '<span class="muted small">' + totalVotes + ' vote' + (totalVotes === 1 ? '' : 's') + ' so far</span></div>';

  for (let i = 0; i < poll.options.length; i++) {
    const option = poll.options[i];
    const percent = totalVotes === 0 ? 0 : Math.round(option.votes / totalVotes * 100);
    const isLeader = leader && option.id === leader.id && option.votes > 0;
    const isMine = option.id === myVote;

    if (myVote) {
      // Already voted: show results bars
      html += '<div class="poll-result' + (isLeader ? ' leader' : '') + (isMine ? ' mine' : '') + '">' +
        '<div class="poll-result-fill" style="width:' + percent + '%"></div>' +
        '<span class="poll-result-name">' + escapeHTML(option.name) +
          (isMine ? ' <span class="tag tag-person">Your vote</span>' : '') +
          (isLeader ? ' <span class="tag tag-deal">Leading</span>' : '') +
        '</span>' +
        '<span class="poll-result-percent">' + percent + '% &middot; ' + option.votes + '</span>' +
      '</div>';
    } else {
      // Not voted yet: show vote buttons
      html += '<button type="button" class="poll-option" data-option="' + option.id + '">' +
        '<span>' + escapeHTML(option.name) + '</span><span class="poll-vote-label">Vote</span>' +
      '</button>';
    }
  }

  if (myVote) {
    html += '<p class="muted small poll-note">Thanks for voting! ' +
      (leader ? '<strong>' + escapeHTML(leader.name) + '</strong> is currently leading.' : '') +
      ' One vote per browser (local demo poll).</p>';
  } else {
    html += '<p class="muted small poll-note">' +
      (leader && leader.votes > 0 ? 'Currently leading: <strong>' + escapeHTML(leader.name) + '</strong>. ' : '') +
      'One vote per browser &middot; local demo poll.</p>';
  }
  html += '</div>';
  box.innerHTML = html;
}

function castVote(optionId, containerId) {
  if (getMyVote()) {
    showToast("You have already voted in this poll.", "error");
    return;
  }
  const poll = getPoll();
  const option = poll.options.find(function (o) { return o.id === optionId; });
  if (!option) {
    showToast("That option no longer exists.", "error");
    renderPoll(containerId);
    return;
  }
  option.votes++;
  savePoll(poll);
  saveData(KEYS.voted, { pollId: poll.pollId, optionId: optionId });
  showToast("Vote saved for " + option.name + "!", "success");
  renderPoll(containerId);
}

// Connect the vote buttons inside a poll container
function setupPoll(containerId) {
  const box = document.getElementById(containerId);
  if (!box) return;
  renderPoll(containerId);
  box.addEventListener("click", function (event) {
    const button = event.target.closest(".poll-option");
    if (button) castVote(button.dataset.option, containerId);
  });
}
