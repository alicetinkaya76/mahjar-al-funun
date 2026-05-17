# Mahjar al-Funūn — Grand Plan
*مَهجَرُ الفُنون · "The Journey of the Arts"*

## Proje kimliği

Mahjar al-Funūn, Diriyah Islamic Arts Biennale için **bilingual (EN/AR)**
interactive bilgi-grafı/rehber prototipidir. Riḥlat al-Kalimāt'ın
(Arapça-kökenli Avrupa sözcükleri etimoloji projesi — trilingual TR/EN/AR)
kardeşi ve mimari forku, ama **TR YOKTUR**.

Bu dil seçimi bilinçli:
- Bienal Saudi Arabia merkezli; Arapça anadil hedef kitle
- Uluslararası ziyaretçi İngilizce'de buluşur
- Türkçe bu coğrafyada hedef-kitle değil; Riḥlat'ta vardı çünkü o
  proje Türk-kullanıcı odaklı doğmuştu
- 2-dil bakımı 3-dilden %33 daha hafif: scholarly yoğunluğa kapasite kalır

Riḥlat sözcüklerin yolculuğunu izlerken — bir kelimenin Bağdat eczanesinden
Latin manastırına nasıl geçtiğini — Mahjar nesnelerin yolculuğunu izler:
bir İznik tabağının atölyeden saraya, saraydan koleksiyona, koleksiyondan
modern bienalin pavyonuna nasıl ulaştığını.

**Production URL (planlanan):**
https://alicetinkaya76.github.io/mahjar-al-funun/

## Vizyon

İslam sanatları bienallerinin (Diriyah ekosistemi başta) sergiledikleri
nesneleri **scholarly-grade** bir yapıda kayıt altına almak. Her nesnenin:

1. **5 katmanlı provenance** kronolojisi (bugünkü sergi → modern koleksiyon
   → tarihi sahiplik → yapım dönemi → malzeme kökeni)
2. **Bilingual** (EN/AR) tam-paragraf açıklamaları
3. **Kanonik kaynak referansları** (müze katalogları, scholarly literature)
4. **Cross-link grafı** (aynı sanatçı / aynı dönem / aynı malzeme / aynı
   patronage)
5. **Atlas üzerinde coğrafi konumu** (yapım yeri + güncel sergi yeri)

## Dil disiplini (EN/AR ZORUNLU)

Tüm content field'ları **iki dilde**:
```yaml
title:
  en: "..."
  ar: "..."  # full vocalization (harakat) zorunlu
```

Riḥlat'tan farklılaşan tek alan: i18n. TR locale tamamen sökülmüş,
fallback chain `ar → en` (Arapça yoksa İngilizce). RTL handling
sadece AR için.

Routing terminoloji **Arapça-transliteration merkezli** (Riḥlat
Türkçe-merkezli idi):
- /en/objects/X veya /ar/athar/X (آثار)
- /en/artists/X veya /ar/fannan/X (فنّان)
- /en/sections/X veya /ar/qism/X (قسم)
- /en/venues/X veya /ar/makan/X (مكان)
- /en/flows/X veya /ar/wasil/X (واسط)

## Pragmatik aşamalama

### Aşama 1 — MVP Prototype (şimdi yapılacak)
**Hedef:** 5 nesne + 3 sanatçı + 2 sergi bölümü ile çalışan prototip
**Kaynak:** Sadece **kamuya açık bilgi** (resmi sergi katalogu metinleri,
basın bültenleri, sanatçı websiteleri, Wikipedia, scholarly literature)
**Yasal statü:** Fair-use, akademik/eğitim amaçlı
**Görseller:** YER TUTUCU — çıplak SVG icon veya boş frame; resim YOK
**Süre:** 2-4 hafta
**Çıktı:** Çalışan public website + GitHub repo

### Aşama 2 — Outreach
**Hedef:** Misk Art Institute / Diriyah Biennale Vakfı ile temas
**Yöntem:** MVP'yi göstererek "resmi rehber olarak geliştirme" teklifi
**Talep:** Yüksek-çözünürlüklü görseller için lisans, küratör erişimi,
resmi bağlantı, opsiyonel finansman

### Aşama 3 — Genişleme (Aşama 2 başarılı olursa)
- Tüm güncel bienal nesneleri (~150)
- Önceki bienaller arşivi
- Mobile-first responsive iyileştirme
- Ziyaretçi modu: bienal yerinden geofence ile aktif

### Aşama 4 (long-term) — Genel İslam Sanatları Bilgi Grafı
Diriyah'ı çekirdek alıp British Museum, Met, Louvre Lens, Aga Khan,
Türk-İslam Eserleri Müzesi vb. koleksiyonlardan nesneler ekleyerek
genişletme.

## Mimari miras (Riḥlat'tan ne aldık, ne attık)

