import { redirect } from "next/navigation";

/**
 * Legacy vendor dashboard route. All roles now share the unified `/dashboard`
 * workspace, so keep this route as a redirect for old bookmarks/links.
 */
export default function VendorDashboardRedirectPage() {
  redirect("/dashboard");
}
