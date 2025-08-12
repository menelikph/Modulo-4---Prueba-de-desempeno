// backend/importer/import.js
// Imports CSV data into MySQL database tables: platforms, customers, invoices, transactions.
const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");

require("dotenv").config({ path: path.join(__dirname, "..", ".env") }); // Loads environment variables from backend/.env

const DATA_DIR = path.join(__dirname, "..", "data"); // Directory containing CSV files

/**
 * Reads a CSV file and returns its rows as objects.
 * Trims all string values and headers.
 */
function readCSV(filename) {
  return new Promise((resolve, reject) => {
    const rows = [];
    fs.createReadStream(path.join(DATA_DIR, filename))
      .pipe(csv({ mapHeaders: ({ header }) => String(header).trim() }))
      .on("error", reject)
      .on("data", (row) => {
        for (const k of Object.keys(row)) {
          if (typeof row[k] === "string") row[k] = row[k].trim();
        }
        rows.push(row);
      })
      .on("end", () => resolve(rows));
  });
}

/**
 * Returns the first non-empty value from the given keys in an object.
 */
const pick = (obj, keys) => { for (const k of keys) { if (obj[k] !== undefined && obj[k] !== "") return obj[k]; } };
/**
 * Converts a value to a number, or null if empty/undefined.
 */
const toNum = (v) => (v === undefined || v === "" ? null : Number(v));

/**
 * Main import routine: connects to DB, reads CSVs, and imports data into tables.
 */
async function main() {
  const { DB_HOST, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
  if (!DB_HOST || !DB_USER || !DB_NAME) {
    // Missing DB config
    console.error("❌ Missing .env configuration (DB_HOST, DB_USER, DB_PASSWORD, DB_NAME)");
    process.exit(1);
  }

  // Create MySQL connection pool
  const pool = await mysql.createPool({
    host: DB_HOST, user: DB_USER, password: DB_PASSWORD, database: DB_NAME,
    waitForConnections: true, connectionLimit: 10,
  });

  // Get connection and start transaction
  const conn = await pool.getConnection();
  await conn.beginTransaction();

  try {
    // Import platforms
    console.log("Importing into platforms...");
    const platforms = await readCSV("platforms.csv");
    for (const r of platforms) {
      const platform_id = toNum(pick(r, ["platform_id"]));
      const name = pick(r, ["name", "platform_name"]);
      if (!platform_id || !name) continue;
      await conn.execute(
        `INSERT INTO platforms (platform_id, name)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE name = VALUES(name)`,
        [platform_id, name]
      );
    }
    console.log(`✅ Imported ${platforms.length} rows into platforms`);

    // Import customers
    console.log("Importing into customers...");
    const customers = await readCSV("customers.csv");
    for (const r of customers) {
      await conn.execute(
        `INSERT INTO customers (customer_id, full_name, national_id, email, phone, address)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           full_name=VALUES(full_name),
           national_id=VALUES(national_id),
           email=VALUES(email),
           phone=VALUES(phone),
           address=VALUES(address)`,
        [
          toNum(r.customer_id),
          r.full_name || null,
          r.national_id || null,
          r.email || null,
          r.phone || null,
          r.address || null,
        ]
      );
    }
    console.log(`✅ Imported ${customers.length} rows into customers`);

    // Import invoices
    console.log("Importing into invoices...");
    const invoices = await readCSV("invoices.csv");
    for (const r of invoices) {
      await conn.execute(
        `INSERT INTO invoices (invoice_id, invoice_number, billing_period, amount, customer_id)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           invoice_number=VALUES(invoice_number),
           billing_period=VALUES(billing_period),
           amount=VALUES(amount),
           customer_id=VALUES(customer_id)`,
        [
          toNum(r.invoice_id),
          r.invoice_number,
          r.billing_period,
          toNum(r.amount ?? 0),
          toNum(r.customer_id),
        ]
      );
    }
    console.log(`✅ Imported ${invoices.length} rows into invoices`);

    // Import transactions
    console.log("Importing into transactions...");
    const txs = await readCSV("transactions.csv");
    for (const r of txs) {
      // Format datetime for MySQL
      const dt = (r.transaction_datetime || "").replace("T"," ").replace("Z","");
      await conn.execute(
        `INSERT INTO transactions
          (transaction_external_id, transaction_datetime, transaction_amount, paid_amount,
           transaction_status, transaction_type, platform_id, customer_id, invoice_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           transaction_datetime=VALUES(transaction_datetime),
           transaction_amount=VALUES(transaction_amount),
           paid_amount=VALUES(paid_amount),
           transaction_status=VALUES(transaction_status),
           transaction_type=VALUES(transaction_type),
           platform_id=VALUES(platform_id),
           customer_id=VALUES(customer_id),
           invoice_id=VALUES(invoice_id)`,
        [
          r.transaction_external_id,
          dt,
          toNum(r.transaction_amount ?? 0),
          r.paid_amount ? toNum(r.paid_amount) : null,
          r.transaction_status || "unknown",
          r.transaction_type || "unknown",
          toNum(r.platform_id),
          toNum(r.customer_id),
          r.invoice_id ? toNum(r.invoice_id) : null,
        ]
      );
    }
    console.log(`✅ Imported ${txs.length} rows into transactions`);

    // Commit transaction if all imports succeed
    await conn.commit();
    console.log("✅ Import finished");
    process.exit(0);
  } catch (e) {
    // Rollback transaction on error
    await conn.rollback();
    console.error("❌ Import error:", e.message);
    process.exit(1);
  } finally {
    conn.release();
  }
}

main();
