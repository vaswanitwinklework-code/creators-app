import { describe, expect, it } from "vitest";
import { MAX_PHOTO_BYTES, newPasswordSchema, phoneSchema, photoError } from "@/lib/validation";

describe("validation", () => {
  it("requires a letter, number, symbol and 8+ characters", () => {
    expect(newPasswordSchema.safeParse({ password: "weak123" }).success).toBe(false);
    expect(newPasswordSchema.safeParse({ password: "Str0ng!pass" }).success).toBe(true);
  });

  it("accepts Indian mobile numbers with or without the country code", () => {
    expect(phoneSchema.safeParse({ phone: "+91 98765 43210" }).success).toBe(true);
    expect(phoneSchema.safeParse({ phone: "12345" }).success).toBe(false);
  });

  it("rejects large and non-image photos", () => {
    expect(photoError({ type: "image/gif", size: 10 })).toMatch("PNG or JPG");
    expect(photoError({ type: "image/png", size: MAX_PHOTO_BYTES + 1 })).toMatch("too large");
    expect(photoError({ type: "image/jpeg", size: 10 })).toBeNull();
  });
});
