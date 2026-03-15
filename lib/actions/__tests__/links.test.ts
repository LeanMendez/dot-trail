import { beforeEach, describe, expect, it, vi } from "vitest";

const { dbMock, getCurrentUserIdMock, getProfileByIdMock, getLinkByIdMock } = vi.hoisted(() => ({
  dbMock: {
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
  },
  getCurrentUserIdMock: vi.fn(),
  getProfileByIdMock: vi.fn(),
  getLinkByIdMock: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: dbMock,
}));

vi.mock("@/lib/auth/dal", () => ({
  getCurrentUserId: getCurrentUserIdMock,
}));

vi.mock("@/lib/queries/profiles", () => ({
  getProfileById: getProfileByIdMock,
}));

vi.mock("@/lib/queries/links", () => ({
  getLinkById: getLinkByIdMock,
}));

import { revalidatePath } from "next/cache";
import {
  createLink,
  deleteLink,
  reorderLinks,
  toggleLinkPublished,
  updateLink,
} from "@/lib/actions/links";

function makeFormData(values: Record<string, string>) {
  const formData = new FormData();

  for (const [key, value] of Object.entries(values)) {
    formData.set(key, value);
  }

  return formData;
}

describe("links actions", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe("createLink", () => {
    it("creates a link with position set to max + 1", async () => {
      getCurrentUserIdMock.mockResolvedValueOnce("user-1");
      getProfileByIdMock.mockResolvedValueOnce({ id: "profile-1", userId: "user-1", slug: "alpha" });

      const selectChain = {
        from: vi.fn(() => ({
          where: vi.fn(() => ({
            orderBy: vi.fn().mockResolvedValue([{ position: 4 }]),
          })),
        })),
      };

      dbMock.select.mockReturnValueOnce(selectChain);

      const createdLink = {
        id: "link-5",
        profileId: "profile-1",
        title: "Docs",
        url: "https://example.com/docs",
        icon: null,
        position: 5,
        published: true,
        startsAt: null,
        endsAt: null,
        createdAt: new Date("2026-03-12T00:00:00.000Z"),
        updatedAt: new Date("2026-03-12T00:00:00.000Z"),
      };

      const returningMock = vi.fn().mockResolvedValueOnce([createdLink]);
      const valuesMock = vi.fn(() => ({ returning: returningMock }));
      dbMock.insert.mockReturnValueOnce({ values: valuesMock });

      const result = await createLink(
        makeFormData({
          profileId: "profile-1",
          title: "Docs",
          url: "https://example.com/docs",
        }),
      );

      expect(valuesMock).toHaveBeenCalledWith(
        expect.objectContaining({
          profileId: "profile-1",
          title: "Docs",
          url: "https://example.com/docs",
          position: 5,
        }),
      );
      expect(revalidatePath).toHaveBeenCalled();
      expect(result).toEqual({ success: true, data: createdLink });
    });

    it("rejects when profile ownership check fails", async () => {
      getCurrentUserIdMock.mockResolvedValueOnce("user-1");
      getProfileByIdMock.mockResolvedValueOnce(null);

      const result = await createLink(
        makeFormData({
          profileId: "profile-1",
          title: "Docs",
          url: "https://example.com/docs",
        }),
      );

      expect(dbMock.insert).not.toHaveBeenCalled();
      expect(result.success).toBe(false);
    });

    it("rejects unsafe URL schemes", async () => {
      getCurrentUserIdMock.mockResolvedValueOnce("user-1");

      const result = await createLink(
        makeFormData({
          profileId: "profile-1",
          title: "Docs",
          url: "javascript:alert('xss')",
        }),
      );

      expect(result.success).toBe(false);
      expect(dbMock.insert).not.toHaveBeenCalled();
    });
  });

  describe("updateLink", () => {
    it("updates a link successfully", async () => {
      getCurrentUserIdMock.mockResolvedValueOnce("user-1");
      getLinkByIdMock.mockResolvedValueOnce({
        id: "link-1",
        profileId: "profile-1",
        title: "Original",
        url: "https://example.com/original",
      });

      const updatedLink = {
        id: "link-1",
        profileId: "profile-1",
        title: "Updated",
        url: "https://example.com/updated",
        icon: null,
        position: 1,
        published: true,
        startsAt: null,
        endsAt: null,
        createdAt: new Date("2026-03-01T00:00:00.000Z"),
        updatedAt: new Date("2026-03-12T00:00:00.000Z"),
      };

      const returningMock = vi.fn().mockResolvedValueOnce([updatedLink]);
      const whereMock = vi.fn(() => ({ returning: returningMock }));
      const setMock = vi.fn(() => ({ where: whereMock }));

      dbMock.update.mockReturnValueOnce({ set: setMock });

      const result = await updateLink(
        makeFormData({
          id: "link-1",
          profileId: "profile-1",
          title: "Updated",
          url: "https://example.com/updated",
        }),
      );

      expect(setMock).toHaveBeenCalled();
      expect(result).toEqual({ success: true, data: updatedLink });
    });

    it("fails when link is not owned by current user", async () => {
      getCurrentUserIdMock.mockResolvedValueOnce("user-1");
      getLinkByIdMock.mockResolvedValueOnce(null);

      const returningMock = vi.fn().mockResolvedValueOnce([
        {
          id: "link-1",
          profileId: "profile-1",
          title: "Updated",
          url: "https://example.com/updated",
        },
      ]);
      const whereMock = vi.fn(() => ({ returning: returningMock }));
      const setMock = vi.fn(() => ({ where: whereMock }));
      dbMock.update.mockReturnValueOnce({ set: setMock });

      const result = await updateLink(
        makeFormData({
          id: "link-1",
          profileId: "profile-1",
          title: "Updated",
          url: "https://example.com/updated",
        }),
      );

      expect(result.success).toBe(false);
      if (result.success) {
        throw new Error("Expected updateLink to fail for non-owned link");
      }
      expect(result.error.toLowerCase()).toContain("not");
      expect(dbMock.update).not.toHaveBeenCalled();
    });

    it("rejects unsafe URL schemes on update", async () => {
      getCurrentUserIdMock.mockResolvedValueOnce("user-1");
      getLinkByIdMock.mockResolvedValueOnce({
        id: "link-1",
        profileId: "profile-1",
        title: "Original",
        url: "https://example.com/original",
      });

      const result = await updateLink(
        makeFormData({
          id: "link-1",
          profileId: "profile-1",
          title: "Updated",
          url: "javascript:alert('xss')",
        }),
      );

      expect(result.success).toBe(false);
      expect(dbMock.update).not.toHaveBeenCalled();
    });
  });

  describe("deleteLink", () => {
    it("deletes a link successfully", async () => {
      getCurrentUserIdMock.mockResolvedValueOnce("user-1");
      getLinkByIdMock.mockResolvedValueOnce({
        id: "link-1",
        profileId: "profile-1",
        title: "To delete",
        url: "https://example.com/delete",
      });

      const whereMock = vi.fn().mockResolvedValueOnce(undefined);
      const setMock = vi.fn(() => ({ where: whereMock }));
      dbMock.update.mockReturnValueOnce({ set: setMock });

      const result = await deleteLink("link-1");

      expect(dbMock.update).toHaveBeenCalledTimes(1);
      expect(whereMock).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ success: true, data: { id: "link-1" } });
    });

    it("fails when link is not owned by current user", async () => {
      getCurrentUserIdMock.mockResolvedValueOnce("user-1");
      getLinkByIdMock.mockResolvedValueOnce(null);

      const whereMock = vi.fn().mockResolvedValueOnce(undefined);
      const setMock = vi.fn(() => ({ where: whereMock }));
      dbMock.update.mockReturnValueOnce({ set: setMock });

      const result = await deleteLink("link-1");

      expect(result.success).toBe(false);
      if (result.success) {
        throw new Error("Expected deleteLink to fail for non-owned link");
      }
      expect(result.error.toLowerCase()).toContain("not");
      expect(dbMock.update).not.toHaveBeenCalled();
    });
  });

  describe("reorderLinks", () => {
    it("updates link positions to the provided sequence", async () => {
      getCurrentUserIdMock.mockResolvedValueOnce("user-1");
      getProfileByIdMock.mockResolvedValueOnce({ id: "profile-1", userId: "user-1", slug: "alpha" });

      const whereMock = vi.fn().mockResolvedValue(undefined);
      const setMock = vi.fn(() => ({ where: whereMock }));
      dbMock.update.mockReturnValue({ set: setMock });

      const result = await reorderLinks("profile-1", ["link-3", "link-1", "link-2"]);

      expect(dbMock.update).toHaveBeenCalledTimes(3);
      expect(setMock).toHaveBeenNthCalledWith(1, { position: 0 });
      expect(setMock).toHaveBeenNthCalledWith(2, { position: 1 });
      expect(setMock).toHaveBeenNthCalledWith(3, { position: 2 });
      expect(result).toEqual({ success: true, data: { profileId: "profile-1" } });
    });

    it("fails when profile ownership check fails", async () => {
      getCurrentUserIdMock.mockResolvedValueOnce("user-1");
      getProfileByIdMock.mockResolvedValueOnce(null);

      const whereMock = vi.fn().mockResolvedValue(undefined);
      const setMock = vi.fn(() => ({ where: whereMock }));
      dbMock.update.mockReturnValue({ set: setMock });

      const result = await reorderLinks("profile-1", ["link-3", "link-1", "link-2"]);

      expect(result.success).toBe(false);
      if (result.success) {
        throw new Error("Expected reorderLinks to fail for inaccessible profile");
      }
      expect(result.error.toLowerCase()).toContain("profile");
      expect(dbMock.update).not.toHaveBeenCalled();
    });
  });

  describe("toggleLinkPublished", () => {
    it("toggles the published value", async () => {
      getCurrentUserIdMock.mockResolvedValueOnce("user-1");
      getLinkByIdMock.mockResolvedValueOnce({
        id: "link-1",
        profileId: "profile-1",
        title: "Toggle",
        url: "https://example.com/toggle",
        published: false,
      });

      const selectChain = {
        from: vi.fn(() => ({
          where: vi.fn(() => ({
            limit: vi.fn().mockResolvedValue([
              {
                id: "link-1",
                profileId: "profile-1",
                title: "Toggle",
                url: "https://example.com/toggle",
                icon: null,
                position: 0,
                published: false,
                startsAt: null,
                endsAt: null,
                createdAt: new Date("2026-03-01T00:00:00.000Z"),
                updatedAt: new Date("2026-03-01T00:00:00.000Z"),
              },
            ]),
          })),
        })),
      };

      dbMock.select.mockReturnValueOnce(selectChain);

      const updatedLink = {
        id: "link-1",
        profileId: "profile-1",
        title: "Toggle",
        url: "https://example.com/toggle",
        icon: null,
        position: 0,
        published: true,
        startsAt: null,
        endsAt: null,
        createdAt: new Date("2026-03-01T00:00:00.000Z"),
        updatedAt: new Date("2026-03-12T00:00:00.000Z"),
      };

      const returningMock = vi.fn().mockResolvedValueOnce([updatedLink]);
      const whereMock = vi.fn(() => ({ returning: returningMock }));
      const setMock = vi.fn(() => ({ where: whereMock }));
      dbMock.update.mockReturnValueOnce({ set: setMock });

      const result = await toggleLinkPublished("link-1");

      expect(setMock).toHaveBeenCalledWith({ published: true });
      expect(result).toEqual({ success: true, data: updatedLink });
    });

    it("fails when link is not owned by current user", async () => {
      getCurrentUserIdMock.mockResolvedValueOnce("user-1");
      getLinkByIdMock.mockResolvedValueOnce(null);

      const selectChain = {
        from: vi.fn(() => ({
          where: vi.fn(() => ({
            limit: vi.fn().mockResolvedValue([
              {
                id: "link-1",
                profileId: "profile-1",
                title: "Toggle",
                url: "https://example.com/toggle",
                icon: null,
                position: 0,
                published: false,
                startsAt: null,
                endsAt: null,
                createdAt: new Date("2026-03-01T00:00:00.000Z"),
                updatedAt: new Date("2026-03-01T00:00:00.000Z"),
              },
            ]),
          })),
        })),
      };
      dbMock.select.mockReturnValueOnce(selectChain);

      const returningMock = vi.fn().mockResolvedValueOnce([
        {
          id: "link-1",
          profileId: "profile-1",
          title: "Toggle",
          url: "https://example.com/toggle",
          icon: null,
          position: 0,
          published: true,
          startsAt: null,
          endsAt: null,
          createdAt: new Date("2026-03-01T00:00:00.000Z"),
          updatedAt: new Date("2026-03-12T00:00:00.000Z"),
        },
      ]);
      const whereMock = vi.fn(() => ({ returning: returningMock }));
      const setMock = vi.fn(() => ({ where: whereMock }));
      dbMock.update.mockReturnValueOnce({ set: setMock });

      const result = await toggleLinkPublished("link-1");

      expect(result.success).toBe(false);
      if (result.success) {
        throw new Error("Expected toggleLinkPublished to fail for non-owned link");
      }
      expect(result.error.toLowerCase()).toContain("not");
      expect(dbMock.update).not.toHaveBeenCalled();
    });
  });
});
