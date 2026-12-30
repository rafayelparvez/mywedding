"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { api, getApiErrorMessage } from "@/lib/api-client";
import { formatPrice, normalizeService } from "@/lib/format";

const bookingSchema = z.object({
  eventDate: z.string().min(1, "Event date is required"),
  eventLocation: z.string().max(300, "Location must be 300 characters or fewer").optional(),
  message: z.string().max(3000, "Message must be 3000 characters or fewer").optional(),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

export default function ServiceDetailPage() {
  const { id } = useParams() as { id: string };
  const { data: session, isPending: sessionPending } = useSession();
  const queryClient = useQueryClient();

  const serviceQuery = useQuery({
    queryKey: ["services", "detail", id],
    enabled: Boolean(id),
    queryFn: async () => normalizeService(await api.services.get(id)),
  });

  const service = serviceQuery.data;
  const error = serviceQuery.error
    ? getApiErrorMessage(serviceQuery.error, "Failed to load service")
    : null;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { eventDate: "", eventLocation: "", message: "" },
  });

  const bookingMutation = useMutation({
    mutationFn: (values: BookingFormValues) =>
      api.bookings.create({
        serviceId: service?.id ?? id,
        eventDate: values.eventDate,
        eventLocation: values.eventLocation?.trim() || undefined,
        message: values.message?.trim() || undefined,
      }),
    onSuccess: async () => {
      toast.success("Booking request sent! The vendor will review it and get back to you.");
      reset();
      await queryClient.invalidateQueries({ queryKey: ["bookings"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Failed to create booking"));
    },
  });

  const onSubmit = handleSubmit((values) => bookingMutation.mutate(values));

  if (sessionPending || serviceQuery.isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-24 w-64 animate-pulse rounded-2xl bg-black/5" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-24 text-center">
        <p className="text-lg text-[#190C24]/60">{error}</p>
        <Link
          href="/services"
          className="mt-4 inline-block text-sm font-semibold text-[#D81B7E] hover:underline"
        >
          Back to services
        </Link>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-24 w-64 animate-pulse rounded-2xl bg-black/5" />
      </div>
    );
  }

  const isVendorOwnService =
    session?.user.role === "vendor" && service.vendorId === session?.user.id;
  const isAdmin = session?.user.role === "admin";
  const gallery = serviceImages(service);

  return (
    <div className="bg-[#FDFBFC] py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#190C24]/60 transition hover:text-[#D81B7E]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
          All services
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-5">
          {/* Gallery */}
          <div className="lg:col-span-3">
            <div className="relative h-64 w-full overflow-hidden rounded-3xl bg-[#120A18] sm:h-96">
              {service.image ? (
                <Image
                  src={service.image}
                  alt={service.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-white/50">
                  {service.category}
                </div>
              )}
              <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#190C24]">
                {service.category}
              </span>
            </div>

            {gallery.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
                {gallery.slice(0, 10).map((url, index) => (
                  <div
                    key={`${url.slice(0, 32)}-${index}`}
                    className="relative aspect-square overflow-hidden rounded-xl border border-black/10 bg-[#120A18]"
                  >
                    <Image
                      src={url}
                      alt={`${service.title} photo ${index + 1}`}
                      fill
                      sizes="15vw"
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6">
              <h1 className="text-3xl font-semibold tracking-tight text-[#190C24] sm:text-4xl">
                {service.title}
              </h1>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#190C24]/65">
                {service.description}
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-black/10 bg-white p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#190C24]/45">
                    Vendor
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#190C24]">
                    {service.vendorName || "Not specified"}
                  </p>
                </div>
                <div className="rounded-2xl border border-black/10 bg-white p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#190C24]/45">
                    {service.location ? "Location" : "Starting price"}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#D81B7E]">
                    {service.location || formatPrice(service.price)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Booking panel */}
          <div className="lg:col-span-2">
            <div className="sticky top-24 rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#190C24]/45">
                Request this service
              </p>
              <p className="mt-1 text-2xl font-bold text-[#190C24]">
                {formatPrice(service.price)}
              </p>

              {!session ? (
                <div className="mt-5 rounded-xl bg-[#FDFBFC] px-4 py-3 text-sm text-[#190C24]/60">
                  <Link href="/login" className="font-semibold text-[#D81B7E] hover:underline">
                    Sign in
                  </Link>{" "}
                  or{" "}
                  <Link href="/register" className="font-semibold text-[#D81B7E] hover:underline">
                    create an account
                  </Link>{" "}
                  to send a booking request.
                </div>
              ) : isAdmin ? (
                <p className="mt-5 rounded-xl bg-[#FDFBFC] px-4 py-3 text-sm text-[#190C24]/60">
                  Admins can&apos;t create customer bookings. Use the{" "}
                  <Link href="/dashboard/services" className="font-medium text-[#D81B7E] hover:underline">
                    service manager
                  </Link>{" "}
                  to approve or unpublish this listing.
                </p>
              ) : isVendorOwnService ? (
                <p className="mt-5 rounded-xl bg-[#FDFBFC] px-4 py-3 text-sm text-[#190C24]/60">
                  This is your own listing. Manage it from{" "}
                  <Link href="/vendor/my-services" className="font-medium text-[#D81B7E] hover:underline">
                    My services
                  </Link>
                  .
                </p>
              ) : (
                <form onSubmit={onSubmit} className="mt-5 space-y-4">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-[#190C24]">
                      Event date
                    </span>
                    <input
                      type="date"
                      {...register("eventDate")}
                      className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm text-[#190C24] transition focus:border-[#D81B7E] focus:outline-none focus:ring-2 focus:ring-[#D81B7E]/30"
                    />
                    {errors.eventDate && (
                      <span className="mt-1 block text-xs text-red-600">
                        {errors.eventDate.message}
                      </span>
                    )}
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-[#190C24]">
                      Location
                    </span>
                    <input
                      type="text"
                      placeholder="Venue or city"
                      {...register("eventLocation")}
                      className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm text-[#190C24] placeholder-[#190C24]/40 transition focus:border-[#D81B7E] focus:outline-none focus:ring-2 focus:ring-[#D81B7E]/30"
                    />
                    {errors.eventLocation && (
                      <span className="mt-1 block text-xs text-red-600">
                        {errors.eventLocation.message}
                      </span>
                    )}
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-[#190C24]">
                      Message
                    </span>
                    <textarea
                      rows={3}
                      placeholder="Tell the vendor about your plans…"
                      {...register("message")}
                      className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm text-[#190C24] placeholder-[#190C24]/40 transition focus:border-[#D81B7E] focus:outline-none focus:ring-2 focus:ring-[#D81B7E]/30"
                    />
                    {errors.message && (
                      <span className="mt-1 block text-xs text-red-600">
                        {errors.message.message}
                      </span>
                    )}
                  </label>

                  <button
                    type="submit"
                    disabled={bookingMutation.isPending}
                    className="w-full rounded-full bg-linear-to-r from-[#D81B7E] to-[#FA4796] px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-[#D81B7E]/25 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {bookingMutation.isPending ? "Sending request…" : "Send booking request"}
                  </button>

                  <p className="text-center text-xs text-[#190C24]/45">
                    You won&apos;t be charged until the vendor accepts.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function serviceImages(service: ReturnType<typeof normalizeService>): string[] {
  if (service.images && service.images.length > 0) return service.images;
  return service.image ? [service.image] : [];
}
