import type { Area } from "react-easy-crop";

import { AVATAR_ACCEPTED_TYPES, AVATAR_MAX_BYTES, AVATAR_MIN_SIZE_PX } from "@/lib/constants";

export const AVATAR_ERRORS = {
  type: "This file type isn't supported. Please use a PNG or JPG.",
  size: "This file is too large. Please use a PNG or JPG under 5MB.",
  dimensions: `This image is too small. Use one at least ${AVATAR_MIN_SIZE_PX} × ${AVATAR_MIN_SIZE_PX}px.`,
  unreadable: "We couldn't read this image. Try a different file.",
} as const;

type AvatarProblem = keyof typeof AVATAR_ERRORS;

function readFile(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

/** Validates a picked file and returns it as a data URL ready for the cropper. */
export async function readAvatarFile(
  file: File,
): Promise<{ src: string } | { problem: AvatarProblem }> {
  if (!AVATAR_ACCEPTED_TYPES.includes(file.type)) return { problem: "type" };
  if (file.size > AVATAR_MAX_BYTES) return { problem: "size" };

  try {
    const src = await readFile(file);
    const image = await loadImage(src);
    if (Math.min(image.naturalWidth, image.naturalHeight) < AVATAR_MIN_SIZE_PX)
      return { problem: "dimensions" };
    return { src };
  } catch {
    return { problem: "unreadable" };
  }
}

/** Draws the cropped area into a square JPEG. */
export async function cropImage(src: string, area: Area, size = 400) {
  const image = await loadImage(src);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not supported in this browser.");

  context.imageSmoothingQuality = "high";
  context.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, size, size);
  return canvas.toDataURL("image/jpeg", 0.9);
}
