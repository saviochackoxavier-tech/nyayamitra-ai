import type { LanguageCode } from "./types";

export interface Dict {
  navHow: string;
  navRights: string;
  navSafety: string;
  consentTitle: string;
  consentIntro: string;
  consentTranscription: string;
  consentTranscriptionWhy: string;
  consentMapping: string;
  consentMappingWhy: string;
  consentStorage: string;
  consentStorageWhy: string;
  consentAccept: string;
  consentDoc: string;
  heroEyebrow: string;
  heroTitle: string;
  heroBody: string;
  statNchLabel: string;
  statLimitLabel: string;
  statSealLabel: string;
  voiceTitle: string;
  voiceBody: string;
  orbIdle: string;
  orbListening: string;
  orbUnsupported: string;
  orbDenied: string;
  ctaSpeak: string;
  ctaStop: string;
  ctaType: string;
  languageLabel: string;
  transcriptLabel: string;
  transcriptPlaceholder: string;
  mapLabel: string;
  evidenceTitle: string;
  evidenceBody: string;
  dropLabel: string;
  manifestLabel: string;
  noEvidence: string;
  noticeTitle: string;
  downloadLabel: string;
  printLabel: string;
  copyLabel: string;
  purge: string;
  purgeDone: string;
  footerDisclaimer: string;
  footerEnglishNote: string;
  configTitle: string;
  configBody: string;
  configDismiss: string;
}

const en: Dict = {
  navHow: "How it works",
  navRights: "Your rights",
  navSafety: "Privacy & safety",
  consentTitle: "Your consent, purpose by purpose",
  consentIntro:
    "Under the Digital Personal Data Protection Act, 2023 you choose exactly what happens to your data. Nothing is pre-ticked, and you can withdraw at any time.",
  consentTranscription: "Convert my speech to text on this device",
  consentTranscriptionWhy:
    "Your microphone is used only while the orb is listening. NyayaMitra stores no audio recording.",
  consentMapping: "Match my grievance to statutory sections",
  consentMappingWhy:
    "Your narrative is used to select Consumer Protection Act provisions and draft the notice.",
  consentStorage: "Keep my draft on this device only",
  consentStorageWhy:
    "Drafts stay in your browser's local storage. No account, no cloud copy, no analytics.",
  consentAccept: "Agree and continue",
  consentDoc: "Read the full DPDP consent note",
  heroEyebrow: "Consumer Protection Act, 2019 · IT Act s. 66D",
  heroTitle: "Speak once. Walk out with a notice.",
  heroBody:
    "NyayaMitra listens in your language, maps your grievance to the right statutory sections, seals your evidence with SHA-256, and drafts a legal notice and NCH complaint you can send today.",
  statNchLabel: "National Consumer Helpline",
  statLimitLabel: "To file a consumer complaint",
  statSealLabel: "Evidence sealed on your device",
  voiceTitle: "Tell us what happened",
  voiceBody:
    "Speak naturally. Names, amounts and dates can be edited afterwards — nothing is sent anywhere until you export.",
  orbIdle: "Tap the orb to speak",
  orbListening: "Listening… speak naturally",
  orbUnsupported: "Voice input is unavailable in this browser. Type below instead.",
  orbDenied: "Microphone permission was denied. You can still type your grievance.",
  ctaSpeak: "Speak your grievance",
  ctaStop: "Stop listening",
  ctaType: "Type instead",
  languageLabel: "Language",
  transcriptLabel: "Transcript — edit anything",
  transcriptPlaceholder:
    "For example: On 3 November I paid Rs 12,499 to an online seller for a washing machine. It never arrived and the refund was refused.",
  mapLabel: "Map my grievance",
  evidenceTitle: "Evidence vault",
  evidenceBody:
    "Files are hashed on this device and never uploaded. Only the name, size and SHA-256 digest are kept.",
  dropLabel: "Drop files here, or browse",
  manifestLabel: "Evidence manifest",
  noEvidence: "No evidence indexed yet.",
  noticeTitle: "Your statutory notice",
  downloadLabel: "Download PDF",
  printLabel: "Print / Save as PDF",
  copyLabel: "Copy text",
  purge: "Erase my data",
  purgeDone: "All local data erased.",
  footerDisclaimer:
    "Self-help legal information only. Not legal advice. No advocate–client relationship is created.",
  footerEnglishNote:
    "Notices and complaint forms are drafted in English, the working language of consumer commissions.",
  configTitle: "API key not set — local mode",
  configBody:
    "No optional service keys detected. Voice drafting, SHA-256 evidence sealing and PDF export run on this device; the server-side statutory cross-check is off.",
  configDismiss: "Dismiss",
};

