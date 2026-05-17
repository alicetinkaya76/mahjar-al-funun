import type { Venue } from '@/types/entities';

/**
 * Mahjar atlas — Venue records (pavilions + origin places).
 *
 * Phase 3 atlas refactor. The atlas carries two kinds of places:
 *
 *   PAVILIONS — venues where Islamic Arts Biennale 2025 was on display.
 *               In the real topology this is a single 100,000 m²
 *               site at the Western Hajj Terminal of King Abdulaziz
 *               International Airport in Jeddah, plus a separate
 *               AlMusalla pavilion built on the same grounds. The seven
 *               curatorial *sections* (AlBidayah, AlMadar, AlMuqtani,
 *               AlMidhallah, AlMukarramah, AlMunawwarah, AlMusalla) are
 *               Section entities, not Venue entities — they live as
 *               curatorial constructs and anchor to these venues via
 *               Section.venueAnchors[].
 *
 *   ORIGINS — historical places of making, from which the objects on
 *             display trace their material lineage. Twelve are inherited
 *             from the Mahjar GRAND_PLAN list common with Riḥlat
 *             (Baghdad, Cordoba, Damascus, Isfahan, Herat, Tabriz,
 *             Istanbul, Cairo, Mecca, Medina, Samarkand, Bukhara),
 *             plus seven Mahjar-specific additions (Iznik, Kashan,
 *             Sanaa, Fes, Delhi, Bursa, Konya).
 *
 * Coordinates are WGS84 ([latitude, longitude]) — Leaflet LatLng
 * convention. Reasonable city-centre or historic-quarter precision;
 * the atlas does not pretend to pinpoint individual workshops.
 *
 * Arabic strings are fully vocalized (with harakāt) — Mahjar's
 * scholarly-prototype discipline (Plan §"Yazım disiplini"). English
 * descriptions follow museum-catalogue tone: dense, factual, with
 * occasional inline italic transliteration of Arabic terms.
 *
 * To extend the atlas (Phase 7+): add a new venue here, no other
 * place in the codebase needs to change — Section.venueAnchors[] and
 * ObjectEntity.originVenue resolve dynamically via slug.
 */
