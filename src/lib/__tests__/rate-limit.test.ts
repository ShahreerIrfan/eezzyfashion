import { describe, it, expect } from "vitest";
import { checkRateLimit, resetRateLimit } from "../rate-limit";

describe("checkRateLimit", () => {
  it("blocks after maxAttempts and resets cleanly", () => {
    const key = "test-login:user@example.com";
    resetRateLimit(key);

    for (let i = 0; i < 3; i++) {
      expect(checkRateLimit(key, 3, 60_000).allowed).toBe(true);
    }
    expect(checkRateLimit(key, 3, 60_000).allowed).toBe(false);

    resetRateLimit(key);
    expect(checkRateLimit(key, 3, 60_000).allowed).toBe(true);
  });
});
