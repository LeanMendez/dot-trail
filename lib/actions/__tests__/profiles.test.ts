import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  dbMock,
  getCurrentUserIdMock,
  getProfileByIdMock,
  isSlugAvailableMock,
  putMock,
} = vi.hoisted(() => ({
  dbMock: {
    insert: vi.fn(),
    update: vi.fn(),
  },
  getCurrentUserIdMock: vi.fn(),
  getProfileByIdMock: vi.fn(),
  isSlugAvailableMock: vi.fn(),
  putMock: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: dbMock,
}));

vi.mock("@/lib/auth/dal", () => ({
  getCurrentUserId: getCurrentUserIdMock,
}));

vi.mock("@/lib/queries/profiles", () => ({
  getProfileById: getProfileByIdMock,
  isSlugAvailable: isSlugAvailableMock,
}));

vi.mock("@vercel/blob", () => ({
  put: putMock,
}));

import { revalidatePath } from "next/cache";
import {
  checkSlugAvailability,
  createProfile,
  toggleProfilePublished,
  updateProfile,
} from "@/lib/actions/profiles";

function makeFormData(values: Record<string, string>) {
  const formData = new FormData();

  for (const [key, value] of Object.entries(values)) {
    formData.set(key, value);
  }

  return formData;
}

describe("profiles actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("createProfile", () => {
    it("creates profile successfully", async () => {
      getCurrentUserIdMock.mockResolvedValueOnce("user-1");
      isSlugAvailableMock.mockResolvedValueOnce(true);

      const createdProfile = {
        id: "profile-1",
        userId: "user-1",
        slug: "my-profile",
        title: "My Profile",
        bio: "Bio",
        avatarUrl: null,
        themeId: "default",
        published: false,
        socialLinks: {},
        seoTitle: null,
        seoDescription: null,
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        updatedAt: new Date("2026-01-01T00:00:00.000Z"),
      };

      const returningMock = vi.fn().mockResolvedValueOnce([createdProfile]);
      const valuesMock = vi.fn(() => ({ returning: returningMock }));

      dbMock.insert.mockReturnValueOnce({ values: valuesMock });

      const result = await createProfile(
        makeFormData({
          slug: "my-profile",
          title: "My Profile",
          bio: "Bio",
        }),
      );

      expect(isSlugAvailableMock).toHaveBeenCalledWith("my-profile");
      expect(valuesMock).toHaveBeenCalledWith({
        userId: "user-1",
        slug: "my-profile",
        title: "My Profile",
        bio: "Bio",
        themeId: "default",
      });
      expect(revalidatePath).toHaveBeenCalledWith("/dashboard/profiles");
      expect(result).toEqual({ success: true, data: createdProfile });
    });

    it("returns field error when slug is unavailable", async () => {
      getCurrentUserIdMock.mockResolvedValueOnce("user-1");
      isSlugAvailableMock.mockResolvedValueOnce(false);

      const result = await createProfile(
        makeFormData({
          slug: "taken-slug",
          title: "Taken",
        }),
      );

      expect(dbMock.insert).not.toHaveBeenCalled();
      expect(result).toEqual({
        success: false,
        error: "This slug is not available.",
        fieldErrors: { slug: ["This slug is already taken or reserved"] },
      });
    });
  });

  describe("updateProfile", () => {
    it("returns not found when profile does not exist", async () => {
      getCurrentUserIdMock.mockResolvedValueOnce("user-1");
      getProfileByIdMock.mockResolvedValueOnce(null);

      const result = await updateProfile(
        makeFormData({
          id: "0f91a0dd-d106-4af4-b165-2958e2c4fc00",
          title: "Updated",
        }),
      );

      expect(result).toEqual({ success: false, error: "Profile not found." });
      expect(isSlugAvailableMock).not.toHaveBeenCalled();
      expect(dbMock.update).not.toHaveBeenCalled();
    });

    it("parses website field from form data into socialLinks", async () => {
      getCurrentUserIdMock.mockResolvedValueOnce("user-1");

      const existingProfile = {
        id: "0f91a0dd-d106-4af4-b165-2958e2c4fc00",
        userId: "user-1",
        slug: "my-profile",
        title: "My Profile",
        bio: null,
        avatarUrl: null,
        themeId: "default",
        published: false,
        socialLinks: {},
        seoTitle: null,
        seoDescription: null,
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        updatedAt: new Date("2026-01-01T00:00:00.000Z"),
      };

      getProfileByIdMock.mockResolvedValueOnce(existingProfile);
      isSlugAvailableMock.mockResolvedValueOnce(true);

      const updatedProfile = {
        ...existingProfile,
        socialLinks: { website: "https://mysite.com" },
      };
      const returningMock = vi.fn().mockResolvedValueOnce([updatedProfile]);
      const whereMock = vi.fn(() => ({ returning: returningMock }));
      const setMock = vi.fn(() => ({ where: whereMock }));
      dbMock.update.mockReturnValueOnce({ set: setMock });

      const result = await updateProfile(
        makeFormData({
          id: "0f91a0dd-d106-4af4-b165-2958e2c4fc00",
          slug: "my-profile",
          title: "My Profile",
          website: "https://mysite.com",
        }),
      );

      expect(result.success).toBe(true);
      expect(setMock).toHaveBeenCalledWith(
        expect.objectContaining({
          socialLinks: expect.objectContaining({ website: "https://mysite.com" }),
        }),
      );
    });
  });

  describe("toggleProfilePublished", () => {
    it("toggles profile publication status", async () => {
      getCurrentUserIdMock.mockResolvedValueOnce("user-1");
      getProfileByIdMock.mockResolvedValueOnce({
        id: "profile-1",
        userId: "user-1",
        slug: "my-profile",
        title: "My Profile",
        bio: null,
        avatarUrl: null,
        themeId: "default",
        published: false,
        socialLinks: {},
        seoTitle: null,
        seoDescription: null,
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        updatedAt: new Date("2026-01-01T00:00:00.000Z"),
      });

      const updatedProfile = {
        id: "profile-1",
        userId: "user-1",
        slug: "my-profile",
        title: "My Profile",
        bio: null,
        avatarUrl: null,
        themeId: "default",
        published: true,
        socialLinks: {},
        seoTitle: null,
        seoDescription: null,
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        updatedAt: new Date("2026-01-02T00:00:00.000Z"),
      };

      const returningMock = vi.fn().mockResolvedValueOnce([updatedProfile]);
      const whereMock = vi.fn(() => ({ returning: returningMock }));
      const setMock = vi.fn(() => ({ where: whereMock }));

      dbMock.update.mockReturnValueOnce({ set: setMock });

      const result = await toggleProfilePublished("profile-1");

      expect(setMock).toHaveBeenCalledWith({ published: true });
      expect(revalidatePath).toHaveBeenCalledWith("/dashboard/profiles");
      expect(revalidatePath).toHaveBeenCalledWith("/dashboard/profiles/profile-1");
      expect(revalidatePath).toHaveBeenCalledWith("/my-profile");
      expect(result).toEqual({ success: true, data: updatedProfile });
    });
  });

  describe("checkSlugAvailability", () => {
    it("returns available true for valid and free slug", async () => {
      isSlugAvailableMock.mockResolvedValueOnce(true);

      const result = await checkSlugAvailability("brand-new");

      expect(isSlugAvailableMock).toHaveBeenCalledWith("brand-new", undefined);
      expect(result).toEqual({ available: true, error: null });
    });

    it("returns validation error for invalid slug", async () => {
      const result = await checkSlugAvailability("Invalid Slug!");

      expect(result.available).toBe(false);
      expect(result.error).toContain("Slug must use lowercase letters");
      expect(isSlugAvailableMock).not.toHaveBeenCalled();
    });
  });
});
