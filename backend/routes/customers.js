// backend/routes/customers.js
// Express router for customer CRUD operations
const express = require("express");
const router = express.Router();
const { pool } = require("../db");

// GET /api/customers
// Returns a list of all customers
router.get("/", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT customer_id AS id, full_name AS name, email FROM customers ORDER BY customer_id DESC"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/customers
// Creates a new customer with name and email
router.post("/", async (req, res) => {
  const { name, email } = req.body || {};
  if (!name || !email) {
    return res.status(400).json({ error: "name and email are required" });
  }
  try {
    const [result] = await pool.query(
      "INSERT INTO customers (full_name, email) VALUES (?, ?)",
      [name, email]
    );
    res.status(201).json({ id: result.insertId, name, email });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/customers/:id
// Updates an existing customer by ID
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { name, email } = req.body || {};
  if (!name || !email) {
    return res.status(400).json({ error: "name and email are required" });
  }
  try {
    const [result] = await pool.query(
      "UPDATE customers SET full_name=?, email=? WHERE customer_id=?",
      [name, email, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Customer not found" });
    }
    res.json({ id: Number(id), name, email });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/customers/:id
// Deletes a customer and all related invoices and transactions
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  // Get a DB connection for transaction
  const conn = await pool.getConnection();
  try {
    // Start transaction
    await conn.beginTransaction();

    // 1) Delete customer's transactions (first because they reference invoice and customer)
    await conn.query("DELETE FROM transactions WHERE customer_id = ?", [id]);

    // 2) Delete customer's invoices
    await conn.query("DELETE FROM invoices WHERE customer_id = ?", [id]);

    // 3) Finally, delete the customer
    const [result] = await conn.query(
      "DELETE FROM customers WHERE customer_id = ?",
      [id]
    );

    // Commit transaction if all deletes succeed
    await conn.commit();

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Customer not found" });
    }

    res.json({ ok: true });
  } catch (err) {
    await conn.rollback();

    // Clearer message when there are foreign key references
    if (err.code === "ER_ROW_IS_REFERENCED_2" || err.code === "ER_ROW_IS_REFERENCED") {
      return res.status(409).json({
        error:
          "Cannot delete customer: there are related invoices/transactions. Delete dependencies first or enable ON DELETE CASCADE.",
      });
    }

    console.error("DELETE /api/customers error:", err);
    res.status(500).json({ error: err.message });
  } finally {
    // Always release connection
    conn.release();
  }
});

// Export the router
module.exports = router;
