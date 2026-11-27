# Kazanım Defteri · Pusula
YZSS: 1.2 | Sürüm: v011 | Durum: TASLAK | Taban: v010 | Tarih: 2026-11-27 | Kaynak: dokümantasyon HEAD'i `874a38d2388623d0c39959dd3636f2573f0614f7` için Run #51; önceki dokümantasyon HEAD'i `fa6eb758d17f9eeb8f77d3c36ed3ddc6ee2054f9` için Run #50; `4d774f024a39a2760e614c9191198532da678fdd` için Run #49; önceki dokümantasyon HEAD'i `143230d7bcf1567df79f297bcfcc7d7a82587cf6` için Run #46; önceki dokümantasyon HEAD'i `bb98eb117d00eb26a46cc3526dfb5225f984f302` için Run #45; önceki kod HEAD'i için Run #41; Run #40 tarihsel kayıt | Onay: yok
Kayıtlar: KESİN=0 | DOĞRULANDI=12 | VARSAYIM=6 | DENENECEK=3 | İPTAL=0 | AÇIK=6 | TAMAM=8 | ARŞİV=0

## 0. Kısa kapsül
Amaç: İlkokul (1–4), Ortaokul (5–8) ve Ortaöğretim/Lise (9–12) öğretmenleri için çevrimdışı haftalık ders kazanımı takip, çoklu şube plan dağıtımı ve çıktı alma uygulaması. · Aşama: Pusula v3.0 uygulama doğrulaması sürüyor. PR #1'in son ardışık HEAD commit'leri yalnızca bu DURUM.md kayıt güncellemesini içerir. Son CI doğrulanan dokümantasyon HEAD'i `874a38d2388623d0c39959dd3636f2573f0614f7` için GitHub Actions Run #51 başarılı; `powershell-validation` ve `pusula-app-validation` işleri tamamlandı. Önceki dokümantasyon HEAD'i `143230d7bcf1567df79f297bcfcc7d7a82587cf6` için Run #46, `bb98eb117d00eb26a46cc3526dfb5225f984f302` için Run #45; önceki kod HEAD'i `81e4e76157041791507c16cda2ba8cdff3af7f4c` için Run #41 ayrı kanıtlar olarak korunur. Run #41'de doğrudan `npm ci`, birim testleri, üretim build'i, bağımlılık audit adımı ve rapor artifact yüklemesi başarılı; PowerShell sözdizimi ve test adımları da başarılı. Audit artifact'i yüklendi, ancak JSON raporlarının kesin bulgu sayıları bu kayıtta bağımsız okunamadığından Run #41 için sayı belirtilmiyor. Run #40 (`2807a263cc848c52c7eb9cc3630127b3671938de`) yalnızca kendi tarihsel HEAD'inin kanıtıdır; o çalıştırmada audit raporları 0 bulgu göstermiştir. AÇ-012 lockfile/workflow düzeltmesi güncel HEAD'de ve bağımsız denetimde DOĞRULANDI; kullanıcı kabulü bekleniyor. · Sıradaki işler: AÇ-013 kayıt eşitlemesinin bağımsız son kontrolü ve kullanıcı değerlendirmesi. · Kritik kararlar: K-001..K-021 · Durum ve onay: Bu belge TASLAK; kullanıcı onayı yok.

## 1. Proje Özeti
- **Kararlı İlkokul Sürümü (`v2.0 Final`):** `kazanim-defteri-pusula-v2.0-final.html` (1–4. sınıf, tek dosya).
- **Yeni Evrensel Sürüm (`Pusula v3.0`):** `C:\Users\meemc\pusula-v3` (1–12. sınıf, Vite SingleFile `dist/index.html` + GitHub Pages Android PWA `https://memedibey.github.io/pusula-v3/`).

