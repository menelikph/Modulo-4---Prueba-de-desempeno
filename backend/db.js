// backend/db.js
// MySQL connection pool setup and export
const mysql = require("mysql2/promise");
const path = require("path");
// Load environment variables from .env file
require("dotenv").config({ path: path.join(__dirname, ".env") });

// Create a MySQL connection pool using environment variables
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true
});

// Export the pool for use in other modules
module.exports = { pool };
