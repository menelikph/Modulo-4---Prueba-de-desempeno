// API endpoint for customer operations
const API_URL = "/api/customers";

/**
 * Loads all customers from the API and renders them in the table.
 */
async function loadCustomers() {
  const res = await fetch(API_URL);
  const data = await res.json();

  const tbody = document.getElementById("customersTable");
  tbody.innerHTML = "";

  // Render each customer row
  data.forEach((c) => {
    const tr = document.createElement("tr");

    const tdId = document.createElement("td");
    tdId.className = "border p-2";
    tdId.textContent = c.id;

    const tdName = document.createElement("td");
    tdName.className = "border p-2";
    tdName.textContent = c.name || "";

    const tdEmail = document.createElement("td");
    tdEmail.className = "border p-2";
    tdEmail.textContent = c.email || "";

    const tdActions = document.createElement("td");
    tdActions.className = "border p-2";

    // Edit button: fills form with customer data for editing
    const btnEdit = document.createElement("button");
    btnEdit.className = "bg-yellow-500 text-white px-2 py-1 rounded mr-2";
    btnEdit.textContent = "Editar";
    btnEdit.addEventListener("click", () => {
      document.getElementById("name").value = c.name || "";
      document.getElementById("email").value = c.email || "";
      const form = document.getElementById("customerForm");
      form.dataset.editingId = c.id;
    });

    // Delete button: removes customer via API and reloads table
    const btnDelete = document.createElement("button");
    btnDelete.className = "bg-red-600 text-white px-2 py-1 rounded";
    btnDelete.textContent = "Eliminar";
    btnDelete.addEventListener("click", async () => {
      const res = await fetch(`${API_URL}/${c.id}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        window.showAlert?.("error", err.error || "Delete failed");
        return;
      }
      window.showAlert?.("success", "Cliente eliminado");
      loadCustomers();
    });

    tdActions.appendChild(btnEdit);
    tdActions.appendChild(btnDelete);

    tr.appendChild(tdId);
    tr.appendChild(tdName);
    tr.appendChild(tdEmail);
    tr.appendChild(tdActions);

    tbody.appendChild(tr);
  });
}

// Handle create/edit form submission
document.getElementById("customerForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  if (!name || !email) {
    window.showAlert?.("error", "Nombre y email son obligatorios");
    return;
  }

  const editingId = form.dataset.editingId;
  if (editingId) {
    // Update customer
    const res = await fetch(`${API_URL}/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      window.showAlert?.("error", err.error || "Update failed");
      return;
    }
    form.dataset.editingId = "";
    window.showAlert?.("success", "Cliente actualizado");
  } else {
    // Create new customer
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      window.showAlert?.("error", err.error || "Create failed");
      return;
    }
    window.showAlert?.("success", "Cliente creado");
  }

  // Reset form and reload table
  form.reset();
  loadCustomers();
});

// Initial load of customers table
loadCustomers();
