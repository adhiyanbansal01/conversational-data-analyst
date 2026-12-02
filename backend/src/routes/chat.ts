import { Router } from "express";
import { z } from "zod";
import { detectIntent } from "../analytics/intent";
import { executeIntent } from "../analytics/queryRegistry";

export const chatRouter = Router();

const requestSchema = z.object({
  question: z.string().trim().min(5, "Please enter a question with at least 5 characters.").max(300, "Question must be 300 characters or fewer.")
});

chatRouter.post("/", (req, res, next) => {
  const parsed = requestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Invalid question." }
    });
  }

  try {
    const intent = detectIntent(parsed.data.question);
    const result = executeIntent(intent);
    return res.json({ success: true, data: { ...result, intent: intent.kind } });
  } catch (error) {
    if (error instanceof Error && error.message === "UNSUPPORTED_QUESTION") {
      return res.status(422).json({
        success: false, error: {
          code: "UNSUPPORTED_QUESTION",
          message: "I couldn't map that question to a supported analysis. Try monthly applications, branch rejection rates, Retail vs SME volumes, or top customers by transaction value."
        }
      });
    }
    return next(error);
  }
});
