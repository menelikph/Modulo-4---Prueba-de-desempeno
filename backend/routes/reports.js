// backend/routes/reports.js
// Express router for reporting endpoints
const express = require("express");
const router = express.Router();
const { pool } = require("../db");

/**
 * A) Total paid by each customer
 * GET /reports/total-paid-per-customer
 * Returns the total paid amount for every customer (includes customers with no transactions)
 */
router.get("/total-paid-per-customer", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT 
        c.customer_id,
        c.full_name,
        COALESCE(SUM(t.paid_amount), 0) AS total_paid
      FROM customers c
      LEFT JOIN transactions t ON t.customer_id = c.customer_id
      GROUP BY c.customer_id, c.full_name
      ORDER BY total_paid DESC, c.customer_id ASC
      `
    );
    res.json(rows);
  } catch (err) {
    console.error("reports/total-paid-per-customer:", err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * B) Pending invoices with customer and total paid
 * GET /reports/pending-invoices
 * Returns invoices where the total paid is less than the invoice amount
 */
router.get("/pending-invoices", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT 
        i.invoice_id,
        i.invoice_number,
        i.amount,
        c.customer_id,
        c.full_name,
        COALESCE(SUM(t.paid_amount), 0) AS total_paid,
        (i.amount - COALESCE(SUM(t.paid_amount), 0)) AS pending_amount
      FROM invoices i
      JOIN customers c ON c.customer_id = i.customer_id
      LEFT JOIN transactions t ON t.invoice_id = i.invoice_id
      GROUP BY i.invoice_id, i.invoice_number, i.amount, c.customer_id, c.full_name
      HAVING pending_amount > 0
      ORDER BY pending_amount DESC, i.invoice_id ASC
      `
    );
    res.json(rows);
  } catch (err) {
    console.error("reports/pending-invoices:", err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * C) Transactions by platform (e.g. Nequi/Daviplata)
 * GET /reports/transactions-by-platform?name=Nequi
 * Returns all transactions for a given platform name
 */
router.get("/transactions-by-platform", async (req, res) => {
  const { name } = req.query;
  // Require platform name in query string
  if (!name) return res.status(400).json({ error: "Query param 'name' is required" });

  try {
    const [rows] = await pool.query(
      `
      SELECT 
        p.name AS platform,
        t.transaction_external_id,
        t.transaction_datetime,
        t.transaction_amount,
        t.paid_amount,
        c.full_name,
        i.invoice_number
      FROM transactions t
      JOIN platforms p ON p.platform_id = t.platform_id
      LEFT JOIN customers c ON c.customer_id = t.customer_id
      LEFT JOIN invoices  i ON i.invoice_id  = t.invoice_id
      WHERE p.name = ?
      ORDER BY t.transaction_datetime DESC, t.transaction_external_id ASC
      `,
      [name]
    );
    res.json(rows);
  } catch (err) {
    console.error("reports/transactions-by-platform:", err);
    res.status(500).json({ error: err.message });
  }
});

// Export the router
module.exports = router;
