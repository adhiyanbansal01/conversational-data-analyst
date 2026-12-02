import express from "express";
import cors from "cors";
import helmet from "helmet";
import { chatRouter } from "./routes/chat";

export const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_ORIGIN ?? "http://localhost:5173" }));
app.use(express.json({ limit: "20kb" }));

app.get("/api/health", (_req, res) => res.json({ success: true, data: { status: "ok" } }));
app.use("/api/chat", chatRouter);

app.use((_req, res) => res.status(404).json({
  success: false, error: { code: "NOT_FOUND", message: "Endpoint not found." }
}));

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Unhandled API error:", error);
  res.status(500).json({
    success: false, error: { code: "INTERNAL_ERROR", message: "Something went wrong. Please try again." }
  });
});
