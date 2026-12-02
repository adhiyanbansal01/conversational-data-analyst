PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS branches (
  id INTEGER PRIMARY KEY,
  branch_name TEXT NOT NULL,
  region TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY,
  customer_name TEXT NOT NULL,
  segment TEXT NOT NULL CHECK(segment IN ('Retail', 'SME', 'Corporate')),
  branch_id INTEGER NOT NULL REFERENCES branches(id)
);

CREATE TABLE IF NOT EXISTS applications (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  application_date TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('Approved', 'Rejected', 'Pending'))
);

CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  transaction_date TEXT NOT NULL,
  amount REAL NOT NULL CHECK(amount >= 0),
  transaction_type TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_applications_date ON applications(application_date);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_customers_segment ON customers(segment);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(transaction_date);
