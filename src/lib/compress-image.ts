const MAX_EDGE = 1600;
const TARGET_BYTES = 900_000;

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Could not compress that photo."));
      },
      "image/jpeg",
      quality,
    );
  });
}

async function drawScaled(file: File, maxEdge: number, quality: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not read that photo.");
    context.drawImage(bitmap, 0, 0, width, height);
    let current = quality;
    let blob = await canvasToBlob(canvas, current);
    while (blob.size > TARGET_BYTES && current > 0.45) {
      current -= 0.12;
      blob = await canvasToBlob(canvas, current);
    }
    return blob;
  } finally {
    bitmap.close();
  }
}

export function isHeic(file: File): boolean {
  return /image\/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
}

const HEIC_ERROR =
  "This browser cannot read HEIC photos. Export a JPG or PNG from the camera roll and try again.";

/** Resize and compress a device photo so the upload stays under about 1 MB. */
export async function preparePhoto(file: File): Promise<File> {
  const name = file.name?.trim() || "device.jpg";
  try {
    let blob = await drawScaled(file, MAX_EDGE, 0.82);
    if (blob.size > TARGET_BYTES) {
      blob = await drawScaled(file, 1024, 0.6);
    }
    const base = name.replace(/\.[^.]+$/, "") || "device";
    return new File([blob], `${base}.jpg`, { type: "image/jpeg" });
  } catch {
    if (isHeic(file)) throw new Error(HEIC_ERROR);
    if (file.type.startsWith("image/") && file.size <= TARGET_BYTES && !isHeic(file)) return file;
    throw new Error("Could not prepare that photo. Try a smaller JPG or PNG.");
  }
}
