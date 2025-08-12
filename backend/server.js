// backend/server.js (CommonJS)
// Main Express server for API and static frontend
const express = require("express");
const { spawn } = require("child_process");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 4000; // Default port is 4000

// Parse JSON bodies
app.use(express.json());

// Serve static frontend files from ../frontend directory
app.use(express.static(path.resolve(__dirname, "..", "frontend")));

// API routes
app.use("/api/customers", require("./routes/customers")); // Customer CRUD
app.use("/reports", require("./routes/reports")); // Reports endpoints


// Endpoint to run the local CSV importer script
app.post("/run-import", (_req, res) => {
  // Spawn a child process to execute import.js
  const child = spawn(process.execPath, [path.join(__dirname, "importer", "import.js")], {
    cwd: __dirname,
    env: process.env,
  });

  let out = "", err = "";
  child.stdout.on("data", d => (out += d.toString()));
  child.stderr.on("data", d => (err += d.toString()));
  child.on("close", (code) => {
    // Return the result of the import process
    res.json({ ok: code === 0, code, stdout: out, stderr: err });
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Runner listening on http://localhost:${PORT}`);
});
