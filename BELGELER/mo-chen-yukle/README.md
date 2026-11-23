# mo-chen-software-standard

MO CHEN yazılım projeleri için merkezi mühendislik anayasası, yapay zekâ süreklilik kuralları, proje durum şablonu ve doğrulama aracı.

## Dosyalar ve sorumlulukları

| Dosya | Sorumluluk |
|---|---|
| `AI_ANAYASA.md` | Mühendislik kuralları: öncelikler, geliştirme akışı, güvenlik, test, teslim raporu, `PLANLA`/`UYGULA`/`DENETLE`. |
| `YZSS_KURALLARI.md` | Süreklilik kuralları: yetki, onay, etiketler, kimlik, sayaç, dosya biçimi, `BAŞLA`/`GÜNCELLE`/`BİRLEŞTİR`/`GERİ DÖN`/`ARŞİVLE`. |
| `DURUM_SABLON.md` | Yeni projenin `DURUM.md` başlangıç şablonu. |
| `check.ps1` | `DURUM.md` ve (Python projelerinde) kod doğrulaması. Raporlar, düzeltmez. |

**Yetki zinciri:** `AI_ANAYASA.md` > `YZSS_KURALLARI.md` > projenin `DURUM.md` §7 > kod/veri. Üst belge alttakini ezer; alt belge gevşetemez.
**Tek kaynak:** Proje durumu, kararları ve işleri için kullanıcının `DURUM.md` dosyası. Her konu yalnız bir belgede tanımlıdır.

## Yeni projeye başlama
1. `DURUM_SABLON.md`'yi projenin kök dizinine `DURUM.md` olarak kopyala, `[...]` alanlarını doldur.
2. `check.ps1`'i kopyala; test dosyalarını `check.config.psd1` içinde ver (örnek aşağıda).
3. `.\check.ps1 -DurumOnly` çalıştır.

`check.config.psd1` örneği:
```powershell
@{
    DurumPath = "DURUM.md"
    PyExe     = "py"
    PyArgs    = @("-3.12")
    TestFiles = @("test_a.py", "test_b.py")
}
```

## Yeni bir yapay zekâya devretme
Sohbete `AI_ANAYASA.md`, `YZSS_KURALLARI.md` ve ilgili projenin güncel `DURUM.md` dosyasını ekle. Ardından `BAŞLA` yaz. Kod gerekiyorsa ilgili dosyaları, son test çıktısını ve commit bilgisini de ver; `DURUM.md` kodun kendisini taşımaz.

**Protokol statüsü:** `YZSS_KURALLARI.md` başlığındaki sürüm `taslak` ise kullanıcı onayı beklemektedir. Bu belgeyi onaylı standart gibi sunma; yalnızca kullanıcı bu taslakla devam etmeyi açıkça kabul ettiği oturumda kullan ve statüsünü `ONAYLI` olarak değiştirme.

İsteğe bağlı: mesajına `Bugün: YYYY-AA-GG` ekle. `check.ps1`, `(DOĞRULA: YYYY-AA-GG)` tarihlerini gerçek takvim tarihi olarak doğrular; biçimi bozuk veya imkânsız tarihleri hata sayar. Süresi geçmiş tarihler uyarı üretir.

## Onay
`ONAYLI` yapmak yalnız kullanıcının işidir (başlığı kendi eliyle değiştirmesi veya kendi commit/etiketi). Yapay zekâ ve doğrulama araçları onay üretmez.

## check.ps1 kullanımı
```powershell
.\check.ps1 -DurumOnly                               # yalnız DURUM.md denetimi
.\check.ps1 -DurumOnly -Compare onceki_DURUM.md      # önceki sürümle karar koruması
.\check.ps1                                          # DURUM + lint + testler
.\check.ps1 -AllowNoTests                            # test olmayan projede açıkça izin
```

## Önerilen depo düzeni
Bu depo standardın kendisidir; bir projenin canlı durumu burada durmaz. `check.ps1` çalıştığı dizindeki `DURUM.md`'yi denetler; örnek klasördeki dosyayı denetlemek için `check.ps1`'i o klasöre kopyalayıp orada çalıştır. DersPlan APEX gibi proje durumları `examples/<proje>/DURUM.md` altında örnek olarak veya kendi proje depolarında tutulur.

**Bu paket içindeki `DURUM.md` notu:** Dosya, DersPlan APEX'e ait gerçek proje geçmişi ve durum içeriği barındıran aktarılmış bir kayıttır; merkezi standardın güncel/otoritatif proje durumu olarak kullanılmamalıdır. Kayıt, geçmişin kaybolmaması için bu pakette korunmuştur. Güncel DersPlan APEX durumu için projenin kendi deposundaki `DURUM.md` esas alınmalıdır; bu kaynak henüz bu standart deposunda doğrulanmamıştır.

## Açık kararlar
- Arşiv `DURUM.md` içinde kalsın mı, yoksa bağlam yükünü azaltmak için ayrı `DURUM_ARSIV.md` dosyasına mı taşınsın? (Şimdilik dosya içi.)
- `DENETLE` yayın eşiği 85 olarak varsayıldı; değiştirmek kullanıcı kararıdır.
