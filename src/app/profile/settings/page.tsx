"use client";

import ProfileSettingsForm from "@/components/ProfileSettingsForm";

export default function UserProfileSettingsPage() {
  return (
    <ProfileSettingsForm
      endpoint="/api/profile"
      title="Profile settings"
      description="Update the name and photo vendors see when you contact them."
    />
  );
}
