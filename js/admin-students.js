/* =========================================================
   admin-students.js  –  Student records (admin/students.html)
   ---------------------------------------------------------
   - Shows every student who registered on the website
   - "Download CSV" saves all student records to a .csv file
   - "Import CSV" reads that file back (e.g. on another computer
     or after "Reset All Data") and adds the students again
   A web page is not allowed to write to files on your computer
   by itself, so saving to CSV is done with a download, and
   loading is done by choosing the file.
   ========================================================= */

// The columns of the students CSV file (in this order)
const STUDENT_CSV_COLUMNS = ["id", "name", "studentId", "email", "passwordHash", "registeredAt"];

function getStudents() {
  return getUsers().filter(function (u) { return u.role === "student"; });
}

// How many orders and how much money for one student
function getStudentOrderStats(userId, orders) {
  let count = 0;
  let spent = 0;
  for (let i = 0; i < orders.length; i++) {
    if (orders[i].userId === userId) {
      count++;
      if (orders[i].status !== "Rejected") spent += orders[i].total;
    }
  }
  return { count: count, spent: spent };
}

function renderStudentStats() {
  const students = getStudents();
  const orders = getOrders();
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const newThisWeek = students.filter(function (s) { return new Date(s.registeredAt).getTime() >= weekAgo; }).length;
  const withOrders = students.filter(function (s) { return getStudentOrderStats(s.id, orders).count > 0; }).length;

  const cards = [
    { label: "Registered Students", value: students.length },
    { label: "New This Week", value: newThisWeek },
    { label: "Students Who Ordered", value: withOrders }
  ];
  document.getElementById("student-stats").innerHTML = cards.map(function (c) {
    return '<div class="stat-card"><span class="stat-label">' + c.label + '</span><strong class="stat-value">' + c.value + '</strong></div>';
  }).join("");
}

function renderStudentTable() {
  const search = document.getElementById("student-search").value.trim().toLowerCase();
  const orders = getOrders();
  const students = getStudents().filter(function (s) {
    return s.name.toLowerCase().includes(search) ||
      s.studentId.toLowerCase().includes(search) ||
      s.email.toLowerCase().includes(search);
  });

  const body = document.getElementById("students-table-body");
  if (getStudents().length === 0) {
    body.innerHTML = '<tr><td colspan="6"><div class="empty-state" style="border:none">' +
      '<h3>No students yet</h3><p>Students appear here after they create an account on the website, or after you import a students CSV file.</p></div></td></tr>';
    return;
  }
  if (students.length === 0) {
    body.innerHTML = '<tr><td colspan="6" class="center-text muted">No students match "' + escapeHTML(search) + '".</td></tr>';
    return;
  }

  let html = "";
  for (let i = 0; i < students.length; i++) {
    const s = students[i];
    const stats = getStudentOrderStats(s.id, orders);
    html += '<tr>' +
      '<td data-label="Student"><div class="table-item"><span class="avatar">' + escapeHTML(s.name.charAt(0).toUpperCase()) + '</span>' +
        '<div><strong>' + escapeHTML(s.name) + '</strong><small>' + escapeHTML(s.email) + '</small></div></div></td>' +
      '<td data-label="Student ID">' + escapeHTML(s.studentId) + '</td>' +
      '<td data-label="Registered">' + (s.registeredAt ? formatDate(s.registeredAt) : '-') + '</td>' +
      '<td data-label="Orders">' + stats.count + '</td>' +
      '<td data-label="Spent">' + formatPrice(stats.spent) + '</td>' +
      '<td class="table-actions"><button type="button" class="btn btn-ghost btn-sm danger" data-delete="' + s.id + '">Delete</button></td>' +
    '</tr>';
  }
  body.innerHTML = html;
}

function renderStudentsPage() {
  renderStudentStats();
  renderStudentTable();
}

// ---------------- Download CSV ----------------
function exportStudentsCSV() {
  const students = getStudents();
  if (students.length === 0) {
    showToast("There are no students to export yet.", "error");
    return;
  }
  const rows = students.map(function (s) {
    return [s.id, s.name, s.studentId, s.email, s.passwordHash, s.registeredAt];
  });
  const today = new Date().toISOString().slice(0, 10);
  downloadCSV("campusbite-students-" + today + ".csv", toCSV(STUDENT_CSV_COLUMNS, rows));
  showToast(students.length + " student record(s) downloaded as CSV.", "success");
}

