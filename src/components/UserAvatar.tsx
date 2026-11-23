"use client";

import Image from "next/image";

/**
 * Circular avatar with a magenta gradient fallback showing the user's
 * initials. Matches the palette used across the app.
 */
export default function UserAvatar({
  image,
  name,
  className = "h-10 w-10",
  textClassName = "text-xs",
}: {
  image?: string | null;
  name?: string | null;
  className?: string;
  textClassName?: string;
}) {
  const initials = (name?.trim() || "Account")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <span
      aria-hidden="true"
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-[#D81B7E] to-[#B31668] font-semibold uppercase leading-none text-white ${textClassName} ${className}`}
    >
      {image ? (
        <Image
          src={image}
          alt=""
          fill
          sizes="96px"
          unoptimized
          className="object-cover"
        />
      ) : (
        initials
      )}
    </span>
  );
}
