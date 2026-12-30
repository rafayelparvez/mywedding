"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import AccountShell, { LoadingState } from "@/components/AccountShell";
import UserAvatar from "@/components/UserAvatar";
import { validateImageFile } from "@/lib/imgbb";
import { api, getApiErrorMessage } from "@/lib/api-client";

/**
 * Shared profile editor for both customers and vendors.
 *
 * Only the name and avatar are editable - email changes go through
 * better-auth's verified change-email flow, and `role` / `subscriptionPlan`
 * are `input: false` on the server so they can never be escalated from here.
 * Writes go through the Express backend profile endpoints, which store the
 * updated user document in the same Better Auth collection.
 */
export default function ProfileSettingsForm({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  const { data: session, isPending, refetch } = useSession();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  function resetAvatar() {
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarPreview(null);
    setAvatarFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError(null);
    try {
      validateImageFile(file);

      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
      setAvatarPreview(URL.createObjectURL(file));
      setAvatarFile(file);
    } catch (err) {
      const message = getApiErrorMessage(err, "Could not read that image.");
      setError(message);
      toast.error(message);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();

    if (!name) {
      setError("Name is required.");
      return;
    }

    setLoading(true);
    try {
      await api.profile.update(name);

      if (avatarFile) {
        await api.profile.updateImage(avatarFile);
        toast.success("Profile image uploaded successfully");
      }

      setSuccess("Profile updated successfully.");
      toast.success("Profile updated successfully");

      setAvatarFile(null);
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
        setAvatarPreview(null);
      }
      if (fileInputRef.current) fileInputRef.current.value = "";

      await refetch();
    } catch (err) {
      const message = getApiErrorMessage(err, "Failed to update profile");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  if (isPending || !session) {
    return (
      <AccountShell title={title} description={description}>
        <LoadingState label="Loading your profile…" />
      </AccountShell>
    );
  }

  const avatarSrc = avatarPreview ?? session.user.image ?? null;

  return (
    <AccountShell title={title} description={description}>
      <div className="max-w-2xl">
        {error && (
          <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-5 rounded-2xl border border-[#10B981]/25 bg-[#10B981]/10 px-5 py-4 text-sm text-[#0F9D76]">
            {success}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-black/10 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex flex-wrap items-center gap-5">
            <UserAvatar
              image={avatarSrc}
              name={session.user.name || session.user.email}
              className="h-20 w-20 ring-4 ring-[#D81B7E]/10"
              textClassName="text-xl"
            />
            <div>
              <p className="text-sm font-semibold text-[#190C24]">Profile photo</p>
              <p className="mt-0.5 text-xs text-[#190C24]/55">
                JPG, PNG, WebP or GIF up to 10&nbsp;MB. Hosted on ImgBB by the
                MyWedding server.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-full bg-[#D81B7E]/10 px-4 py-2 text-xs font-semibold text-[#D81B7E] transition hover:bg-[#D81B7E]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E]"
                >
                  Change photo
                </button>
                {avatarPreview && (
                  <button
                    type="button"
                    onClick={resetAvatar}
                    className="rounded-full px-4 py-2 text-xs font-medium text-[#190C24]/60 transition hover:text-[#D81B7E]"
                  >
                    Reset
                  </button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>
          </div>

          <div className="grid gap-5">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[#190C24]">
                Full name
              </span>
              <input
                type="text"
                name="name"
                defaultValue={session.user.name ?? ""}
                required
                maxLength={120}
                className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-[#190C24] placeholder-[#190C24]/40 transition focus:border-[#D81B7E] focus:outline-none focus:ring-2 focus:ring-[#D81B7E]/30"
                placeholder="Your name"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[#190C24]">
                Email address
              </span>
              <input
                type="email"
                value={session.user.email}
                readOnly
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-black/10 bg-black/[0.03] px-4 py-3 text-sm text-[#190C24]/60"
              />
              <span className="mt-1.5 block text-xs text-[#190C24]/50">
                Email is tied to your sign-in and can&apos;t be changed here.
              </span>
            </label>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-black/5 pt-5">
            <p className="text-xs text-[#190C24]/50">
              Signed in as <span className="font-medium text-[#190C24]/70">{session.user.email}</span>
            </p>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center rounded-full bg-linear-to-r from-[#D81B7E] to-[#FA4796] px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#D81B7E]/25 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </AccountShell>
  );
}
