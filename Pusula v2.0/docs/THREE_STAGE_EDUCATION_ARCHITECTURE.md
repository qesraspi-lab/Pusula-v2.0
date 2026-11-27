# Pusula Eğitim Kademeleri — Ayrı Çalışma Mimarisi

**Durum:** Tasarım kararı / uygulama öncesi mimari temel  
**Kapsam:** İlkokul (1–4), Ortaokul (5–8), Lise (9–12)  
**Onay:** Kullanıcı kararıyla tasarım yönü kabul edildi; bu belge henüz uygulama veya müfredat doğrulaması onayı değildir.

## 1. Temel ürün kararı

İlkokul, ortaokul ve lise aynı iş akışının farklı seçenekleri değildir. Pusula içinde ortak kimlik, depolama, dışa aktarma ve temel arayüz altyapısını kullanabilen; fakat kendi öğretmen modeli, ders kataloğu, kazanım kapsamı ve çalışma ekranı bulunan üç ayrı eğitim modülüdür.

Kademe seçimi yalnızca bir filtreyi değiştirmez. İlgili modülün çalışma bağlamını açar. Bir modülün varsayılanları, dersleri veya kazanım kayıtları diğer modülün verisini değiştiremez.

## 2. Modül sınırları

### 2.1 İlkokul — sınıf öğretmeni modeli

- Temel çalışma birimi öğretmenin sorumlu olduğu sınıftır.
- Öğretmen tek bir branşa kilitlenmez; kendi sınıfının derslerini yönetir.
- Ders kataloğu sınıf düzeyine ve öğretim yılına göre belirlenir.
- Bir dersin her sınıfta bulunduğu varsayılmaz. Dersin ilgili sınıfta bulunup bulunmadığı katalog verisinden belirlenir.
- 1, 2, 3 ve 4. sınıflar ayrı katalog kapsamlarıdır.
- Kazanım ve ders planı kayıtları sınıfın ilgili dersine aittir.

### 2.2 Ortaokul — branş öğretmeni modeli

- Öğretmenin uzmanlığı bir branştır.
- Öğretmen 5, 6, 7 ve/veya 8. sınıflarda görev alabilir.
- Her sınıf düzeyinin branş kataloğu ve kazanımları ayrıdır.
- Aynı sınıf ve branştaki paralel şubeler (ör. 5/A, 5/B, 5/C) aynı kazanım kataloğunu kullanır.
- Kazanımın şubede işlenme/ilerleme kaydı şube bazında bağımsızdır.
- Bir şubeye ait ilerleme başka şubenin ilerlemesini değiştiremez.

### 2.3 Lise — branş + sınıf + program modeli

- Öğretmenin uzmanlığı branştır; görev aldığı sınıf düzeyleri 9–12 aralığındadır.
- Ders ve kazanım kataloğu en az öğretim yılı, okul türü/program, sınıf düzeyi ve branş bağlamıyla belirlenir.
- Anadolu lisesi, fen lisesi ve diğer lise türleri tek bir ortak katalog varsayımına zorlanmaz.
- Okul türü tek başına yeterli değilse program/alan/dal veya yürürlükteki öğretim programı sürümü ayrıca tanımlanır.
- Aynı okul türü ve program kapsamındaki aynı sınıf/branşın paralel şubeleri ortak kazanım kataloğunu kullanır; ilerleme şube bazında ayrıdır.
- Seçmeli dersler, zorunlu derslerden ayrı ders türü/atama bilgisiyle temsil edilir; seçmeli dersin her öğrencide veya şubede bulunduğu varsayılmaz.

## 3. Katalog kimliği ve veri sahipliği

Kazanım kataloğu ile öğretmenin şube ilerlemesi birbirinden ayrılır.

### Katalog kimliği

- schoolYear
- educationLevel (ilkokul | ortaokul | lise)
- gradeLevel (1–12)
- subjectId
- curriculumId veya programId (özellikle lise için)
- schoolTypeId (lise bağlamında gerektiğinde)
- catalogVersion

Katalogdaki ders ve kazanımların kaynağı, yürürlük tarihi ve sürümü saklanır. Katalog verisi doğrulanmadan örnek veya tahmini ders listeleri resmi MEB müfredatı gibi sunulmaz.

### Öğretmen görevlendirmesi

- İlkokul: öğretmen + sınıf/grup + öğretim yılı.
- Ortaokul: öğretmen + branş + sınıf düzeyi + şube + öğretim yılı.
- Lise: öğretmen + branş + okul/program bağlamı + sınıf düzeyi + şube + öğretim yılı.

### İlerleme kaydı

İlerleme anahtarı katalog kimliğine ek olarak şube/grup kimliğini içerir. Böylece katalog ortak kalır, uygulama durumu ayrı tutulur.

**Değişmez kural:** Kazanım kataloğu = ortak içerik; şube ilerlemesi = şubeye özel kayıt.

## 4. Kullanıcı akışları

### İlkokul

