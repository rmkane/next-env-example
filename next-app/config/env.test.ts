import { afterEach, describe, expect, it, vi } from "vitest";
import { getExternalApiUrl } from "@/config/env";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getExternalApiUrl", () => {
  it("reads the variable on every call", () => {
    vi.stubEnv("EXTERNAL_API_URL", "https://api-a.example.com");
    expect(getExternalApiUrl()).toBe("https://api-a.example.com");

    vi.stubEnv("EXTERNAL_API_URL", "https://api-b.example.com");
    expect(getExternalApiUrl()).toBe("https://api-b.example.com");
  });

  it.each([undefined, ""])("throws when the variable is %j", (value) => {
    vi.stubEnv("EXTERNAL_API_URL", value);
    expect(() => getExternalApiUrl()).toThrow("EXTERNAL_API_URL is not configured");
  });

  it("throws when the variable is not an absolute URL", () => {
    vi.stubEnv("EXTERNAL_API_URL", "api.example.com");
    expect(() => getExternalApiUrl()).toThrow("not a valid absolute URL");
  });
});
