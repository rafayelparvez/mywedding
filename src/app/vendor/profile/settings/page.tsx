"use client";

import ProfileSettingsForm from "@/components/ProfileSettingsForm";

export default function VendorProfileSettingsPage() {
  return (
    <ProfileSettingsForm
      endpoint="/api/vendor/profile"
      title="Vendor profile"
      description="Keep your business identity up to date for customers browsing the marketplace."
    />
  );
}
