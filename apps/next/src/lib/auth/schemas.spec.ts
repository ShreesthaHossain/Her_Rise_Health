import { describe, expect, it } from "vitest";
import { forgotSchema, loginSchema, passwordSchema, profileSchema, registerSchema, resetSchema } from "./schemas";

const validRegistration = {
  displayName: "Amina",
  email: "amina@example.com",
  password: "sturdy-pass1",
  confirmPassword: "sturdy-pass1",
  acceptedTerms: true,
};

describe("passwordSchema", () => {
  it.each([
    ["short1", "Use at least 8 characters."],
    ["12345678", "Include a letter."],
    ["abcdefgh", "Include a number."],
  ])("rejects %s", (value, message) => {
    const result = passwordSchema.safeParse(value);
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.message)).toContain(message);
  });

  it("accepts a letter and number of at least 8 characters", () => {
    expect(passwordSchema.safeParse("abcdefg1").success).toBe(true);
  });
});

describe("loginSchema", () => {
  it("requires a valid email and a non-empty password", () => {
    expect(loginSchema.safeParse({ email: "nope", password: "x" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "a@b.co", password: "" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "a@b.co", password: "x" }).success).toBe(true);
  });
});

describe("registerSchema", () => {
  it("accepts a complete registration", () => {
    expect(registerSchema.safeParse(validRegistration).success).toBe(true);
  });

  it("flags mismatched passwords on confirmPassword", () => {
    const result = registerSchema.safeParse({ ...validRegistration, confirmPassword: "different1" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["confirmPassword"]);
  });

  it("requires accepting the terms", () => {
    expect(registerSchema.safeParse({ ...validRegistration, acceptedTerms: false }).success).toBe(false);
  });

  it("rejects a blank or over-long display name", () => {
    expect(registerSchema.safeParse({ ...validRegistration, displayName: "   " }).success).toBe(false);
    expect(registerSchema.safeParse({ ...validRegistration, displayName: "a".repeat(81) }).success).toBe(false);
  });
});

describe("forgot, reset and profile schemas", () => {
  it("validates the forgot-password email", () => {
    expect(forgotSchema.safeParse({ email: "bad" }).success).toBe(false);
    expect(forgotSchema.safeParse({ email: "a@b.co" }).success).toBe(true);
  });

  it("requires matching reset passwords", () => {
    expect(resetSchema.safeParse({ password: "abcdefg1", confirmPassword: "abcdefg2" }).success).toBe(false);
    expect(resetSchema.safeParse({ password: "abcdefg1", confirmPassword: "abcdefg1" }).success).toBe(true);
  });

  it("limits profile language and timezone to supported values", () => {
    const base = { displayName: "A", preferredLanguage: "bn", timezone: "Asia/Dhaka" };
    expect(profileSchema.safeParse(base).success).toBe(true);
    expect(profileSchema.safeParse({ ...base, preferredLanguage: "fr" }).success).toBe(false);
    expect(profileSchema.safeParse({ ...base, timezone: "Mars/Base" }).success).toBe(false);
  });
});
