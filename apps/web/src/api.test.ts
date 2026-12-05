import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, api } from "./api";

function mockFetch(response: Partial<Response> & { text?: () => Promise<string> }) {
  const fn = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

describe("api()", () => {
  it("returns parsed JSON and sends credentials with a JSON header", async () => {
    const fetchMock = mockFetch({ ok: true, status: 200, text: async () => '{"id":1}' });
    await expect(api<{ id: number }>("/x")).resolves.toEqual({ id: 1 });
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toMatch(/\/x$/);
    expect(init.credentials).toBe("include");
    expect(init.headers["Content-Type"]).toBe("application/json");
  });

  it("returns undefined for 204", async () => {
    mockFetch({ ok: true, status: 204 });
    await expect(api("/x")).resolves.toBeUndefined();
  });

  it("returns null for an empty 200 body", async () => {
    mockFetch({ ok: true, status: 200, text: async () => "" });
    await expect(api("/x")).resolves.toBeNull();
  });

  it("throws ApiError with the server detail on failure", async () => {
    mockFetch({ ok: false, status: 403, statusText: "Forbidden", text: async () => '{"detail":"No access"}' });
    const error = (await api("/x").catch((e: unknown) => e)) as ApiError;
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(403);
    expect(error.message).toBe("No access");
  });

  it("falls back to statusText when detail is not a string", async () => {
    mockFetch({ ok: false, status: 422, statusText: "Unprocessable", text: async () => '{"detail":[{"msg":"bad"}]}' });
    const error = (await api("/x").catch((e: unknown) => e)) as ApiError;
    expect(error.message).toBe("Unprocessable");
  });
});
