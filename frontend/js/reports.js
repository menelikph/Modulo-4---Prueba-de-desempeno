// Handle click for 'Total Paid Per Customer' report
document.getElementById("btn-total-paid")?.addEventListener("click", async () => {
  const tbody = document.getElementById("table-total-paid");
  // Show loading message
  tbody.innerHTML = "<tr><td class='p-2' colspan='3'>Loading...</td></tr>";
  try {
    const res = await fetch("/reports/total-paid-per-customer");
    const data = await res.json();
    tbody.innerHTML = "";
    // Render each row in the table
    data.forEach(r => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="border p-2">${r.customer_id}</td>
        <td class="border p-2">${r.full_name || ""}</td>
        <td class="border p-2">${r.total_paid ?? 0}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (e) {
    // Show error message if fetch fails
    tbody.innerHTML = "<tr><td class='p-2 text-red-600' colspan='3'>Error</td></tr>";
  }
});

// Handle click for 'Pending Invoices' report
document.getElementById("btn-pending-invoices")?.addEventListener("click", async () => {
  const tbody = document.getElementById("table-pending-invoices");
  // Show loading message
  tbody.innerHTML = "<tr><td class='p-2' colspan='6'>Loading...</td></tr>";
  try {
    const res = await fetch("/reports/pending-invoices");
    const data = await res.json();
    tbody.innerHTML = "";
    // Render each row in the table
    data.forEach(r => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="border p-2">${r.invoice_id}</td>
        <td class="border p-2">${r.invoice_number || ""}</td>
        <td class="border p-2">${r.full_name || ""}</td>
        <td class="border p-2">${r.amount ?? 0}</td>
        <td class="border p-2">${r.total_paid ?? 0}</td>
        <td class="border p-2">${r.pending_amount ?? 0}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (e) {
    // Show error message if fetch fails
    tbody.innerHTML = "<tr><td class='p-2 text-red-600' colspan='6'>Error</td></tr>";
  }
});


// Handle click for 'Transactions by Platform' report
document.getElementById("btn-by-platform")?.addEventListener("click", async () => {
  const name = document.getElementById("platformName").value.trim();
  const tbody = document.getElementById("table-by-platform");
  // Require platform name input
  if (!name) return (tbody.innerHTML = "<tr><td class='p-2 text-red-600' colspan='7'>Enter a platform</td></tr>");

  // Show loading message
  tbody.innerHTML = "<tr><td class='p-2' colspan='7'>Loading...</td></tr>";
  try {
    const res = await fetch(`/reports/transactions-by-platform?name=${encodeURIComponent(name)}`);
    const data = await res.json();
    tbody.innerHTML = "";
    // Render each row in the table
    data.forEach(r => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="border p-2">${r.platform || ""}</td>
        <td class="border p-2">${r.transaction_external_id || ""}</td>
        <td class="border p-2">${r.transaction_datetime || ""}</td>
        <td class="border p-2">${r.transaction_amount ?? 0}</td>
        <td class="border p-2">${r.paid_amount ?? 0}</td>
        <td class="border p-2">${r.full_name || ""}</td>
        <td class="border p-2">${r.invoice_number || ""}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (e) {
    // Show error message if fetch fails
    tbody.innerHTML = "<tr><td class='p-2 text-red-600' colspan='7'>Error</td></tr>";
  }
});