const hi: Dict = {
  navHow: "यह कैसे काम करता है",
  navRights: "आपके अधिकार",
  navSafety: "निजता और सुरक्षा",
  consentTitle: "आपकी सहमति, हर उद्देश्य के लिए अलग",
  consentIntro:
    "डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम, 2023 के तहत आप तय करते हैं कि आपके डेटा का क्या होगा। कोई विकल्प पहले से चुना नहीं है, और आप कभी भी सहमति वापस ले सकते हैं।",
  consentTranscription: "मेरी आवाज़ को इसी डिवाइस पर टेक्स्ट बनाएं",
  consentTranscriptionWhy:
    "माइक्रोफ़ोन केवल तब उपयोग होता है जब ऑर्ब सुन रहा हो। न्यायमित्र कोई ऑडियो रिकॉर्डिंग नहीं रखता।",
  consentMapping: "मेरी शिकायत को कानूनी धाराओं से जोड़ें",
  consentMappingWhy:
    "आपकी बात का उपयोग उपभोक्ता संरक्षण अधिनियम की धाराएं चुनने और नोटिस तैयार करने के लिए होता है।",
  consentStorage: "मेरा ड्राफ़्ट केवल इसी डिवाइस पर रखें",
  consentStorageWhy:
    "ड्राफ़्ट आपके ब्राउज़र में ही रहता है। कोई खाता नहीं, कोई क्लाउड प्रति नहीं, कोई ट्रैकिंग नहीं।",
  consentAccept: "सहमत हूं और आगे बढ़ें",
  consentDoc: "पूरा DPDP सहमति नोट पढ़ें",
  heroEyebrow: "उपभोक्ता संरक्षण अधिनियम, 2019 · आईटी अधिनियम धारा 66D",
  heroTitle: "एक बार बोलिए। नोटिस लेकर जाइए।",
  heroBody:
    "न्यायमित्र आपकी भाषा में सुनता है, आपकी शिकायत को सही धाराओं से जोड़ता है, सबूतों को SHA-256 से सुरक्षित करता है और आज ही भेजने योग्य कानूनी नोटिस तैयार करता है।",
  statNchLabel: "राष्ट्रीय उपभोक्ता हेल्पलाइन",
  statLimitLabel: "उपभोक्ता शिकायत दर्ज करने की अवधि",
  statSealLabel: "सबूत आपके डिवाइस पर सुरक्षित",
  voiceTitle: "बताइए क्या हुआ",
  voiceBody:
    "सहज बोलिए। नाम, राशि और तारीख बाद में बदली जा सकती है — एक्सपोर्ट करने तक कुछ भी कहीं नहीं भेजा जाता।",
  orbIdle: "बोलने के लिए ऑर्ब दबाएं",
  orbListening: "सुन रहे हैं… सहज बोलिए",
  orbUnsupported: "इस ब्राउज़र में आवाज़ इनपुट उपलब्ध नहीं है। नीचे लिखें।",
  orbDenied: "माइक्रोफ़ोन की अनुमति नहीं मिली। आप लिखकर बता सकते हैं।",
  ctaSpeak: "अपनी शिकायत बोलिए",
  ctaStop: "सुनना बंद करें",
  ctaType: "लिखकर बताएं",
  languageLabel: "भाषा",
  transcriptLabel: "ट्रांसक्रिप्ट — कुछ भी बदल सकते हैं",
  transcriptPlaceholder:
    "उदाहरण: 3 नवंबर को मैंने एक ऑनलाइन विक्रेता को वॉशिंग मशीन के लिए 12,499 रुपये दिए। सामान नहीं आया और रिफंड से मना कर दिया गया।",
  mapLabel: "मेरी शिकायत मिलाएं",
  evidenceTitle: "सबूत तिजोरी",
  evidenceBody:
    "फ़ाइलों का हैश इसी डिवाइस पर बनता है, अपलोड नहीं होता। केवल नाम, आकार और SHA-256 रखा जाता है।",
  dropLabel: "फ़ाइलें यहां छोड़ें, या चुनें",
  manifestLabel: "सबूत मैनिफ़ेस्ट",
  noEvidence: "अभी कोई सबूत जोड़ा नहीं गया।",
  noticeTitle: "आपका कानूनी नोटिस",
  downloadLabel: "PDF डाउनलोड करें",
  printLabel: "प्रिंट / PDF के रूप में सहेजें",
  copyLabel: "टेक्स्ट कॉपी करें",
  purge: "मेरा डेटा मिटाएं",
  purgeDone: "सारा स्थानीय डेटा मिटा दिया गया।",
  footerDisclaimer:
    "केवल स्वयं-सहायता कानूनी जानकारी। यह कानूनी सलाह नहीं है। कोई अधिवक्ता-मुवक्किल संबंध नहीं बनता।",
  footerEnglishNote:
    "नोटिस और शिकायत फ़ॉर्म अंग्रेज़ी में तैयार होते हैं, जो उपभोक्ता आयोगों की कार्यभाषा है।",
  configTitle: "API कुंजी सेट नहीं है — स्थानीय मोड",
  configBody:
    "कोई वैकल्पिक सेवा कुंजी नहीं मिली। आवाज़ से मसौदा, SHA-256 सबूत सुरक्षा और PDF निर्यात इसी डिवाइस पर काम करते हैं; सर्वर-आधारित कानूनी जाँच बंद है।",
  configDismiss: "हटाएं",
};

