export type Intent =
  | { kind: "monthly_onboarding"; segment?: string }
  | { kind: "rejection_by_branch" }
  | { kind: "segment_comparison" }
  | { kind: "top_customers" }
  | { kind: "unsupported" };

export function detectIntent(question: string): Intent {
  const q = question.toLowerCase();

  if ((q.includes("monthly") || q.includes("month")) &&
      (q.includes("onboard") || q.includes("application"))) {
    const segment = ["retail", "sme", "corporate"].find(s => q.includes(s));
    return { kind: "monthly_onboarding", segment: segment ? segment[0].toUpperCase() + segment.slice(1) : undefined };
  }
  if ((q.includes("rejection") || q.includes("rejected")) && q.includes("branch")) {
    return { kind: "rejection_by_branch" };
  }
  if ((q.includes("compare") || q.includes("comparison")) &&
      (q.includes("retail") || q.includes("sme")) && (q.includes("volume") || q.includes("onboard") || q.includes("application"))) {
    return { kind: "segment_comparison" };
  }
  if ((q.includes("top") || q.includes("highest")) && q.includes("customer") &&
      (q.includes("transaction") || q.includes("value") || q.includes("amount"))) {
    return { kind: "top_customers" };
  }
  return { kind: "unsupported" };
}
