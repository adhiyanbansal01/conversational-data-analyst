import fs from "node:fs";
import path from "node:path";
import { db } from "./connection";

const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
db.exec(schema);

const count = db.prepare("SELECT COUNT(*) AS count FROM branches").get() as { count: number };
if (count.count > 0) {
  console.log("Database already contains seed data; skipping inserts.");
} else {
  const insertBranch = db.prepare("INSERT INTO branches (branch_name, region) VALUES (?, ?)");
  const branches = [
    ["Ludhiana Main", "North"], ["Delhi Central", "North"], ["Mumbai Fort", "West"],
    ["Bengaluru Tech Park", "South"], ["Pune Camp", "West"]
  ];
  const branchIds = branches.map(b => Number(insertBranch.run(...b).lastInsertRowid));

  const insertCustomer = db.prepare("INSERT INTO customers (customer_name, segment, branch_id) VALUES (?, ?, ?)");
  const customers = [
    ["Aarav Sharma", "Retail", branchIds[0]], ["Meera Kapoor", "SME", branchIds[0]],
    ["Northstar Traders", "SME", branchIds[1]], ["Riya Patel", "Retail", branchIds[2]],
    ["BluePeak Technologies", "Corporate", branchIds[3]], ["Kabir Singh", "Retail", branchIds[4]],
    ["Urban Foods", "SME", branchIds[2]], ["Ananya Rao", "Retail", branchIds[3]],
    ["Vertex Logistics", "Corporate", branchIds[1]], ["GreenLeaf Stores", "SME", branchIds[4]],
    ["Ishaan Verma", "Retail", branchIds[0]], ["Nova Systems", "Corporate", branchIds[3]]
  ];
  const customerIds = customers.map(c => Number(insertCustomer.run(...c).lastInsertRowid));

  const insertApplication = db.prepare(
    "INSERT INTO applications (customer_id, application_date, status) VALUES (?, ?, ?)"
  );
  const statuses = ["Approved", "Rejected", "Pending"];
  for (let i = 0; i < 48; i++) {
    const month = String((i % 12) + 1).padStart(2, "0");
    const day = String((i % 27) + 1).padStart(2, "0");
    const status = i % 5 === 0 ? "Rejected" : i % 7 === 0 ? "Pending" : statuses[0];
    insertApplication.run(customerIds[i % customerIds.length], `2025-${month}-${day}`, status);
  }

  const insertTransaction = db.prepare(
    "INSERT INTO transactions (customer_id, transaction_date, amount, transaction_type) VALUES (?, ?, ?, ?)"
  );
  const types = ["Transfer", "Card", "Cash", "Payment"];
  for (let i = 0; i < 80; i++) {
    const month = String((i % 12) + 1).padStart(2, "0");
    const day = String((i % 27) + 1).padStart(2, "0");
    const amount = 500 + ((i * 791) % 25000);
    insertTransaction.run(customerIds[(i * 3) % customerIds.length], `2025-${month}-${day}`, amount, types[i % 4]);
  }
  console.log("Seeded branches, customers, applications and transactions.");
}
db.close();
