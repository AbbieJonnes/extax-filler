const express = require('express');
const cors = require('cors');
const db = require('./db');
const { calculatePAYE } = require('./taxCalculator');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// --- MIDDLEWARE: Validate KRA PIN format ---
const validatePin = (req, res, next) => {
  const { kraPin } = req.body;
  if (kraPin) {
    const regex = /^[AP]\d{9}[A-Z]$/;
    if (!regex.test(kraPin)) {
      return res.status(400).json({ error: "Invalid KRA PIN format. Must be A/P, 9 digits, Capital letter." });
    }
  }
  next();
};

// 1. Calculate PAYE (Live preview)
app.post('/api/calculate', (req, res) => {
  try {
    const { grossSalary } = req.body;
    if (grossSalary === undefined || grossSalary < 0 || isNaN(grossSalary)) {
      return res.status(400).json({ error: "Invalid gross salary provided." });
    }
    const breakdown = calculatePAYE(grossSalary);
    res.json(breakdown);
  } catch (error) {
    res.status(500).json({ error: "Calculation failed." });
  }
});

// 2. Create a Return (Draft or Submitted)
app.post('/api/returns', validatePin, (req, res) => {
  try {
    const { fullName, kraPin, month, grossSalary, status } = req.body;

    if (!fullName || !kraPin || !month || grossSalary === undefined) {
      return res.status(400).json({ error: "Missing required fields." });
    }
    
    if (status && !['Draft', 'Submitted'].includes(status)) {
       return res.status(400).json({ error: "Status must be 'Draft' or 'Submitted'." });
    }

    const breakdown = calculatePAYE(grossSalary);

    const stmt = db.prepare(`
      INSERT INTO returns (fullName, kraPin, month, grossSalary, nssf, shif, housingLevy, taxablePay, taxBeforeRelief, paye, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const info = stmt.run(
      fullName, kraPin, month, breakdown.gross, breakdown.nssf, breakdown.shif, 
      breakdown.housingLevy, breakdown.taxablePay, breakdown.taxBeforeRelief, 
      breakdown.paye, status || 'Draft'
    );

    res.status(201).json({ id: info.lastInsertRowid, message: "Return created successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to save return." });
  }
});

// 3. List Returns (with Filter and Search)
app.get('/api/returns', (req, res) => {
  try {
    const { status, search } = req.query;
    let query = "SELECT * FROM returns WHERE 1=1";
    const params = [];

    if (status) {
      query += " AND status = ?";
      params.push(status);
    }
    if (search) {
      query += " AND (fullName LIKE ? OR kraPin LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }

    query += " ORDER BY createdAt DESC";
    
    const returns = db.prepare(query).all(...params);
    res.json(returns);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch returns." });
  }
});

// 4. Get a Single Return
app.get('/api/returns/:id', (req, res) => {
  try {
    const row = db.prepare("SELECT * FROM returns WHERE id = ?").get(req.params.id);
    if (!row) return res.status(404).json({ error: "Return not found." });
    res.json(row);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch return." });
  }
});

// 5. Update a Draft Return
app.put('/api/returns/:id', validatePin, (req, res) => {
  try {
    const { id } = req.params;
    const { fullName, kraPin, month, grossSalary } = req.body;

    const existing = db.prepare("SELECT status FROM returns WHERE id = ?").get(id);
    if (!existing) return res.status(404).json({ error: "Return not found." });
    
    // Critical Rule: Cannot edit a submitted return
    if (existing.status === 'Submitted') {
      return res.status(403).json({ error: "Cannot edit a Submitted return." });
    }

    const breakdown = calculatePAYE(grossSalary);

    db.prepare(`
      UPDATE returns 
      SET fullName = ?, kraPin = ?, month = ?, grossSalary = ?, nssf = ?, shif = ?, housingLevy = ?, taxablePay = ?, taxBeforeRelief = ?, paye = ?
      WHERE id = ?
    `).run(
      fullName, kraPin, month, breakdown.gross, breakdown.nssf, breakdown.shif, 
      breakdown.housingLevy, breakdown.taxablePay, breakdown.taxBeforeRelief, 
      breakdown.paye, id
    );

    res.json({ message: "Return updated successfully." });
  } catch (error) {
    res.status(500).json({ error: "Failed to update return." });
  }
});

// 6. Submit a Return (Lock it)
app.post('/api/returns/:id/submit', (req, res) => {
  try {
    const { id } = req.params;

    const existing = db.prepare("SELECT status FROM returns WHERE id = ?").get(id);
    if (!existing) return res.status(404).json({ error: "Return not found." });
    
    if (existing.status === 'Submitted') {
      return res.status(400).json({ error: "Return is already submitted." });
    }

    db.prepare("UPDATE returns SET status = 'Submitted' WHERE id = ?").run(id);
    res.json({ message: "Return submitted successfully. It is now read-only." });
  } catch (error) {
    res.status(500).json({ error: "Failed to submit return." });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});