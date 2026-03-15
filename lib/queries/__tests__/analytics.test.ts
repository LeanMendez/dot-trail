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
  getBrowserBreakdown,
  getCountryBreakdown,
  getDeviceBreakdown,
  getPageViewTimeSeries,
  getProfileAnalyticsSummary,
  getReferrerBreakdown,
  getTopLinks,
} from "@/lib/queries/analytics";

const RANGE = {
  from: new Date("2026-03-01T00:00:00.000Z"),
  to: new Date("2026-03-31T23:59:59.999Z"),
};

function makeWhereGroupByChain<T>(rows: T[]) {
  return {
    from: vi.fn(() => ({
      where: vi.fn(() => ({
        groupBy: vi.fn().mockResolvedValue(rows),
      })),
    })),
  };
}

function makeWhereGroupByOrderByChain<T>(rows: T[]) {
  return {
    from: vi.fn(() => ({
      where: vi.fn(() => ({
        groupBy: vi.fn(() => ({
          orderBy: vi.fn().mockResolvedValue(rows),
        })),
      })),
    })),
  };
}

function makeTopLinksChain<T>(rows: T[]) {
  return {
    from: vi.fn(() => ({
      innerJoin: vi.fn(() => ({
        where: vi.fn(() => ({
          groupBy: vi.fn(() => ({
            orderBy: vi.fn(() => ({
              limit: vi.fn().mockResolvedValue(rows),
            })),
          })),
        })),
      })),
    })),
  };
}

describe("analytics queries", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getProfileAnalyticsSummary", () => {
    it("returns page views and link clicks totals", async () => {
      dbMock.select.mockReturnValueOnce(
        makeWhereGroupByChain([
          { type: "page_view", total: 12 },
          { type: "link_click", total: 5 },
        ]),
      );

      const result = await getProfileAnalyticsSummary("profile-1", RANGE);

      expect(result).toEqual({ totalPageViews: 12, totalLinkClicks: 5 });
    });

    it("returns zeroes when there are no events", async () => {
      dbMock.select.mockReturnValueOnce(makeWhereGroupByChain([]));

      const result = await getProfileAnalyticsSummary("profile-1", RANGE);

      expect(result).toEqual({ totalPageViews: 0, totalLinkClicks: 0 });
    });
  });

  describe("getPageViewTimeSeries", () => {
    it("returns daily page view counts", async () => {
      dbMock.select.mockReturnValueOnce(
        makeWhereGroupByOrderByChain([
          { date: "2026-03-10", count: 8 },
          { date: "2026-03-11", count: 6 },
        ]),
      );

      const result = await getPageViewTimeSeries("profile-1", RANGE);

      expect(result).toEqual([
        { date: "2026-03-10", count: 8 },
        { date: "2026-03-11", count: 6 },
      ]);
    });

    it("returns empty array when no page views match", async () => {
      dbMock.select.mockReturnValueOnce(makeWhereGroupByOrderByChain([]));

      const result = await getPageViewTimeSeries("profile-1", RANGE);

      expect(result).toEqual([]);
    });
  });

  describe("getTopLinks", () => {
    it("returns top clicked links with title and url", async () => {
      dbMock.select.mockReturnValueOnce(
        makeTopLinksChain([
          {
            linkId: "link-1",
            title: "Portfolio",
            url: "https://example.com/portfolio",
            clickCount: 22,
          },
        ]),
      );

      const result = await getTopLinks("profile-1", RANGE);

      expect(result).toEqual([
        {
          linkId: "link-1",
          title: "Portfolio",
          url: "https://example.com/portfolio",
          clickCount: 22,
        },
      ]);
    });

    it("returns empty array when there are no clicks", async () => {
      dbMock.select.mockReturnValueOnce(makeTopLinksChain([]));

      const result = await getTopLinks("profile-1", RANGE);

      expect(result).toEqual([]);
    });
  });

  describe("breakdowns", () => {
    it("returns device breakdown", async () => {
      dbMock.select.mockReturnValueOnce(
        makeWhereGroupByOrderByChain([
          { label: "desktop", count: 14 },
          { label: "mobile", count: 10 },
        ]),
      );

      const result = await getDeviceBreakdown("profile-1", RANGE);

      expect(result).toEqual([
        { label: "desktop", count: 14 },
        { label: "mobile", count: 10 },
      ]);
    });

    it("returns browser breakdown", async () => {
      dbMock.select.mockReturnValueOnce(
        makeWhereGroupByOrderByChain([
          { label: "chrome", count: 9 },
          { label: "safari", count: 4 },
        ]),
      );

      const result = await getBrowserBreakdown("profile-1", RANGE);

      expect(result).toEqual([
        { label: "chrome", count: 9 },
        { label: "safari", count: 4 },
      ]);
    });

    it("returns country breakdown", async () => {
      dbMock.select.mockReturnValueOnce(
        makeWhereGroupByOrderByChain([
          { label: "AR", count: 7 },
          { label: "US", count: 5 },
        ]),
      );

      const result = await getCountryBreakdown("profile-1", RANGE);

      expect(result).toEqual([
        { label: "AR", count: 7 },
        { label: "US", count: 5 },
      ]);
    });

    it("returns referrer breakdown", async () => {
      dbMock.select.mockReturnValueOnce(
        makeWhereGroupByOrderByChain([
          { label: "https://instagram.com", count: 6 },
          { label: "https://x.com", count: 3 },
        ]),
      );

      const result = await getReferrerBreakdown("profile-1", RANGE);

      expect(result).toEqual([
        { label: "https://instagram.com", count: 6 },
        { label: "https://x.com", count: 3 },
      ]);
    });
  });
});
