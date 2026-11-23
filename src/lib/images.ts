const MAX_SOURCE_BYTES = 12 * 1024 * 1024;
const MAX_DIMENSION = 1600;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

/**
 * Read a gallery photo in the browser, downscale it to a sensible size and
 * return a JPEG data URL.
 *
 * Service galleries are stored inside the Mongo document, which has a 16 MB
 * limit. Phone photos are routinely larger than the entire limit, so resize
 * before they ever reach the API.
 */
export async function createServiceImageDataUrl(file: File): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error(`${file.name}: use a JPG, PNG or WebP image.`);
  }

  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error(`${file.name} is larger than 12 MB.`);
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(`${file.name} could not be read. Try another image.`);
  }

  try {
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Your browser could not process that image.");
    }

    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, width, height);

    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    bitmap.close();
  }
}
