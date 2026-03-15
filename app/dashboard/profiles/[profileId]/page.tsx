import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AvatarUpload } from "@/components/dashboard/avatar-upload";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { SocialLinksInline } from "@/components/social/social-links-inline";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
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

  const deleteFormId = `delete-profile-${profile.id}`;

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Edit profile</h1>
          <p className="mt-1 text-sm text-slate-600">Adjust your profile details and publication settings.</p>
        </div>

        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <Link
            href={`/dashboard/profiles/${profile.id}/links`}
            className="inline-flex min-h-11 items-center rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            Manage links
          </Link>
          <Link
            href={`/dashboard/profiles/${profile.id}/analytics`}
            className="inline-flex min-h-11 items-center rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            Analytics
          </Link>
          <a
            href={`/${profile.slug}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            View public page
          </a>
          <Link
            href="/dashboard/profiles"
            className="inline-flex min-h-11 items-center rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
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
              className="mt-4 inline-flex min-h-11 items-center rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
            >
              {profile.published ? "Move to draft" : "Publish profile"}
            </button>
          </form>

          <div className="rounded-xl border border-rose-200 bg-rose-50 p-6">
            <p className="text-sm font-medium text-rose-900">Danger zone</p>
            <p className="mt-1 text-sm text-rose-700">
              Delete this profile and remove it from your dashboard and public pages.
            </p>
            <form id={deleteFormId} action={deleteAction} className="hidden" />
            <ConfirmDialog
              formId={deleteFormId}
              triggerLabel="Delete profile"
              title="Delete profile?"
              description="This will delete the profile and its links. This action cannot be undone from your account."
              confirmLabel="Yes, delete"
              variant="danger"
              className="mt-4 inline-flex min-h-11 items-center rounded-md bg-rose-600 px-3 py-2 text-sm font-medium text-white hover:bg-rose-700"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