## 2. Kararlar
K-001 | [VARSAYIM] | (KAYNAK: kazanim-defteri-pusula-v2.0-final.html) | v2.0 tek dosyalık çevrimdışı HTML mimarisindedir.
K-002 | [VARSAYIM] | (KAYNAK: kazanim-defteri-pusula-v2.0-final.html) | v2.0 veri kalıcılığı `localStorage` ve IndexedDB gölge yedek ile; eşitleme `KD4:`/`KD4Z:` ile yapılır.
K-003 | [VARSAYIM] | (KAYNAK: kazanim-defteri-pusula-v2.0-final.html) | v2.0'da MEB 2026–2027 çalışma takvimi yerleşik desteklenir.
K-004 | [VARSAYIM] | (KAYNAK: kazanim-defteri-pusula-v2.0-final.html) | v2.0 `.xlsx`, `.docx`, `.csv`, `.txt`, `.pdf` içe aktarma ve PNG/PDF/Word/Excel/CSV/HTML çıktısı üretir.
K-005 | [VARSAYIM] | (KAYNAK: kazanim-defteri-pusula-v2.0-final.html) | v2.0 `kd-pusula-v2` katmanı 1–4. sınıf şablonları ve otomatik yedekli yıl sonu sıfırlaması ekler.
K-006 | [VARSAYIM] | (KAYNAK: kazanim-defteri-pusula-v2.0-final.html) | v2.0 çekirdek `<script type="module">` bloğu değiştirilmez; yeni 1–12. sınıf mimarisi `pusula-v3` projesinde geliştirilir.
K-007 | [DENENECEK] | (KAYNAK: PowerShell çıktısı + kazanim-defteri-pusula-v2.0-final.html) | v2.0 `#kd-pusula-v2` `readState()` gömülü yedek okuma güncellemesi.
K-008 | [DOĞRULANDI] | (KAYNAK: PowerShell çıktısı) | `C:\Users\meemc\pusula-v3` altında `Pusula v3.0` kuruldu (1–12. sınıf, Sınıf/Branş kipleri, `v2 -> v3` göç, çoklu şube dağıtımı, mobil/tablet katmanı).
K-009 | [DOĞRULANDI] | (KAYNAK: Kullanıcı kuralı + build çıktısı) | Varsayılan MEB 2026–2027 takviminde yalnızca 4 ana tatil haftası bulunur (`dayHolidays: {}`).
K-010 | [DENENECEK] | (KAYNAK: PowerShell build çıktısı) | `dist\index.html` canlı tarayıcı, F12 mobil/tablet ve Verili HTML Gizli Sekme testi.
K-011 | [DOĞRULANDI] | (KAYNAK: PowerShell test + build çıktısı) | Faz 5 çıktı & aktarım paketi (PNG/PDF/Word/Excel, `KD5Z:`/`KD4Z:`, `subjectPriority`, `A−`/`A+`) eklendi.
K-012 | [DOĞRULANDI] | (KAYNAK: PowerShell build çıktısı) | HarmonyOS + macOS + iOS tek-sayfa akıcı arayüz (`SubjectFlowView`, `FloatingMissingDock`, `SearchModal`) eklendi.
K-013 | [DOĞRULANDI] | (KAYNAK: sohbet_ozet.txt + build çıktısı) | Tek gün tatil kutusu kaldırıldı; v2.0 ile birebir 4 tatil haftası + adım adım geçiş bağlandı.
K-014 | [DOĞRULANDI] | (KAYNAK: 13/13 test + 403.11 kB build) | Kazanım hanesinden tarih/gün/saat kaldırıldı, `sanitizeOutcomeText` ve çok sütunlu CSV ayrıştırıcı eklendi.
K-015 | [DOĞRULANDI] | (KAYNAK: 13/13 test + 403.11 kB build) | Tarih öncelikli plan okuyucu, `1-2. Hafta` / `14-25 Eylül` aralık desteği, `rebalanceWeeklyPlan` ve sakin `FloatingMissingDock` eklendi.
K-016 | [DOĞRULANDI] | (KAYNAK: 13/13 test + 403.11 kB build) | İlkokul/Ortaokul/Lise kademe bazlı dinamik ders havuzu (ekle/çıkar + hızlı yerleştirme + şablon filtresi + `datalist`) eklendi.
K-017 | [DOĞRULANDI] | (KAYNAK: 13/13 test + 403.11 kB build) | 1. Vites: `YearRadarModal` kuşbakışı yıllık harita (ders filtreli), kartlarda `✓ İşlendi` (`doneMarks`) ve tek tıkla saf `Kopyala` eklendi.
K-018 | [DOĞRULANDI] | (KAYNAK: 13/13 test + 403.11 kB build) | Eğitim yılı haftası `34–40` arası dinamik (`teachingWeeks`, `getTeachingWeeks`) hâle getirildi.
K-019 | [DOĞRULANDI] | (KAYNAK: 13/13 test + 403.11 kB build) | Akıllı haftasız metin ayıklama + tek dosyadan çoklu ders dağıtma (`docxXlsxParser.ts`, `BulkBranchImporter.tsx`) + 2. Vites şubeler arası hafta aktarma & zümre fark rozeti (`behindBestSlots`) eklendi.
K-020 | [DOĞRULANDI] | (KAYNAK: 13/13 test + 403.11 kB build) | 3. Vites resmî okul/öğretmen başlığı (`schoolName`, `teacherName`, `exportTimetableCardPng` 1920×1080 HD PNG) ve 4. Vites gömülü SVG ikon, `[`/`]`/`Esc` klavye kısayolları ile haritada `İlk eksiğe git` eklendi (`403.11 kB`).
K-021 | [DENENECEK] | (KAYNAK: Android PWA + GitHub Pages kurulum betiği) | `public/` (`icon-192.png`, `icon-512.png`, `manifest.webmanifest`, `sw.js`), `index.html` koşullu Service Worker kaydı ve `.github/workflows/deploy.yml` ile `https://memedibey.github.io/pusula-v3/` üzerinden çevrimdışı Android PWA yayını eklendi.

