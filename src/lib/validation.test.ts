import { describe, expect, it } from "vitest";

import { newPasswordSchema, otpSchema, phoneSchema, usernameSchema } from "./validation";

describe("phoneSchema", () => {
  it("strips spaces and dashes", () => {
    expect(phoneSchema.parse("98765 43210")).toBe("9876543210");
    expect(phoneSchema.parse("98765-43210")).toBe("9876543210");
  });

  it("rejects numbers that can't be Indian mobiles", () => {
    expect(phoneSchema.safeParse("1234567890").success).toBe(false);
    expect(phoneSchema.safeParse("98765").success).toBe(false);
  });
});

describe("newPasswordSchema", () => {
  it.each(["Password@123", "a1!aaaaa"])("accepts %s", (password) => {
    expect(newPasswordSchema.safeParse(password).success).toBe(true);
  });

  it.each(["short1!", "password123", "Password!!!", "12345678!"])("rejects %s", (password) => {
    expect(newPasswordSchema.safeParse(password).success).toBe(false);
  });
});

describe("usernameSchema", () => {
  it("lowercases and trims", () => {
    expect(usernameSchema.parse("  Aanya.Creates ")).toBe("aanya.creates");
  });

  it.each(["ab", ".aanya", "aanya_", "aanya sharma", "aanya!"])("rejects %s", (username) => {
    expect(usernameSchema.safeParse(username).success).toBe(false);
  });
});

describe("otpSchema", () => {
  it("needs exactly six digits", () => {
    expect(otpSchema.safeParse("123456").success).toBe(true);
    expect(otpSchema.safeParse("12345").success).toBe(false);
    expect(otpSchema.safeParse("12345a").success).toBe(false);
  });
});
