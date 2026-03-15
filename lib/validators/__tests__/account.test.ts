import { describe, expect, it } from "vitest";
import { updateAccountSchema } from "@/lib/validators/account";

describe("account validator", () => {
  it("accepts a valid display name", () => {
    const parsed = updateAccountSchema.safeParse({
      name: "Leandro Mendez",
    });

    expect(parsed.success).toBe(true);
  });

  it("rejects empty display name", () => {
    const parsed = updateAccountSchema.safeParse({
      name: "",
    });

    expect(parsed.success).toBe(false);
  });

  it("rejects display names longer than 100 chars", () => {
    const parsed = updateAccountSchema.safeParse({
      name: "a".repeat(101),
    });

    expect(parsed.success).toBe(false);
  });

  it("trims surrounding whitespace", () => {
    const parsed = updateAccountSchema.parse({
      name: "   Leandro   ",
    });

    expect(parsed.name).toBe("Leandro");
  });
});
