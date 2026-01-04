const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const db = new sqlite3.Database("database.sqlite");

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT,
    last_name TEXT,
    phone TEXT,
    city TEXT,
    state TEXT,
    pin_code TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS addresses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER,
    address_line TEXT,
    city TEXT,
    state TEXT,
    pin_code TEXT,
    FOREIGN KEY(customer_id) REFERENCES customers(id)
  )`);
});

/* CREATE CUSTOMER */
app.post("/customers", (req, res) => {
  const { firstName, lastName, phone, city, state, pinCode } = req.body;
  db.run(
    `INSERT INTO customers VALUES (NULL,?,?,?,?,?,?)`,
    [firstName, lastName, phone, city, state, pinCode],
    function () {
      res.json({ id: this.lastID });
    }
  );
});

/* GET ALL CUSTOMERS */
app.get("/customers", (req, res) => {
  db.all("SELECT * FROM customers", [], (err, rows) => {
    res.json(rows);
  });
});

/* GET CUSTOMER BY ID */
app.get("/customers/:id", (req, res) => {
  db.get(
    "SELECT * FROM customers WHERE id=?",
    [req.params.id],
    (err, row) => res.json(row)
  );
});

/* DELETE CUSTOMER */
app.delete("/customers/:id", (req, res) => {
  db.run("DELETE FROM customers WHERE id=?", [req.params.id], () => {
    res.json({ success: true });
  });
});

/* ADD ADDRESS */
app.post("/customers/:id/addresses", (req, res) => {
  const { addressLine, city, state, pinCode } = req.body;
  db.run(
    `INSERT INTO addresses VALUES (NULL,?,?,?,?,?)`,
    [req.params.id, addressLine, city, state, pinCode],
    () => res.json({ success: true })
  );
});

/* GET ADDRESSES */
app.get("/customers/:id/addresses", (req, res) => {
  db.all(
    "SELECT * FROM addresses WHERE customer_id=?",
    [req.params.id],
    (err, rows) => res.json(rows)
  );
});

app.listen(4000, () => {
  console.log("Backend running on port 4000");
});
