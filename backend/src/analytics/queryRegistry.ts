import { db } from "../db/connection";
import type { Intent } from "./intent";

export type ResultType = "table" | "line" | "bar";
export interface AnalyticsResult {
  title: string;
  summary: string;
  columns: string[];
  rows: Array<Record<string, string | number>>;
  visualization: ResultType;
}

const registry: Record<Exclude<Intent["kind"], "unsupported">, (intent: Intent) => AnalyticsResult> = {
  monthly_onboarding: (intent) => {
    const segment = intent.kind === "monthly_onboarding" ? intent.segment : undefined;
    const sql = `SELECT substr(a.application_date, 1, 7) AS month,
      COUNT(*) AS applications
      FROM applications a JOIN customers c ON c.id = a.customer_id
      ${segment ? "WHERE c.segment = ?" : ""}
      GROUP BY substr(a.application_date, 1, 7) ORDER BY month`;
    const rows = (segment ? db.prepare(sql).all(segment) : db.prepare(sql).all()) as AnalyticsResult["rows"];
    return { title: "Monthly onboarding applications", summary: `${rows.reduce((n, r) => n + Number(r.applications), 0)} applications across ${rows.length} months${segment ? ` for ${segment}` : ""}.`,
      columns: ["month", "applications"], rows, visualization: "line" };
  },
  rejection_by_branch: () => {
    const sql = `SELECT b.branch_name AS branch,
      ROUND(100.0 * SUM(CASE WHEN a.status = 'Rejected' THEN 1 ELSE 0 END) / COUNT(*), 1) AS rejection_rate,
      COUNT(*) AS total_applications
      FROM applications a JOIN customers c ON c.id = a.customer_id
      JOIN branches b ON b.id = c.branch_id
      GROUP BY b.id, b.branch_name ORDER BY rejection_rate DESC`;
    const rows = db.prepare(sql).all() as AnalyticsResult["rows"];
    return { title: "Rejection rate by branch", summary: rows.length ? `${rows[0].branch} has the highest rejection rate at ${rows[0].rejection_rate}%.` : "No application data found.",
      columns: ["branch", "rejection_rate", "total_applications"], rows, visualization: "bar" };
  },
  segment_comparison: () => {
    const sql = `SELECT c.segment, COUNT(a.id) AS applications
      FROM customers c LEFT JOIN applications a ON a.customer_id = c.id
      WHERE c.segment IN ('Retail', 'SME')
      GROUP BY c.segment ORDER BY applications DESC`;
    const rows = db.prepare(sql).all() as AnalyticsResult["rows"];
    return { title: "Retail vs SME onboarding volumes", summary: "Comparison of application volumes for Retail and SME customers.",
      columns: ["segment", "applications"], rows, visualization: "bar" };
  },
  top_customers: () => {
    const sql = `SELECT c.customer_name AS customer, ROUND(SUM(t.amount), 2) AS transaction_value
      FROM transactions t JOIN customers c ON c.id = t.customer_id
      GROUP BY c.id, c.customer_name ORDER BY transaction_value DESC LIMIT 5`;
    const rows = db.prepare(sql).all() as AnalyticsResult["rows"];
    return { title: "Top five customers by transaction value", summary: "Customers ranked by total transaction value.",
      columns: ["customer", "transaction_value"], rows, visualization: "bar" };
  }
};

export function executeIntent(intent: Intent): AnalyticsResult {
  if (intent.kind === "unsupported") throw new Error("UNSUPPORTED_QUESTION");
  const handler = registry[intent.kind] as (value: Intent) => AnalyticsResult;
  return handler(intent);
}
