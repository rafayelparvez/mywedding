/**
 * Frontend image upload utilities.
 *
 * Files are sent to the Express backend (`POST /api/upload/image` with a
 * Bearer JWT), which validates the file and uploads it to ImgBB. The backend
 * owns the ImgBB API key; no ImgBB secret is exposed to the browser.
 */

import { api, ApiError, getApiErrorMessage } from "@/lib/api-client";

export const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
export const SUPPORTED_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
];

export class ImageUploadError extends Error {
  constructor(
    message: string,
    public status?: number
  ) {
    super(message);
    this.name = "ImageUploadError";
  }
}

/** Validate image file before upload. */
export function validateImageFile(file: File): void {
  if (!SUPPORTED_TYPES.includes(file.type)) {
    throw new ImageUploadError(
      `Unsupported file type. Please use JPEG, PNG, WebP or GIF.`
    );
  }

  if (file.size > MAX_IMAGE_SIZE) {
    throw new ImageUploadError(
      `File too large. Maximum size is ${Math.round(MAX_IMAGE_SIZE / 1024 / 1024)}MB`
    );
  }
}

/** Upload a single image file through the backend to ImgBB. */
export async function uploadImageToImgBB(file: File): Promise<string> {
  validateImageFile(file);

  try {
    const result = await api.upload.image(file);
    if (!result?.url || typeof result.url !== "string") {
      throw new ImageUploadError("Invalid response from server");
    }
    return result.url;
  } catch (err) {
    if (err instanceof ImageUploadError) throw err;
    throw new ImageUploadError(
      getApiErrorMessage(err, "Failed to upload image"),
      err instanceof ApiError ? err.status : undefined
    );
  }
}

/** Upload multiple images sequentially, reporting progress. */
export async function uploadMultipleImages(
  files: File[],
  onProgress?: (completed: number, total: number) => void
): Promise<string[]> {
  const urls: string[] = [];

  for (let i = 0; i < files.length; i++) {
    const url = await uploadImageToImgBB(files[i]);
    urls.push(url);

    if (onProgress) {
      onProgress(i + 1, files.length);
    }
  }

  return urls;
}

/** Create a preview URL for an image file. */
export function createPreviewURL(file: File): string {
  return URL.createObjectURL(file);
}

/** Revoke preview URL to free memory. */
export function revokePreviewURL(url: string): void {
  URL.revokeObjectURL(url);
}
