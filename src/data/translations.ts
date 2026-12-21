import type { LangCode } from '../types';

export interface Translations {
  brandTitle: string;
  navExplore: string;
  navMap: string;
  navStays: string;
  navPlanner: string;
  navEssentials: string;
  exploreTitle: string;
  exploreSubtitle: string;
  searchPlaceholder: string;
  trending: string;
  resetFilters: string;
  inspectGuide: string;
  mapTitle: string;
  mapSubtitle: string;
  staysTitle: string;
  staysSubtitle: string;
  plannerTitle: string;
  plannerSubtitle: string;
  copySummary: string;
  printSummary: string;
  essentialsTitle: string;
  essentialsSubtitle: string;
  packingTitle: string;
  resetChecklist: string;
  footerNotice: string;
  openTripPlanner: string;
  backToExplore: string;
}

export const TRANSLATIONS: Record<LangCode, Translations> = {
  en: {
    brandTitle: 'India Heritage Atlas',
    navExplore: 'Explore',
    navMap: 'Interactive Map',
    navStays: 'Where to Stay',
    navPlanner: 'Trip Planner',
    navEssentials: 'Travel Essentials',
    exploreTitle: 'India Heritage Atlas',
    exploreSubtitle: 'Search across 21 curated Indian temples, mahals, forts, and hidden gems — open any guide for timelines, actual visitor rules, and right-place stays.',
    searchPlaceholder: 'Search Meenakshi, Golden Temple, Hawa Mahal, Mysore Palace, Modhera, Mandu...',
    trending: 'Trending:',
    resetFilters: 'Reset Filters',
    inspectGuide: 'Inspect Guide',
    mapTitle: 'Interactive Regional Map of India',
    mapSubtitle: 'Click any cultural zone or monument pin to inspect coordinates, travel windows, and add destinations directly to your Day 1–3 itinerary.',
    staysTitle: 'Where to Stay Near India’s Heritage',
    staysSubtitle: 'Compare Budget hostels & homestays, family-friendly Mid-Range inns, and restored Heritage wadas & havelis. Saving a stay updates your Trip Planner ₹ budget automatically.',
    plannerTitle: 'Day 1–3 Trip Planner',
    plannerSubtitle: 'Assign heritage sites to Morning, Afternoon, and Evening slots, attach your saved stay, and export a print-ready ₹ estimate.',
    copySummary: 'Copy Trip Summary',
    printSummary: 'Print Summary',
    essentialsTitle: 'Travel Essentials & Packing Guide',
    essentialsSubtitle: 'Everything domestic families, international visitors, and solo backpackers need before arriving at monuments, temples, and hill forts.',
    packingTitle: 'Interactive Packing Checklist',
    resetChecklist: 'Reset Checklist',
    footerNotice: 'Sample Guide Data — verify live timings, ticket prices, and travel advisories before visiting.',
    openTripPlanner: 'Open Trip Planner',
    backToExplore: 'Back to Explore',
  },
  hi: {
    brandTitle: 'भारत विरासत एटलस',
    navExplore: 'खोजें',
    navMap: 'मानचित्र',
    navStays: 'ठहरने के स्थान',
    navPlanner: 'यात्रा योजना',
    navEssentials: 'यात्रा निर्देश',
    exploreTitle: 'India Heritage Atlas',
    exploreSubtitle: 'भारत के 21 प्रमुख मंदिरों, महलों, किलों और छिपे हुए रत्नों में खोजें — समयरेखा, सही ठहरने की जगह और ऑडियो गाइड देखें।',
    searchPlaceholder: 'मीनाक्षी, स्वर्ण मंदिर, हवा महल, मैसूर पैलेस, मोढेरा, मांडू खोजें...',
    trending: 'लोकप्रिय:',
    resetFilters: 'फ़िल्टर रीसेट करें',
    inspectGuide: 'गाइड देखें',
    mapTitle: 'भारत का संवादात्मक क्षेत्रीय मानचित्र',
    mapSubtitle: 'निर्देशांक, उपयुक्त मौसम और रेल मार्ग जानने के लिए किसी भी सांस्कृतिक क्षेत्र या स्मारक पिन पर क्लिक करें।',
    staysTitle: 'विरासत स्थलों के पास ठहरने के स्थान',
    staysSubtitle: 'बजट हॉस्टल, मिड-रेंज होटल और हेरिटेज हवेलियों की तुलना करें। सहेजा गया स्टे आपके बजट में स्वतः जुड़ जाता है।',
    plannerTitle: 'दिन 1–3 यात्रा योजनाकार',
    plannerSubtitle: 'सुबह, दोपहर और शाम के स्लॉट में स्थल जोड़ें और अनुमानित ₹ बजट तैयार करें।',
    copySummary: 'सारांश कॉपी करें',
    printSummary: 'प्रिंट करें',
    essentialsTitle: 'यात्रा अनिवार्यता और पैकिंग गाइड',
    essentialsSubtitle: 'स्मारकों, मंदिरों और पहाड़ी किलों पर जाने से पहले आवश्यक तैयारी और सांस्कृतिक शिष्टाचार।',
    packingTitle: 'इंटरैक्टिव पैकिंग सूची',
    resetChecklist: 'सूची रीसेट करें',
    footerNotice: 'नमूना गाइड डेटा — यात्रा से पहले लाइव समय, टिकट दरें और सलाह अवश्य जांचें।',
    openTripPlanner: 'यात्रा योजना खोलें',
    backToExplore: 'खोज पर लौटें',
  },
  mr: {
    brandTitle: 'भारत वारसा अ‍ॅटलस',
    navExplore: 'शोध',
    navMap: 'नकाशा',
    navStays: 'निवास व्यवस्था',
    navPlanner: 'सहल नियोजक',
    navEssentials: 'प्रवास मार्गदर्शक',
    exploreTitle: 'India Heritage Atlas',
    exploreSubtitle: 'भारतातील २१ निवडक मंदिरे, महाल, किल्ले आणि कमी ज्ञात रत्ने शोधा — वेळापत्रक, योग्य निवास पर्याय आणि ऑडिओ मार्गदर्शन पहा.',
    searchPlaceholder: 'मीनाक्षी, सुवर्ण मंदिर, हवा महाल, म्हैसूर पॅलेस, मोढेरा, मांडू शोधा...',
    trending: 'लोकप्रिय:',
    resetFilters: 'फिल्टर बदला',
    inspectGuide: 'माहिती पहा',
    mapTitle: 'भारताचा प्रादेशिक नकाशा',
    mapSubtitle: 'निर्देशांक, योग्य हंगाम आणि रेल्वे स्थानके पाहण्यासाठी कोणत्याही भागावर किंवा पिनवर क्लिक करा.',
    staysTitle: 'वारसा स्थळांजवळील निवास पर्याय',
    staysSubtitle: 'बजेट होमस्टे, मध्यम हॉटेल आणि ऐतिहासिक वाड्यांची तुलना करा. निवडलेला मुक्काम बजेटमध्ये आपोआप अपडेट होतो.',
    plannerTitle: 'दिवस १–३ सहल नियोजक',
    plannerSubtitle: 'सकाळ, दुपार आणि संध्याकाळच्या वेळांमध्ये स्थळे जोडा आणि अंदाजे ₹ खर्च पहा.',
    copySummary: 'सारांश कॉपी करा',
    printSummary: 'प्रिंट करा',
    essentialsTitle: 'प्रवास तयारी व पॅकिंग यादी',
    essentialsSubtitle: 'किल्ले, मंदिरे आणि ऐतिहासिक स्थळांना भेट देण्यापूर्वी आवश्यक सूचना आणि शिष्टाचार.',
    packingTitle: 'इंटरअ‍ॅक्टिव्ह पॅकिंग यादी',
    resetChecklist: 'यादी रीसेट करा',
    footerNotice: 'नमुना माहिती — प्रवासापूर्वी अद्ययावत वेळा व तिकीट दर तपासा.',
    openTripPlanner: 'सहल नियोजक उघडा',
    backToExplore: 'पुन्हा शोधाकडे',
  },
  ta: {
    brandTitle: 'இந்திய பாரம்பரிய அட்லஸ்',
    navExplore: 'ஆராய்க',
    navMap: 'வரைபடம்',
    navStays: 'தங்குமிடம்',
    navPlanner: 'பயணத் திட்டம்',
    navEssentials: 'பயணக் குறிப்புகள்',
    exploreTitle: 'India Heritage Atlas',
    exploreSubtitle: 'இந்தியாவின் 21 கோயில்கள், அரண்மனைகள் மற்றும் மறைந்த பொக்கிஷங்களைத் தேடி தங்குமிட வழிகாட்டியையும் பார்க்கவும்.',
    searchPlaceholder: 'மீனாட்சி, பொற்கோயில், ஹவா மஹால், மைசூர் அரண்மனை, மொதேரா தேடவும்...',
    trending: 'பிரபலம்:',
    resetFilters: 'வடிகட்டியை மீட்டமை',
    inspectGuide: 'வழிகாட்டி',
    mapTitle: 'இந்தியாவின் மண்டல வரைபடம்',
    mapSubtitle: 'பகுதி அல்லது சின்னத்தைத் தேர்ந்தெடுத்து ஆயத்தொலைவுகள் மற்றும் பயணக் காலத்தை அறியவும்.',
    staysTitle: 'பாரம்பரிய தளங்களுக்கு அருகில் தங்குமிடங்கள்',
    staysSubtitle: 'பட்ஜெட், நடுத்தர மற்றும் பாரம்பரிய தங்குமிடங்களை ஒப்பிடவும்.',
    plannerTitle: 'நாள் 1–3 பயணத் திட்டமிடுபவர்',
    plannerSubtitle: 'காலை, மதியம் மற்றும் மாலை நேரங்களில் இடங்களைச் சேர்த்து ₹ மதிப்பீட்டைப் பெறவும்.',
    copySummary: 'சுருக்கத்தை நகலெடு',
    printSummary: 'அச்சிடு',
    essentialsTitle: 'பயண அத்தியாவசியங்கள் & பேக்கிங்',
    essentialsSubtitle: 'கோயில்கள் மற்றும் கோட்டைகளுக்குச் செல்லும் முன் தேவையான வழிகாட்டுதல்கள்.',
    packingTitle: 'பேக்கிங் பட்டியல்',
    resetChecklist: 'பட்டியலை மீட்டமை',
    footerNotice: 'மாதிரி வழிகாட்டி தரவு — பயணத்திற்கு முன் நேரடி நேரங்களைச் சரிபார்க்கவும்.',
    openTripPlanner: 'பயணத் திட்டத்தைத் திற',
    backToExplore: 'மீண்டும் ஆராய்க',
  },
  fr: {
    brandTitle: 'Atlas du Patrimoine Indien',
    navExplore: 'Explorer',
    navMap: 'Carte Interactive',
    navStays: 'Hébergements',
    navPlanner: 'Planificateur',
    navEssentials: 'Essentiels',
    exploreTitle: 'India Heritage Atlas',
    exploreSubtitle: 'Parcourez 21 temples, palais, forts et trésors cachés de l’Inde — guides détaillés, conseils pratiques et hébergements recommandés.',
    searchPlaceholder: 'Rechercher Meenakshi, Temple d’Or, Hawa Mahal, Mysore, Modhera, Mandu...',
    trending: 'Tendances :',
    resetFilters: 'Réinitialiser',
    inspectGuide: 'Voir le guide',
    mapTitle: 'Carte Régionale Interactive de l’Inde',
    mapSubtitle: 'Cliquez sur une zone culturelle ou un repère pour voir les coordonnées et les meilleures saisons.',
    staysTitle: 'Où Séjourner près du Patrimoine',
    staysSubtitle: 'Comparez auberges économiques, hôtels familiaux et demeures historiques restaurées.',
    plannerTitle: 'Planificateur 3 Jours',
    plannerSubtitle: 'Attribuez des sites aux créneaux matin, après-midi et soir et estimez votre budget en ₹.',
    copySummary: 'Copier le résumé',
    printSummary: 'Imprimer',
    essentialsTitle: 'Essentiels de Voyage & Bagages',
    essentialsSubtitle: 'Tout ce qu’il faut savoir avant de visiter les temples, monuments et forts de montagne.',
    packingTitle: 'Liste de Bagages Interactive',
    resetChecklist: 'Réinitialiser la liste',
    footerNotice: 'Données d’exemple — vérifiez les horaires et tarifs officiels avant votre visite.',
    openTripPlanner: 'Ouvrir le planificateur',
    backToExplore: 'Retour à l’exploration',
  },
};
