"use client";

import Image from "next/image";
import { useActionState, useRef } from "react";
import { uploadAvatar } from "@/lib/actions/profiles";
import { type ActionResult } from "@/lib/validators/common";

type AvatarUploadProps = {
  profileId: string;
  currentAvatarUrl: string | null;
};

const initialState = null;

export function AvatarUpload({ profileId, currentAvatarUrl }: AvatarUploadProps) {
  const [state, formAction] = useActionState(
    async (_state: ActionResult<{ profileId: string; avatarUrl: string }> | null, formData: FormData) => {
      return uploadAvatar(formData);
    },
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form ref={formRef} action={formAction} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <input type="hidden" name="profileId" value={profileId} />

      <p className="text-sm font-medium text-slate-900">Avatar</p>
      <p className="mt-1 text-xs text-slate-500">PNG, JPG, or WEBP up to 2MB.</p>

      <div className="mt-4 flex items-center gap-4">
        <div className="h-16 w-16 overflow-hidden rounded-full bg-slate-100">
          {currentAvatarUrl ? (
            <Image
              src={currentAvatarUrl}
              alt="Current avatar"
              width={64}
              height={64}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">No avatar</div>
          )}
        </div>

        <label className="cursor-pointer rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
          Upload image
          <input
            type="file"
            name="avatar"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={() => formRef.current?.requestSubmit()}
          />
        </label>
      </div>

      {state?.success === false ? <p className="mt-3 text-sm text-rose-600">{state.error}</p> : null}
      {state?.success === true ? (
        <p className="mt-3 text-sm text-emerald-700">Avatar updated successfully.</p>
      ) : null}
    </form>
  );
}