const ml: Dict = {
  navHow: "ഇത് എങ്ങനെ പ്രവർത്തിക്കുന്നു",
  navRights: "നിങ്ങളുടെ അവകാശങ്ങൾ",
  navSafety: "സ്വകാര്യതയും സുരക്ഷയും",
  consentTitle: "ഓരോ ഉദ്ദേശ്യത്തിനും വെവ്വേറെ സമ്മതം",
  consentIntro:
    "ഡിജിറ്റൽ വ്യക്തിഗത ഡാറ്റ സംരക്ഷണ നിയമം, 2023 പ്രകാരം നിങ്ങളുടെ ഡാറ്റ എങ്ങനെ ഉപയോഗിക്കണമെന്ന് നിങ്ങൾ തീരുമാനിക്കുന്നു. ഒരു ഓപ്ഷനും മുൻകൂട്ടി തിരഞ്ഞെടുത്തിട്ടില്ല, എപ്പോൾ വേണമെങ്കിലും സമ്മതം പിൻവലിക്കാം.",
  consentTranscription: "എന്റെ സംസാരം ഈ ഉപകരണത്തിൽ തന്നെ എഴുത്താക്കുക",
  consentTranscriptionWhy:
    "ഓർബ് കേൾക്കുമ്പോൾ മാത്രമാണ് മൈക്രോഫോൺ ഉപയോഗിക്കുന്നത്. ന്യായമിത്ര ഓഡിയോ റെക്കോർഡിംഗ് സൂക്ഷിക്കുന്നില്ല.",
  consentMapping: "എന്റെ പരാതി നിയമവകുപ്പുകളുമായി ബന്ധിപ്പിക്കുക",
  consentMappingWhy:
    "ഉപഭോക്തൃ സംരക്ഷണ നിയമത്തിലെ വകുപ്പുകൾ തിരഞ്ഞെടുക്കാനും നോട്ടീസ് തയ്യാറാക്കാനും നിങ്ങളുടെ വിവരണം ഉപയോഗിക്കുന്നു.",
  consentStorage: "എന്റെ ഡ്രാഫ്റ്റ് ഈ ഉപകരണത്തിൽ മാത്രം സൂക്ഷിക്കുക",
  consentStorageWhy:
    "ഡ്രാഫ്റ്റ് നിങ്ങളുടെ ബ്രൗസറിൽ മാത്രം. അക്കൗണ്ടില്ല, ക്ലൗഡ് പകർപ്പില്ല, ട്രാക്കിംഗില്ല.",
  consentAccept: "സമ്മതിച്ച് തുടരുക",
  consentDoc: "പൂർണ്ണ DPDP സമ്മത കുറിപ്പ് വായിക്കുക",
  heroEyebrow: "ഉപഭോക്തൃ സംരക്ഷണ നിയമം, 2019 · IT നിയമം വകുപ്പ് 66D",
  heroTitle: "ഒരിക്കൽ പറയൂ. നോട്ടീസുമായി പുറത്തിറങ്ങൂ.",
  heroBody:
    "ന്യായമിത്ര നിങ്ങളുടെ ഭാഷയിൽ കേൾക്കുന്നു, പരാതി ശരിയായ വകുപ്പുകളുമായി ബന്ധിപ്പിക്കുന്നു, തെളിവുകൾ SHA-256 ഉപയോഗിച്ച് സീൽ ചെയ്യുന്നു, ഇന്ന് അയക്കാവുന്ന നിയമനോട്ടീസ് തയ്യാറാക്കുന്നു.",
  statNchLabel: "ദേശീയ ഉപഭോക്തൃ ഹെൽപ്പ്‌ലൈൻ",
  statLimitLabel: "പരാതി നൽകാനുള്ള കാലപരിധി",
  statSealLabel: "തെളിവുകൾ നിങ്ങളുടെ ഉപകരണത്തിൽ സീൽ ചെയ്തു",
  voiceTitle: "എന്ത് സംഭവിച്ചുവെന്ന് പറയൂ",
  voiceBody:
    "സ്വാഭാവികമായി സംസാരിക്കൂ. പേരുകളും തുകയും തീയതിയും പിന്നീട് തിരുത്താം — എക്സ്പോർട്ട് ചെയ്യുന്നതുവരെ ഒന്നും അയക്കില്ല.",
  orbIdle: "സംസാരിക്കാൻ ഓർബ് ടാപ്പ് ചെയ്യൂ",
  orbListening: "കേൾക്കുന്നു… സ്വാഭാവികമായി പറയൂ",
  orbUnsupported: "ഈ ബ്രൗസറിൽ ശബ്ദ ഇൻപുട്ട് ലഭ്യമല്ല. താഴെ ടൈപ്പ് ചെയ്യൂ.",
  orbDenied: "മൈക്രോഫോൺ അനുമതി നിഷേധിച്ചു. എഴുതി നൽകാം.",
  ctaSpeak: "പരാതി പറയൂ",
  ctaStop: "കേൾക്കുന്നത് നിർത്തൂ",
  ctaType: "ടൈപ്പ് ചെയ്യൂ",
  languageLabel: "ഭാഷ",
  transcriptLabel: "ട്രാൻസ്ക്രിപ്റ്റ് — എന്തും തിരുത്താം",
  transcriptPlaceholder:
    "ഉദാഹരണം: നവംബർ 3-ന് വാഷിംഗ് മെഷീനിനായി ഒരു ഓൺലൈൻ വിൽപ്പനക്കാരന് 12,499 രൂപ നൽകി. സാധനം എത്തിയില്ല, റീഫണ്ടും നിഷേധിച്ചു.",
  mapLabel: "എന്റെ പരാതി ബന്ധിപ്പിക്കൂ",
  evidenceTitle: "തെളിവ് നിലവറ",
  evidenceBody:
    "ഫയലുകൾ ഈ ഉപകരണത്തിൽ ഹാഷ് ചെയ്യുന്നു, അപ്‌ലോഡ് ചെയ്യില്ല. പേര്, വലിപ്പം, SHA-256 എന്നിവ മാത്രം സൂക്ഷിക്കുന്നു.",
  dropLabel: "ഫയലുകൾ ഇവിടെ ഇടൂ, അല്ലെങ്കിൽ തിരഞ്ഞെടുക്കൂ",
  manifestLabel: "തെളിവ് മാനിഫെസ്റ്റ്",
  noEvidence: "ഇതുവരെ തെളിവുകളൊന്നും ചേർത്തിട്ടില്ല.",
  noticeTitle: "നിങ്ങളുടെ നിയമനോട്ടീസ്",
  downloadLabel: "PDF ഡൗൺലോഡ്",
  printLabel: "പ്രിന്റ് / PDF ആയി സേവ് ചെയ്യൂ",
  copyLabel: "ടെക്സ്റ്റ് പകർത്തൂ",
  purge: "എന്റെ ഡാറ്റ മായ്ക്കൂ",
  purgeDone: "എല്ലാ ലോക്കൽ ഡാറ്റയും മായ്ച്ചു.",
  footerDisclaimer:
    "സ്വയം സഹായ നിയമ വിവരങ്ങൾ മാത്രം. ഇത് നിയമോപദേശമല്ല. അഭിഭാഷക-കക്ഷി ബന്ധം ഉണ്ടാകുന്നില്ല.",
  footerEnglishNote:
    "നോട്ടീസുകളും പരാതി ഫോമുകളും ഇംഗ്ലീഷിൽ തയ്യാറാക്കുന്നു; അതാണ് ഉപഭോക്തൃ കമ്മീഷനുകളുടെ പ്രവർത്തന ഭാഷ.",
  configTitle: "API കീ സെറ്റ് ചെയ്തിട്ടില്ല — ലോക്കൽ മോഡ്",
  configBody:
    "ഓപ്ഷണൽ സേവന കീകൾ കണ്ടെത്തിയില്ല. ശബ്ദ ഡ്രാഫ്റ്റിംഗ്, SHA-256 തെളിവ് സീലിംഗ്, PDF എക്സ്പോർട്ട് എന്നിവ ഈ ഉപകരണത്തിൽ പ്രവർത്തിക്കുന്നു; സർവർ നിയമ പരിശോധന ഓഫാണ്.",
  configDismiss: "ഒഴിവാക്കുക",
};

