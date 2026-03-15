"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { checkSlugAvailability } from "@/lib/actions/profiles";
import { cn } from "@/lib/utils";
import { type ActionResult } from "@/lib/validators/common";
import { type Profile } from "@/lib/db/schema/profiles";
import { THEME_PRESETS } from "@/lib/themes/presets";

type SlugState = {
  status: "idle" | "checking" | "available" | "unavailable";
  message?: string;
};

type ProfileFormAction = (
  state: ActionResult<Profile> | null,
  formData: FormData,
) => Promise<ActionResult<Profile>>;

type ProfileFormProps = {
  mode: "create" | "edit";
  action: ProfileFormAction;
  profile?: Profile;
};

const emptyActionState: ActionResult<Profile> | null = null;

export function ProfileForm({ mode, action, profile }: ProfileFormProps) {
  const [state, formAction, pending] = useActionState(action, emptyActionState);
  const [slug, setSlug] = useState(profile?.slug ?? "");
  const [slugState, setSlugState] = useState<SlugState>({ status: "idle" });
  const [selectedThemeId, setSelectedThemeId] = useState(() => {
    const profileThemeId = profile?.themeId;

    if (profileThemeId && THEME_PRESETS.some((theme) => theme.id === profileThemeId)) {
      return profileThemeId;
    }

    return "default";
  });

  const isEditingSlug = useMemo(() => {
    if (!profile) {
      return slug.trim().length > 0;
    }

    return slug.trim().length > 0 && slug.trim() !== profile.slug;
  }, [profile, slug]);

  useEffect(() => {
    if (!slug || slug.length < 3 || (mode === "edit" && !isEditingSlug)) {
      return;
    }

    let cancelled = false;
    const timeoutId = setTimeout(async () => {
      setSlugState({ status: "checking" });

      const result = await checkSlugAvailability(slug, profile?.id);

      if (cancelled) {
        return;
      }

      if (result.available) {
        setSlugState({ status: "available", message: "Slug is available" });
        return;
      }

      setSlugState({ status: "unavailable", message: result.error ?? "Slug is unavailable" });
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [isEditingSlug, mode, profile?.id, slug]);

  return (
    <form action={formAction} className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      {profile ? <input type="hidden" name="id" value={profile.id} /> : null}

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-800" htmlFor="title">
          Display name
        </label>
        <input
          id="title"
          name="title"
          defaultValue={profile?.title ?? ""}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          placeholder="Leandro Dev"
          required
        />
        {state?.success === false && state.fieldErrors?.title ? (
          <p className="text-xs text-rose-600">{state.fieldErrors.title[0]}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-800" htmlFor="slug">
          Slug
        </label>
        <input
          id="slug"
          name="slug"
          value={slug}
          onChange={(event) => {
            setSlug(event.target.value.toLowerCase());
            setSlugState({ status: "idle" });
          }}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          placeholder="leandro-dev"
          required
        />
        <p className="text-xs text-slate-500">Your public URL: dot-trail.app/{slug || "your-slug"}</p>
        {slugState.status === "checking" ? <p className="text-xs text-slate-500">Checking slug...</p> : null}
        {slugState.status === "available" ? (
          <p className="text-xs text-emerald-600">{slugState.message}</p>
        ) : null}
        {slugState.status === "unavailable" ? (
          <p className="text-xs text-rose-600">{slugState.message}</p>
        ) : null}
        {state?.success === false && state.fieldErrors?.slug ? (
          <p className="text-xs text-rose-600">{state.fieldErrors.slug[0]}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-800" htmlFor="bio">
          Bio
        </label>
        <textarea
          id="bio"
          name="bio"
          defaultValue={profile?.bio ?? ""}
          rows={4}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          placeholder="What do you create?"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-800" htmlFor="twitter">
            Twitter URL
          </label>
          <input
            id="twitter"
            name="twitter"
            defaultValue={profile?.socialLinks?.twitter ?? ""}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            placeholder="https://x.com/yourhandle"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-800" htmlFor="instagram">
            Instagram URL
          </label>
          <input
            id="instagram"
            name="instagram"
            defaultValue={profile?.socialLinks?.instagram ?? ""}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            placeholder="https://instagram.com/yourhandle"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-800" htmlFor="youtube">
            YouTube URL
          </label>
          <input
            id="youtube"
            name="youtube"
            defaultValue={profile?.socialLinks?.youtube ?? ""}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            placeholder="https://youtube.com/@yourchannel"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-800" htmlFor="website">
            Website URL
          </label>
          <input
            id="website"
            name="website"
            defaultValue={profile?.socialLinks?.website ?? ""}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            placeholder="https://your-site.com"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-800">Theme</label>
        <input type="hidden" name="themeId" value={selectedThemeId} />

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {THEME_PRESETS.map((theme) => {
            const isSelected = selectedThemeId === theme.id;

            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => {
                  setSelectedThemeId(theme.id);
                }}
                className={cn(
                  "rounded-xl border p-3 text-left transition",
                  isSelected
                    ? "border-blue-500 ring-2 ring-blue-100"
                    : "border-slate-200 hover:border-slate-300 hover:bg-slate-50",
                )}
              >
                <div
                  className="mb-3 rounded-md border p-2"
                  style={{
                    borderColor: theme.variables["--border"],
                    backgroundColor: theme.variables["--background"],
                  }}
                >
                  <div
                    className="mb-2 h-2 w-16 rounded"
                    style={{ backgroundColor: theme.variables["--foreground"] }}
                  />
                  <div className="mb-2 h-2 w-24 rounded" style={{ backgroundColor: theme.variables["--muted"] }} />
                  <div
                    className="h-6 w-full rounded"
                    style={{
                      backgroundColor: theme.variables["--primary"],
                      color: theme.variables["--primary-foreground"],
                    }}
                  />
                </div>
                <p className="text-sm font-medium text-slate-900">{theme.label}</p>
                <p className="text-xs text-slate-500">{theme.description}</p>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-slate-500">The selected preset will style your public profile page.</p>
      </div>

      {mode === "edit" ? (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-800" htmlFor="seoTitle">
                SEO title
              </label>
              <input
                id="seoTitle"
                name="seoTitle"
                defaultValue={profile?.seoTitle ?? ""}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                placeholder="Profile title for social previews"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-800" htmlFor="seoDescription">
                SEO description
              </label>
              <input
                id="seoDescription"
                name="seoDescription"
                defaultValue={profile?.seoDescription ?? ""}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                placeholder="Short social preview description"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" name="published" defaultChecked={profile?.published ?? false} />
            Published (visible publicly)
          </label>
        </>
      ) : null}

      {state?.success === false ? <p className="text-sm text-rose-700">{state.error}</p> : null}
      {state?.success === true ? <p className="text-sm text-emerald-700">Profile saved successfully.</p> : null}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
      >
        {pending ? "Saving..." : mode === "create" ? "Create profile" : "Save changes"}
      </button>
    </form>
  );
}