export const ATLAS_PLACES: Venue[] = [
  // ───────────────────────────────────────────────────────────────────
  // PAVILIONS — Jeddah, Saudi Arabia
  // ───────────────────────────────────────────────────────────────────
  {
    slug: 'western-hajj-terminal',
    coords: [21.6695, 39.1525],
    type: 'pavilion',
    name: {
      en: 'Western Hajj Terminal',
      ar: 'صالَةُ الحَجِّ الغَربيّة',
    },
    description: {
      en: 'Host venue of the 2nd Islamic Arts Biennale (25 January – 25 May 2025); 100,000 m² of indoor galleries and outdoor canopy space at King Abdulaziz International Airport, Jeddah. The five indoor galleries house six of the seven curatorial sections — AlBidayah, AlMadar, AlMuqtani, AlMukarramah, AlMunawwarah, and the indoor portions of AlMidhallah — while the outdoor canopy quadrant accommodates the remaining outdoor commissions of AlMidhallah.',
      ar: 'المَكانُ المُضيفُ لِلنُّسخةِ الثَّانيةِ مِن بِيِنالَةِ الفُنونِ الإسلامِيّةِ (٢٥ يَنايِر – ٢٥ مايو ٢٠٢٥)؛ مِئةُ أَلفِ مِترٍ مُرَبَّعٍ مِنَ القاعاتِ الدّاخِليّةِ وَالفَضاءِ الخارِجيِّ تَحتَ المِظَلّةِ في مَطارِ المَلِكِ عَبدِ العَزيزِ الدَّوليِّ بِجُدّة. تَحتَضِنُ القاعاتُ الدّاخِليّةُ الخَمسُ سِتّةً مِنَ الأَقسامِ القَيِّميّةِ السَّبعةِ — البِدايةَ والمَدارَ والمُقتَنى والمُكَرَّمةَ والمُنَوَّرةَ وَالأَجزاءَ الدّاخِليّةَ مِنَ المِظَلّةِ — بَينَما يَستَوعِبُ الفِناءُ الخارِجيُّ تَحتَ المِظَلّةِ بَقيّةَ الأَعمالِ المُكَلَّفةِ في قِسمِ المِظَلّة.',
    },
    architecturalNote: {
      en: 'Designed by Skidmore, Owings & Merrill; opened 1981; awarded the Aga Khan Award for Architecture in 1983 for its tensile-fabric canopy structure — 210 fibreglass cones span 105 acres without internal supports. The 2025 scenography was developed by OMA, with display cases by Goppion (Milan) and exhibition design by Colin Morris Associates.',
      ar: 'صَمَّمَتها شَرِكةُ سكيدمور أوينغز وميريل؛ افتُتِحَت في ١٩٨١؛ نالَت جائِزةَ الآغا خان لِلعِمارةِ سَنةَ ١٩٨٣ لِبُنيَتِها الخَيميّةِ المَشدودة — مِئَتانِ وَعَشَرةُ مَخروطٍ مِن أَليافِ الزُّجاجِ تَمتَدُّ على مِئةٍ وَخَمسةِ فَدّاناتٍ بِلا دَعاماتٍ داخِليّة. وَضَعَت السينوغرافيا لِعَرضِ ٢٠٢٥ شَرِكةُ OMA، مَع واجِهاتِ العَرضِ مِن غوبيون (ميلانو) وَتَصميمِ المَعرِضِ بِواسِطةِ كولين موريس أسوشييتس.',
    },
  },
  {
    slug: 'almusalla-pavilion',
    coords: [21.6699, 39.1531],
    type: 'pavilion',
    name: {
      en: 'AlMusalla Pavilion',
      ar: 'جَناحُ المُصَلّى',
    },
    description: {
      en: 'A 300 m² prayer-space pavilion built for the 2025 Biennale, separate from the main Hajj Terminal indoor galleries. Won the inaugural AlMusalla Prize (2024). Inspired by *AlBalad* — the historic district of Jeddah — and by the connection between weaving and spiritual gathering. The structure is modular and was disassembled after the Biennale; in late 2025 it was reinstalled at the inaugural Bukhara Biennial.',
      ar: 'جَناحٌ بِمَساحةِ ثَلاثِمِئةِ مِترٍ مُرَبَّعٍ لِلصَّلاةِ، شُيِّدَ لِأَجلِ بِيِنالةِ ٢٠٢٥، مُنفَصِلٌ عَنِ القاعاتِ الدّاخِليّةِ الرَّئيسةِ في صالَةِ الحَجّ. فازَ بِجائِزةِ المُصَلّى الأولى (٢٠٢٤). مُستَوحًى مِن *البَلَدِ* — الحَيِّ التَّاريخيِّ في جُدّة — وَمِنَ الصِّلةِ بَينَ النَّسجِ وَالتَّجَمُّعِ الرّوحيّ. البِنيَةُ نَمَطيّةٌ، فُكِّكَت بَعدَ البِيِنالة؛ وَفي أَواخِرِ ٢٠٢٥ أُعيدَ تَركيبُها في بِيِنالةِ بُخارى الأولى.',
    },
    architecturalNote: {
      en: 'Designed by EAST Architecture Studio (Beirut/UAE) with engineers AKT II (UK) and artist Rayyane Tabet. Built almost entirely from date-palm waste — fronds for column-and-beam elements, palm fibre for the woven outer textile (200 km of vegetal-dyed thread). A carbon-negative structure organised around a central courtyard, recalling the courtyard typology of vernacular Hijazi houses and the *suq* mosques of AlBalad.',
      ar: 'صَمَّمَهُ استوديو إيست العِمارة (بيروت/الإمارات) مَع مُهَندِسي AKT II (المَملَكةِ المُتَّحِدة) وَالفَنّانِ رَيّان تابِت. شُيِّدَ بِشَكلٍ شَبهِ كامِلٍ مِن مُخَلَّفاتِ نَخلِ التَّمر — السَّعَفُ لِأَعمِدةِ وَعَوارِضِ السَّقفِ، وَأَليافُ النَّخلِ لِلنَّسيجِ الخارِجيِّ المَنسوجِ (مِئَتا كيلومِترٍ مِن خُيوطٍ مَصبوغةٍ نَباتيًّا). بُنيَةٌ سالِبةُ الكَربونِ تَدورُ حَولَ فِناءٍ مَركَزيٍّ، يَستَدعي طِرازَ الفِناءِ في بُيوتِ الحِجازِ الشَّعبيّةِ وَجَوامِعِ سوقِ البَلَد.',
    },
  },

  // ───────────────────────────────────────────────────────────────────
  // ORIGINS — historical places of making, alphabetical by slug
  // ───────────────────────────────────────────────────────────────────
  {
    slug: 'baghdad',
    coords: [33.3152, 44.3661],
    type: 'origin',
    name: { en: 'Baghdad', ar: 'بَغداد' },
    description: {
      en: 'Abbasid capital from 762 CE; ninth- and tenth-century centre of *bayt al-ḥikma* translation and the formative milieu of Islamic algebra, astronomy, optics, and medicine. The Ottoman conquest of 1534 redirected courtly production northward; Baghdad nonetheless remained a transmission node for manuscripts and metalwork throughout the late-medieval and early-modern periods.',
      ar: 'العاصِمةُ العَبّاسيّةُ مُنذُ ٧٦٢م؛ مَركَزُ التَّرجَمةِ في *بَيتِ الحِكمةِ* في القَرنَينِ التَّاسِعِ والعاشِرِ والمَهدُ التَّكوينيُّ لِلجَبرِ وَعِلمِ الفَلَكِ وَالبَصَريّاتِ وَالطِّبِّ الإسلاميّ. أَعادَ الفَتحُ العُثمانيُّ سَنةَ ١٥٣٤ تَوجيهَ الإنتاجِ البَلاطيِّ شَمالًا؛ غَيرَ أَنَّ بَغدادَ ظَلَّت عُقدةَ نَقلٍ لِلمَخطوطاتِ وَأَعمالِ المَعدِنِ طَوالَ العُصورِ الوُسطى المُتَأَخِّرةِ والحَديثةِ المُبَكِّرة.',
    },
  },
  {
    slug: 'bukhara',
    coords: [39.7747, 64.4286],
    type: 'origin',
    name: { en: 'Bukhara', ar: 'بُخارى' },
    description: {
      en: 'Samanid and later Shaybanid capital along the Silk Road; a centre of theology, manuscript production, and the inland Central Asian trade in textiles and metalwork. The Mir-i-Arab Madrasa (1535) and the Po-i-Kalyan complex anchor the historical urban core; Bukharan workshops contributed to the broader Timurid–Shaybanid manuscript tradition.',
      ar: 'العاصِمةُ السّامانيّةُ ثُمَّ الشَّيبانيّةُ على طَريقِ الحَريرِ؛ مَركَزٌ لِلعِلمِ الشَّرعيِّ وَإنتاجِ المَخطوطاتِ وَتِجارةِ آسيا الوُسطى الدّاخِليّةِ في النَّسيجِ وَالمَعدِنِ. تُؤَطِّرُ مَدرَسةُ مير عَرَب (١٥٣٥) وَمَجمَعُ بُويي كَلانَ النَّواةَ الحَضَريّةَ التَّاريخيّةَ؛ أَسهَمَت وَرشاتُ بُخارى في تَقليدِ المَخطوطاتِ التَّيموريِّ-الشَّيبانيِّ الأَوسَع.',
    },
  },
  {
    slug: 'bursa',
    coords: [40.1828, 29.0667],
    type: 'origin',
    name: { en: 'Bursa', ar: 'بورْصَه' },
    description: {
      en: 'First Ottoman capital (1326–1365); centre of the early Ottoman silk industry. The Bursa looms produced *kemha* — heavy silk-and-metal-thread brocade — and *çatma* velvets that clothed the court and were exported across the Mediterranean. The Yeşil and Muradiye complexes mark the transition from Seljuk to early-Ottoman architectural vocabulary.',
      ar: 'العاصِمةُ العُثمانيّةُ الأولى (١٣٢٦–١٣٦٥)؛ مَركَزُ صِناعةِ الحَريرِ العُثمانيِّ المُبَكِّر. أَنتَجَت أَنوالُ بورصة قِماشَ *الكَمخا* — البِروكاتَ الحَريريَّ الثَّقيلَ المُطَرَّزَ بِخُيوطِ المَعدِنِ — وَمَخمَلَ *الجَتْما* الذي كَسا البَلاطَ وَصُدِّرَ عَبرَ المُتَوَسِّط. تُؤَرِّخُ مَجمَعا اليَشيلِ وَالمُراديّةِ الانتِقالَ مِنَ المُفرَداتِ العِماريّةِ السَّلجوقيّةِ إلى العُثمانيّةِ المُبَكِّرة.',
    },
  },
  {
    slug: 'cairo',
    coords: [30.0444, 31.2357],
    type: 'origin',
    name: { en: 'Cairo', ar: 'القاهِرة' },
    description: {
      en: 'Fatimid foundation (969 CE); Ayyubid and Mamluk metropolis of the central Islamic lands. Cairo workshops produced inlaid metalwork, enamelled glass mosque lamps, illuminated Qurʾāns of the *Baybars Qurʾan* tradition, and the *kiswah* — the black silk covering of the Kaʿba — sent annually to Mecca via the *maḥmal* caravan. The historic core (UNESCO 1979) preserves madrasas, *khanqahs*, and *bimaristans* across four centuries of Mamluk patronage.',
      ar: 'مَوضِعٌ فاطِميُّ التَّأسيس (٩٦٩م)؛ مِترُپولُ الأَيّوبيّينَ ثُمَّ المَماليكِ في قَلبِ البِلادِ الإسلاميّة. أَنتَجَت وَرشاتُ القاهِرةِ المَعدِنَ المُطَعَّمَ، وَقَناديلَ المَساجِدِ الزُّجاجيّةَ المينائيّة، وَالمَصاحِفَ المُذَهَّبةَ في تَقليدِ *قُرآنِ بَيبَرس*، وَ*الكِسوةَ* — كِسوةَ الكَعبةِ الحَريريّةَ السَّوداءَ — التي تُرسَلُ سَنَويًّا إلى مَكّةَ مَع قافِلةِ *المَحمَل*. تَحفَظُ النَّواةُ التَّاريخيّةُ (يونسكو ١٩٧٩) المَدارِسَ وَالخانقاواتِ وَالبيمارستاناتِ عَبرَ أَربعةِ قُرونٍ مِن رِعايةِ المَماليك.',
    },
  },
  {
    slug: 'cordoba',
    coords: [37.8882, -4.7794],
    type: 'origin',
    name: { en: 'Cordoba', ar: 'قُرطُبة' },
    description: {
      en: 'Umayyad capital of al-Andalus (756–1031 CE); under ʿAbd al-Raḥmān III and al-Ḥakam II the foremost intellectual centre of tenth-century Europe. The Great Mosque (begun 785) sustained four enlargements and shaped a distinct Iberian Islamic architectural vocabulary of horseshoe arches in alternating *voussoir*. Cordoban ivory workshops produced caskets exported to Christian European treasuries.',
      ar: 'العاصِمةُ الأُمَويّةُ لِلأَندَلُسِ (٧٥٦–١٠٣١م)؛ في عَهدِ عَبدِ الرَّحمنِ الثَّالِثِ وَالحَكَمِ الثَّاني صارَت أَهَمَّ مَركَزٍ فِكريٍّ في أوروپّا القَرنِ العاشِر. شَهِدَ المَسجِدُ الجامِعُ (بَدأَ سَنةَ ٧٨٥) أَربَعَ تَوسِعاتٍ وَشَكَّلَ مُفرَداتٍ مِعماريّةً أَندَلُسيّةً مُمَيَّزةً مِنَ الأَقواسِ الحَدويّةِ بِفُصوصٍ مُتَناوِبة. أَنتَجَت وَرشاتُ العاجِ القُرطُبيّةُ صُندوقاتٍ صُدِّرَت إلى خَزائِنِ أوروپّا المَسيحيّة.',
    },
  },
  {
    slug: 'damascus',
    coords: [33.5138, 36.2765],
    type: 'origin',
    name: { en: 'Damascus', ar: 'دِمَشق' },
    description: {
      en: 'Umayyad capital (661–750 CE); a continuous workshop centre under successive Abbasid, Zangid, Ayyubid, Mamluk, and Ottoman governors. The Umayyad Mosque (705–715) carries the earliest large-scale mosaic programme of monumental Islamic architecture. *Damascene* steel and the city\'s tradition of inlaid brass — *Mamluk metalwork* in the trade — circulated through the Mediterranean and beyond.',
      ar: 'العاصِمةُ الأُمَويّةُ (٦٦١–٧٥٠م)؛ مَركَزُ وَرشاتٍ مُتَواصِلٍ تَحتَ الحُكّامِ المُتَعاقِبينَ مِن عَبّاسيّينَ وَزَنكيّينَ وَأَيّوبيّينَ وَمَماليكَ وَعُثمانيّين. يَحمِلُ المَسجِدُ الأُمَويُّ (٧٠٥–٧١٥) أَقدَمَ بَرنامَجٍ فُسَيفِسائيٍّ كَبيرِ المِقياسِ في العِمارةِ الإسلاميّةِ الكَبيرة. تَدافَقَ الفولاذُ *الدِّمَشقيُّ* وَتَقليدُ النُّحاسِ المُطَعَّمِ في المَدينةِ — أَعمالُ المَعدِنِ المَملوكيّةِ في عُرفِ التِّجارة — عَبرَ المُتَوَسِّطِ وَما وَراءَهُ.',
    },
  },
  {
    slug: 'delhi',
    coords: [28.6139, 77.2090],
    type: 'origin',
    name: { en: 'Delhi', ar: 'دِهلي' },
    description: {
      en: 'Sultanate capital from 1206; Mughal capital under Shah Jahan from 1638 (Shahjahanabad). Delhi workshops produced the courtly traditions of Mughal painting, jewelled hardstone *jali* and *jade* work, and an enamelling tradition that combined Persian, Indian, and European decorative sources. The Red Fort and the Jama Masjid (both mid-seventeenth century) anchor the Mughal civic-religious complex of Old Delhi.',
      ar: 'عاصِمةُ سَلطَنةِ دِهلي مُنذُ ١٢٠٦م؛ عاصِمةُ المُغولِ في عَهدِ شاه‌جَهانَ مُنذُ ١٦٣٨ (شاه‌جَهان‌آباد). أَنتَجَت وَرشاتُ دِهلي التَّقاليدَ البَلاطيّةَ في التَّصويرِ المُغوليِّ، وَفَنَّ *الجالي* وَ*اليَشمِ* المُرَصَّعِ بِالحِجارةِ الكَريمة، وَتَقليدًا مينائيًّا جَمَعَ مَصادِرَ زُخرُفيّةً فارِسيّةً وَهِنديّةً وَأوروپّيّة. يُؤَطِّرُ الحِصنُ الأَحمَرُ وَمَسجِدُ جامي (كِلاهُما مِن مُنتَصَفِ القَرنِ السّابِعَ عَشَر) المَجمَعَ المَدنيَّ-الدّينيَّ المُغوليَّ في دِهلي القَديمة.',
    },
  },
  {
    slug: 'fes',
    coords: [34.0181, -5.0078],
    type: 'origin',
    name: { en: 'Fes', ar: 'فاس' },
    description: {
      en: 'Idrisid foundation (789 CE); Marinid capital from the thirteenth century. Fes is the principal centre of the Maghribi calligraphic tradition — the *maghribī* script and its later regional variants. The Qarawiyyīn mosque-university (founded 859, expanded by the Marinids) is the oldest continuously operating university in the world. Fes workshops also developed the *zillīj* polychrome tile mosaic that defines Marinid architecture.',
      ar: 'مَوضِعٌ إدريسيُّ التَّأسيس (٧٨٩م)؛ عاصِمةُ المَرينيّينَ مُنذُ القَرنِ الثَّالِثَ عَشَر. فاسُ المَركَزُ الرَّئيسُ لِتَقليدِ الخَطِّ المَغرِبيِّ — خَطُّ *المَغرِبيِّ* وَفُروعُهُ الإقليميّةُ اللَّاحِقة. وَجامِعةُ القَرَوِيّينَ (تَأسَّسَت سَنةَ ٨٥٩ وَوَسَّعَها المَرينيّون) أَقدَمُ جامِعةٍ ما زالَت تَعمَلُ بِلا انقِطاعٍ في العالَم. طَوَّرَت وَرشاتُ فاسَ كذلك فُسَيفِساءَ *الزِّلّيج* مُتَعَدِّدةَ الأَلوانِ التي تُحَدِّدُ العِمارةَ المَرينيّة.',
    },
  },
  {
    slug: 'herat',
    coords: [34.3529, 62.2040],
    type: 'origin',
    name: { en: 'Herat', ar: 'هَراة' },
    description: {
      en: 'Timurid capital under Shāhrukh and his successors (1405–1507); the most celebrated late-medieval centre for manuscript production in the Persian world. The *kitābkhāna* of Sultan-Ḥusayn Bāyqarā assembled Behzād, Mīrak Naqqāsh, and Sulṭān ʿAlī Mashhadī. Late-Timurid Herat formulated the courtly vocabulary that subsequently shaped Safavid Tabriz and Mughal Lahore.',
      ar: 'عاصِمةُ التَّيموريّينَ في عَهدِ شاه‌رُخَ وَخُلَفائِهِ (١٤٠٥–١٥٠٧م)؛ أَشهَرُ مَراكِزِ إنتاجِ المَخطوطاتِ في العالَمِ الفارِسيِّ في أَواخِرِ العُصورِ الوُسطى. جَمَعَت *كِتاب‌خانةُ* السُّلطانِ حُسَينَ بايْقَرا بَهزادَ وَميرَك نَقَّاش وَسُلطانَ عَليٍّ المَشهَديّ. صاغَت هَراةُ التَّيموريّةُ المُتَأَخِّرةُ المُفرَداتِ البَلاطيّةَ التي شَكَّلَت بَعدَها تَبريزَ الصَّفَويّةَ وَلاهورَ المُغوليّة.',
    },
  },
  {
    slug: 'isfahan',
    coords: [32.6546, 51.6680],
    type: 'origin',
    name: { en: 'Isfahan', ar: 'أَصفَهان' },
    description: {
      en: 'Safavid capital from 1598 under Shah ʿAbbās I. The Maydān-i Naqsh-i Jahān and its surrounding monuments — the Masjid-i Shāh, the Sheikh Lotfollah Mosque, the ʿĀlī Qāpū — set the canonical image of Safavid architecture. Isfahan workshops produced *haft-rang* tile, Safavid carpets of the *Polonaise* type, and the inlaid Qurʾāns and album pages of seventeenth-century Persian production.',
      ar: 'العاصِمةُ الصَّفَويّةُ مُنذُ ١٥٩٨م في عَهدِ الشّاهِ عَبّاسٍ الأَوَّل. أَرَّخَت ساحةُ نَقشِ جَهانَ وَما يُحيطُ بِها مِنَ المَعالِمِ — مَسجِدُ الشّاهِ وَمَسجِدُ الشَّيخِ لُطفِ الله وَعالي قاپو — الصورةَ الكَنَسيّةَ لِلعِمارةِ الصَّفَويّة. أَنتَجَت وَرشاتُ أَصفَهانَ بَلاطَ *الهَفت‌رَنغِ*، وَالسَّجّادَ الصَّفَويَّ مِن نَوعِ *البولونيز*، وَالمَصاحِفَ المُطَعَّمةَ وَصَفَحاتِ الأَلبوماتِ في الإنتاجِ الفارِسيِّ بِالقَرنِ السّابِعَ عَشَر.',
    },
  },
  {
    slug: 'istanbul',
    coords: [41.0082, 28.9784],
    type: 'origin',
    name: { en: 'Istanbul', ar: 'إسطَنبول' },
    description: {
      en: 'Ottoman capital from 1453; site of the *nakkaşhane* — the imperial design studio whose painters and ornamentalists supplied the courtly vocabulary that travelled across Ottoman ceramic, textile, manuscript, and tilework. Under Süleyman I, the workshops of Şahkulu and Kara Memi formulated the saz-leaf and *çintamani* repertoires that defined classical Ottoman art. Mimar Sinan (d. 1588) built the city\'s defining mosque-complexes.',
      ar: 'العاصِمةُ العُثمانيّةُ مُنذُ ١٤٥٣م؛ مَوضِعُ *النَقَّاشخانةِ* — اِستوديو التَّصميمِ السُّلطانيِّ الذي زَوَّدَ رَسّاموهُ وَزَخرَفيّوهُ المُفرَداتِ البَلاطيّةَ التي تَنَقَّلَت عَبرَ السَّيراميكِ وَالنَّسيجِ وَالمَخطوطِ وَالبَلاطِ العُثمانيِّ. في عَهدِ السُّلطانِ سُلَيمانَ الأَوَّل، صاغَت وَرشَتا شاهْ قُلي وَقَرَه مَمي ذَخائِرَ وَرَقةِ السّازِ وَ*الجِنتاماني* التي حَدَّدَت الفَنَّ العُثمانيَّ الكِلاسيكيّ. شَيَّدَ مِعمار سِنانَ (ت. ١٥٨٨م) مَجمَعاتِ المَساجِدِ المُمَيَّزةَ لِلمَدينة.',
    },
  },
  {
    slug: 'iznik',
    coords: [40.4297, 29.7227],
    type: 'origin',
    name: { en: 'Iznik', ar: 'إِزنيق' },
    description: {
      en: 'Ottoman ceramic centre in north-west Anatolia; the Iznik kilns flourished c. 1480–1620, producing the canonical fritware tiles and dishes of the early-modern Islamic world. Three phases trace the workshop\'s evolution: an early blue-and-white phase under Mehmed II\'s patronage, a four-colour phase from the mid-sixteenth century, and the classical phase from c. 1570 distinguished by the relief-red — *bole armenicus* — that gives the period its characteristic heat.',
      ar: 'مَركَزُ السَّيراميكِ العُثمانيِّ في شَمالِ غَربِ الأَناضول؛ ازدَهَرَت أَفرانُ إزنيقَ نَحوَ ١٤٨٠–١٦٢٠م مُنتِجةً البَلاطَ والصُّحونَ ذاتَ المَزيجِ الحَجَريِّ الكَنَسيَّ في العالَمِ الإسلاميِّ الحَديثِ المُبَكِّر. تُؤَرَّخُ ثَلاثُ مَراحِلَ تَطَوُّرِ الوَرشة: مَرحَلةُ الأَزرَقِ وَالأَبيَضِ المُبَكِّرةُ تَحتَ رِعايةِ مَحمَدٍ الثَّاني، وَمَرحَلةُ الأَلوانِ الأَربَعةِ مِن مُنتَصَفِ القَرنِ السّادِسَ عَشَر، وَالمَرحَلةُ الكِلاسيكيّةُ مِن نَحوِ ١٥٧٠ المُمَيَّزةُ بِالأَحمَرِ النَّاتِئِ — *الطّينِ الأَرمَنيِّ* — الذي يَمنَحُ الحِقبةَ دِفأَها المُمَيَّز.',
    },
  },
  {
    slug: 'kashan',
    coords: [33.9850, 51.4097],
    type: 'origin',
    name: { en: 'Kashan', ar: 'كاشان' },
    description: {
      en: 'Seljuk and Ilkhanid ceramic and tile centre in central Iran; the technical ancestor of every later fritware tradition. From the late twelfth century onwards, Kashan perfected the *minai* polychrome overglaze and the lustre-painted star-and-cross tile that lines Imamzāda shrines from Mashhad to Najaf. Kashan workshops gave the very word *kāshī* (Persian for tile) to the language.',
      ar: 'مَركَزُ السَّيراميكِ وَالبَلاطِ السَّلجوقيُّ وَالإيلخانيُّ في وَسَطِ إيران؛ السَّلَفُ التِّقَنيُّ لِكُلِّ تَقليدٍ خَزَفيٍّ مَزجِيٍّ لاحِقٍ. مُنذُ أَواخِرِ القَرنِ الثّاني عَشَرَ، أَتقَنَت كاشانُ تَقنيّةَ *الميناءِ* مُتَعَدِّدةِ الأَلوانِ فَوقَ الطَّلاءِ، وَبَلاطَ النَّجمةِ-والصَّليبِ ذي البَريقِ المَعدِنيِّ الذي يُكسي مَزاراتِ الأَئِمّةِ مِن مَشهَدَ إلى النَّجَف. أَهدَت وَرشاتُ كاشانَ كَلِمةَ *كاشي* ذاتَها (الفارِسيّةَ لِلبَلاط) إلى اللُّغة.',
    },
  },
  {
    slug: 'konya',
    coords: [37.8746, 32.4932],
    type: 'origin',
    name: { en: 'Konya', ar: 'قونية' },
    description: {
      en: 'Capital of the Rūm Seljuks (1097–1308); the city of Mawlānā Jalāl al-Dīn Rūmī. Konya workshops developed the early Anatolian Seljuk vocabulary in *kāshī* tile, carved stone *muqarnas*, and wood — vocabularies that bridged Iranian-Seljuk and emerging Ottoman traditions. The Karatay and İnce Minareli Madrasas (mid-thirteenth century) preserve the city\'s Seljuk monumental signature.',
      ar: 'عاصِمةُ سَلاجِقةِ الرّومِ (١٠٩٧–١٣٠٨م)؛ مَدينةُ مَولانا جَلالِ الدِّينِ الرّوميِّ. طَوَّرَت وَرشاتُ قونية المُفرَداتِ الأَناضوليّةَ السَّلجوقيّةَ المُبَكِّرةَ في بَلاطِ *الكاشي* وَالمُقَرنَصاتِ الحَجَريّةِ المَنحوتةِ وَالخَشَب — وَهي مُفرَداتٌ جَسَّرَت بَينَ التَّقاليدِ الإيرانيّةِ-السَّلجوقيّةِ وَالعُثمانيّةِ النَّاشِئة. تَحفَظُ مَدرَسَتا قاراطاي وَإنجِه مِنارَه‌لي (مُنتَصَفُ القَرنِ الثَّالِثَ عَشَر) التَّوقيعَ السَّلجوقيَّ المَعمارَ الكَبيرَ لِلمَدينة.',
    },
  },
  {
    slug: 'mecca',
    coords: [21.4225, 39.8262],
    type: 'origin',
    name: { en: 'Mecca · Makkah al-Mukarramah', ar: 'مَكّةُ المُكَرَّمة' },
    description: {
      en: 'The holiest city of Islam; site of the Kaʿba and the *Masjid al-Ḥarām*. Mecca is not principally an art-production centre but the destination of objects made elsewhere — annual replacement *kiswah* veils from Cairo and later Istanbul, candle-stand and water-cooler endowments from Mamluk and Ottoman patrons. Objects associated with the *ḥarām* circulate as relics through the wider Islamic world.',
      ar: 'أَقدَسُ مَدينةٍ في الإسلام؛ مَوضِعُ الكَعبةِ المُشَرَّفةِ وَ*المَسجِدِ الحَرامِ*. مَكّةُ لَيسَت أَساسًا مَركَزَ إنتاجٍ فَنّيٍّ بَل مَقصِدُ آثارٍ صُنِعَت في غَيرِها — كِسوةٌ سَنَويّةٌ تُسبَقُ بِكِسوةٍ مِنَ القاهِرةِ ثُمَّ إسطَنبولَ، وَأَوقافُ شَمعَدَناتٍ وَمَبارِدَ مائيّةٍ مِن رُعاةٍ مَماليكَ وَعُثمانيّين. وَالآثارُ المُرتَبِطةُ بِالحَرَمِ تَنتَقِلُ كَالذَّخائِرِ عَبرَ العالَمِ الإسلاميِّ الأَوسَع.',
    },
  },
  {
    slug: 'medina',
    coords: [24.4686, 39.6142],
    type: 'origin',
    name: { en: 'Medina · al-Madinah al-Munawwarah', ar: 'المَدينةُ المُنَوَّرة' },
    description: {
      en: 'The second-holiest city of Islam; site of the Prophet\'s mosque (*al-Masjid al-Nabawī*) and his tomb. Medina, like Mecca, is a destination rather than an origin: the *Rawḍah* received endowments, lamps, manuscripts, and embroidered hangings from caliphal and sultanic patrons across centuries. The mosque\'s successive expansions trace the Umayyad, Abbasid, Mamluk, Ottoman, and Saudi periods.',
      ar: 'ثاني أَقدَسِ مَدينةٍ في الإسلام؛ مَوضِعُ *المَسجِدِ النَّبَويِّ* وَقَبرِ النَّبيِّ ﷺ. المَدينةُ كَمَكّةَ مَقصِدٌ لا مَنشَأٌ: تَلَقَّت *الرَّوضةُ* أَوقافًا وَقَناديلَ وَمَخطوطاتٍ وَكِسوةً مُطَرَّزةً مِن رُعاةٍ خُلَفاءَ وَسَلاطينَ عَبرَ قُرونٍ. تُؤَرِّخُ تَوسِعاتُ المَسجِدِ المُتَعاقِبةُ العُصورَ الأُمَويّةَ وَالعَبّاسيّةَ وَالمَملوكيّةَ وَالعُثمانيّةَ وَالسُّعوديّة.',
    },
  },
  {
    slug: 'samarkand',
    coords: [39.6542, 66.9597],
    type: 'origin',
    name: { en: 'Samarkand', ar: 'سَمَرقَند' },
    description: {
      en: 'Tīmūr\'s capital from 1370; site of the Gūr-i Amīr, the Bibi-Khanym mosque, and the Registan ensemble. Samarkandi workshops produced large-scale ceramic tile programmes — the foundational technical and decorative grammar later refined at Herat, Mashhad, Tabriz, and Iznik. The city remained a manuscript and metalwork centre under the Shaybanids.',
      ar: 'عاصِمةُ تيمورَ مُنذُ ١٣٧٠م؛ مَوضِعُ گورِ أمير وَمَسجِدِ بيبي خانُم وَمَجمَعِ الرِّجِستان. أَنتَجَت وَرشاتُ سَمَرقَندَ بَرامِجَ بَلاطٍ سَيراميكيّةً كَبيرةَ المِقياس — القَواعِدُ التِّقَنيّةُ وَالزُّخرُفيّةُ المُؤَسِّسةُ التي صُقِلَت لاحِقًا في هَراةَ وَمَشهَدَ وَتَبريزَ وَإزنيق. ظَلَّتِ المَدينةُ مَركَزًا لِلمَخطوطاتِ وَالمَعدِنِ في عَهدِ الشَّيبانيّين.',
    },
  },
  {
    slug: 'sanaa',
    coords: [15.3694, 44.1910],
    type: 'origin',
    name: { en: 'Sanaa', ar: 'صَنعاء' },
    description: {
      en: 'Pre-Islamic Ḥimyarite capital; later the seat of Zaydī imams from the ninth century. Sanaa\'s historic Old City (UNESCO 1986) preserves a near-continuous early-Islamic manuscript tradition; the Sanaa Qurʾān palimpsest, recovered from the Great Mosque in 1972, is among the earliest extant Qurʾānic manuscripts. The city is also the historic centre of Yemeni *fiḍḍah* silver and *janbiyah* daggerwork.',
      ar: 'العاصِمةُ الحِميَريّةُ ما قَبلَ الإسلام؛ ثُمَّ مَقَرُّ الأَئِمّةِ الزَّيديّينَ مُنذُ القَرنِ التَّاسِع. تَحفَظُ مَدينةُ صَنعاءَ القَديمةُ (يونسكو ١٩٨٦) تَقليدًا مَخطوطاتيًّا إسلاميًّا مُبَكِّرًا شِبهَ مُتَواصِلٍ؛ وَمَخطوطُ صَنعاءَ القُرآنيُّ الطِّرسيُّ، الذي اكتُشِفَ في الجامِعِ الكَبيرِ سَنةَ ١٩٧٢م، مِن أَقدَمِ المَصاحِفِ الباقية. وَالمَدينةُ أَيضًا المَركَزُ التَّاريخيُّ لِفِضّةِ اليَمَنِ وَخَناجِرِ *الجَنبيّة*.',
    },
  },
  {
    slug: 'tabriz',
    coords: [38.0667, 46.3000],
    type: 'origin',
    name: { en: 'Tabriz', ar: 'تَبريز' },
    description: {
      en: 'Ilkhanid capital from 1265; Aq Qoyunlu and early Safavid capital. Tabriz workshops produced the *Great Mongol Shāhnāma* (c. 1335), the *Tahmāsp Shāhnāma* (mid-sixteenth century), and the foundational illustrated histories that defined Persian painting. The city is also the centre of the early Safavid carpet tradition — the *Ardabil* type and its kin.',
      ar: 'العاصِمةُ الإيلخانيّةُ مُنذُ ١٢٦٥م؛ ثُمَّ عاصِمةُ الآق قُيونلو وَالصَّفَويّينَ في بِدايَتِهِم. أَنتَجَت وَرشاتُ تَبريزَ *شاهنامةَ المَغولِ الكُبرى* (نَحوَ ١٣٣٥م)، وَ*شاهنامةَ طَهماسبَ* (مُنتَصَفُ القَرنِ السّادِسَ عَشَر)، وَالتَّواريخَ المُصَوَّرةَ المُؤَسِّسةَ التي حَدَّدَت التَّصويرَ الفارِسيَّ. وَالمَدينةُ كذلك مَركَزُ تَقليدِ السَّجّادِ الصَّفَويِّ المُبَكِّرِ — طِرازُ *الأَردَبيلِ* وَأَنسابُهُ.',
    },
  },
];

/** Set of all valid venue slugs — handed to validators for integrity checks. */
export const ATLAS_PLACE_SLUGS: ReadonlySet<string> = new Set(
  ATLAS_PLACES.map((v) => v.slug)
);

/** Look up a venue by slug. Returns undefined if not found. */
export function findVenue(slug: string): Venue | undefined {
  return ATLAS_PLACES.find((v) => v.slug === slug);
}
