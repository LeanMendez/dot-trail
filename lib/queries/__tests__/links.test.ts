import { beforeEach, describe, expect, it, vi } from "vitest";

const { dbMock, getProfileByIdMock } = vi.hoisted(() => ({
  dbMock: {
    select: vi.fn(),
  },
  getProfileByIdMock: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: dbMock,
}));

vi.mock("@/lib/queries/profiles", () => ({
  getProfileById: getProfileByIdMock,
}));

import {
  getActiveLinksForProfile,
  getLinkById,
  getProfileLinks,
} from "@/lib/queries/links";

function makeWhereOrderChain<T>(rows: T[]) {
  const orderBy = vi.fn().mockResolvedValue(rows);
  const where = vi.fn(() => ({ orderBy }));
  const from = vi.fn(() => ({ where }));

  return { from, where, orderBy };
}

function makeLimitChain<T>(rows: T[]) {
  return {
    from: vi.fn(() => ({
      where: vi.fn(() => ({
        limit: vi.fn().mockResolvedValue(rows),
      })),
    })),
  };
}

describe("links queries", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe("getProfileLinks", () => {
    it("returns links ordered by position", async () => {
      getProfileByIdMock.mockResolvedValueOnce({ id: "profile-1", userId: "user-1", slug: "alpha" });

      const links = [
        {
          id: "link-1",
          profileId: "profile-1",
          title: "First",
          url: "https://example.com/1",
          icon: null,
          position: 0,
          published: true,
          startsAt: null,
          endsAt: null,
          createdAt: new Date("2026-03-01T00:00:00.000Z"),
          updatedAt: new Date("2026-03-01T00:00:00.000Z"),
        },
        {
          id: "link-2",
          profileId: "profile-1",
          title: "Second",
          url: "https://example.com/2",
          icon: null,
          position: 1,
          published: true,
          startsAt: null,
          endsAt: null,
          createdAt: new Date("2026-03-01T00:00:00.000Z"),
          updatedAt: new Date("2026-03-01T00:00:00.000Z"),
        },
      ];

      const selectChain = makeWhereOrderChain(links);
      dbMock.select.mockReturnValueOnce(selectChain);

      const result = await getProfileLinks("profile-1", "user-1");

      expect(getProfileByIdMock).toHaveBeenCalledWith("profile-1", "user-1");
      expect(selectChain.orderBy).toHaveBeenCalledTimes(1);
      expect(result).toEqual(links);
    });

    it("returns empty list when profile ownership check fails", async () => {
      getProfileByIdMock.mockResolvedValueOnce(null);

      const result = await getProfileLinks("profile-1", "user-1");

      expect(getProfileByIdMock).toHaveBeenCalledWith("profile-1", "user-1");
      expect(dbMock.select).not.toHaveBeenCalled();
      expect(result).toEqual([]);
    });
  });

  describe("getLinkById", () => {
    it("returns null for non-owned or missing link", async () => {
      dbMock.select.mockReturnValueOnce(makeLimitChain([]));

      const result = await getLinkById("missing-link", "user-1");

      expect(result).toBeNull();
    });
  });

  describe("getActiveLinksForProfile", () => {
    it("returns only published links in the active schedule window", async () => {
      const now = new Date("2026-03-12T12:00:00.000Z");
      const activeLinks = [
        {
          id: "active-1",
          profileId: "profile-1",
          title: "Always On",
          url: "https://example.com/a",
          icon: null,
          position: 0,
          published: true,
          startsAt: null,
          endsAt: null,
          createdAt: new Date("2026-03-01T00:00:00.000Z"),
          updatedAt: new Date("2026-03-01T00:00:00.000Z"),
        },
        {
          id: "active-2",
          profileId: "profile-1",
          title: "Scheduled",
          url: "https://example.com/b",
          icon: null,
          position: 1,
          published: true,
          startsAt: new Date("2026-03-12T11:00:00.000Z"),
          endsAt: new Date("2026-03-12T13:00:00.000Z"),
          createdAt: new Date("2026-03-01T00:00:00.000Z"),
          updatedAt: new Date("2026-03-01T00:00:00.000Z"),
        },
      ];

      const selectChain = makeWhereOrderChain(activeLinks);
      dbMock.select.mockReturnValueOnce(selectChain);

      const result = await getActiveLinksForProfile("profile-1", now);

      expect(selectChain.where).toHaveBeenCalledTimes(1);
      expect(result).toEqual(activeLinks);
    });
  });
});
