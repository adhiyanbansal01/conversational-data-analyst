import { describe, expect, it } from "vitest";
import { detectIntent } from "./intent";

describe("detectIntent", () => {
  it("recognizes monthly onboarding questions and segment filters", () => {
    expect(detectIntent("Show monthly onboarding applications for SME")).toEqual({
      kind: "monthly_onboarding", segment: "SME"
    });
  });

  it("does not guess for unsupported questions", () => {
    expect(detectIntent("What is the weather today?")).toEqual({ kind: "unsupported" });
  });
});
