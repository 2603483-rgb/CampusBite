/* =========================================================
   auth.js  –  Student registration and login
   ---------------------------------------------------------
   - There are no predefined students: every student creates
     an account on register.html.
   - The only predefined account is the café admin.
   - Passwords are saved as SHA-256 hashes, never as plain text
     (see hashPassword() in common.js).
   NOTE: this is still a frontend-only project. Accounts live in
   this browser's LocalStorage (and can be exported to CSV by the
   admin), so it is not as secure as a real server login.
   ========================================================= */

// The patterns EMAIL_PATTERN, NAME_PATTERN and STUDENT_ID_PATTERN are in common.js

// Only allow going back to our own pages (e.g. "checkout.html")
function getSafeRedirect() {
  const target = getUrlParam("redirect");
  if (target && /^[a-z0-9-]+\.html(\?[\w=&%.-]*)?$/i.test(target)) {
    return target;
  }
  return "index.html";
}

// Save who is logged in, then go to the right page
function loginUser(user) {
  saveData(KEYS.currentUser, user.id);
  if (user.role === "admin") {
    window.location.href = "admin/index.html";
  } else {
    window.location.href = getSafeRedirect();
  }
}

// ---------------- Login ----------------
// "async" because hashing the password takes a moment (we "await" it)
async function handleLogin(event) {
  event.preventDefault();
  const form = event.target;
  clearFieldErrors(form);

  const identifierInput = document.getElementById("login-id");
  const passwordInput = document.getElementById("login-password");
  const identifier = identifierInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  let valid = true;
  if (identifier === "") {
    showFieldError(identifierInput, "Please enter your email or student ID.");
    valid = false;
  }
  if (password === "") {
    showFieldError(passwordInput, "Please enter your password.");
    valid = false;
  }
  if (!valid) return;

  // Find a user whose email OR student ID matches (not case-sensitive)
  const user = getUsers().find(function (u) {
    return u.email.toLowerCase() === identifier || u.studentId.toLowerCase() === identifier;
  });

  // Hash what was typed and compare it with the saved hash
  const typedHash = await hashPassword(password);
  if (!user || user.passwordHash !== typedHash) {
    showFieldError(passwordInput, "Incorrect email/student ID or password.");
    showToast("Login failed. Please check your details.", "error");
    return;
  }
  showToast("Welcome back, " + user.name.split(" ")[0] + "!", "success");
  setTimeout(function () { loginUser(user); }, 500);
}

// ---------------- Register ----------------
async function handleRegister(event) {
  event.preventDefault();
  const form = event.target;
  clearFieldErrors(form);

  const nameInput = document.getElementById("reg-name");
  const idInput = document.getElementById("reg-student-id");
  const emailInput = document.getElementById("reg-email");
  const passwordInput = document.getElementById("reg-password");
  const confirmInput = document.getElementById("reg-confirm");

  const name = nameInput.value.trim();
  const studentId = idInput.value.trim().toUpperCase();
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;
  const confirmPassword = confirmInput.value;
  const users = getUsers();
  let valid = true;

  if (!NAME_PATTERN.test(name)) {
    showFieldError(nameInput, "Enter your full name (letters only, at least 3 characters).");
    valid = false;
  }
  if (!STUDENT_ID_PATTERN.test(studentId)) {
    showFieldError(idInput, "Student ID should be 4–20 letters, numbers or dashes, e.g. FA24-BCS-010.");
    valid = false;
  } else if (users.some(function (u) { return u.studentId.toUpperCase() === studentId; })) {
    showFieldError(idInput, "This student ID is already registered.");
    valid = false;
  }
  if (!EMAIL_PATTERN.test(email)) {
    showFieldError(emailInput, "Please enter a valid email address.");
    valid = false;
  } else if (users.some(function (u) { return u.email.toLowerCase() === email; })) {
    showFieldError(emailInput, "An account with this email already exists.");
    valid = false;
  }
  if (password.length < 6) {
    showFieldError(passwordInput, "Password must be at least 6 characters.");
    valid = false;
  }
  if (confirmPassword === "" || confirmPassword !== password) {
    showFieldError(confirmInput, "Passwords do not match.");
    valid = false;
  }
  if (!valid) {
    showToast("Please fix the highlighted fields.", "error");
    return;
  }

  const newUser = {
    id: generateId("u"),
    name: name,
    studentId: studentId,
    email: email,
    passwordHash: await hashPassword(password),  // the real password is never saved
    role: "student",
    registeredAt: new Date().toISOString()
  };
  users.push(newUser);
  saveUsers(users);
  showToast("Account created! Welcome to CampusBite, " + name.split(" ")[0] + ".", "success");
  setTimeout(function () { loginUser(newUser); }, 700);
}

// ---------------- Page setup ----------------
document.addEventListener("DOMContentLoaded", function () {
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");

  // Show a note if someone is already logged in
  const user = getCurrentUser();
  const notice = document.getElementById("logged-in-notice");
  if (user && notice) {
    notice.innerHTML = 'You are logged in as <strong>' + escapeHTML(user.name) + '</strong>. ' +
      '<button type="button" class="link-btn" id="notice-logout">Log out</button>';
    notice.hidden = false;
    document.getElementById("notice-logout").addEventListener("click", logout);
  }

  if (loginForm) {
    loginForm.addEventListener("submit", handleLogin);

    // login.html?admin=1 opens the page as "Admin Login"
    if (getUrlParam("admin") === "1") {
      document.getElementById("login-title").textContent = "Admin Login";
      document.getElementById("login-subtitle").textContent = "Café staff only. Log in with the admin email.";
      document.getElementById("login-id").placeholder = "admin@campusbite.pk";
      document.getElementById("student-signup").hidden = true;
    }

    // Keep the redirect when moving to the register page
    const registerLink = document.getElementById("register-link");
    if (registerLink && getUrlParam("redirect")) {
      registerLink.href = "register.html?redirect=" + encodeURIComponent(getSafeRedirect());
    }
  }

  if (registerForm) {
    registerForm.addEventListener("submit", handleRegister);
  }
});
