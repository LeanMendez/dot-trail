import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AvatarUpload } from "@/components/dashboard/avatar-upload";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { SocialLinksInline } from "@/components/social/social-links-inline";
import {
  deleteProfileAndRedirect,
  toggleProfilePublished,
  updateProfile,
} from "@/lib/actions/profiles";
import { getCurrentUserId } from "@/lib/auth/dal";
import { getProfileById } from "@/lib/queries/profiles";

type ProfilePageProps = {
  params: Promise<{
    profileId: string;
  }>;
};

export default async function ProfileDetailPage({ params }: ProfilePageProps) {
  const { profileId } = await params;
  const userId = await getCurrentUserId();
  const profile = await getProfileById(profileId, userId);

  if (!profile) {
    notFound();
  }

  async function updateProfileAction(
    _state: Awaited<ReturnType<typeof updateProfile>> | null,
    formData: FormData,
  ) {
    "use server";

    return updateProfile(formData);
  }

  async function deleteAction() {
    "use server";

    await deleteProfileAndRedirect(profile.id);
  }

  async function togglePublishedAction() {
    "use server";

    await toggleProfilePublished(profile.id);
    redirect(`/dashboard/profiles/${profile.id}`);
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Edit profile</h1>
          <p className="mt-1 text-sm text-slate-600">Adjust your profile details and publication settings.</p>
        </div>

        <div className="flex gap-2">
          <Link
            href={`/dashboard/profiles/${profile.id}/links`}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            Manage links
          </Link>
          <a
            href={`/${profile.slug}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            View public page
          </a>
          <Link
            href="/dashboard/profiles"
            className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            Back
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <ProfileForm mode="edit" action={updateProfileAction} profile={profile} />

        <div className="space-y-4">
          <AvatarUpload profileId={profile.id} currentAvatarUrl={profile.avatarUrl} />

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-900">Connected social links</p>
            <p className="mt-1 text-sm text-slate-600">Preview of social icons shown on your public profile.</p>
            <SocialLinksInline
              socialLinks={profile.socialLinks ?? {}}
              className="mt-4 justify-start gap-2"
              itemClassName="h-7 w-7 border-slate-300 bg-slate-50 text-slate-600 hover:border-slate-400 hover:text-slate-800"
              iconClassName="h-3.5 w-3.5"
            />
            {Object.keys(profile.socialLinks ?? {}).length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">No social links connected yet.</p>
            ) : null}
          </div>

          <form action={togglePublishedAction} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-900">Publication status</p>
            <p className="mt-1 text-sm text-slate-600">
              This profile is currently <strong>{profile.published ? "published" : "draft"}</strong>.
            </p>
            <button
              type="submit"
              className="mt-4 rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
            >
              {profile.published ? "Move to draft" : "Publish profile"}
            </button>
          </form>

          <form action={deleteAction} className="rounded-xl border border-rose-200 bg-rose-50 p-6">
            <p className="text-sm font-medium text-rose-900">Danger zone</p>
            <p className="mt-1 text-sm text-rose-700">Delete this profile permanently, including links and analytics.</p>
            <button
              type="submit"
              className="mt-4 rounded-md bg-rose-600 px-3 py-2 text-sm font-medium text-white hover:bg-rose-700"
            >
              Delete profile
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
