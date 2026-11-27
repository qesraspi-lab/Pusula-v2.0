export function isMobileOrTablet(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 1 && /Mac/i.test(navigator.platform || ""))
  );
}

export type BackupResult = "saved" | "shared" | "download-started" | "cancelled";

export async function shareOrDownloadBlob(
  blob: Blob,
  filename: string,
  onNotify?: (msg: string) => void
): Promise<BackupResult> {
  if (isMobileOrTablet() && typeof File !== "undefined" && typeof navigator.share === "function") {
    try {
      const file = new File([blob], filename, {
        type: blob.type || "application/octet-stream"
      });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: filename });
        onNotify?.("Dosya paylaşımı tamamlandı.");
        return "shared";
      }
    } catch (err) {
      if (err && typeof err === "object" && "name" in err && (err as { name: string }).name === "AbortError") {
        return "cancelled";
      }
      // Diğer paylaşım hatalarında güvenli indirme seçeneklerine geçilir.
    }
  }

  const savePicker = typeof window !== "undefined"
    ? (window as Window & {
        showSaveFilePicker?: (options: { suggestedName: string; types: { description: string; accept: Record<string, string[]> }[] }) => Promise<{
          createWritable: () => Promise<{ write: (data: Blob) => Promise<void>; close: () => Promise<void> }>;
        }>;
      }).showSaveFilePicker
    : undefined;

  if (savePicker) {
    try {
      const handle = await savePicker({
        suggestedName: filename,
        types: [{ description: "JSON yedek", accept: { "application/json": [".json"] } }]
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      onNotify?.("Yedek dosyası kaydedildi.");
      return "saved";
    } catch (err) {
      if (err && typeof err === "object" && "name" in err && (err as { name: string }).name === "AbortError") {
        return "cancelled";
      }
      throw err;
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // yoksay
    }
  }, 60000);
  return "download-started";
}
