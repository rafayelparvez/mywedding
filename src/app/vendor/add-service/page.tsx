"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useSession } from "@/lib/auth-client";
import AccountShell, { LoadingState } from "@/components/AccountShell";
import { createServiceImageDataUrl } from "@/lib/images";

const CATEGORIES = [
  { value: "venue", label: "Venue" },
  { value: "photography", label: "Photography" },
  { value: "catering", label: "Catering" },
  { value: "florist", label: "Florist" },
  { value: "officiant", label: "Officiant" },
  { value: "attire", label: "Attire" },
];

export default function VendorAddServicePage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    title: "",
    category: "venue",
    price: "",
    description: "",
    location: "",
  });
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [processingImages, setProcessingImages] = useState(false);

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleImageSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    const remaining = 5 - images.length;
    if (remaining <= 0) {
      setError("You can add up to 5 photos.");
      return;
    }

    const selected = files.slice(0, remaining);
    if (files.length > remaining) {
      setError(`Only ${remaining} more photo${remaining === 1 ? "" : "s"} can be added.`);
    } else {
      setError(null);
    }

    setProcessingImages(true);
    try {
      const prepared = await Promise.all(
        selected.map((file) => createServiceImageDataUrl(file))
      );
      setImages((prev) => {
        const next = [...prev];
        for (const image of prepared) {
          if (!next.includes(image)) next.push(image);
        }
        return next.slice(0, 5);
      });
    } catch (err) {
      setError((err as Error).message || "One of those images could not be prepared.");
    } finally {
      setProcessingImages(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.title.trim()) return setError("Service title is required.");
    if (!form.price.trim()) return setError("Price is required.");
    if (!/\d/.test(form.price)) {
      return setError("Enter a valid price, for example 2500 or $2,500.");
    }
    if (!form.description.trim()) return setError("Description is required.");
    if (processingImages) return setError("Please wait for your photos to finish processing.");
    if (images.length === 0) return setError("Add at least one service image.");

    setLoading(true);
    try {
      const body = new FormData();
      body.append("title", form.title.trim());
      body.append("category", form.category);
      body.append("description", form.description.trim());
      body.append("price", form.price.trim());
      body.append("location", form.location.trim());
      images.forEach((image) => body.append("images", image));

      const res = await fetch("/api/vendor/services", { method: "POST", body });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to submit service");

      setSuccess("Service submitted — it will appear publicly once approved.");
      setForm({ title: "", category: "venue", price: "", description: "", location: "" });
      setImages([]);
    } catch (err) {
      setError((err as Error).message || "Failed to submit service");
    } finally {
      setLoading(false);
    }
  }

  if (isPending || !session) {
    return (
      <AccountShell title="Add a service" description="Publish a new listing.">
        <LoadingState label="Loading…" />
      </AccountShell>
    );
  }

  return (
    <AccountShell
      title="Add a service"
      description="New listings are reviewed before they appear in the marketplace."
    >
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
          className="space-y-6 rounded-2xl border border-black/10 bg-white p-6 shadow-sm sm:p-8"
        >
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-[#190C24]">
              Service name
            </span>
            <input
              type="text"
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              required
              placeholder="e.g. Sunset Garden Ceremony"
              className="w-full rounded-xl border border-black/10 px-4 py-3 text-sm text-[#190C24] placeholder-[#190C24]/40 transition focus:border-[#D81B7E] focus:outline-none focus:ring-2 focus:ring-[#D81B7E]/30"
            />
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[#190C24]">
                Category
              </span>
              <select
                value={form.category}
                onChange={(e) => update("category", e.target.value)}
                className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-[#190C24] transition focus:border-[#D81B7E] focus:outline-none focus:ring-2 focus:ring-[#D81B7E]/30"
              >
                {CATEGORIES.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[#190C24]">
                Starting price
              </span>
              <input
                type="text"
                value={form.price}
                onChange={(e) => update("price", e.target.value)}
                required
                placeholder="$2,500"
                className="w-full rounded-xl border border-black/10 px-4 py-3 text-sm text-[#190C24] placeholder-[#190C24]/40 transition focus:border-[#D81B7E] focus:outline-none focus:ring-2 focus:ring-[#D81B7E]/30"
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-[#190C24]">
              Location
            </span>
            <input
              type="text"
              value={form.location}
              onChange={(e) => update("location", e.target.value)}
              placeholder="City or region you serve"
              className="w-full rounded-xl border border-black/10 px-4 py-3 text-sm text-[#190C24] placeholder-[#190C24]/40 transition focus:border-[#D81B7E] focus:outline-none focus:ring-2 focus:ring-[#D81B7E]/30"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-[#190C24]">
              Description
            </span>
            <textarea
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              rows={4}
              required
              placeholder="Describe what makes your service special…"
              className="w-full rounded-xl border border-black/10 px-4 py-3 text-sm text-[#190C24] placeholder-[#190C24]/40 transition focus:border-[#D81B7E] focus:outline-none focus:ring-2 focus:ring-[#D81B7E]/30"
            />
          </label>

          <div>
            <span className="mb-1.5 block text-sm font-medium text-[#190C24]">
              Images
            </span>
            <p className="mb-3 text-xs text-[#190C24]/55">
              Upload up to 5 JPG, PNG or WebP photos (12 MB each). They are
              optimised for you, and the first image becomes the cover.
            </p>

            {images.length > 0 && (
              <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {images.map((image, index) => (
                  <div
                    key={index}
                    className="group relative overflow-hidden rounded-xl border border-black/10"
                  >
                    <Image
                      src={image}
                      alt={`Selected image ${index + 1}`}
                      width={240}
                      height={160}
                      unoptimized
                      className="h-28 w-full object-cover"
                    />
                    {index === 0 && (
                      <span className="absolute left-1.5 top-1.5 rounded-full bg-[#D81B7E]/90 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-white">
                        Cover
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setImages((prev) => prev.filter((_, i) => i !== index))
                      }
                      className="absolute right-1.5 top-1.5 rounded-full bg-black/60 px-2 py-1 text-[10px] font-semibold text-white opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={processingImages || images.length >= 5}
              className="w-full rounded-xl border border-dashed border-black/15 bg-[#FDFBFC] px-4 py-6 text-sm font-medium text-[#190C24]/60 transition hover:border-[#D81B7E]/40 hover:text-[#D81B7E] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {processingImages
                ? "Preparing photos…"
                : images.length >= 5
                  ? "5 photos selected"
                  : "+ Add photos"}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleImageSelect}
              className="hidden"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-5">
            <Link
              href="/vendor/my-services"
              className="text-sm font-medium text-[#190C24]/60 transition hover:text-[#D81B7E]"
            >
              ← Back to my services
            </Link>
            <button
              type="submit"
              disabled={loading || processingImages}
              className="inline-flex items-center justify-center rounded-full bg-linear-to-r from-[#D81B7E] to-[#FA4796] px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#D81B7E]/25 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {processingImages
                ? "Preparing photos…"
                : loading
                  ? "Submitting…"
                  : "Submit for approval"}
            </button>
          </div>
        </form>
      </div>
    </AccountShell>
  );
}
