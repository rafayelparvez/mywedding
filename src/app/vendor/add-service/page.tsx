"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { api, getApiErrorMessage } from "@/lib/api-client";
import AccountShell, { LoadingState } from "@/components/AccountShell";
import {
  createPreviewURL,
  revokePreviewURL,
  uploadMultipleImages,
  validateImageFile,
} from "@/lib/imgbb";
import { normalizeService } from "@/lib/format";
import { parsePriceAmount } from "@/lib/services";

const CATEGORIES = [
  { value: "venue", label: "Venue" },
  { value: "photography", label: "Photography" },
  { value: "catering", label: "Catering" },
  { value: "florist", label: "Florist" },
  { value: "officiant", label: "Officiant" },
  { value: "attire", label: "Attire" },
];

const MAX_IMAGES = 10;

export default function VendorAddServicePage() {
  // `useSearchParams` requires a Suspense boundary for static prerendering.
  return (
    <Suspense
      fallback={
        <AccountShell title="Add a service" description="Create a new wedding service offering.">
          <LoadingState label="Loading…" />
        </AccountShell>
      }
    >
      <VendorAddServiceForm />
    </Suspense>
  );
}

function VendorAddServiceForm() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    title: "",
    category: "venue",
    price: "",
    description: "",
    location: "",
  });
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState("");
  const loadedEditIdRef = useRef<string | null>(null);
  const previewsRef = useRef<string[]>([]);

  const editServiceQuery = useQuery({
    queryKey: ["vendor", "services", "edit", editId],
    enabled: Boolean(editId),
    queryFn: async () => {
      const result = await api.vendor.services.list();
      const match = result.services.map(normalizeService).find((service) => service.id === editId);
      if (!match) throw new Error("That service no longer exists.");
      return match;
    },
  });

  useEffect(() => {
    const service = editServiceQuery.data;
    if (!service || loadedEditIdRef.current === service.id) return;
    loadedEditIdRef.current = service.id;
    setForm({
      title: service.title ?? "",
      category: service.category || "venue",
      price: service.price ?? "",
      description: service.description ?? "",
      location: service.location ?? "",
    });
    setExistingImages(
      service.images && service.images.length > 0
        ? service.images
        : service.image
          ? [service.image]
          : []
    );
    setEditingServiceId(service.id);
  }, [editServiceQuery.data]);

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  // Track previews and revoke any remaining object URLs when leaving the page.
  useEffect(() => {
    previewsRef.current = imagePreviews;
  }, [imagePreviews]);

  useEffect(() => {
    return () => {
      previewsRef.current.forEach((url) => revokePreviewURL(url));
    };
  }, []);

  const totalImages = existingImages.length + imageFiles.length;
  const displayImages = [...existingImages, ...imagePreviews];
  const categoryOptions = CATEGORIES.some((category) => category.value === form.category)
    ? CATEGORIES
    : [...CATEGORIES, { value: form.category, label: form.category }];

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleImageSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    const remaining = MAX_IMAGES - totalImages;
    if (remaining <= 0) {
      setError(`You can add up to ${MAX_IMAGES} photos.`);
      toast.error(`Maximum ${MAX_IMAGES} photos allowed`);
      return;
    }

    const selected = files.slice(0, remaining);
    if (files.length > remaining) {
      const message = `Only ${remaining} more photo${remaining === 1 ? "" : "s"} can be added.`;
      setError(message);
      toast(message);
    } else {
      setError(null);
    }

    try {
      selected.forEach((file) => validateImageFile(file));
      const previews = selected.map((file) => createPreviewURL(file));
      setImageFiles((prev) => [...prev, ...selected]);
      setImagePreviews((prev) => [...prev, ...previews]);
      toast.success(
        `${selected.length} image${selected.length > 1 ? "s" : ""} added`
      );
    } catch (err) {
      setError(getApiErrorMessage(err, "One of those images could not be prepared."));
      toast.error(getApiErrorMessage(err, "One of those images could not be prepared."));
    }
  }

  function handleRemoveImage(index: number) {
    // `displayImages` = existing URL images first, then previews of new files.
    if (index < existingImages.length) {
      setExistingImages((prev) => prev.filter((_, i) => i !== index));
      return;
    }
    const fileIndex = index - existingImages.length;
    revokePreviewURL(imagePreviews[fileIndex]);
    setImagePreviews((prev) => prev.filter((_, i) => i !== fileIndex));
    setImageFiles((prev) => prev.filter((_, i) => i !== fileIndex));
  }

  const submitMutation = useMutation({
    mutationFn: async () => {
      const priceAmount = parsePriceAmount(form.price);
      if (priceAmount === null) {
        throw new Error("Enter a valid price, for example 2500 or $2,500.");
      }

      let uploaded: string[] = [];
      if (imageFiles.length > 0) {
        setUploadProgress("Uploading images...");
        uploaded = await uploadMultipleImages(imageFiles, (completed, total) => {
          setUploadProgress(`Uploading images... ${completed}/${total}`);
        });
        toast.success(
          `${uploaded.length} image${uploaded.length === 1 ? "" : "s"} uploaded`
        );
      }

      // Keep any existing photos the vendor chose to keep, then the new ones.
      const finalImages = [...existingImages, ...uploaded];
      const payload = {
        serviceName: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        price: priceAmount,
        ...(form.location.trim() ? { location: form.location.trim() } : {}),
        images: finalImages,
      };

      setUploadProgress(editingServiceId ? "Updating service..." : "Creating service...");
      if (editingServiceId) {
        return api.vendor.services.update(editingServiceId, payload);
      }
      return api.vendor.services.create(payload);
    },
    onSuccess: async () => {
      const wasEditing = Boolean(editingServiceId);
      setError(null);
      toast.success(
        wasEditing
          ? "Service updated!"
          : "Service created successfully! Waiting for admin approval."
      );

      setForm({ title: "", category: "venue", price: "", description: "", location: "" });
      setImageFiles([]);
      imagePreviews.forEach((url) => revokePreviewURL(url));
      setImagePreviews([]);
      setExistingImages([]);
      setEditingServiceId(null);
      setUploadProgress("");

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["vendor", "services"] }),
        queryClient.invalidateQueries({ queryKey: ["services"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "services"] }),
      ]);

      window.setTimeout(() => router.push("/vendor/my-services"), 800);
    },
    onError: (err) => {
      const message = getApiErrorMessage(err, "Failed to submit service");
      setError(message);
      toast.error(message);
    },
    onSettled: () => {
      setUploadProgress("");
    },
  });

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!form.title.trim()) {
      setError("Service title is required.");
      return;
    }
    if (!form.price.trim()) {
      setError("Price is required.");
      return;
    }
    if (parsePriceAmount(form.price) === null) {
      setError("Enter a valid price, for example 2500 or $2,500.");
      return;
    }
    if (!form.description.trim()) {
      setError("Description is required.");
      return;
    }
    if (totalImages === 0) {
      setError("Add at least one service image.");
      return;
    }

    submitMutation.mutate();
  }

  const loading = submitMutation.isPending;
  const editError = editId && editServiceQuery.error
    ? getApiErrorMessage(editServiceQuery.error, "Failed to load service")
    : null;
  const displayError = error || editError;

  if (isPending || !session || (editId && editServiceQuery.isPending)) {
    return (
      <AccountShell title="Add a service" description="Create a new wedding service offering.">
        <LoadingState label="Loading…" />
      </AccountShell>
    );
  }

  return (
    <AccountShell
      title={editingServiceId ? "Edit service" : "Add a service"}
      description={
        editingServiceId
          ? "Update your wedding service offering."
          : "Create a new wedding service offering."
      }
    >
      <div className="max-w-2xl">
        {displayError && (
          <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
            {displayError}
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
              maxLength={200}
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
                className="w-full cursor-pointer rounded-xl border border-black/10 px-4 py-3 text-sm text-[#190C24] transition focus:border-[#D81B7E] focus:outline-none focus:ring-2 focus:ring-[#D81B7E]/30"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[#190C24]">
                Price (starting at)
              </span>
              <input
                type="text"
                value={form.price}
                onChange={(e) => update("price", e.target.value)}
                required
                placeholder="e.g. 2500 or $2,500"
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
              maxLength={200}
              placeholder="City or region"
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
              maxLength={5000}
              placeholder="Describe what makes your service special…"
              className="w-full rounded-xl border border-black/10 px-4 py-3 text-sm text-[#190C24] placeholder-[#190C24]/40 transition focus:border-[#D81B7E] focus:outline-none focus:ring-2 focus:ring-[#D81B7E]/30"
            />
          </label>

          <div>
            <span className="mb-2 block text-sm font-medium text-[#190C24]">
              Service photos ({totalImages}/{MAX_IMAGES})
            </span>
            <p className="mb-3 text-xs text-[#190C24]/55">
              Add up to {MAX_IMAGES} photos. JPEG, PNG, WebP or GIF, max 10 MB each.
              Photos are uploaded to ImgBB by the MyWedding server.
            </p>

            {displayImages.length > 0 && (
              <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {displayImages.map((preview, index) => (
                  <div
                    key={index}
                    className="group relative aspect-square overflow-hidden rounded-xl border border-black/10"
                  >
                    <Image
                      src={preview}
                      alt={`Service photo ${index + 1}`}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
                      className="object-cover"
                      unoptimized
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      className="absolute right-2 top-2 rounded-full bg-red-500 p-1.5 text-white opacity-0 transition hover:bg-red-600 group-hover:opacity-100"
                      aria-label="Remove photo"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        className="h-4 w-4"
                      >
                        <path d="M18 6 6 18M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {totalImages < MAX_IMAGES && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
                className="flex w-full items-center justify-center rounded-xl border-2 border-dashed border-[#D81B7E]/30 bg-[#D81B7E]/5 px-6 py-8 text-sm font-medium text-[#D81B7E] transition hover:border-[#D81B7E]/50 hover:bg-[#D81B7E]/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  className="mr-2 h-5 w-5"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />
                </svg>
                Add photos
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
              multiple
              onChange={handleImageSelect}
              className="hidden"
            />
          </div>

          <button
            type="submit"
            disabled={loading || totalImages === 0}
            className="w-full rounded-full bg-gradient-to-r from-[#D81B7E] to-[#FA4796] px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-[#D81B7E]/25 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="h-4 w-4 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
                {uploadProgress || "Submitting..."}
              </span>
            ) : editingServiceId ? (
              "Save changes"
            ) : (
              "Submit service"
            )}
          </button>
        </form>
      </div>
    </AccountShell>
  );
}
