# [Proje Adı]
YZSS: 1.4 | Sürüm: v001 | Durum: TASLAK | Taban: yok | Tarih: YYYY-MM-DD | Kaynak: Kullanıcı | Onay: yok
Kayıtlar: KESİN=0 | DOĞRULANDI=0 | VARSAYIM=0 | DENENECEK=0 | İPTAL=0 | AÇIK=0 | TAMAM=0 | ARŞİV=0

## 0. Kısa kapsül
- **Amaç:** [Tek cümle]
- **Ölçek / Faz:** [Seviye 1 (Küçük Araç) | Seviye 2 (Uygulama)] · [Faz 0..6]
- **Son yapılan:** yok
- **Test kanıtı:** [komut] → [geçti/başarısız/çalıştırılmadı] ([YYYY-MM-DD]) · kod: [commit sha | dosya özeti | belirtilmedi]
- **Sıradaki ilk iş:** [Tek net görev]
- **Kritik kararlar:** yok
- **Dikkat:** yok

## 1. Proje Özeti ve Teknik Çerçeve
- **Kapsam:** [Ne yapar, ne kapsam dışıdır — 2-3 cümle]
- **Teknoloji yığını:** [Dil, framework, veritabanı, paketleme]
- **Çalıştırma:** `[komut]`
- **Test ve kontrol:** `.\check.ps1`
- **Referans belgeler:** `AI_ANAYASA.md` · `YZSS_KURALLARI.md` · [Seviye 2 ise kapsam ve mimari belgelerinin adları]
- **Yayın durumu:** HAZIR DEĞİL (Son denetim: yapılmadı)

## 2. Kararlar
Biçim: `K-nnn | [ETİKET] | (KAYNAK) | [(DOĞRULA: YYYY-MM-DD) |] Karar metni`
Etiketler: `[KESİN]` (kaynak: Kullanıcı) · `[DOĞRULANDI]` (kaynakta kanıt) · `[VARSAYIM]` · `[DENENECEK]` · `[İPTAL]`
Karar, gelecekteki çalışmayı bağlayan seçim/ilke/olgudur; yapılan iş ve test sonucu günlüğü değildir (Bölüm 6 ve 8).

## 3. Vazgeçilen Fikirler
*(Kimliksiz, kısa liste. Sayaçlara girmez, arşivlenmez.)*

## 4. Mevcut Durum ve Bilinen Sorunlar
- **Hazır olanlar:** yok
- **Bilinen sorunlar / sınırlar:** yok

## 5. Açık İşler
Biçim: `- [ ] AÇ-nnn: Görev tanımı (Kabul kriteri: ...)`

## 6. Tamamlanan İşler
Biçim: `- [x] AÇ-nnn: Tamamlanan iş`

## 7. Çalışma Kuralları
- **Dil ve üslup:** Türkçe, teknik ve kısa.
- **Ortam ve araçlar:** [Örn. `py -3.12`, PowerShell komutları ayrı bloklarda]
- **Korunan alanlar:** [Dokunulmayacak kritik dosya/motor/fonksiyonlar]
- **Dosya ve veri güvenliği:** Fiziksel silme yok (eski dosyalar `arsiv\` altına taşınır); çalışma veritabanı/kullanıcı verisi korunur.
- **Kalite ve doğrulama:** Sayaçlar `check.ps1` ile doğrulanır; her mantık değişikliğinde testler çalıştırılır.

## 8. Değişiklik Notu
*(En fazla son 5 not tutulur; eskileri `ARŞİVLE` ile `## Arşiv`'e taşınır.)*
- v001 (YYYY-MM-DD): Proje başlatıldı.

=== DURUM SONU v001 ===
