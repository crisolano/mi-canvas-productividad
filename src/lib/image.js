const MAX_DIMENSION = 1600;
const IMAGE_QUALITY = 0.82;
const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8MB hard cap before compression

export const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

// Compresses an image file into a JPEG/WebP blob capped at MAX_DIMENSION,
// keeping Supabase Storage usage small without a noticeable quality loss.
export async function compressImage(file) {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new Error("Formato no permitido. Usa JPG, PNG o WEBP.");
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("La imagen supera el tamaño máximo permitido (8MB).");
  }

  const bitmap = await createImageBitmap(file);
  let { width, height } = bitmap;

  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  const outputType = file.type === "image/png" ? "image/webp" : file.type;
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, outputType, IMAGE_QUALITY));

  return blob || file;
}

export function extensionFor(mimeType) {
  if (mimeType === "image/png") return "png";
  if (mimeType === "image/webp") return "webp";
  return "jpg";
}
