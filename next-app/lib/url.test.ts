import { describe, expect, it } from "vitest";
import { isHttpUrl } from "@/lib/url";

describe("isHttpUrl", () => {
  it.each([
    "http://localhost:8080",
    "https://api.example.com",
    "https://api.example.com/base",
  ])("accepts %j", (value) => {
    expect(isHttpUrl(value)).toBe(true);
  });

  it.each([
    "",
    "/health",
    "api.example.com",
    "localhost:8080",
    "ftp://api.example.com",
    "javascript:alert(1)",
  ])("rejects %j", (value) => {
    expect(isHttpUrl(value)).toBe(false);
  });
});
