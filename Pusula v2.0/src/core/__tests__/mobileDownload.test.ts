import { afterEach, describe, expect, it, vi } from "vitest";
import { shareOrDownloadBlob } from "../mobileDownload";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("shareOrDownloadBlob", () => {
  it("mobil paylaşım kullanıcı tarafından iptal edilirse false döndürür ve indirmeye geçmez", async () => {
    const share = vi.fn().mockRejectedValue(new DOMException("User cancelled", "AbortError"));
    vi.stubGlobal("navigator", {
      userAgent: "Android",
      platform: "Linux armv8l",
      maxTouchPoints: 1,
      share,
      canShare: vi.fn(() => true)
    });
    const createObjectURL = vi.spyOn(URL, "createObjectURL");

    const result = await shareOrDownloadBlob(new Blob(["backup"]), "backup.json");

    expect(result).toBe(false);
    expect(share).toHaveBeenCalledOnce();
    expect(createObjectURL).not.toHaveBeenCalled();
  });

  it("mobil paylaşım başarıyla tamamlanırsa true döndürür", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", {
      userAgent: "iPhone",
      platform: "iPhone",
      maxTouchPoints: 5,
      share,
      canShare: vi.fn(() => true)
    });

    const result = await shareOrDownloadBlob(new Blob(["backup"]), "backup.json");

    expect(result).toBe(true);
    expect(share).toHaveBeenCalledOnce();
  });

  it("paylaşım hatası ve indirme hazırlığı hatasında hata fırlatır", async () => {
    const share = vi.fn().mockRejectedValue(new Error("Share unavailable"));
    vi.stubGlobal("navigator", {
      userAgent: "Android",
      platform: "Linux armv8l",
      maxTouchPoints: 1,
      share,
      canShare: vi.fn(() => true)
    });
    vi.spyOn(URL, "createObjectURL").mockImplementation(() => {
      throw new Error("Download preparation failed");
    });

    await expect(shareOrDownloadBlob(new Blob(["backup"]), "backup.json")).rejects.toThrow("Download preparation failed");
  });
}