1. İlkokul modülünü aç.
2. Sınıf düzeyini ve sorumlu sınıfı seç.
3. Yalnızca o sınıf düzeyinde tanımlı dersleri göster.
4. Ders seçildiğinde o dersin sınıfa ve öğretim yılına ait kazanımlarını aç.
5. Planlama ve ilerlemeyi sınıf bağlamında kaydet.

### Ortaokul

1. Ortaokul modülünü aç.
2. Branşı seç veya kayıtlı öğretmen profilinden getir.
3. Sınıf düzeyini seç.
4. O sınıf/branş için atanmış şubeleri göster.
5. Ortak kazanım havuzunu aç.
6. Şube seçimiyle yalnızca o şubenin ilerleme durumunu göster.

### Lise

1. Lise modülünü aç.
2. Okul türü ve geçerli öğretim programı bağlamını belirle.
3. Branşı seç veya öğretmen profilinden getir.
4. Sınıf düzeyini seç.
5. O program/sınıf/branş için atanmış şubeleri göster.
6. Ortak kazanım havuzunu aç; ilerlemeyi şube bazında tut.

## 5. Ergonomi ilkeleri

- Öğretmen aynı bilgiyi farklı ekranlarda tekrar tekrar seçmek zorunda kalmamalı.
- Kullanıcı yalnızca kendi modülünün ilgili seçeneklerini görmeli.
- İmkânsız kombinasyonlar (ör. ilkokulda branş öğretmeni seçimi veya ortaokul kataloğunda lise dersi) arayüzde hiç sunulmamalı.
- Boş ekran yerine sebebi ve bir sonraki eylemi açıklayan durum gösterilmeli.
- Haftalık ders programı kazanım çalışma alanının ön koşulu olmamalı; program, atanmış sınıf/şube ve derslerle ilişkilendirilen ayrı bir planlama aracı olmalı.
- Katalog verisi yoksa sistem başka kademeden ders kopyalamamalı; eksik katalog durumunu açıkça belirtmeli.
- Kademe değişikliği başka kademenin kayıtlarını silmemeli, taşımamalı veya üzerine yazmamalı.

## 6. Mevcut uygulamadan geçiş

Mevcut PusulaStateV3 tek durum nesnesi ve kademe/mode alanlarıyla üç kademeyi aynı akışta yönetiyor. Bu yapıdan tek seferde büyük ve riskli bir veri dönüşümü yapılmamalıdır.

Önerilen geçiş sırası:

1. Mevcut veriyi ve kullanıcı akışlarını envanterle; hiçbir kayıt silme.
2. Üç modülün alanlarını ve katalog kimliklerini tip düzeyinde ayır.
3. Eski kayıtlar için geriye uyumlu okuma/adaptör katmanı ekle.
4. İlkokul katalog kapsamını sınıf ve öğretim yılına göre doğrula.
5. Ortaokul ortak katalog + şube bazlı ilerleme modelini uygula.
6. Lise okul türü/program kapsamını uygula.
7. Her aşamada mevcut dışa aktarma, çevrimdışı kullanım, yedekleme ve içe aktarma davranışlarını regresyon testleriyle koru.
8. Eski veri yalnızca doğrulanmış geçişten ve kullanıcı onayından sonra yeni modele taşınır.

## 7. Doğrulama gereksinimleri

Uygulamaya geçmeden önce en az şu senaryolar test edilmelidir:

- İlkokul 1. sınıfta 1. sınıf kataloğunda olmayan ders gösterilmez.
- İlkokul 2, 3 ve 4. sınıf katalogları birbirine karışmaz.
- İlkokulda öğretmen/şube çalışma akışı branş öğretmeni akışına dönüşmez.
- Ortaokul 5/A ve 5/B aynı kazanım listesini görür.
- 5/A ilerleme kaydı 5/B'yi değiştirmez.
- Ortaokul 5. sınıf kazanımları 6–8. sınıflarda görünmez.
- Lise aynı sınıf ve branş için farklı okul türü/program kataloglarını birbirine karıştırmaz.
- Lise paralel şubeler ortak kazanım kataloğunu kullanır; ilerlemeleri bağımsızdır.
- Kademe, okul türü veya öğretim yılı değişince eski kayıtlar silinmez.
- Program/şube tanımlanmamış olsa da öğretmen ilgili katalog yapısını görebilir; eksik atama açıklanır.
- Çevrimdışı kullanım ve mevcut veri içe/dışa aktarma işlevleri korunur.

## 8. Açık doğrulama noktaları

- Derslerin sınıf düzeylerine göre kesin listesi, ilgili öğretim yılına ait resmi MEB çizelgeleriyle doğrulanmalıdır.
- Lise okul türü/program kapsamları ve geçiş/uygulama yılları resmi kaynaklarla doğrulanmalıdır.
- Seçmeli derslerin katalogda bulunması ile belirli bir şubeye atanmış olması ayrı kavramlar olarak kalmalıdır.
- Bu belge mimari tasarım kararıdır; tek başına müfredat doğrulaması, QA onayı veya birleştirme izni değildir.