### Aynen taşınanlar
- Vite + React 18 + TypeScript + MDX stack
- 5-stratum şablonu (nesne için: provenance katmanları)
- Atlas (interactive Leaflet map)
- Cross-link sistemi
- MDX frontmatter content authoring
- GitHub Pages deploy workflow
- Scholarly sources convention

### TR'siz yeniden yazılan
- i18n: trilingual → bilingual
- pickLang fallback chain: tr→en→ar → ar→en
- Locale switcher UI: 3 buton → 2
- Sitemap: 240 URL → 160 URL
- Route prefix: 3 lang code (tr, en, ar) → 2 (en, ar)
- Routing terminolojisi: TR-merkezli → AR-transliteration-merkezli

### Yeniden tasarlanan (Riḥlat → Mahjar)
| Riḥlat | Mahjar |
|---|---|
| Word | Object/Artwork |
| Person | Artist (modern + historical) |
| Book | Catalogue (opsiyonel) |
| Theme | Section/Exhibition |
| Journey | Flow (medium taksonomisi) |
| Atlas place | Venue (pavilion + origin geography) |
| Stratum (etimoloji) | Provenance (nesne tarihçesi) |

## Schema invariants (Mahjar EN/AR-strict)

Tüm trilingual `{tr,en,ar}` object'leri bilingual `{en,ar}` yapılmalı.
Yeni Zod schema'lar src/content/schema.ts'te tanımlanır ve
scripts/validate-corpus.mjs'e import edilerek STRICT validate edilir.

### Object/Artwork
```yaml
slug, type: object, tier: showcase|catalogue
title, category: { en, ar }
artistSlug: string | null
attributedTo: { en, ar } | null
medium, dimensions, dating: { en, ar } (dimensions opsiyonel)
originVenue (atlas slug)
currentLocation: { en, ar }
biennialSection (cross-link)
provenance: 5 strata
  - id: "1" In the Biennale / في البِيِنالة (current display)
  - id: "2" Modern collection (20-21. yy)
  - id: "3" Historical ownership
  - id: "4" Date of creation
  - id: "5" The Material / المادّةُ (origin of material/technique)
  Her stratum: period, place, title, headline, body × EN/AR
sources: 3 × EN/AR
relatedObjects: [cross-link]
```

### Artist
- historical: boolean (modern mi yoksa tarihi figür)
- title, biography: { en, ar }
- lifespan: string
- birthplace, activeIn, workMediums: { en, ar }
- roleBadges: { en (array), ar (array) }
- strata: 5 × EN/AR
- worksDisplayed: [cross-link]
- circle: { direction: 'none'|'forward'|'backward', label: {en,ar},
  members: array of { name: {en,ar}, arabicName, years, note: {en,ar} } }
  ⚠️ Zod schema STRICT enforcement:
  direction != 'none' ⇒ members.length >= 1
- sources: 3 × EN/AR

### Section
- title, curator, curatorialStatement, narrative: { en, ar }
- objects, artists, venueAnchors: cross-links
- sources

### Venue (atlas)
```typescript
{
  slug, coords, type: 'pavilion' | 'origin',
  name: { en, ar },
  description: { en, ar },
  architecturalNote?: { en, ar }
}
```

### Flow (medium taxonomy)
manuscript, ceramic, textile, calligraphy, metalwork, jewelry,
contemporary-mixed, architecture — her flow: title, narrative × EN/AR.

## Stil sabitleri

### Stratum başlıkları (5)
- "1" — "In the Biennale / في البِيِنالة" (current display)
- "2" — "Modern Collection / المَجموعةُ الحَديثة" (20-21. yy hareketi)
- "3" — "Historical Ownership / المِلكيّةُ التَّاريخيّة" (tarihi
  patronage zinciri)
- "4" — "Date of Creation / زَمَنُ الإنشاء" (atölye ve dönem)
- "5" — "The Material · X / المادّةُ · X" (malzeme/teknik kökeni)

### Yazım disiplini
- Arapça **tam harakat ile** (vocalized) — sergi-rehberi kalite çıtası
- İngilizce müze-katalog standardında scholarly nesir
- Inline emphasis: *italic* transliterasyonlar (Arapça/Farsça/Türkçe
  terimler), **bold** sparingly
- Cross-language referanslar: italic ile (e.g., *kāshī*, *çini*, *qāshānī*)

### Sources canon (Mahjar-spesifik scholarly referanslar)
Riḥlat'taki Corriente/Watson/OED hattı yerine, Mahjar **müze-katalog +
İslam sanatları akademik** literatürü kullanır:

- **Genel İslam sanatları:** Oleg Grabar, *The Formation of Islamic
  Art*; Sheila S. Blair & Jonathan M. Bloom, *The Art and Architecture
  of Islam 1250–1800*
- **Manuscript & illumination:** David J. Roxburgh, *The Persian Album*;
  Marianna Shreve Simpson
