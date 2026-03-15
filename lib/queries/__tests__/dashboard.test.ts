import { beforeEach, describe, expect, it, vi } from "vitest";

const { dbMock } = vi.hoisted(() => ({
  dbMock: {
    select: vi.fn(),
  },
}));

vi.mock("@/lib/db", () => ({
  db: dbMock,
}));

import { getDashboardSummary } from "@/lib/queries/dashboard";

function makeOrderByChain<T>(rows: T[]) {
  return {
    from: vi.fn(() => ({
      where: vi.fn(() => ({
        orderBy: vi.fn().mockResolvedValue(rows),
      })),
    })),
  };
}

function makeGroupByChain<T>(rows: T[]) {
  return {
    from: vi.fn(() => ({
      where: vi.fn(() => ({
        groupBy: vi.fn().mockResolvedValue(rows),
      })),
    })),
  };
}

describe("dashboard queries", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns zero counts when user has no profiles", async () => {
    dbMock.select.mockReturnValueOnce(makeOrderByChain([]));

    const result = await getDashboardSummary("user-1");

    expect(result).toEqual({
      profileCount: 0,
      linkCount: 0,
      totalPageViews30d: 0,
      profiles: [],
    });
  });

  it("aggregates page views across all user profiles", async () => {
    const profiles = [
      {
        id: "p1",
        slug: "alpha",
        title: "Alpha",
        published: true,
      },
      {
        id: "p2",
        slug: "beta",
        title: "Beta",
        published: false,
      },
    ];

    dbMock.select
      .mockReturnValueOnce(makeOrderByChain(profiles))
      .mockReturnValueOnce(makeGroupByChain([{ profileId: "p1", total: 2 }, { profileId: "p2", total: 1 }]))
      .mockReturnValueOnce(makeGroupByChain([{ profileId: "p1", total: 8 }, { profileId: "p2", total: 3 }]));

    const result = await getDashboardSummary("user-1");

    expect(result.totalPageViews30d).toBe(11);
    expect(result.profiles[0]?.pageViews30d).toBe(8);
    expect(result.profiles[1]?.pageViews30d).toBe(3);
  });

  it("returns correct profile and link counts", async () => {
    const profiles = [
      {
        id: "p1",
        slug: "alpha",
        title: "Alpha",
        published: true,
      },
      {
        id: "p2",
        slug: "beta",
        title: "Beta",
        published: false,
      },
      {
        id: "p3",
        slug: "gamma",
        title: "Gamma",
        published: true,
      },
    ];

    dbMock.select
      .mockReturnValueOnce(makeOrderByChain(profiles))
      .mockReturnValueOnce(makeGroupByChain([{ profileId: "p1", total: 4 }, { profileId: "p2", total: 1 }]))
      .mockReturnValueOnce(makeGroupByChain([]));

    const result = await getDashboardSummary("user-1");

    expect(result.profileCount).toBe(3);
    expect(result.linkCount).toBe(5);
  });
});