## 3. Vazgeçilen Fikirler
- v2.0 minified HTML bloğuna doğrudan yama yapmak, 4 sekmeli kalabalık ilk prototip arayüzü, tek gün tatil kutusu, kartta tarih/saat satırı ve sabit kademesiz ders listesi terk edildi.

## 4. Mevcut Durum ve Aşama
- Aşama: Pusula v3.0 1–4. Vites tamamlandı (`13/13` test, `403.11 kB`); Android PWA ve GitHub Actions Pages iş akışı eklendi.
- Hazır olan: `C:\Users\meemc\pusula-v3\dist\index.html`, `public/*`, `.github/workflows/deploy.yml`, `DEVIR_PAKETI.txt` ve GitHub `memedibey/pusula-v3`.
- Takıldığı nokta: Yok (`K-021` GitHub Pages ayarı + Android telefonda canlı kurulum testi bekliyor).

## 5. Açık İşler
- [ ] AÇ-001: Bu `DURUM.md` (v010) taslağının kullanıcı tarafından incelenip onaylanması.
- [ ] AÇ-002: `kazanim-defteri-pusula-v2.0-final.html` dosyasının Gizli Sekmede test edilip doğrulanması (isteğe bağlı arşiv doğrulaması).
- [ ] AÇ-003: `dist\index.html` canlı tarayıcı testi.
- [ ] AÇ-004: GitHub'da `memedibey/pusula-v3 → Settings → Pages → Source: GitHub Actions` seçilip `https://memedibey.github.io/pusula-v3/` adresinin Android Chrome'dan ana ekrana kurulması ve çevrimdışı test edilmesi.
- [ ] AÇ-012: Lockfile ve workflow düzeltmesi güncel PR HEAD `81e4e76157041791507c16cda2ba8cdff3af7f4c` üzerinde CI ile doğrulandı; CODEX-AUDITOR teknik düzeltmeyi DOĞRULANDI olarak değerlendirdi. Run #41 audit artifact'inin kesin bulgu sayıları bağımsız okunamadı; kullanıcı kabulü bekleniyor.
- [ ] AÇ-013: Run #40 tarihsel HEAD, Run #41 önceki kod HEAD'i, Run #45 ve Run #46 önceki dokümantasyon HEAD'leri, Run #49 ise `4d774f024a39a2760e614c9191198532da678fdd` dokümantasyon HEAD'i için ayrı kanıtlar kaydedildi. Run #49 son HEAD için geçerli CI kanıtıdır; bu kaydı izleyen yeni dokümantasyon commit'i oluşursa onun Actions sonucu ayrıca kontrol edilmelidir. CODEX-AUDITOR bağımsız son kontrolü ve kullanıcı değerlendirmesi bekleniyor.

## 6. Tamamlanan İşler
- [x] TAM-001..TAM-008: Kurulum, MEB takvimi, HarmonyOS arayüzü, Faz 5, 4 tatil haftası, kazanım temizliği, kademe ders havuzu ve 1–4. Vites Ferrari paketi.

## 7. Çalışma Kuralları
Dil Türkçe. v2.0 final dosyasının minified `<script type="module">` bloğunu değiştirme. Tüm yeni geliştirmeleri `C:\Users\meemc\pusula-v3` içinde temiz TypeScript modülleri olarak yap; her değişiklikten sonra `npm.cmd test` ve `npm.cmd run build` ile doğrula. PowerShell'de ExecutionPolicy nedeniyle `npm` yerine `npm.cmd` kullan.

