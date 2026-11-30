import { startBatchTimer } from "@/lib/batch-timer";
import { preparePhoto } from "@/lib/compress-image";

const STORAGE_KEY = "recharge.pendingPhoto";

let parked: File | null = null;

type StagedPhoto = {
  name: string;
  type: string;
  dataUrl: string;
};

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read that photo."));
    };
    reader.onerror = () => reject(new Error("Could not read that photo."));
    reader.readAsDataURL(blob);
  });
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, data] = dataUrl.split(",");
  const mime = /data:(.*?);base64/.exec(header ?? "")?.[1] || "image/jpeg";
  const binary = atob(data ?? "");
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return new Blob([bytes], { type: mime });
}

export async function stagePhotoForLog(file: File): Promise<void> {
  const prepared = await preparePhoto(file);
  const dataUrl = await blobToDataUrl(prepared);
  const payload: StagedPhoto = {
    name: file.name?.trim() || prepared.name,
    type: prepared.type || "image/jpeg",
    dataUrl,
  };
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  startBatchTimer();
}

export function parkStagedPhoto(file: File) {
  parked = file;
}

export function claimStagedPhoto(): File | null {
  if (parked) {
    const file = parked;
    parked = null;
    return file;
  }
  return consumeStagedPhoto();
}

export function consumeStagedPhoto(): File | null {
  const raw = sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  sessionStorage.removeItem(STORAGE_KEY);
  try {
    const parsed = JSON.parse(raw) as StagedPhoto;
    if (!parsed?.dataUrl) return null;
    const blob = dataUrlToBlob(parsed.dataUrl);
    return new File([blob], parsed.name || "device.jpg", {
      type: parsed.type || blob.type || "image/jpeg",
    });
  } catch {
    return null;
  }
}
