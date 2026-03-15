import { SettingsForm } from "@/components/dashboard/settings-form";
import { deleteAccount, updateAccount } from "@/lib/actions/account";
import { verifySession } from "@/lib/auth/dal";
import { type ActionResult } from "@/lib/validators/common";

export default async function SettingsPage() {
  const session = await verifySession();

  async function updateAccountAction(
    _state: Awaited<ReturnType<typeof updateAccount>> | null,
    formData: FormData,
  ) {
    "use server";

    return updateAccount(formData);
  }

  async function deleteAccountAction(
    _state: ActionResult<{ id: string }> | null,
    _formData: FormData,
  ): Promise<ActionResult<{ id: string }>> {
    "use server";

    void _state;
    void _formData;

    return deleteAccount();
  }

  return (
    <SettingsForm
      name={session.user?.name ?? ""}
      email={session.user?.email ?? "No email"}
      updateAction={updateAccountAction}
      deleteAction={deleteAccountAction}
    />
  );
}