const ta: Dict = {
  navHow: "இது எப்படி வேலை செய்கிறது",
  navRights: "உங்கள் உரிமைகள்",
  navSafety: "தனியுரிமை மற்றும் பாதுகாப்பு",
  consentTitle: "ஒவ்வொரு நோக்கத்திற்கும் தனித்தனி ஒப்புதல்",
  consentIntro:
    "டிஜிட்டல் தனிநபர் தரவு பாதுகாப்புச் சட்டம், 2023 இன் கீழ் உங்கள் தரவு எப்படி பயன்படுத்தப்பட வேண்டும் என்பதை நீங்கள் தேர்வு செய்கிறீர்கள். எந்த விருப்பமும் முன்கூட்டியே தேர்ந்தெடுக்கப்படவில்லை; எப்போது வேண்டுமானாலும் ஒப்புதலை வாபஸ் பெறலாம்.",
  consentTranscription: "என் பேச்சை இந்தச் சாதனத்திலேயே எழுத்தாக்கு",
  consentTranscriptionWhy:
    "ஆர்ப் கேட்கும் நேரத்தில் மட்டுமே மைக்ரோஃபோன் பயன்படும். நியாயமித்ரா எந்த ஒலிப்பதிவையும் சேமிக்காது.",
  consentMapping: "என் புகாரை சட்டப் பிரிவுகளுடன் இணை",
  consentMappingWhy:
    "நுகர்வோர் பாதுகாப்புச் சட்டப் பிரிவுகளைத் தேர்ந்தெடுத்து அறிவிப்பை உருவாக்க உங்கள் விவரம் பயன்படுகிறது.",
  consentStorage: "என் வரைவை இந்தச் சாதனத்தில் மட்டும் வைத்திரு",
  consentStorageWhy:
    "வரைவு உங்கள் உலாவியில் மட்டுமே. கணக்கு இல்லை, கிளவுட் நகல் இல்லை, கண்காணிப்பு இல்லை.",
  consentAccept: "ஒப்புக்கொண்டு தொடரவும்",
  consentDoc: "முழு DPDP ஒப்புதல் குறிப்பைப் படிக்கவும்",
  heroEyebrow: "நுகர்வோர் பாதுகாப்புச் சட்டம், 2019 · IT சட்டம் பிரிவு 66D",
  heroTitle: "ஒருமுறை பேசுங்கள். அறிவிப்புடன் வெளியேறுங்கள்.",
  heroBody:
    "நியாயமித்ரா உங்கள் மொழியில் கேட்கிறது, புகாரை சரியான சட்டப் பிரிவுகளுடன் இணைக்கிறது, ஆதாரங்களை SHA-256 மூலம் பாதுகாக்கிறது, இன்றே அனுப்பத்தக்க சட்ட அறிவிப்பை உருவாக்குகிறது.",
  statNchLabel: "தேசிய நுகர்வோர் உதவி எண்",
  statLimitLabel: "புகார் அளிக்கும் கால வரம்பு",
  statSealLabel: "ஆதாரங்கள் உங்கள் சாதனத்தில் பாதுகாக்கப்பட்டன",
  voiceTitle: "என்ன நடந்தது என்று சொல்லுங்கள்",
  voiceBody:
    "இயல்பாகப் பேசுங்கள். பெயர், தொகை, தேதி பின்னர் திருத்தலாம் — ஏற்றுமதி செய்யும் வரை எதுவும் அனுப்பப்படாது.",
  orbIdle: "பேச ஆர்பைத் தட்டவும்",
  orbListening: "கேட்கிறோம்… இயல்பாகப் பேசுங்கள்",
  orbUnsupported: "இந்த உலாவியில் குரல் உள்ளீடு இல்லை. கீழே தட்டச்சு செய்யுங்கள்.",
  orbDenied: "மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. தட்டச்சு செய்யலாம்.",
  ctaSpeak: "உங்கள் புகாரைப் பேசுங்கள்",
  ctaStop: "கேட்பதை நிறுத்து",
  ctaType: "தட்டச்சு செய்",
  languageLabel: "மொழி",
  transcriptLabel: "எழுத்தாக்கம் — எதையும் திருத்தலாம்",
  transcriptPlaceholder:
    "உதாரணம்: நவம்பர் 3 அன்று சலவை இயந்திரத்திற்காக ஆன்லைன் விற்பனையாளருக்கு ரூ.12,499 செலுத்தினேன். பொருள் வரவில்லை, பணம் திரும்பத் தர மறுத்துவிட்டார்கள்.",
  mapLabel: "என் புகாரை இணை",
  evidenceTitle: "ஆதாரப் பெட்டகம்",
  evidenceBody:
    "கோப்புகள் இந்தச் சாதனத்திலேயே ஹாஷ் செய்யப்படும், பதிவேற்றப்படாது. பெயர், அளவு, SHA-256 மட்டுமே சேமிக்கப்படும்.",
  dropLabel: "கோப்புகளை இங்கே இடுங்கள், அல்லது தேர்ந்தெடுங்கள்",
  manifestLabel: "ஆதார பட்டியல்",
  noEvidence: "இன்னும் ஆதாரங்கள் சேர்க்கப்படவில்லை.",
  noticeTitle: "உங்கள் சட்ட அறிவிப்பு",
  downloadLabel: "PDF பதிவிறக்கம்",
  printLabel: "அச்சிடு / PDF ஆக சேமி",
  copyLabel: "உரையை நகலெடு",
  purge: "என் தரவை அழி",
  purgeDone: "அனைத்து உள்ளூர் தரவும் அழிக்கப்பட்டது.",
  footerDisclaimer:
    "சுய உதவி சட்டத் தகவல் மட்டுமே. இது சட்ட ஆலோசனை அல்ல. வழக்கறிஞர்-வாடிக்கையாளர் உறவு உருவாகாது.",
  footerEnglishNote:
    "அறிவிப்புகளும் புகார் படிவங்களும் ஆங்கிலத்தில் தயாரிக்கப்படுகின்றன; அதுவே நுகர்வோர் ஆணையங்களின் பணி மொழி.",
  configTitle: "API விசை அமைக்கப்படவில்லை — உள்ளூர் பயன்முறை",
  configBody:
    "விருப்பச் சேவை விசைகள் எதுவும் கிடைக்கவில்லை. குரல் வரைவு, SHA-256 ஆதாரப் பாதுகாப்பு, PDF ஏற்றுமதி இந்தச் சாதனத்தில் இயங்கும்; சேவையகச் சட்டச் சரிபார்ப்பு அணைக்கப்பட்டுள்ளது.",
  configDismiss: "நீக்கு",
};

