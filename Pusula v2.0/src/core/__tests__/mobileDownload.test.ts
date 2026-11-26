import { afterEach, describe, expect, it, vi } from "vitest";
import { shareOrDownloadBlob } from "../mobileDownload";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("shareOrDownloadBlob", () => {
  it("mobil paylaşım kullanıcı tarafından iptal edilirse sıfırlama için iptal sonucu döndürür", async () => {
    const share = vi.fn().mockRejectedValue(new DOMException("User cancelled", "AbortError"));
    vi.stubGlobal("navigator", { userAgent: "Android", platform: "Linux", maxTouchPoints: 1, share, canShare: () => true });
    const createObjectURL = vi.spyOn(URL, "createObjectURL");
    const result = await shareOrDownloadBlob(new Blob(["backup"]), "backup.json");
    expect(result).toBe("cancelled");
    expect(share).toHaveBeenCalledOnce();
    expect(createObjectURL).not.toHaveBeenCalled();
  });

  it("mobil paylaşım tamamlanırsa başarılı sonuç döndürür", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { userAgent: "iPhone", platform: "iPhone", maxTouchPoints: 5, share, canShare: () => true });
    const result = await shareOrDownloadBlob(new Blob(["backup"]), "backup.json");
    expect(result).toBe("shared");
    expect(share).toHaveBeenCalledOnce();
  });

  it("dosya seçiciyle yazma ve kapatma tamamlanınca kaydedildi döndürür", async () => {
    const close = vi.fn().mockResolvedValue(undefined);
    const write = vi.fn().mockResolvedValue(undefined);
    const createWritable = vi.fn().mockResolvedValue({ write, close });
    const showSaveFilePicker = vi.fn().mockResolvedValue({ createWritable });
    vi.stubGlobal("navigator", { userAgent: "Desktop", platform: "Win32", maxTouchPoints: 0 });
    vi.stubGlobal("window", { showSaveFilePicker });
    const blob = new Blob(["backup"]);
    const result = await shareOrDownloadBlob(blob, "backup.json");
    expect(result).toBe("saved");
    expect(write).toHaveBeenCalledWith(blob);
    expect(close).toHaveBeenCalledOnce();
  });

  it("klasik indirme başlatılırsa ayrıca kullanıcı onayı gerektiren sonuç döndürür", async () => {
    const click = vi.fn();
    const anchor = { href: "", download: "", rel: "", click, remove: vi.fn() };
    vi.stubGlobal("navigator", { userAgent: "Desktop", platform: "Win32", maxTouchPoints: 0 });
    vi.stubGlobal("document", { createElement: () => anchor, body: { appendChild: vi.fn() } });
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:test");
    const result = await shareOrDownloadBlob(new Blob(["backup"]), "backup.json");
    expect(result).toBe("download-started");
    expect(click).toHaveBeenCalledOnce();
  });

  it("yedek dosyası hazırlanamıyorsa hata fırlatır", async () => {
    vi.stubGlobal("navigator", { userAgent: "Desktop", platform: "Win32", maxTouchPoints: 0 });
    vi.stubGlobal("document", { createElement: () => { throw new Error("Download preparation failed"); } });
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:test");
    await expect(shareOrDownloadBlob(new Blob(["backup"]), "backup.json")).rejects.toThrow("Download preparation failed");
  });
});