- **Mimari:** Robert Hillenbrand, *Islamic Architecture*
- **Ottoman:** Gülru Necipoğlu, *The Topkapı Scroll*, *The Age of
  Sinan*; Esin Atıl, *Süleyman the Magnificent*
- **Seramik:** Géza Fehérvári, *Ceramics of the Islamic World*;
  Oliver Watson, *Persian Lustre Ware*, *Ceramics from Islamic Lands*
- **Tekstil:** Carol Bier, *Woven from the Soul, Spun from the Heart*;
  Walter B. Denny
- **Hat:** Sheila S. Blair, *Islamic Calligraphy*
- **Müze yayınları:** Met (Maryam Ekhtiar et al.), V&A, British Museum,
  Aga Khan Museum, Sabancı, TIEM, Topkapı Sarayı
- **Bienal:** Diriyah Biennale Foundation publications, sergi kataloğu

Her stratum'un body'sinde en az 1 scholarly referans inline gözükmeli
(parantez içinde, yazar+yıl formatı). Müze-katalog disiplini, Riḥlat
yoğunluğunda olmasına gerek yok.

## Fair-use protokolü (Aşama 1)

- Sergi katalogu açıklamaları: kısa quotation (<30 kelime) + parafraz
- Görsel: KULLANILMIYOR — boş frame + caption; placeholder SVG ikonlar
- Sanatçı röportajları: kısa alıntı + kaynak gösterimi
- Resmi bienal materyali: linkle yönlendirme, embedlama yok
- Wikipedia metinleri: CC-BY-SA uyumlu kullanım, attribution

## Pilot içerik adayları

BIENNALE_REFERENCE.md'den **5 çeşitli nesne** seçilecek:

1. **Illuminated manuscript** veya bilim treatise sayfası
2. **Ceramic** (Iznik, Persian luster ware, Kashan)
3. **Textile** (Ottoman silk, Persian carpet)
4. **Contemporary artwork** (modern Arap/Müslüman sanatçı, bienalin
   contemporary bölümünden)
5. **Metalwork** veya **calligraphy** levhası

Claude bu seçimi BIENNALE_REFERENCE'a dayanarak yapacak, kullanıcı
onaylayacak.

## Başarı kriterleri (MVP)

- [ ] Validator 0 ihlal (Zod-strict, scriptte runtime schema)
- [ ] Build başarılı (TypeScript compile + Vite bundle)
- [ ] 5 nesne × 5 stratum × 2 dil = 50 metin bloğu doldurulmuş
- [ ] 3 sanatçı sayfası tam
- [ ] 2 section curatorial statement ile
- [ ] Atlas en az 4 venue + 6 origin gösteriyor
- [ ] Production URL canlı
- [ ] Tüm sayfalar incognito Chrome'da temiz açılıyor (EN ve AR)
- [ ] Locale switcher 2 buton (EN/AR), TR yok
- [ ] RTL Arapça düzgün render
- [ ] Hiçbir copyrighted görsel kullanılmamış
- [ ] Kaynaklar net listelenmiş

## Session 8'in açtığı altyapı borçları (Mahjar'da BAŞTAN çözülecek)

1. **Zod schema validator** — Mahjar'da BAŞTAN ZOD-STRICT.
   scripts/validate-corpus.mjs Zod import edip MDX frontmatter'larını
   schema'ya karşı validate eder. Bu Riḥlat'ta sonradan eklenen
   altyapı borcu, Mahjar'da Faz 2'de doğal olarak entegre edilir.

2. **ArtistCircle UI esnekliği** — direction='none'+empty members
   gracefully handle edilmeli; Zod schema seviyesinde de uygulanmalı.

3. **SITE_ORIGIN env var** — CI workflow'da production origin doğru
   olsun: `SITE_ORIGIN=https://alicetinkaya76.github.io/mahjar-al-funun/`

4. **Lokal BASE_PATH build script'i** — package.json'da `build:prod`:
   `"BASE_PATH=/mahjar-al-funun/ npm run build"` ile production-eşdeğer
   lokal build mümkün olsun. Riḥlat'ta hash mismatch confusion yaşadık.

5. **Node 24 upgrade** — workflow YAML'ında actions/checkout vs.
   Node 24 destekleyen versiyonlarda olsun.

## Outreach taslağı (Aşama 2)

Konu: "Mahjar al-Funūn — Bilingual Interactive Guide Proposal for Diriyah
Islamic Arts Biennale"

İçerik:
- MVP URL gönder
- Riḥlat al-Kalimāt'ı kardeş proje olarak göster
- Önerilen işbirliği: resmi rehber statüsü, görsel lisansları,
  küratör doğrulaması
- Karşılığında: ücretsiz hosting, scholar-grade content authoring,
  bilingual EN/AR ulaşım, Diriyah marka altında veya bağımsız

İletişim kanalı: biennale.org.sa contact form veya Misk Art Institute
LinkedIn outreach.
