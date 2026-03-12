"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { checkSlugAvailability } from "@/lib/actions/profiles";
import { type ActionResult } from "@/lib/validators/common";
import { type Profile } from "@/lib/db/schema/profiles";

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
          <label className="text-sm font-medium text-slate-800" htmlFor="themeId">
            Theme ID
          </label>
          <input
            id="themeId"
            name="themeId"
            defaultValue={profile?.themeId ?? "default"}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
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
        className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
      >
        {pending ? "Saving..." : mode === "create" ? "Create profile" : "Save changes"}
      </button>
    </form>
  );
}
