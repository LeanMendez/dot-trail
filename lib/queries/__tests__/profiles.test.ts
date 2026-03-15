import { beforeEach, describe, expect, it, vi } from "vitest";

const { dbMock } = vi.hoisted(() => ({
  dbMock: {
    select: vi.fn(),
  },
}));

vi.mock("@/lib/db", () => ({
  db: dbMock,
}));

import {
  getProfileById,
  getProfileBySlugRaw,
  getUserProfiles,
  isSlugAvailable,
} from "@/lib/queries/profiles";

function makeSelectLimitChain<T>(rows: T[]) {
  return {
    from: vi.fn(() => ({
      where: vi.fn(() => ({
        limit: vi.fn().mockResolvedValue(rows),
      })),
    })),
  };
}

describe("profiles queries", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("isSlugAvailable", () => {
    it("returns true when slug does not exist", async () => {
      dbMock.select.mockReturnValueOnce(makeSelectLimitChain([]));

      const result = await isSlugAvailable("fresh-slug");

      expect(result).toBe(true);
    });

    it("returns false when slug is already used", async () => {
      dbMock.select.mockReturnValueOnce(makeSelectLimitChain([{ id: "profile-2" }]));

      const result = await isSlugAvailable("taken-slug");

      expect(result).toBe(false);
    });

    it("returns false for reserved slugs without querying db", async () => {
      const result = await isSlugAvailable("admin");

      expect(result).toBe(false);
      expect(dbMock.select).not.toHaveBeenCalled();
    });

    it("returns true when existing slug belongs to excluded profile", async () => {
      dbMock.select.mockReturnValueOnce(makeSelectLimitChain([{ id: "profile-1" }]));

      const result = await isSlugAvailable("same-slug", "profile-1");

      expect(result).toBe(true);
    });
  });

  describe("getProfileById", () => {
    it("returns null when profile is not found", async () => {
      dbMock.select.mockReturnValueOnce(makeSelectLimitChain([]));

      const result = await getProfileById("missing-id", "user-1");

      expect(result).toBeNull();
    });
  });

  describe("getProfileBySlugRaw", () => {
    it("returns profile even when unpublished", async () => {
      dbMock.select.mockReturnValueOnce(
        makeSelectLimitChain([
          {
            id: "profile-1",
            userId: "user-1",
            slug: "alpha",
            title: "Alpha",
            bio: null,
            avatarUrl: null,
            themeId: "default",
            published: false,
            socialLinks: {},
            seoTitle: null,
            seoDescription: null,
            createdAt: new Date("2026-01-01T00:00:00.000Z"),
            updatedAt: new Date("2026-01-01T00:00:00.000Z"),
          },
        ]),
      );

      const result = await getProfileBySlugRaw("alpha");

      expect(result?.slug).toBe("alpha");
      expect(result?.published).toBe(false);
    });

    it("returns null when slug is not found", async () => {
      dbMock.select.mockReturnValueOnce(makeSelectLimitChain([]));

      const result = await getProfileBySlugRaw("missing");

      expect(result).toBeNull();
    });
  });

  describe("getUserProfiles", () => {
    it("returns profiles with computed link counts", async () => {
      const userProfiles = [
        {
          id: "p1",
          userId: "u1",
          slug: "alpha",
          title: "Alpha",
          bio: null,
          avatarUrl: null,
          themeId: "default",
          published: false,
          socialLinks: {},
          seoTitle: null,
          seoDescription: null,
          createdAt: new Date("2026-01-01T00:00:00.000Z"),
          updatedAt: new Date("2026-01-01T00:00:00.000Z"),
        },
        {
          id: "p2",
          userId: "u1",
          slug: "beta",
          title: "Beta",
          bio: null,
          avatarUrl: null,
          themeId: "default",
          published: true,
          socialLinks: {},
          seoTitle: null,
          seoDescription: null,
          createdAt: new Date("2026-01-02T00:00:00.000Z"),
          updatedAt: new Date("2026-01-02T00:00:00.000Z"),
        },
      ];

      const profileSelectChain = {
        from: vi.fn(() => ({
          where: vi.fn(() => ({
            orderBy: vi.fn().mockResolvedValue(userProfiles),
          })),
        })),
      };

      const countSelectChain = {
        from: vi.fn(() => ({
          where: vi.fn(() => ({
            groupBy: vi.fn().mockResolvedValue([
              { profileId: "p1", total: 3 },
              { profileId: "p2", total: 1 },
            ]),
          })),
        })),
      };

      dbMock.select
        .mockReturnValueOnce(profileSelectChain)
        .mockReturnValueOnce(countSelectChain);

      const result = await getUserProfiles("u1");

      expect(result).toHaveLength(2);
      expect(result[0]?.id).toBe("p1");
      expect(result[0]?.linkCount).toBe(3);
      expect(result[1]?.id).toBe("p2");
      expect(result[1]?.linkCount).toBe(1);
    });
  });
});