const te: Dict = {
  navHow: "ఇది ఎలా పనిచేస్తుంది",
  navRights: "మీ హక్కులు",
  navSafety: "గోప్యత మరియు భద్రత",
  consentTitle: "ప్రతి ప్రయోజనానికి విడిగా సమ్మతి",
  consentIntro:
    "డిజిటల్ వ్యక్తిగత డేటా రక్షణ చట్టం, 2023 ప్రకారం మీ డేటాతో ఏమి జరగాలో మీరే నిర్ణయిస్తారు. ఏ ఎంపికా ముందుగానే ఎంచుకోబడదు, ఎప్పుడైనా సమ్మతిని ఉపసంహరించుకోవచ్చు.",
  consentTranscription: "నా మాటను ఈ పరికరంలోనే వచనంగా మార్చు",
  consentTranscriptionWhy:
    "ఆర్బ్ వినే సమయంలో మాత్రమే మైక్రోఫోన్ ఉపయోగించబడుతుంది. న్యాయమిత్ర ఏ ఆడియో రికార్డింగ్‌ను నిల్వ చేయదు.",
  consentMapping: "నా ఫిర్యాదును చట్టపరమైన సెక్షన్లతో అనుసంధానించు",
  consentMappingWhy:
    "వినియోగదారుల రక్షణ చట్టంలోని సెక్షన్లను ఎంచుకోవడానికి, నోటీసు తయారు చేయడానికి మీ వివరణ ఉపయోగించబడుతుంది.",
  consentStorage: "నా డ్రాఫ్ట్‌ను ఈ పరికరంలో మాత్రమే ఉంచు",
  consentStorageWhy:
    "డ్రాఫ్ట్ మీ బ్రౌజర్‌లోనే ఉంటుంది. ఖాతా లేదు, క్లౌడ్ ప్రతి లేదు, ట్రాకింగ్ లేదు.",
  consentAccept: "అంగీకరించి కొనసాగండి",
  consentDoc: "పూర్తి DPDP సమ్మతి నోట్ చదవండి",
  heroEyebrow: "వినియోగదారుల రక్షణ చట్టం, 2019 · IT చట్టం సెక్షన్ 66D",
  heroTitle: "ఒకసారి మాట్లాడండి. నోటీసుతో బయటకు వెళ్లండి.",
  heroBody:
    "న్యాయమిత్ర మీ భాషలో వింటుంది, ఫిర్యాదును సరైన సెక్షన్లతో అనుసంధానిస్తుంది, ఆధారాలను SHA-256 తో సీల్ చేస్తుంది, ఈరోజే పంపగల చట్టపరమైన నోటీసును తయారు చేస్తుంది.",
  statNchLabel: "జాతీయ వినియోగదారుల హెల్ప్‌లైన్",
  statLimitLabel: "ఫిర్యాదు దాఖలు చేయడానికి గడువు",
  statSealLabel: "ఆధారాలు మీ పరికరంలో సీల్ చేయబడ్డాయి",
  voiceTitle: "ఏం జరిగిందో చెప్పండి",
  voiceBody:
    "సహజంగా మాట్లాడండి. పేర్లు, మొత్తాలు, తేదీలు తర్వాత సవరించవచ్చు — ఎగుమతి చేసే వరకు ఏదీ పంపబడదు.",
  orbIdle: "మాట్లాడటానికి ఆర్బ్‌ను నొక్కండి",
  orbListening: "వినిపిస్తోంది… సహజంగా మాట్లాడండి",
  orbUnsupported: "ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్ లేదు. క్రింద టైప్ చేయండి.",
  orbDenied: "మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. టైప్ చేసి చెప్పవచ్చు.",
  ctaSpeak: "మీ ఫిర్యాదు చెప్పండి",
  ctaStop: "వినడం ఆపండి",
  ctaType: "టైప్ చేయండి",
  languageLabel: "భాష",
  transcriptLabel: "ట్రాన్స్‌క్రిప్ట్ — ఏదైనా సవరించవచ్చు",
  transcriptPlaceholder:
    "ఉదాహరణ: నవంబర్ 3న వాషింగ్ మెషీన్ కోసం ఆన్‌లైన్ విక్రేతకు రూ.12,499 చెల్లించాను. వస్తువు రాలేదు, రిఫండ్ కూడా నిరాకరించారు.",
  mapLabel: "నా ఫిర్యాదును అనుసంధానించు",
  evidenceTitle: "ఆధారాల ఖజానా",
  evidenceBody:
    "ఫైళ్లు ఈ పరికరంలోనే హాష్ చేయబడతాయి, అప్‌లోడ్ కావు. పేరు, పరిమాణం, SHA-256 మాత్రమే నిల్వ ఉంటాయి.",
  dropLabel: "ఫైళ్లను ఇక్కడ వదలండి, లేదా ఎంచుకోండి",
  manifestLabel: "ఆధారాల మానిఫెస్ట్",
  noEvidence: "ఇంకా ఆధారాలు జోడించలేదు.",
  noticeTitle: "మీ చట్టపరమైన నోటీసు",
  downloadLabel: "PDF డౌన్‌లోడ్",
  printLabel: "ప్రింట్ / PDF గా సేవ్ చేయండి",
  copyLabel: "వచనాన్ని కాపీ చేయండి",
  purge: "నా డేటాను తొలగించు",
  purgeDone: "స్థానిక డేటా మొత్తం తొలగించబడింది.",
  footerDisclaimer:
    "స్వయం సహాయ చట్ట సమాచారం మాత్రమే. ఇది న్యాయ సలహా కాదు. న్యాయవాది-క్లయింట్ సంబంధం ఏర్పడదు.",
  footerEnglishNote:
    "నోటీసులు, ఫిర్యాదు ఫారాలు ఇంగ్లీషులో తయారవుతాయి; అదే వినియోగదారుల కమిషన్ల పని భాష.",
  configTitle: "API కీ సెట్ చేయలేదు — స్థానిక మోడ్",
  configBody:
    "ఏ ఐచ్ఛిక సేవా కీలూ కనుగొనబడలేదు. వాయిస్ డ్రాఫ్టింగ్, SHA-256 ఆధారాల సీలింగ్, PDF ఎగుమతి ఈ పరికరంలోనే పనిచేస్తాయి; సర్వర్ చట్టపరమైన తనిఖీ ఆఫ్‌లో ఉంది.",
  configDismiss: "తీసివేయి",
};

export const DICTIONARIES: Record<LanguageCode, Dict> = { en, hi, ml, ta, te };

export function t(language: LanguageCode): Dict {
  return DICTIONARIES[language] ?? en;
}
