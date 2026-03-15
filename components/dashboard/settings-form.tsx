"use client";

import { useActionState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { type ActionResult } from "@/lib/validators/common";

type SettingsAction = (
  state: ActionResult<{ name: string }> | null,
  formData: FormData,
) => Promise<ActionResult<{ name: string }>>;

type SettingsFormProps = {
  name: string;
  email: string;
  updateAction: SettingsAction;
  deleteAction: (
    state: ActionResult<{ id: string }> | null,
    formData: FormData,
  ) => Promise<ActionResult<{ id: string }>>;
};

const emptyState: ActionResult<{ name: string }> | null = null;

export function SettingsForm({ name, email, updateAction, deleteAction }: SettingsFormProps) {
  const [state, formAction, pending] = useActionState(updateAction, emptyState);
  const [deleteState, deleteFormAction, deleting] = useActionState(deleteAction, null);
  const deleteFormId = "delete-account-form";

  return (
    <section className="space-y-6">
      <form action={formAction} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Settings</h1>
          <p className="mt-1 text-sm text-slate-600">Manage your account details.</p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-800" htmlFor="name">
            Display name
          </label>
          <input
            id="name"
            name="name"
            defaultValue={name}
            className="min-h-11 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            placeholder="Your display name"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-800" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            value={email}
            disabled
            className="min-h-11 w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-500"
          />
          <p className="text-xs text-slate-500">Email is managed by your authentication provider.</p>
        </div>

        {state?.success === false ? <p className="text-sm text-rose-700">{state.error}</p> : null}
        {state?.success === true ? <p className="text-sm text-emerald-700">Account settings updated.</p> : null}

        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Saving..." : "Save changes"}
        </button>
      </form>

      <section className="rounded-xl border border-rose-200 bg-rose-50 p-6">
        <h2 className="text-sm font-semibold text-rose-900">Danger zone</h2>
        <p className="mt-1 text-sm text-rose-700">Delete your account and remove all profiles, links, and analytics data.</p>

        <form id={deleteFormId} action={deleteFormAction} className="hidden" />

        {deleteState?.success === false ? <p className="mt-3 text-sm text-rose-700">{deleteState.error}</p> : null}

        <ConfirmDialog
          formId={deleteFormId}
          triggerLabel="Delete account"
          title="Delete account?"
          description="This will permanently delete your account and all associated data."
          confirmLabel="Yes, delete"
          variant="danger"
          className="mt-4 inline-flex min-h-11 items-center rounded-md bg-rose-600 px-3 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={deleting}
        />
      </section>
    </section>
  );
}
