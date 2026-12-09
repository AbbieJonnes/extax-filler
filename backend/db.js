const Database = require('better-sqlite3');
const path = require('path');

// This creates a file called 'etax.db' in your backend folder
const db = new Database(path.join(__dirname, 'etax.db'), { verbose: console.log });

// Create the returns table if it doesn't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS returns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fullName TEXT NOT NULL,
    kraPin TEXT NOT NULL,
    month TEXT NOT NULL,
    grossSalary REAL NOT NULL,
    nssf REAL NOT NULL,
    shif REAL NOT NULL,
    housingLevy REAL NOT NULL,
    taxablePay REAL NOT NULL,
    taxBeforeRelief REAL NOT NULL,
    paye REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'Draft',
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);

module.exports = db;