// ---------------- Import CSV ----------------
function importStudentsCSV(file) {
  if (!file) return;
  if (!file.name.toLowerCase().endsWith(".csv")) {
    showToast("Please choose a .csv file.", "error");
    return;
  }
  // FileReader reads the chosen file; onload runs when it has finished
  const reader = new FileReader();
  reader.onload = function () {
    const rows = parseCSV(reader.result);
    if (rows.length === 0) {
      showToast("The file is empty.", "error");
      return;
    }

    // The first row must be the column names
    const header = rows[0].map(function (h) { return h.trim(); });
    if (header.join(",") !== STUDENT_CSV_COLUMNS.join(",")) {
      showToast("This is not a CampusBite students file. Expected columns: " + STUDENT_CSV_COLUMNS.join(", "), "error");
      return;
    }

    const users = getUsers();
    let added = 0;
    let duplicates = 0;
    let invalid = 0;

    for (let i = 1; i < rows.length; i++) {
      const v = rows[i].map(cleanCSVValue);
      const student = {
        id: v[0] || generateId("u"),
        name: v[1],
        studentId: (v[2] || "").toUpperCase(),
        email: (v[3] || "").toLowerCase(),
        passwordHash: (v[4] || "").toLowerCase(),
        role: "student",
        registeredAt: v[5] || new Date().toISOString()
      };

      // Check every value before adding the student
      const isValid = rows[i].length === STUDENT_CSV_COLUMNS.length &&
        NAME_PATTERN.test(student.name) &&
        STUDENT_ID_PATTERN.test(student.studentId) &&
        EMAIL_PATTERN.test(student.email) &&
        /^[0-9a-f]{64}$/.test(student.passwordHash);   // a SHA-256 hash is 64 hex characters
      if (!isValid) {
        invalid++;
        continue;
      }

      const exists = users.some(function (u) {
        return u.id === student.id || u.email === student.email || u.studentId.toUpperCase() === student.studentId;
      });
      if (exists) {
        duplicates++;
        continue;
      }
      users.push(student);
      added++;
    }

    saveUsers(users);
    renderStudentsPage();
    let message = added + " student(s) imported.";
    if (duplicates > 0) message += " " + duplicates + " already existed.";
    if (invalid > 0) message += " " + invalid + " invalid row(s) skipped.";
    showToast(message, added > 0 ? "success" : "info");
  };
  reader.onerror = function () {
    showToast("Could not read the file.", "error");
  };
  reader.readAsText(file);
}

// ---------------- Delete ----------------
function deleteStudent(userId) {
  const student = getUsers().find(function (u) { return u.id === userId; });
  if (!student) return;
  if (!confirm("Delete the account of " + student.name + " (" + student.studentId + ")? Their past orders stay in the order history.")) return;
  saveUsers(getUsers().filter(function (u) { return u.id !== userId; }));
  showToast(student.name + "'s account was deleted.", "success");
  renderStudentsPage();
}

document.addEventListener("DOMContentLoaded", function () {
  if (!ADMIN_USER) return;
  renderStudentsPage();

  document.getElementById("student-search").addEventListener("input", renderStudentTable);
  document.getElementById("export-students").addEventListener("click", exportStudentsCSV);

  // The real <input type="file"> is hidden; our nice button opens it
  const fileInput = document.getElementById("import-file");
  document.getElementById("import-students").addEventListener("click", function () { fileInput.click(); });
  fileInput.addEventListener("change", function () {
    importStudentsCSV(fileInput.files[0]);
    fileInput.value = ""; // allow choosing the same file again
  });

  document.getElementById("students-table-body").addEventListener("click", function (event) {
    const button = event.target.closest("[data-delete]");
    if (button) deleteStudent(button.dataset.delete);
  });

  // A student registered in another tab -> update the list
  window.addEventListener("storage", function (event) {
    if (event.key === KEYS.users || event.key === KEYS.orders) renderStudentsPage();
  });
});
