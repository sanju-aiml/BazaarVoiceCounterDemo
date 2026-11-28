export type Phase =
  | "IDLE"
  | "LISTENING_BUYER"
  | "TRANSLATING_PRIVATE"
  | "WHISPERING_TIP"
  | "LISTENING_SELLER"
  | "SPEAKING_PUBLIC"
  | "CLARIFYING_ERROR"
  | "LOCKING_DEAL"
  | "RECEIPT_SENT";
export const languages = ["Telugu", "Hindi", "English", "Tamil", "Kannada", "Marathi"];
export const shops = [
  "Kirana & Groceries",
  "Clothing & Textiles",
  "Electronics & Mobile Accessories",
  "Pharmacy & Medical Store",
  "Bakery, Sweets & Dairy",
  "Footwear & Bags",
  "Hardware & Electricals",
  "Gold, Silver & Ornaments",
];
export const scenarios = [
  {
    title: "Price objection",
    subtitle: "Rude slang, polite intent",
    transcript: "“₹1,200? Kya bakwaas price hai! Kuch toh kam karo.”",
    intent: "The customer feels ₹1,200 is too high and would like a better price.",
    rude: true,
    uncertain: false,
  },
  {
    title: "Seller counter-offer",
    subtitle: "A little flexibility goes far",
    transcript: "“I can offer this for ₹1,080, with a 7-day exchange.”",
    intent: "The seller is offering a 10% discount with clear exchange terms.",
    rude: false,
    uncertain: false,
  },
  {
    title: "Loud market noise",
    subtitle: "Clarity before commitment",
    transcript: "“[Market noise] … price … [unclear] … nine …”",
    intent:
      "There is too much background noise to identify a reliable price. Please ask the customer to repeat.",
    rude: false,
    uncertain: true,
  },
  {
    title: "Misheard price",
    subtitle: "₹1,080 or ₹1,800?",
    transcript: "“Did you say one thousand eighty or one thousand eight hundred?”",
    intent: "The price is ambiguous. Confirm ₹1,080 explicitly before continuing.",
    rude: false,
    uncertain: true,
  },
  {
    title: "Lock & confirm",
    subtitle: "One clear agreement",
    transcript: "“₹1,080 works. Please confirm the exchange policy.”",
    intent: "The customer accepts the offer and wants the final terms confirmed.",
    rude: false,
    uncertain: false,
  },
];
export const politeIntent: Record<string, string> = {
  Telugu: "కస్టమర్‌కు ₹1,200 ధర ఎక్కువగా అనిపిస్తోంది. కొంచెం తగ్గించమని అడుగుతున్నారు.",
  Hindi: "ग्राहक को ₹1,200 की कीमत ज़्यादा लग रही है। वे थोड़ी छूट चाहते हैं।",
  English: "The customer feels ₹1,200 is too high and would like a better price.",
  Tamil: "வாடிக்கையாளர் ₹1,200 விலை அதிகம் என்று நினைக்கிறார். சிறிது தள்ளுபடி விரும்புகிறார்.",
  Kannada: "ಗ್ರಾಹಕರಿಗೆ ₹1,200 ಬೆಲೆ ಹೆಚ್ಚಾಗಿದೆ ಎನಿಸುತ್ತಿದೆ. ಸ್ವಲ್ಪ ರಿಯಾಯಿತಿ ಬಯಸುತ್ತಾರೆ.",
  Marathi: "ग्राहकाला ₹1,200 किंमत जास्त वाटत आहे. त्यांना थोडी सूट हवी आहे.",
};
export const publicOffer: Record<string, (price: string) => string> = {
  Telugu: (p) => `మీ కోసం ప్రత్యేక ధర ${p}. 7 రోజుల్లో మార్పిడి చేసుకోవచ్చు.`,
  Hindi: (p) => `आपके लिए खास कीमत ${p}। 7 दिन में एक्सचेंज की सुविधा है।`,
  English: (p) => `A special price of ${p}, just for you. Exchange available within 7 days.`,
  Tamil: (p) => `உங்களுக்கான சிறப்பு விலை ${p}. 7 நாட்களுக்குள் மாற்றிக்கொள்ளலாம்.`,
  Kannada: (p) => `ನಿಮಗಾಗಿ ವಿಶೇಷ ಬೆಲೆ ${p}. 7 ದಿನಗಳಲ್ಲಿ ವಿನಿಮಯ ಲಭ್ಯವಿದೆ.`,
  Marathi: (p) => `तुमच्यासाठी खास किंमत ${p}. 7 दिवसांत एक्सचेंज उपलब्ध.`,
};
export const scenarioIntents: Record<string, string[]> = {
  English: scenarios.map((s) => s.intent),
  Telugu: [
    politeIntent.Telugu,
    "విక్రేత 10% తగ్గింపుతో పాటు స్పష్టమైన మార్పిడి నిబంధనలను అందిస్తున్నారు.",
    "నేపథ్య శబ్దం వల్ల ధర స్పష్టంగా వినబడలేదు. కస్టమర్‌ను మళ్లీ చెప్పమని అడగండి.",
    "ధర స్పష్టంగా లేదు. కొనసాగడానికి ముందు ₹1,080 అని నిర్ధారించండి.",
    "కస్టమర్ ధరను అంగీకరించారు. చివరి నిబంధనలను నిర్ధారించాలనుకుంటున్నారు.",
  ],
  Hindi: [
    politeIntent.Hindi,
    "विक्रेता स्पष्ट एक्सचेंज शर्तों के साथ 10% छूट दे रहे हैं।",
    "बाज़ार के शोर में कीमत साफ़ नहीं सुनाई दी। ग्राहक से दोबारा पूछें।",
    "कीमत स्पष्ट नहीं है। आगे बढ़ने से पहले ₹1,080 की पुष्टि करें।",
    "ग्राहक ने कीमत स्वीकार कर ली है और अंतिम शर्तों की पुष्टि चाहते हैं।",
  ],
  Tamil: [
    politeIntent.Tamil,
    "விற்பனையாளர் தெளிவான மாற்று விதிகளுடன் 10% தள்ளுபடி வழங்குகிறார்.",
    "பின்னணி இரைச்சலால் விலை தெளிவாகக் கேட்கவில்லை. மீண்டும் கேளுங்கள்.",
    "விலை தெளிவாக இல்லை. தொடர்வதற்கு முன் ₹1,080 என்பதை உறுதிப்படுத்தவும்.",
    "வாடிக்கையாளர் விலையை ஏற்றுக்கொண்டார். இறுதி விதிகளை உறுதிப்படுத்த விரும்புகிறார்.",
  ],
  Kannada: [
    politeIntent.Kannada,
    "ಮಾರಾಟಗಾರರು ಸ್ಪಷ್ಟ ವಿನಿಮಯ ನಿಯಮಗಳೊಂದಿಗೆ 10% ರಿಯಾಯಿತಿ ನೀಡುತ್ತಿದ್ದಾರೆ.",
    "ಹಿನ್ನೆಲೆ ಶಬ್ದದಿಂದ ಬೆಲೆ ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಹೇಳಲು ಕೇಳಿ.",
    "ಬೆಲೆ ಸ್ಪಷ್ಟವಾಗಿಲ್ಲ. ಮುಂದುವರಿಯುವ ಮೊದಲು ₹1,080 ಎಂದು ಖಚಿತಪಡಿಸಿ.",
    "ಗ್ರಾಹಕರು ಬೆಲೆಯನ್ನು ಒಪ್ಪಿದ್ದಾರೆ. ಅಂತಿಮ ನಿಯಮಗಳನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಲು ಬಯಸುತ್ತಾರೆ.",
  ],
  Marathi: [
    politeIntent.Marathi,
    "विक्रेता स्पष्ट एक्सचेंज अटींसह 10% सवलत देत आहे.",
    "बाजारातील गोंगाटामुळे किंमत स्पष्ट ऐकू आली नाही. ग्राहकाला पुन्हा विचारा.",
    "किंमत स्पष्ट नाही. पुढे जाण्यापूर्वी ₹1,080 असल्याची खात्री करा.",
    "ग्राहकाने किंमत मान्य केली आहे आणि अंतिम अटींची खात्री करायची आहे.",
  ],
};


