const express = require('express');
const cors = require('cors');
const db = require('./db');
const { calculatePAYE } = require('./taxCalculator');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors()); // Allows your mobile app to talk to this server
app.use(express.json()); // Allows us to read JSON data sent from the app

// 1. Endpoint: Calculate PAYE (Live Preview for the app)
app.post('/api/calculate', (req, res) => {
  try {
    const { grossSalary } = req.body;
    
    if (!grossSalary || grossSalary < 0) {
      return res.status(400).json({ error: "Invalid gross salary provided." });
    }

    const breakdown = calculatePAYE(grossSalary);
    res.json(breakdown);
  } catch (error) {
    res.status(500).json({ error: "Calculation failed." });
  }
});

// 2. Endpoint: Save a new Return (as Draft or Submitted)
app.post('/api/returns', (req, res) => {
  try {
    const { fullName, kraPin, month, grossSalary, status } = req.body;

    // Basic validation
    if (!fullName || !kraPin || !month || !grossSalary) {
      return res.status(400).json({ error: "Missing required fields." });
    }

    // We recalculate on the server to ensure the data is correct (Server as Source of Truth)
    const breakdown = calculatePAYE(grossSalary);

    // Save to database
    const stmt = db.prepare(`
      INSERT INTO returns (fullName, kraPin, month, grossSalary, nssf, shif, housingLevy, taxablePay, taxBeforeRelief, paye, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const info = stmt.run(
      fullName, kraPin, month, breakdown.gross, breakdown.nssf, breakdown.shif, 
      breakdown.housingLevy, breakdown.taxablePay, breakdown.taxBeforeRelief, 
      breakdown.paye, status || 'Draft'
    );

    res.status(201).json({ 
      id: info.lastInsertRowid, 
      message: `Return saved as ${status || 'Draft'}`,
      data: breakdown 
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to save return." });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(` Backend server running on http://localhost:${PORT}`);
});