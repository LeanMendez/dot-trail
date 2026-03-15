import Link from "next/link";

type PreviewBannerProps = {
  profileId: string;
};

export function PreviewBanner({ profileId }: PreviewBannerProps) {
  return (
    <div className="mx-auto w-full max-w-sm rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <p className="font-medium">Preview mode: this profile is not published yet.</p>
      <p className="mt-1 text-amber-800">
        Only you can see this page, and visitors still get a 404. {" "}
        <Link href={`/dashboard/profiles/${profileId}`} className="underline decoration-amber-700 underline-offset-2">
          Go back to editor
        </Link>
        .
      </p>
    </div>
  );
}
