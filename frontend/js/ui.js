// frontend/js/ui.js  (non-module version)
// UI logic for tab switching and alerts

// Tab elements and views
const viewCustomers = document.getElementById("view-customers");
const viewReports   = document.getElementById("view-reports");
const tabCustomers  = document.getElementById("tab-customers");
const tabReports    = document.getElementById("tab-reports");

/**
 * Show the Customers view and highlight the tab
 */
function showCustomers() {
  if (!viewCustomers || !viewReports) return;
  viewCustomers.classList.remove("hidden");
  viewReports.classList.add("hidden");
  tabCustomers?.classList.add("bg-blue-600","text-white");
  tabReports?.classList.remove("bg-blue-600","text-white");
  tabReports?.classList.add("bg-gray-200","hover:bg-gray-300");
}

/**
 * Show the Reports view and highlight the tab
 */
function showReports() {
  if (!viewCustomers || !viewReports) return;
  viewReports.classList.remove("hidden");
  viewCustomers.classList.add("hidden");
  tabReports?.classList.add("bg-blue-600","text-white");
  tabCustomers?.classList.remove("bg-blue-600","text-white");
  tabCustomers?.classList.add("bg-gray-200","hover:bg-gray-300");
}

// Tab click event listeners
tabCustomers?.addEventListener("click", showCustomers);
tabReports?.addEventListener("click", showReports);

/**
 * Show a simple alert message (success or error)
 * @param {string} type - 'success' or 'error'
 * @param {string} msg - Message to display
 * @param {number} timeout - Time in ms before hiding
 */
function showAlert(type, msg, timeout = 2500) {
  const box = document.getElementById("alert");
  if (!box) return;
  box.textContent = msg;
  box.className = ""; // reset
  box.classList.add("mb-4","p-3","rounded");
  if (type === "success") {
    box.classList.add("success"); // styles in app.css
  } else {
    box.classList.add("error");
  }
  box.classList.remove("hidden");
  if (timeout) setTimeout(() => box.classList.add("hidden"), timeout);
}

// Expose functions globally for other scripts
window.showAlert = showAlert;
window.showCustomers = showCustomers;
window.showReports = showReports;

// Initial view: show Customers tab
showCustomers();
