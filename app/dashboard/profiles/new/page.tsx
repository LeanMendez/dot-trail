import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { createProfile } from "@/lib/actions/profiles";

export default function NewProfilePage() {
  async function createProfileAction(
    _state: Awaited<ReturnType<typeof createProfile>> | null,
    formData: FormData,
  ) {
    "use server";

    const result = await createProfile(formData);

    if (result.success) {
      redirect(`/dashboard/profiles/${result.data.id}`);
    }

    return result;
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Create profile</h1>
        <p className="mt-1 text-sm text-slate-600">Set your title and slug to launch your public page.</p>
      </div>

      <ProfileForm mode="create" action={createProfileAction} />
    </section>
  );
}