## 8. Değişiklik Notu
- v009: 1–4. Vites Ferrari paketi (`13/13` test, `403.11 kB`) ve `memedibey/pusula-v3` ilk `git push` (`edb7e8f`).
- v010: Android çevrimdışı PWA (`manifest.webmanifest`, `sw.js`, 192/512 ikonlar) ve GitHub Actions otomatik GitHub Pages yayını (`K-021`).

=== DURUM SONU v011 TASLAK ===

## 9. PR #1 doğrulama kaydı — v011 TASLAK (2026-11-26)

- **Depo / PR:** `qesraspi-lab/Pusula-v2.0`, [PR #1 — Audit fixes](https://github.com/qesraspi-lab/Pusula-v2.0/pull/1)
- **Dal:** `fix/audit-findings-2026-11`; hedef dal: `main`.
- **Taban SHA:** `3efcc6edfa115c09e3a1cdcb96fd0d663655ce1e`.
- **Run #35:** [GitHub Actions](https://github.com/qesraspi-lab/Pusula-v2.0/actions/runs/45875855541) — commit SHA: `3e4eda72a7ffbbd6b6726b6f131a4c66d6fb66e5`.
- **Checkout kanıtı:** PR HEAD ve beklenen checkout SHA `3e4eda72a7ffbbd6b6726b6f131a4c66d6fb66e5`; gerçek checkout SHA da aynıdır. Workflow event SHA `1af3fe11e5678e5cd1b7a61d153723df170fe93c` olarak ayrıca raporlanmıştır.
- **PowerShell işi:** başarılı. Checkout SHA doğrulandı; dört PowerShell dosyasının sözdizimi doğrulandı; tarih regresyon testleri 7/7, checker güvenlik entegrasyon testleri 3/3 başarılı.
- **Pusula uygulama işi:** başarılı. Vitest 3 dosyada 26/26 testi geçti; `tsc --noEmit` ve Vite üretim derlemesi başarılı (407.53 kB).
- **Bağımlılık audit çıktısı:** CI tarafından o çalıştırmada üretilen bağımlılık ağacı için tüm bağımlılıklar ve üretim bağımlılıkları audit sonuçları ayrı ayrı 0 bulgu gösterdi.
- **AÇ-012 sınırlaması:** Run #35'te workflow önce commit edilmiş `package-lock.json` dosyasını sildi, `npm install --package-lock-only` ile geçici dosya oluşturdu ve sonra `npm ci` çalıştırdı. Artifact içindeki üretilmiş kilit dosyasında hem manifest kök bağımlılığı hem çözümlenen Vitest sürümü `4.1.12` olarak doğrulandı; ancak bu dosya Run #35 sırasında commit edilmiş dosya değildi. Dolayısıyla Run #35, commit edilmiş kilit dosyasının tutarlılığına kanıt değildir. AÇ-012 bu kayıt tarihinde AÇIK durumdadır.
- **AÇ-011:** Önceki uygulama/test raporunda kod düzeyinde ele alındı; bu kayıt bağımsız denetçi onayı yerine geçmez.
- **AÇ-005:** Kullanıcı kararı bekler; kapsamına müdahale edilmedi.
- **PR güvenlik durumu:** PR açık ve taslak; birleştirilmedi. `main` tabanı değiştirilmedi.
- **Onay:** Bu ek kayıt TASLAK'tır. Bağımsız CODEX-AUDITOR denetimi ve kullanıcı onayı olmadan KESİN/ONAYLI kabul edilmez.

## 10. AÇ-012 düzeltme kaydı — CI doğrulandı, bağımsız denetim bekleniyor (2026-11-26)

- **Önceki doğrulama:** Run #35 (`45875855541`) başarılı; 26/26 birim testi, TypeScript, üretim build'i (407.53 kB), PowerShell doğrulamaları ve iki audit raporunda 0 bulgu.
- **Commit edilmiş lockfile:** `39e55edc9a6f037a94b686f2e7b4103a435f17ae` — Run #35 artifact'inden alınan lockfile; `package.json` kök dependencies/devDependencies alanlarıyla eşleşir; Vitest manifest ve çözümleme sürümü `4.1.12`.
- **Workflow düzeltmesi:** `453c4d4ddc410c231b25d527883329e4c944bbd0` — `rm -f package-lock.json` ve `npm install --package-lock-only` kaldırıldı. Kurulum adımı doğrudan `npm ci` ve ardından `git diff --exit-code -- package-lock.json` çalıştırır.
- **Run #38:** [GitHub Actions](https://github.com/qesraspi-lab/Pusula-v2.0/actions/runs/45876989978) — PR HEAD ve gerçek checkout SHA `2303844cb8221b343581fff4991ceef71fff5015` ile eşleşti. `npm ci` başarıyla 111 paket kurdu; ardından `git diff --exit-code -- package-lock.json` başarılı oldu (kilit dosyası değişmedi). 26/26 test geçti; TypeScript ve build başarılı; tam ve production audit sonuçları ayrı ayrı 0 bulgu; PowerShell sözdizimi 4/4, tarih regresyonu 7/7, checker safety 3/3 başarılı.
- **Run #40 (tarihsel):** [GitHub Actions](https://github.com/qesraspi-lab/Pusula-v2.0/actions/runs/45877299868) — PR HEAD/checkout SHA `2807a263cc848c52c7eb9cc3630127b3671938de` ile eşleşti. Doğrudan `npm ci` 111 paket kurdu; `git diff --exit-code -- package-lock.json` başarılı. 26/26 test, TypeScript, üretim build'i, tam ve production audit (0 bulgu), PowerShell 4 dosya sözdizimi, 7/7 tarih regresyonu ve 3/3 checker safety testi başarılı. Bu kayıt yalnızca Run #40'ın kendi HEAD'i için kanıttır; güncel HEAD kanıtı değildir.
- **Run #41 (güncel HEAD):** [GitHub Actions](https://github.com/qesraspi-lab/Pusula-v2.0/actions/runs/45877458048) — `head_sha` ve gerçek checkout doğrulaması `81e4e76157041791507c16cda2ba8cdff3af7f4c` ile eşleşti. `powershell-validation` ve `pusula-app-validation` işleri `completed / success`. PowerShell işi checkout SHA kontrolü, 4 dosya sözdizimi, 7/7 tarih regresyonu ve 3/3 checker safety testlerini başarıyla tamamladı. Pusula işi doğrudan `npm ci`, birim testleri, üretim build'i, audit adımı ve audit rapor artifact yüklemesini başarıyla tamamladı. Audit artifact'i ID `15146355434` olarak yüklendi; SHA-256 `742c0220671de956871424d94db80eb59accf604fa27955243a21a076556e160`. Artifact JSON raporları bu kayıtta bağımsız okunmadığından Run #41 için kesin zafiyet sayısı kaydedilmedi.
- **AÇ-012 bağımsız denetimi:** CODEX-AUDITOR, mevcut HEAD `81e4e76157041791507c16cda2ba8cdff3af7f4c` üzerinde manifest/lockfile uyumunu, Vitest `4.1.12` çözümlemesini, workflow'de doğrudan `npm ci` kullanımını ve lockfile değişmeme kontrolünü DOĞRULANDI olarak değerlendirdi. Run #41'in audit adımının başarısı doğrulandı; kesin audit sayıları bağımsız okunamadığı için 0 bulgu iddiası bu Run #41 kaydına taşınmadı. AÇ-012 teknik düzeltmesi bağımsız denetimden geçti; kullanıcı kabulü bekleniyor.
- **AÇ-013:** CODEX-AUDITOR, önceki v011 kaydında Run #40 HEAD'inin güncel HEAD gibi sunulmasını EKSİK olarak tespit etti. Bu güncellemede kısa kapsül Run #41 ve Run #40 kanıt ayrımını koruyacak biçimde düzeltildi. CODEX-AUDITOR'un `bb98eb117d00eb26a46cc3526dfb5225f984f302` HEAD'i üzerindeki son kontrolü, Run #45'in yeni dokümantasyon HEAD'i için başarılı olduğunu doğruladı; ancak Run #45'in DURUM.md'ye kaydedilmesini EKSİK buldu (ŞARTLI GEÇTİ).
- **Güncel kayıt commit'i:** Bu bölümdeki ardışık kayıt commit'leri yalnızca `Pusula v2.0/DURUM.md` dosyasını günceller. Run #50 ([GitHub Actions](https://github.com/qesraspi-lab/Pusula-v2.0/actions/runs/46006816316)) `completed / success`; artifact metadata `head_sha`, beklenen checkout SHA ve iki işin gerçek checkout SHA'sı `fa6eb758d17f9eeb8f77d3c36ed3ddc6ee2054f9` ile eşleşir. `powershell-validation` ve `pusula-app-validation` işleri başarılıdır. Dört PowerShell dosyasının sözdizimi 4/4, tarih regresyonu 7/7, checker safety 3/3, birim testleri 26/26; `tsc --noEmit`, `npm ci` ve Vite üretim build'i (407.53 kB) başarılıdır. Tam bağımlılık ve production audit loglarında `info=0`, `low=0`, `moderate=0`, `high=0`, `critical=0`, `total=0` doğrulandı. Audit artifact'i ID `15200583485`, SHA-256 `597b6729ef19c06c92fa5a153edd6b297b0ad8733dc506ec1ec763634b9aad41`. Node.js `DEP0169` deprecation uyarısı loglarda yer alır; iş sonuçları başarılıdır. Run #49 ([GitHub Actions](https://github.com/qesraspi-lab/Pusula-v2.0/actions/runs/45996716934)) yalnızca önceki dokümantasyon HEAD'i `4d774f024a39a2760e614c9191198532da678fdd` için geçerlidir; `powershell-validation` ve `pusula-app-validation` işleri başarılıdır. Dört PowerShell dosyasının sözdizimi, tarih regresyonu 7/7, checker safety 3/3, birim testleri 26/26 ve TypeScript/üretim build'i başarılıdır (Vite çıktısı 407.53 kB). Tam bağımlılık ve production audit JSON raporlarının her ikisinde `info=0`, `low=0`, `moderate=0`, `high=0`, `critical=0`, `total=0` doğrulandı. Audit artifact'i ID `15195404414`, SHA-256 `af1c6de6186d7d534eca7a16242257ed0e71b17239563af0df8c3798591547a2` olarak yüklendi. Run #46 ([GitHub Actions](https://github.com/qesraspi-lab/Pusula-v2.0/actions/runs/45994046863)) yalnızca önceki dokümantasyon HEAD'i `143230d7bcf1567df79f297bcfcc7d7a82587cf6`; Run #45 ([GitHub Actions](https://github.com/qesraspi-lab/Pusula-v2.0/actions/runs/45882695726)) yalnızca `bb98eb117d00eb26a46cc3526dfb5225f984f302`; Run #41 önceki kod HEAD'i `81e4e761...`; Run #40 ise yalnızca kendi tarihsel HEAD'i `2807a263...` için kanıt olarak korunur.
- **Run #51 — güncel dokümantasyon HEAD'i:** [GitHub Actions](https://github.com/qesraspi-lab/Pusula-v2.0/actions/runs/46010392730) `completed / success`; artifact metadata `head_sha` ve iki işin gerçek checkout SHA'sı `874a38d2388623d0c39959dd3636f2573f0614f7` ile eşleşir. `powershell-validation` ve `pusula-app-validation` işleri başarılıdır. Dört PowerShell dosyasının sözdizimi 4/4, tarih regresyonu 7/7, checker safety 3/3, birim testleri 26/26; `tsc --noEmit`, `npm ci`, lockfile değişmeme kontrolü ve Vite üretim build'i (407.53 kB) başarılıdır. Tam bağımlılık ve production audit loglarında ayrı ayrı `info=0`, `low=0`, `moderate=0`, `high=0`, `critical=0`, `total=0` doğrulandı. Audit artifact'i ID `15204396101`, SHA-256 `8a6ef6d139f4008cece95ca35fab0d90c406b6f3064c57ec6251da401769b642`.
- **Run #50 — önceki dokümantasyon HEAD'i:** [GitHub Actions](https://github.com/qesraspi-lab/Pusula-v2.0/actions/runs/46006816316) yalnızca `fa6eb758d17f9eeb8f77d3c36ed3ddc6ee2054f9` HEAD'inin CI kanıtıdır; `4d774f024a39a2760e614c9191198532da678fdd` için geçerli değildir. Run #49 bu önceki HEAD'in kanıtıdır.
- **Kalan doğrulama:** AÇ-012 teknik düzeltmesi ve bağımsız denetimi doğrulandı. Run #51, `874a38d2388623d0c39959dd3636f2573f0614f7` HEAD'inin CI kanıtıdır. Bu kayıt güncellemesinin oluşturacağı yeni HEAD için ayrı bir Actions çalıştırması oluşursa ayrıca kaydedilmelidir. AÇ-013, CODEX-AUDITOR bağımsız son kontrolü ve kullanıcı değerlendirmesi bekliyor.
- **Yetki/sınır:** PR #1 açık ve taslak; main değişmedi; merge yapılmadı; AÇ-005'e müdahale edilmedi.
