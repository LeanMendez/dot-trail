import { beforeEach, describe, expect, it, vi } from "vitest";

const { dbMock, getCurrentUserIdMock, signOutMock } = vi.hoisted(() => ({
  dbMock: {
    update: vi.fn(),
    delete: vi.fn(),
  },
  getCurrentUserIdMock: vi.fn(),
  signOutMock: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: dbMock,
}));

vi.mock("@/lib/auth/dal", () => ({
  getCurrentUserId: getCurrentUserIdMock,
}));

vi.mock("@/lib/auth/config", () => ({
  signOut: signOutMock,
}));

import { deleteAccount, updateAccount } from "@/lib/actions/account";

function makeFormData(values: Record<string, string>) {
  const formData = new FormData();

  for (const [key, value] of Object.entries(values)) {
    formData.set(key, value);
  }

  return formData;
}

describe("account actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("updates account name", async () => {
    getCurrentUserIdMock.mockResolvedValueOnce("user-1");

    const whereMock = vi.fn(() => ({ returning: vi.fn().mockResolvedValueOnce([{ id: "user-1", name: "Leandro" }]) }));
    const setMock = vi.fn(() => ({ where: whereMock }));
    dbMock.update.mockReturnValueOnce({ set: setMock });

    const result = await updateAccount(makeFormData({ name: "Leandro" }));

    expect(result.success).toBe(true);
    expect(setMock).toHaveBeenCalledWith({ name: "Leandro" });
  });

  it("returns validation error for invalid name", async () => {
    const result = await updateAccount(makeFormData({ name: "" }));

    expect(result.success).toBe(false);
    expect(dbMock.update).not.toHaveBeenCalled();
  });

  it("softly signs out after deleting account", async () => {
    getCurrentUserIdMock.mockResolvedValueOnce("user-1");
    const whereMock = vi.fn().mockResolvedValueOnce(undefined);
    dbMock.delete.mockReturnValueOnce({ where: whereMock });

    const result = await deleteAccount();

    expect(result.success).toBe(true);
    expect(signOutMock).toHaveBeenCalledTimes(1);
  });
});
