import { describe, expect, it } from "vitest";
import { isCredentialPath, isProtectedPath, safeNext } from "./redirect";

describe("safeNext open-redirect protection", () => {
  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil",
    "/ok/../x\\y",
    "javascript:alert(1)",
    "/redirect?to=http://evil.example",
    "",
  ])("falls back for %j", (value) => {
    expect(safeNext(value)).toBe("/dashboard");
  });

  it("keeps same-site paths and honours a custom fallback", () => {
    expect(safeNext("/dashboard/profile?tab=a")).toBe("/dashboard/profile?tab=a");
    expect(safeNext(null, "/home")).toBe("/home");
  });
});

describe("path classification", () => {
  it("protects dashboard, admin and onboarding only", () => {
    expect(isProtectedPath("/admin/users")).toBe(true);
    expect(isProtectedPath("/onboarding")).toBe(true);
    expect(isProtectedPath("/doctors")).toBe(false);
    expect(isProtectedPath("/")).toBe(false);
  });

  it("flags credential pages", () => {
    ["/login", "/register", "/forgot-password"].forEach((path) => expect(isCredentialPath(path)).toBe(true));
    expect(isCredentialPath("/reset-password")).toBe(false);
  });
});
