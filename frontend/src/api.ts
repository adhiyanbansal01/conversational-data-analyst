import type { ApiFailure, ApiSuccess } from "./types";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

export async function askQuestion(question: string): Promise<ApiSuccess> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question })
    });
  } catch {
    throw new Error("Cannot reach the API. Check that the backend is running.");
  }
  const body = await response.json() as ApiSuccess | ApiFailure;
  if (!response.ok || !body.success) {
    throw new Error(!body.success ? body.error.message : "The request failed.");
  }
  return body;
}
