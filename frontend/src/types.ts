export interface AnalyticsData {
  title: string;
  summary: string;
  columns: string[];
  rows: Array<Record<string, string | number>>;
  visualization: "table" | "line" | "bar";
  intent: string;
}
export interface ApiSuccess { success: true; data: AnalyticsData }
export interface ApiFailure { success: false; error: { code: string; message: string } }
