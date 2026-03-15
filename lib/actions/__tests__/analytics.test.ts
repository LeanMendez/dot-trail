import { beforeEach, describe, expect, it, vi } from "vitest";

const { dbMock } = vi.hoisted(() => ({
  dbMock: {
    select: vi.fn(),
    insert: vi.fn(),
  },
}));

vi.mock("@/lib/db", () => ({
  db: dbMock,
}));

import { recordEvent } from "@/lib/actions/analytics";

function makeSelectLimitChain<T>(rows: T[]) {
  return {
    from: vi.fn(() => ({
      where: vi.fn(() => ({
        limit: vi.fn().mockResolvedValue(rows),
      })),
    })),
  };
}

describe("analytics actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("records a page_view event for a published profile", async () => {
    dbMock.select.mockReturnValueOnce(makeSelectLimitChain([{ id: "profile-1", published: true }]));

    const createdEvent = {
      id: "event-1",
      profileId: "profile-1",
      linkId: null,
      type: "page_view",
      referrer: "https://example.com",
      country: "AR",
      device: "desktop",
      browser: "chrome",
      os: "macos",
      timestamp: new Date("2026-03-15T00:00:00.000Z"),
    };

    const returningMock = vi.fn().mockResolvedValueOnce([createdEvent]);
    const valuesMock = vi.fn(() => ({ returning: returningMock }));
    dbMock.insert.mockReturnValueOnce({ values: valuesMock });

    const result = await recordEvent(
      {
        profileId: "profile-1",
        type: "page_view",
        referrer: "https://example.com",
      },
      new Headers({
        "user-agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36",
        "x-vercel-ip-country": "AR",
      }),
    );

    expect(result.success).toBe(true);
    expect(valuesMock).toHaveBeenCalledWith(
      expect.objectContaining({
        profileId: "profile-1",
        type: "page_view",
        referrer: "https://example.com",
        country: "AR",
      }),
    );
  });

  it("rejects events for missing or unpublished profiles", async () => {
    dbMock.select.mockReturnValueOnce(makeSelectLimitChain([]));

    const result = await recordEvent(
      {
        profileId: "profile-1",
        type: "page_view",
      },
      new Headers(),
    );

    expect(result.success).toBe(false);
    if (result.success) {
      throw new Error("Expected recordEvent to fail for missing profile");
    }
    expect(result.error.toLowerCase()).toContain("profile");
    expect(dbMock.insert).not.toHaveBeenCalled();
  });

  it("returns validation error for malformed events", async () => {
    const result = await recordEvent(
      {
        profileId: "profile-1",
        type: "link_click",
      },
      new Headers(),
    );

    expect(result.success).toBe(false);
    expect(dbMock.select).not.toHaveBeenCalled();
    expect(dbMock.insert).not.toHaveBeenCalled();
  });
});
