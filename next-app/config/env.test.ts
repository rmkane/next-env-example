import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getApiUrls } from "@/config/env";

beforeEach(() => {
  vi.stubEnv("USERS_API_URL", "https://users.example.com");
  vi.stubEnv("BILLING_API_URL", "https://billing.example.com");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getApiUrls", () => {
  it("maps each API to its own variable", () => {
    expect(getApiUrls()).toEqual({
      users: "https://users.example.com",
      billing: "https://billing.example.com",
    });
  });

  it("reads the variables on every call", () => {
    getApiUrls();
    vi.stubEnv("USERS_API_URL", "https://changed.example.com");

    expect(getApiUrls().users).toBe("https://changed.example.com");
  });

  describe.each(["USERS_API_URL", "BILLING_API_URL"])("%s", (name) => {
    it.each([undefined, ""])("throws when it is %j", (value) => {
      vi.stubEnv(name, value);
      expect(() => getApiUrls()).toThrow(`${name} is not configured`);
    });

    it("throws when it is not an http(s) URL", () => {
      vi.stubEnv(name, "localhost:8080");
      expect(() => getApiUrls()).toThrow(`${name} must be an http(s) URL`);
    });
  });
});
