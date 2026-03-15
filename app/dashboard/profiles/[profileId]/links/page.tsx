import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  createLink,
  deleteLink,
  reorderLinks,
  toggleLinkPublished,
  updateLink,
} from "@/lib/actions/links";
import { getCurrentUserId } from "@/lib/auth/dal";
import { getProfileLinks } from "@/lib/queries/links";
import { getProfileById } from "@/lib/queries/profiles";

type ProfileLinksPageProps = {
  params: Promise<{
    profileId: string;
  }>;
};

export default async function ProfileLinksPage({ params }: ProfileLinksPageProps) {
  const { profileId } = await params;
  const userId = await getCurrentUserId();
  const profile = await getProfileById(profileId, userId);

  if (!profile) {
    notFound();
  }

  const profileLinks = await getProfileLinks(profileId, userId);

  async function createLinkAction(formData: FormData) {
    "use server";

    await createLink(formData);
    redirect(`/dashboard/profiles/${profileId}/links`);
  }

  async function updateLinkAction(formData: FormData) {
    "use server";

    await updateLink(formData);
    redirect(`/dashboard/profiles/${profileId}/links`);
  }

  async function deleteLinkAction(formData: FormData) {
    "use server";

    const linkId = formData.get("linkId");

    if (typeof linkId === "string") {
      await deleteLink(linkId);
    }

    redirect(`/dashboard/profiles/${profileId}/links`);
  }

  async function toggleLinkAction(formData: FormData) {
    "use server";

    const linkId = formData.get("linkId");

    if (typeof linkId === "string") {
      await toggleLinkPublished(linkId);
    }

    redirect(`/dashboard/profiles/${profileId}/links`);
  }

  async function moveLinkAction(formData: FormData) {
    "use server";

    const linkId = formData.get("linkId");
    const direction = formData.get("direction");

    if (typeof linkId !== "string" || (direction !== "up" && direction !== "down")) {
      redirect(`/dashboard/profiles/${profileId}/links`);
    }

    const refreshedLinks = await getProfileLinks(profileId, userId);
    const currentIndex = refreshedLinks.findIndex((link) => link.id === linkId);

    if (currentIndex === -1) {
      redirect(`/dashboard/profiles/${profileId}/links`);
    }

    const nextIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;

    if (nextIndex < 0 || nextIndex >= refreshedLinks.length) {
      redirect(`/dashboard/profiles/${profileId}/links`);
    }

    const reordered = [...refreshedLinks];
    const [moved] = reordered.splice(currentIndex, 1);

    if (!moved) {
      redirect(`/dashboard/profiles/${profileId}/links`);
    }

    reordered.splice(nextIndex, 0, moved);
    await reorderLinks(profileId, reordered.map((link) => link.id));

    redirect(`/dashboard/profiles/${profileId}/links`);
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Manage links</h1>
          <p className="mt-1 text-sm text-slate-600">
            Profile: <span className="font-medium">{profile.title}</span> ({`/${profile.slug}`})
          </p>
        </div>
        <Link
          href={`/dashboard/profiles/${profileId}`}
          className="inline-flex min-h-11 items-center rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
        >
          Back to profile
        </Link>
      </div>

      <form action={createLinkAction} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <input type="hidden" name="profileId" value={profileId} />
        <h2 className="text-base font-semibold text-slate-900">Add new link</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <label htmlFor="new-link-title" className="sr-only">
            Link title
          </label>
          <input
            id="new-link-title"
            name="title"
            required
            placeholder="Link title"
            className="min-h-11 rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <label htmlFor="new-link-url" className="sr-only">
            Link URL
          </label>
          <input
            id="new-link-url"
            name="url"
            required
            placeholder="https://example.com"
            className="min-h-11 rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <label htmlFor="new-link-icon" className="sr-only">
            Link icon
          </label>
          <input
            id="new-link-icon"
            name="icon"
            placeholder="icon (optional)"
            className="min-h-11 rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <label className="inline-flex min-h-11 items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700">
            <input id="new-link-published" type="checkbox" name="published" defaultChecked />
            Published
          </label>
          <label htmlFor="new-link-starts-at" className="sr-only">
            Starts at
          </label>
          <input
            id="new-link-starts-at"
            type="datetime-local"
            name="startsAt"
            className="min-h-11 rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <label htmlFor="new-link-ends-at" className="sr-only">
            Ends at
          </label>
          <input
            id="new-link-ends-at"
            type="datetime-local"
            name="endsAt"
            className="min-h-11 rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="mt-4 inline-flex min-h-11 items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Add link
        </button>
      </form>

      <div className="space-y-3">
        {profileLinks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
            No links yet. Create your first one above.
          </div>
        ) : (
          profileLinks.map((link, index) => (
            <article key={link.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <form action={updateLinkAction} className="grid gap-3 md:grid-cols-2">
                <input type="hidden" name="id" value={link.id} />
                <input type="hidden" name="profileId" value={profileId} />
                <label htmlFor={`link-title-${link.id}`} className="sr-only">
                  Link title
                </label>
                <input
                  id={`link-title-${link.id}`}
                  name="title"
                  defaultValue={link.title}
                  required
                  className="min-h-11 rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <label htmlFor={`link-url-${link.id}`} className="sr-only">
                  Link URL
                </label>
                <input
                  id={`link-url-${link.id}`}
                  name="url"
                  defaultValue={link.url}
                  required
                  className="min-h-11 rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <label htmlFor={`link-icon-${link.id}`} className="sr-only">
                  Link icon
                </label>
                <input
                  id={`link-icon-${link.id}`}
                  name="icon"
                  defaultValue={link.icon ?? ""}
                  className="min-h-11 rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <label className="inline-flex min-h-11 items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700">
                  <input id={`link-published-${link.id}`} type="checkbox" name="published" defaultChecked={link.published} />
                  Published
                </label>
                <label htmlFor={`link-starts-at-${link.id}`} className="sr-only">
                  Starts at
                </label>
                <input
                  id={`link-starts-at-${link.id}`}
                  type="datetime-local"
                  name="startsAt"
                  defaultValue={link.startsAt ? link.startsAt.toISOString().slice(0, 16) : ""}
                  className="min-h-11 rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <label htmlFor={`link-ends-at-${link.id}`} className="sr-only">
                  Ends at
                </label>
                <input
                  id={`link-ends-at-${link.id}`}
                  type="datetime-local"
                  name="endsAt"
                  defaultValue={link.endsAt ? link.endsAt.toISOString().slice(0, 16) : ""}
                  className="min-h-11 rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <div className="md:col-span-2 flex flex-wrap items-center gap-2">
                  <button
                    type="submit"
                    className="inline-flex min-h-11 items-center rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    Save
                  </button>
                </div>
              </form>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600">
                  Position: {index + 1}
                </span>

                <form action={moveLinkAction}>
                  <input type="hidden" name="linkId" value={link.id} />
                  <input type="hidden" name="direction" value="up" />
                  <button
                    type="submit"
                    className="inline-flex min-h-10 items-center rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-700 hover:bg-slate-100"
                  >
                    Move up
                  </button>
                </form>

                <form action={moveLinkAction}>
                  <input type="hidden" name="linkId" value={link.id} />
                  <input type="hidden" name="direction" value="down" />
                  <button
                    type="submit"
                    className="inline-flex min-h-10 items-center rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-700 hover:bg-slate-100"
                  >
                    Move down
                  </button>
                </form>

                <form action={toggleLinkAction}>
                  <input type="hidden" name="linkId" value={link.id} />
                  <button
                    type="submit"
                    className="inline-flex min-h-10 items-center rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-700 hover:bg-slate-100"
                  >
                    {link.published ? "Unpublish" : "Publish"}
                  </button>
                </form>

                <form id={`delete-link-${link.id}`} action={deleteLinkAction} className="hidden">
                  <input type="hidden" name="linkId" value={link.id} />
                </form>

                <ConfirmDialog
                  formId={`delete-link-${link.id}`}
                  triggerLabel="Delete"
                  title="Delete link?"
                  description="This will delete the link from your profile."
                  confirmLabel="Yes, delete"
                  variant="danger"
                  className="inline-flex min-h-10 items-center rounded-md bg-rose-600 px-3 py-2 text-xs font-medium text-white hover:bg-rose-700"
                />
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
