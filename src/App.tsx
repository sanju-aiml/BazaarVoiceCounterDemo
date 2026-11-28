import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  Check,
  CheckCheck,
  ChevronDown,
  Download,
  Headphones,
  Languages,
  LockKeyhole,
  Mic,
  Pause,
  Play,
  RefreshCw,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Volume2,
  Wifi,
  X,
  AlertTriangle,
  MessageCircle,
} from "lucide-react";
import Landing from "./Landing";
import { Logo, Wave } from "./components";
import { languages, shops, scenarios, scenarioIntents, publicOffer, type Phase } from "./scenarios";
import AuthScreen from "./AuthScreen";
import { BusinessPortal, CustomerPortal } from "./Portals";
import {
  clearSession,
  markDealPaid,
  readAccounts,
  readActiveItem,
  readConnections,
  readSession,
  readStoreItems,
  readPaidDeals,
  saveAccount,
  saveDeal,
  writePendingDeal,
  writeActiveItem,
  type Account,
  type BusinessAccount,
  type CustomerAccount,
  type DealReceipt,
  type StoreItem,
} from "./authStore";

type Setup = {
  seller: string;
  buyer: string;
  shop: string;
  offer: string;
  cap: number;
  policy: string;
  audio: string;
};
const initial: Setup = {
  seller: "Telugu",
  buyer: "Hindi",
  shop: "Kirana & Groceries",
  offer: "10% off until tonight.",
  cap: 15,
  policy: "7-day exchange, no cash refund.",
  audio: "Single-device demo",
};
const LIST_PRICE = 1200;
const money = (n: number) => `₹${n.toLocaleString("en-IN")}`;
type SpeechResult = { results: { transcript: string }[][] };
type Recognition = {
  lang: string;
  interimResults: boolean;
  onresult: ((e: SpeechResult) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
declare global {
  interface Window {
    SpeechRecognition?: new () => Recognition;
    webkitSpeechRecognition?: new () => Recognition;
  }
}
const locales: Record<string, string> = {
  Telugu: "te-IN",
  Hindi: "hi-IN",
  English: "en-IN",
  Tamil: "ta-IN",
  Kannada: "kn-IN",
  Marathi: "mr-IN",
};

type SellerTipTemplate = {
  offer: (price: string, savings: string, discount: number, cap: number, capped: boolean) => string;
  unknown: (listedPrice: string) => string;
};

const sellerTipTemplates: Record<string, SellerTipTemplate> = {
  Telugu: {
    offer: (price, savings, discount, cap, capped) =>
      price + " వద్ద ఆఫర్ చేయండి; కస్టమర్ " + savings + " ఆదా చేస్తారు (" + discount + "% తగ్గింపు). " +
      (capped ? "మీ ప్రైవేట్ పరిమితి ఈ ఆఫర్‌ను " + discount + "%కి పరిమితం చేస్తుంది." : "ఇది మీ " + cap + "% డిస్కౌంట్ పరిమితిలో ఉంది.") +
      " తక్కువ బడ్జెట్ కావాలంటే ₹900కు వేరే ఉత్పత్తిని చూపండి; ఈ వస్తువు ధరను ₹900కు తగ్గించవద్దు.",
    unknown: (price) =>
      "ఆఫర్‌లో లెక్కించగల శాతం లేదు. జాబితా ధర " + price + " ఉంచండి; ₹900 బడ్జెట్‌కు వేరే ఉత్పత్తిని చూపండి.",
  },
  Hindi: {
    offer: (price, savings, discount, cap, capped) =>
      price + " की पेशकश करें; ग्राहक " + savings + " बचाएँगे (" + discount + "% छूट)। " +
      (capped ? "आपकी निजी सीमा इस ऑफ़र को " + discount + "% तक रखती है।" : "यह आपकी " + cap + "% छूट सीमा में है।") +
      " कम बजट हो तो ₹900 का अलग उत्पाद दिखाएँ; इस वस्तु को ₹900 तक कम न करें।",
    unknown: (price) =>
      "ऑफ़र में गणना योग्य प्रतिशत नहीं है। सूची मूल्य " + price + " रखें; ₹900 बजट के लिए अलग उत्पाद दिखाएँ।",
  },
  English: {
    offer: (price, savings, discount, cap, capped) =>
      "Offer " + price + "; the customer saves " + savings + " (" + discount + "% off). " +
      (capped ? "Your private limit caps this offer at " + discount + "%." : "This is within your " + cap + "% discount limit.") +
      " If needed, show the ₹900 alternative as a different product; do not discount this item to ₹900.",
    unknown: (price) =>
      "This offer has no percentage the demo can calculate. Keep the listed price at " + price + "; show a different product for a ₹900 budget.",
  },
  Tamil: {
    offer: (price, savings, discount, cap, capped) =>
      price + "க்கு வழங்குங்கள்; வாடிக்கையாளர் " + savings + " சேமிப்பார் (" + discount + "% தள்ளுபடி). " +
      (capped ? "உங்கள் தனிப்பட்ட வரம்பு இந்தச் சலுகையை " + discount + "% ஆகக் கட்டுப்படுத்துகிறது." : "இது உங்கள் " + cap + "% தள்ளுபடி வரம்புக்குள் உள்ளது.") +
      " குறைந்த பட்ஜெட்டிற்கு ₹900 மதிப்புள்ள வேறு பொருளைக் காட்டுங்கள்; இந்தப் பொருளின் விலையை ₹900 ஆகக் குறைக்க வேண்டாம்.",
    unknown: (price) =>
      "இந்தச் சலுகையில் கணக்கிடக்கூடிய சதவீதம் இல்லை. பட்டியல் விலை " + price + " ஆக வைத்திருந்து, ₹900 பட்ஜெட்டிற்கு வேறு பொருளைக் காட்டுங்கள்.",
  },
  Kannada: {
    offer: (price, savings, discount, cap, capped) =>
      price + "ಗೆ ನೀಡಿ; ಗ್ರಾಹಕರು " + savings + " ಉಳಿಸುತ್ತಾರೆ (" + discount + "% ರಿಯಾಯಿತಿ). " +
      (capped ? "ನಿಮ್ಮ ಖಾಸಗಿ ಮಿತಿ ಈ ಕೊಡುಗೆಯನ್ನು " + discount + "%ಕ್ಕೆ ಕಟ್ಟಿಹಾಕುತ್ತದೆ." : "ಇದು ನಿಮ್ಮ " + cap + "% ರಿಯಾಯಿತಿ ಮಿತಿಯೊಳಗೆ ಇದೆ.") +
      " ಕಡಿಮೆ ಬಜೆಟ್‌ಗೆ ₹900ರ ಬೇರೆ ಉತ್ಪನ್ನ ತೋರಿಸಿ; ಈ ವಸ್ತುವಿನ ಬೆಲೆಯನ್ನು ₹900ಕ್ಕೆ ಇಳಿಸಬೇಡಿ.",
    unknown: (price) =>
      "ಈ ಆಫರ್‌ನಲ್ಲಿ ಲೆಕ್ಕಿಸಬಹುದಾದ ಶೇಕಡಾವಾರು ಇಲ್ಲ. ಪಟ್ಟಿ ಬೆಲೆ " + price + " ಉಳಿಸಿ; ₹900 ಬಜೆಟ್‌ಗೆ ಬೇರೆ ಉತ್ಪನ್ನ ತೋರಿಸಿ.",
  },
  Marathi: {
    offer: (price, savings, discount, cap, capped) =>
      price + "ची ऑफर द्या; ग्राहक " + savings + " वाचवतील (" + discount + "% सूट). " +
      (capped ? "तुमची खाजगी मर्यादा ही ऑफर " + discount + "% पर्यंत ठेवते." : "ही तुमच्या " + cap + "% सूट मर्यादेत आहे.") +
      " कमी बजेटसाठी ₹900 चे वेगळे उत्पादन दाखवा; या वस्तूची किंमत ₹900 करू नका.",
    unknown: (price) =>
      "या ऑफरमध्ये मोजता येणारी टक्केवारी नाही. सूची किंमत " + price + " ठेवा; ₹900 बजेटसाठी वेगळे उत्पादन दाखवा.",
  },
};

function buildSellerTip(
  language: string,
  recognized: boolean,
  price: number,
  savings: number,
  discount: number,
  requestedDiscount: number,
  cap: number,
  listedPrice = LIST_PRICE,
) {
  const template = sellerTipTemplates[language] ?? sellerTipTemplates.English;
  if (!recognized) return template.unknown(money(listedPrice));
  return template.offer(
    money(price),
    money(savings),
    discount,
    cap,
    requestedDiscount > discount,
  );
}

function SetupModal({
  config,
  onClose,
  onStart,
  active,
}: {
  config: Setup;
  onClose: () => void;
  onStart: (s: Setup) => void;
  active: boolean;
}) {
  const [form, setForm] = useState(config);
  const first = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    first.current?.focus();
  }, []);
  const update = <K extends keyof Setup>(key: K, value: Setup[K]) =>
    setForm((s) => ({ ...s, [key]: value }));
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        className="modal setup-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="setup-title"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
          if (e.key === "Tab") {
            const nodes = e.currentTarget.querySelectorAll<HTMLElement>(
              "button,select,input,textarea",
            );
            const start = nodes[0],
              end = nodes[nodes.length - 1];
            if (e.shiftKey && document.activeElement === start) {
              e.preventDefault();
              end.focus();
            } else if (!e.shiftKey && document.activeElement === end) {
              e.preventDefault();
              start.focus();
            }
          }
        }}
      >
        <button className="icon-button close-button" aria-label="Close setup" onClick={onClose}>
          <X />
        </button>
        <span className="eyebrow orange">MAKE YOURSELF AT HOME</span>
        <h2 id="setup-title">
          Set up your counter<span className="orange">.</span>
        </h2>
        <p>A few details. A more natural conversation.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onStart(form);
          }}
        >
          <div className="form-grid">
            <label>
              Seller language
              <select
                ref={first}
                value={form.seller}
                onChange={(e) => update("seller", e.target.value)}
              >
                {languages.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
            <label>
              Buyer language
              <select value={form.buyer} onChange={(e) => update("buyer", e.target.value)}>
                {languages.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Shop type
            <select value={form.shop} onChange={(e) => update("shop", e.target.value)}>
              {shops.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
          <label>
            Today's offer (percentage, e.g. 10% off)
            <input
              value={form.offer}
              maxLength={120}
              onChange={(e) => update("offer", e.target.value)}
              required
            />
          </label>
          <div className="private-setting">
            <label>
              <span>
                <LockKeyhole size={14} /> Maximum discount <small>Seller only</small>
              </span>
              <div className="range-control">
                <input
                  type="range"
                  min="0"
                  max="30"
                  value={form.cap}
                  onChange={(e) => update("cap", +e.target.value)}
                />
                <output>{form.cap}%</output>
              </div>
            </label>
            <small>Private demo suggestions will stay within this limit.</small>
          </div>
          <label>
            Return or warranty policy
            <textarea
              value={form.policy}
              onChange={(e) => update("policy", e.target.value)}
              required
              maxLength={200}
              rows={2}
            />
          </label>
          <fieldset>
            <legend>Audio mode</legend>
            <div className="audio-options">
              {["Single-device demo", "Dual-channel preview"].map((mode) => (
                <label className={form.audio === mode ? "selected" : ""} key={mode}>
                  <input
                    type="radio"
                    name="audio"
                    checked={form.audio === mode}
                    onChange={() => update("audio", mode)}
                  />
                  <Headphones size={16} />
                  {mode}
                </label>
              ))}
            </div>
          </fieldset>
          <p className="form-note">
            Scripted translations & AI tips. Audio preview only — no Bluetooth routing or live
            translation.
          </p>
          <button className="button primary full" type="submit">
            {active ? "Save counter settings" : "Start counter demo"}
            <ArrowRight size={18} />
          </button>
        </form>
      </section>
    </div>
  );
}

function CounterDemo({
  account,
  onConfigSaved,
  onDealLocked,
}: {
  account: BusinessAccount;
  onConfigSaved: (setup: Setup) => void;
  onDealLocked: (deal: DealReceipt) => void;
}) {
  const [page, setPage] = useState<"landing" | "counter">("counter");
  const [setup, setSetup] = useState(false);
  const [config, setConfig] = useState<Setup>(() => ({
    seller: account.sellerLanguage,
    buyer: "Hindi",
    shop: account.category,
    offer: account.rules.offer,
    cap: account.rules.discountCap,
    policy: account.rules.policy,
    audio: account.rules.audioMode,
  }));
  const [inventory, setInventory] = useState<StoreItem[]>(() => readStoreItems(account.shopCode));
  const [selectedItem, setSelectedItem] = useState<StoreItem | undefined>(() => {
    const active = readActiveItem(account.shopCode);
    return inventory.find((item) => item.id === active) || inventory.find((item) => item.offerEnabled) || inventory[0];
  });
  const [phase, setPhase] = useState<Phase>("IDLE");
  const [scenario, setScenario] = useState(0);
  const [expanded, setExpanded] = useState(true);
  const [sellerLanguage, setSellerLanguage] = useState(initial.seller);
  const [confirmations, setConfirmations] = useState({ buyer: false, seller: false });
  const [quantity, setQuantity] = useState(1);
  const [liveText, setLiveText] = useState("");
  const [notice, setNotice] = useState("");
  const [online, setOnline] = useState(navigator.onLine);
  const [micActive, setMicActive] = useState(false);
  const [pendingDeal, setPendingDeal] = useState<DealReceipt | null>(null);
  const [paidDeals, setPaidDeals] = useState<string[]>(() => readPaidDeals());
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const recognition = useRef<Recognition | null>(null);
  const current = scenarios[scenario];
  const offerMatch = config.offer.match(/(\d{1,3})\s*%/);
  const marketPrice = selectedItem?.marketPrice ?? LIST_PRICE;
  const regularPrice = selectedItem?.regularPrice ?? LIST_PRICE;
  const requestedDiscount = selectedItem
    ? selectedItem.offerEnabled && regularPrice > 0 && selectedItem.offerPrice < regularPrice
      ? Math.max(0, Math.round(((regularPrice - selectedItem.offerPrice) / regularPrice) * 100))
      : 0
    : offerMatch ? Number(offerMatch[1]) : 0;
  const configDiscount = offerMatch ? Math.min(requestedDiscount, config.cap) : 0;
  const itemDiscount = selectedItem?.offerEnabled && regularPrice > 0 && selectedItem.offerPrice < regularPrice ? Math.min(requestedDiscount, config.cap) : 0;
  const discount = selectedItem ? itemDiscount : configDiscount;
  const offerRecognized = selectedItem ? selectedItem.offerEnabled : Boolean(offerMatch);
  const costFloor = Math.round(regularPrice * (1 - config.cap / 100));
  const price = selectedItem
    ? selectedItem.offerEnabled && selectedItem.offerPrice < regularPrice ? Math.max(selectedItem.offerPrice, costFloor) : regularPrice
    : Math.round(regularPrice * (1 - discount / 100));
  const appliedDiscount = regularPrice > 0 ? Math.max(0, Math.round(((regularPrice - price) / regularPrice) * 100)) : 0;
  const savings = marketPrice - price;
  const offerText = selectedItem
    ? selectedItem.offerEnabled ? `${appliedDiscount}% off · ${selectedItem.validity}` : "No item discount is active."
    : offerMatch ? config.offer.replace(offerMatch[0], `${discount}%`) : config.offer;
  const publicReady = ["SPEAKING_PUBLIC", "LOCKING_DEAL", "RECEIPT_SENT"].includes(phase);
  const tipReady = [
    "WHISPERING_TIP",
    "LISTENING_SELLER",
    "SPEAKING_PUBLIC",
    "LOCKING_DEAL",
    "RECEIPT_SENT",
  ].includes(phase);
  const publicMessage =
    config.policy === initial.policy
      ? publicOffer[config.buyer](money(price))
      : config.buyer === "Hindi"
        ? `आपके लिए खास कीमत ${money(price)}।`
        : config.buyer === "Telugu"
          ? `మీ కోసం ప్రత్యేక ధర ${money(price)}.`
          : `Your special price: ${money(price)}.`;
  const tip = buildSellerTip(
    sellerLanguage,
    offerRecognized,
    price,
    savings,
    appliedDiscount,
    requestedDiscount,
    config.cap,
    regularPrice,
  );
  function clear() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    window.speechSynthesis?.cancel();
    recognition.current?.stop();
    setMicActive(false);
  }
  useEffect(() => {
    const on = () => setOnline(navigator.onLine);
    window.addEventListener("online", on);
    window.addEventListener("offline", on);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", on);
      timers.current.forEach(clearTimeout);
      recognition.current?.stop();
      window.speechSynthesis?.cancel();
    };
  }, []);
  useEffect(() => {
    const refreshInventory = () => {
      const next = readStoreItems(account.shopCode);
      setInventory(next);
      setSelectedItem((current) => {
        const active = readActiveItem(account.shopCode);
        return next.find((item) => item.id === active) || next.find((item) => item.id === current?.id) || next.find((item) => item.offerEnabled) || next[0];
      });
    };
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === "bazaarvoice.store-items.v1" || event.key === "bazaarvoice.active-item.v1") refreshInventory();
      if (!event.key || event.key === "bazaarvoice.paid-deals.v1") setPaidDeals(readPaidDeals());
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("bazaarvoice:items", refreshInventory);
    window.addEventListener("bazaarvoice:active-item", refreshInventory);
    const onPaid = () => setPaidDeals(readPaidDeals());
    window.addEventListener("bazaarvoice:deal-paid", onPaid);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("bazaarvoice:items", refreshInventory);
      window.removeEventListener("bazaarvoice:active-item", refreshInventory);
      window.removeEventListener("bazaarvoice:deal-paid", onPaid);
    };
  }, [account.shopCode]);
  useEffect(() => {
    const checkBuyerAcceptance = () => {
      if (!pendingDeal) return;
      try {
        const acceptance = JSON.parse(localStorage.getItem("bazaarvoice.accepted-deal.v1") || "null") as { dealId?: string } | null;
        if (acceptance?.dealId === pendingDeal.id) {
          setConfirmations((current) => ({ ...current, buyer: true }));
          setNotice("The connected customer confirmed Haan / Yes.");
        }
      } catch {
        // A malformed optional cross-tab signal does not affect the manual demo confirmation.
      }
    };
    window.addEventListener("storage", checkBuyerAcceptance);
    window.addEventListener("bazaarvoice:buyer-accepted", checkBuyerAcceptance);
    return () => {
      window.removeEventListener("storage", checkBuyerAcceptance);
      window.removeEventListener("bazaarvoice:buyer-accepted", checkBuyerAcceptance);
    };
  }, [pendingDeal]);
  useEffect(() => {
    document.body.style.overflow = setup || phase === "LOCKING_DEAL" ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [setup, phase]);
  function run(index: number) {
    clear();
    setScenario(index);
    setLiveText("");
    setNotice("");
    setConfirmations({ buyer: false, seller: false });
    setPhase("LISTENING_BUYER");
    const steps: [number, Phase][] = scenarios[index].uncertain
      ? [[1700, "CLARIFYING_ERROR"]]
      : index === 1
        ? [
            [1400, "LISTENING_SELLER"],
            [3000, "SPEAKING_PUBLIC"],
          ]
        : index === 4
          ? [
              [1000, "TRANSLATING_PRIVATE"],
              [2200, "SPEAKING_PUBLIC"],
            ]
          : [
              [1800, "TRANSLATING_PRIVATE"],
              [3400, "WHISPERING_TIP"],
              [5800, "LISTENING_SELLER"],
            ];
    steps.forEach(([ms, next]) => timers.current.push(setTimeout(() => setPhase(next), ms)));
  }
  function speak(text: string, language = "English") {
    if (!window.speechSynthesis) {
      setNotice("Browser speech is unavailable. The full text is shown on screen.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locales[language];
    utterance.rate = 0.9;
    utterance.onerror = () =>
      setNotice("Sample audio could not play. Read the displayed text instead.");
    window.speechSynthesis.speak(utterance);
    setNotice("Playing demo audio using your browser. Voice availability varies by device.");
  }
  function listenLive() {
    clear();
    const Constructor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Constructor) {
      setNotice(
        "Speech recognition is not available in this browser. Use any scripted scenario below.",
      );
      return;
    }
    const rec = new Constructor();
    recognition.current = rec;
    rec.lang = locales[config.buyer];
    rec.interimResults = false;
    rec.onresult = (e) => {
      setLiveText(e.results[0][0].transcript);
      setPhase("CLARIFYING_ERROR");
      setNotice(
        "Live transcription only — no live translation or automatic price extraction. Confirm the scripted offer separately.",
      );
    };
    rec.onerror = () => {
      setMicActive(false);
      setPhase("IDLE");
      setNotice("Microphone unavailable or permission declined. The scripted demo still works.");
    };
    rec.onend = () => setMicActive(false);
    try {
      rec.start();
      setMicActive(true);
      setPhase("LISTENING_BUYER");
      setNotice(
        "Microphone requested. Speak a short phrase; it is transcribed, not translated. Your browser may use its speech service.",
      );
    } catch {
      setNotice("Could not start speech recognition. Please use the scenarios.");
    }
  }
  function lock() {
    clear();
    setConfirmations({ buyer: false, seller: false });
    const linkedBuyer = readConnections().find((connection) => connection.shopCode === account.shopCode);
    const demoBuyer = account.isDemo
      ? readAccounts().find((candidate): candidate is CustomerAccount => candidate.role === "customer" && candidate.isDemo === true)
      : undefined;
    const deal: DealReceipt = {
      id: `deal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      shopCode: account.shopCode,
      shopName: account.shopName,
      ownerName: account.ownerName,
      buyerName: linkedBuyer?.customerName || demoBuyer?.name || "Counter buyer",
      buyerPhone: linkedBuyer?.customerPhone || demoBuyer?.phone || "",
      buyerDialect: linkedBuyer?.dialect || demoBuyer?.dialect || config.buyer,
      sellerLanguage: sellerLanguage,
      originalPrice: regularPrice,
      marketPrice,
      itemName: selectedItem?.name || config.shop,
      finalPrice: price,
      quantity,
      discount: appliedDiscount,
      policy: config.policy,
      createdAt: new Date().toISOString(),
    };
    setPendingDeal(deal);
    writePendingDeal(deal);
    setPhase("LOCKING_DEAL");
  }
  function commitDeal() {
    if (pendingDeal) onDealLocked(pendingDeal);
    setPhase("RECEIPT_SENT");
  }
  function simulatePayment() {
    if (!pendingDeal) return;
    markDealPaid(pendingDeal.id);
    setPaidDeals(readPaidDeals());
    const total = price * quantity;
    const announcement = `చెల్లింపు అందింది! ${total.toLocaleString("en-IN")} రూపాయలు అందాయి. ధన్యవాదాలు!`;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(announcement);
      utterance.lang = "te-IN";
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
    setNotice(`PhonePe / UPI payment received · simulated. Telugu soundbox announced ${money(total)}.`);
  }
  const summary = `BazaarVoice — DEMO VOICE RECEIPT\n${account.shopName}\nItem: ${selectedItem?.name || config.shop}\nOutside market rate: ${money(marketPrice)}\nOur regular price: ${money(regularPrice)}\nFinal price / अंतिम कीमत: ${money(price)}\nQuantity / मात्रा: ${quantity}\nTotal / कुल: ${money(price * quantity)}\nDiscount / छूट: ${appliedDiscount}%\nPolicy / नीति: ${config.policy}\nSeller language: ${config.seller} | Buyer language: ${config.buyer}\nदोनों पक्षों ने सौदे की पुष्टि की। / Both parties confirmed.\nDemo only — not a tax invoice. Payment and speech are simulated.`;
  function download() {
    const url = URL.createObjectURL(new Blob([summary], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "BazaarVoice-demo-receipt.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const phaseLabels: Record<Phase, string> = {
    IDLE: "Ready when you are",
    LISTENING_BUYER: "Listening to the buyer",
    TRANSLATING_PRIVATE: "Translating intent · demo",
    WHISPERING_TIP: "Preparing your private tip · demo",
    LISTENING_SELLER: "Your turn to respond",
    SPEAKING_PUBLIC: "Public offer is ready",
    CLARIFYING_ERROR: "Let’s make sure we heard right",
    LOCKING_DEAL: "Confirming both sides",
    RECEIPT_SENT: "Deal locked. Everyone understood.",
  };
  return (
    <>
      {page === "landing" ? (
        <Landing onDemo={() => setSetup(true)} />
      ) : (
        <div className="counter-page">
          <header className="counter-header wrap">
            <Logo
              onClick={() => {
                clear();
                setPage("landing");
                setPhase("IDLE");
              }}
            />
            <span className="demo-badge">{account.shopName} · {account.shopCode}</span>
            <button
              className="button outlined compact"
              onClick={() => {
                clear();
                setSetup(true);
              }}
            >
              <Settings2 size={16} /> Counter setup
            </button>
          </header>
          <main className="wrap counter-main">
            <div className="counter-title">
              <div>
                <button
                  className="back-link"
                  onClick={() => {
                    clear();
                    setPage("landing");
                    setPhase("IDLE");
                  }}
                >
                  <ArrowLeft size={14} /> Back to BazaarVoice
                </button>
                <h1>
                  A good conversation starts here<span className="orange">.</span>
                </h1>
                <p>Two sides of the counter. One shared understanding.</p>
              </div>
              <div className="counter-title-actions">
                {inventory.length > 0 && <label className="counter-item-picker">Counter item<select aria-label="Select counter item" value={selectedItem?.id || ""} onChange={(event) => {
                  const next = inventory.find((item) => item.id === event.target.value);
                  setSelectedItem(next);
                  if (next) writeActiveItem(account.shopCode, next.id);
                  setPhase("IDLE");
                  setNotice("Counter item updated. Its public price is ready for the next conversation.");
                }}>{inventory.map((item) => <option key={item.id} value={item.id}>{item.name} · {money(item.offerEnabled ? Math.max(item.offerPrice, Math.round(item.regularPrice * (1 - config.cap / 100))) : item.regularPrice)}</option>)}</select></label>}
                <span className="network"><span className={`status-dot ${online ? "" : "offline"}`} />{online ? "Online" : "Offline"} · demo ready</span>
              </div>
            </div>
            <div
              className={`phase-banner ${phase === "CLARIFYING_ERROR" ? "warning" : ""}`}
              role="status"
            >
              <span>
                {phase === "CLARIFYING_ERROR" ? (
                  <AlertTriangle size={18} />
                ) : (
                  <AudioLines size={19} />
                )}
                <b>{phaseLabels[phase]}</b>
              </span>
              <small>Translation, suggestions & audio are demo features</small>
            </div>
            {phase === "RECEIPT_SENT" ? (
              <section className="success-panel">
                <span className="success-check">
                  <CheckCheck size={46} />
                </span>
                <span className="eyebrow">BOTH SIDES CONFIRMED</span>
                <h2>
                  Good conversation.
                  <br />
                  <span className="serif">Great deal.</span>
                </h2>
                <div className="locked-pill">
                  <ShieldCheck size={17} /> Deal locked
                </div>
                <strong className="success-total">{money(price * quantity)}</strong>
                <p>
                  {selectedItem?.name || config.shop} · {quantity} × {money(price)} · {appliedDiscount}% off
                </p>
                <p className="success-policy">{config.policy}</p>
                {pendingDeal && (paidDeals.includes(pendingDeal.id) ? <div className="payment-success"><CheckCheck size={18} /><span><b>Payment received · demo</b><small>Telugu soundbox announcement for {money(price * quantity)} played.</small></span></div> : <button className="payment-demo-button" type="button" onClick={simulatePayment}><span className="payment-demo-icon">₹</span><span><b>Simulate PhonePe / UPI payment received</b><small>Demo only · no payment is collected</small></span><ArrowRight size={17} /></button>)}
                <div className="receipt-actions">
                  <button className="button primary" onClick={() => speak(summary)}>
                    {" "}
                    <Volume2 size={17} />
                    Play sample receipt
                  </button>
                  <button className="button outlined" onClick={download}>
                    <Download size={17} />
                    Download receipt
                  </button>
                  <a
                    className="button outlined"
                    href={`https://wa.me/?text=${encodeURIComponent(summary)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle size={17} />
                    WhatsApp · demo share
                  </a>
                </div>
                <small>Bilingual English/Hindi text receipt · Not a tax invoice</small>
                <button
                  className="text-button new-demo"
                  onClick={() => {
                    setPhase("IDLE");
                    setQuantity(1);
                    setNotice("");
                  }}
                >
                  Start another conversation <ArrowRight size={16} />
                </button>
              </section>
            ) : (
              <>
                <div className="counter-grid">
                  <section className="buyer-panel" aria-label="Buyer-facing panel">
                    <div className="panel-label">
                      <span>
                        <ShoppingBag size={16} /> BUYER VIEW
                      </span>
                      <span className="language-label">
                        <Languages size={15} />
                        {config.buyer}
                      </span>
                    </div>
                    <div className="buyer-listening">
                      <span
                        className={`status-dot ${phase === "LISTENING_BUYER" ? "pulse" : ""}`}
                      />
                      {phase === "LISTENING_BUYER"
                        ? "Listening…"
                        : phase === "CLARIFYING_ERROR"
                          ? "Waiting for a clear confirmation"
                          : publicReady
                            ? "Your special offer"
                            : "Welcome. Let’s find your best price."}
                    </div>
                    <div className="buyer-price">
                      {publicReady && marketPrice > price && <s>{money(marketPrice)}</s>}
                      <strong>{money(publicReady ? price : regularPrice)}</strong>
                      <span>per item · inclusive demo price</span>
                    </div>
                    {publicReady && appliedDiscount > 0 && (
                      <span className="discount-pill">
                        <Tag size={14} />
                        {appliedDiscount}% off · Save {money(Math.max(0, savings))}
                      </span>
                    )}
                    <div className="public-message" lang={locales[config.buyer]}>
                      {phase === "CLARIFYING_ERROR"
                        ? "Please repeat or confirm the price before we continue."
                        : publicReady
                          ? publicMessage
                          : "A good price. A clear conversation."}
                    </div>
                    <div className="buyer-terms">
                      <div>
                        <RefreshCw size={21} />
                        <span>
                          <b>Exchange & warranty</b>
                          <small>{config.policy}</small>
                        </span>
                      </div>
                      {publicReady && (
                        <div>
                          <Tag size={21} />
                          <span>
                            <b>Today’s store offer</b>
                            <small>{offerText} Final deal price shown above.</small>
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="buyer-bottom">
                      <ShieldCheck size={16} />
                      Only public prices and terms appear on this screen.
                    </div>
                  </section>
                  <section className="seller-panel" aria-label="Private seller panel">
                    <div className="panel-label">
                      <span>
                        <LockKeyhole size={15} /> SELLER COCKPIT
                      </span>
                      <span>
                        {config.seller} · {config.shop}
                      </span>
                    </div>
                    <div className="seller-private-rules">
                      <ShieldCheck size={13} /> Private rules: max {config.cap}% off{" "}
                      <span>Never shown to buyer</span>
                    </div>
                    <div className="seller-transcript">
                      <span className="eyebrow">
                        WHAT WE HEARD{" "}
                        <small>· {liveText ? "LIVE TRANSCRIPT" : "SCRIPTED SAMPLE"}</small>
                      </span>
                      <p>
                        {phase === "IDLE"
                          ? "Tap “Listen” to try your first counter conversation."
                          : liveText || current.transcript.split("₹1,080").join(money(price))}
                      </p>
                    </div>
                    <div className="intent-card">
                      <div>
                        <span className="eyebrow">POLITE CUSTOMER INTENT · DEMO</span>
                        {current.rude && phase !== "IDLE" && (
                          <span className="tone-badge">
                            <ShieldCheck size={12} />
                            Tone Shield active
                          </span>
                        )}
                      </div>
                      <p>
                        {phase === "IDLE"
                          ? "A clear, respectful version of the customer’s meaning will appear here."
                          : phase === "LISTENING_BUYER"
                            ? "Listening for the complete thought…"
                            : phase === "TRANSLATING_PRIVATE"
                              ? "Finding a more thoughtful way to say it…"
                              : liveText
                                ? "Live translation is not available. Use a scripted scenario for a translated example."
                                : scenarioIntents[sellerLanguage][scenario]
                                    .split("₹1,080")
                                    .join(money(price))
                                    .split("10%")
                                    .join(`${appliedDiscount}%`)}
                      </p>
                      <div className="language-chips" aria-label="Intent language">
                        {[...new Set([config.seller, "Hindi", "English"])].map((l) => (
                          <button
                            key={l}
                            className={sellerLanguage === l ? "active" : ""}
                            onClick={() => setSellerLanguage(l)}
                          >
                            {l}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className={`private-tip ${!tipReady ? "tip-muted" : ""}`}>
                      <div>
                        <span>
                          <Headphones size={15} /> PRIVATE SALES SUGGESTION <small>· DEMO AI</small>
                        </span>
                        <button
                          aria-label="Replay private sample suggestion"
                          disabled={!tipReady}
                          onClick={() => speak(tip, sellerLanguage)}
                        >
                          <Volume2 size={18} />
                        </button>
                      </div>
                      <p>
                        {tipReady
                          ? tip
                          : phase === "CLARIFYING_ERROR"
                            ? "Don’t commit to an uncertain number. Confirm the price with the customer first."
                            : "Your margin-safe next move will appear here. It stays on your side of the counter."}
                      </p>
                    </div>
                    {phase === "CLARIFYING_ERROR" && (
                      <button
                        className="button clarification"
                        onClick={() => {
                          clear();
                          setLiveText("");
                          setPhase("SPEAKING_PUBLIC");
                        }}
                      >
                        <Check size={18} /> Confirm the scripted price: {money(price)}
                      </button>
                    )}
                    <div className="seller-wave">
                      <Wave small />
                      <span>{phaseLabels[phase]}</span>
                    </div>
                    <div className="counter-controls">
                      <button
                        className="button primary"
                        onClick={() => {
                          if (phase === "LISTENING_SELLER" || phase === "WHISPERING_TIP") {
                            clear();
                            setPhase("SPEAKING_PUBLIC");
                          } else run(scenario);
                        }}
                      >
                        <Mic size={19} />
                        {phase === "LISTENING_SELLER" || phase === "WHISPERING_TIP"
                          ? "Share offer"
                          : "Listen"}
                      </button>
                      <button
                        className="button dark-button"
                        onClick={() => {
                          clear();
                          setPhase("LISTENING_BUYER");
                          setNotice(
                            "Paused the sequence. Ready to listen again; choose Listen or a scenario to continue.",
                          );
                        }}
                      >
                        <Pause size={17} />
                        Stop / Wait
                      </button>
                      <button className="button lock-button" disabled={!publicReady} onClick={lock}>
                        <LockKeyhole size={17} />
                        Lock deal
                      </button>
                    </div>
                    <div className="live-tools">
                      <button onClick={listenLive} disabled={micActive}>
                        <Mic size={13} />
                        {micActive ? "Microphone active…" : "Try real microphone"}
                      </button>
                      <button
                        disabled={!publicReady}
                        onClick={() => speak(publicMessage, config.buyer)}
                      >
                        <Volume2 size={13} />
                        Play public sample
                      </button>
                    </div>
                    <div className="seller-network">
                      <Wifi size={12} />
                      {online ? "Connected" : "Offline"} · scripted demo always available
                    </div>
                  </section>
                </div>
                <section className="scenarios">
                  <button
                    className="scenarios-toggle"
                    aria-expanded={expanded}
                    onClick={() => setExpanded(!expanded)}
                  >
                    <span>
                      <Play size={16} />
                      Demo scenarios <small>Try a real counter moment</small>
                    </span>
                    <ChevronDown size={18} className={expanded ? "rotated" : ""} />
                  </button>
                  {expanded && (
                    <div className="scenario-buttons">
                      {scenarios.map((s, i) => (
                        <button
                          className={scenario === i && phase !== "IDLE" ? "active" : ""}
                          key={s.title}
                          onClick={() => run(i)}
                        >
                          <span>0{i + 1}</span>
                          <b>{s.title}</b>
                          <small>{s.subtitle}</small>
                          <ArrowRight size={15} />
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}
            {notice && (
              <div className="notice" role="status">
                <span>{notice}</span>
                <button
                  className="icon-button"
                  aria-label="Dismiss message"
                  onClick={() => setNotice("")}
                >
                  <X size={16} />
                </button>
              </div>
            )}
            <div className="counter-footnote">
              <LockKeyhole size={13} />
              Shop rules and receipts are stored in this browser for the frontend demo. Browser microphone services may process audio if
              you opt in.<span>{config.audio} · no actual audio routing</span>
            </div>
          </main>
        </div>
      )}
      {setup && (
        <SetupModal
          config={config}
          active={page === "counter"}
          onClose={() => setSetup(false)}
          onStart={(s) => {
            clear();
            setConfig(s);
            onConfigSaved(s);
            setSellerLanguage(s.seller);
            setSetup(false);
            setPage("counter");
            setPhase("IDLE");
            setNotice("");
            window.scrollTo(0, 0);
          }}
        />
      )}
      {phase === "LOCKING_DEAL" && !setup && (
        <div className="modal-backdrop">
          <section
            className="modal deal-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="deal-title"
            onKeyDown={(e) => {
              if (e.key === "Escape") setPhase("SPEAKING_PUBLIC");
              if (e.key === "Tab") {
                const els = e.currentTarget.querySelectorAll<HTMLElement>("button,input");
                const a = els[0],
                  b = els[els.length - 1];
                if (e.shiftKey && document.activeElement === a) {
                  e.preventDefault();
                  b.focus();
                } else if (!e.shiftKey && document.activeElement === b) {
                  e.preventDefault();
                  a.focus();
                }
              }
            }}
          >
            <button
              autoFocus
              className="icon-button close-button"
              aria-label="Cancel deal confirmation"
              onClick={() => setPhase("SPEAKING_PUBLIC")}
            >
              <X />
            </button>
            <span className="modal-icon">
              <LockKeyhole />
            </span>
            <span className="eyebrow orange">ONE LAST CHECK. BOTH SIDES.</span>
            <h2 id="deal-title">Same price. Same promise.</h2>
            <p>Confirm together before locking the deal.</p>
            <div className="deal-details">
              <div>
                <span>Price per item</span>
                <b>{money(price)}</b>
              </div>
              <label>
                Quantity
                <input
                  type="number"
                  min="1"
                  max="99"
                  value={quantity}
                  onChange={(e) => {
                    setQuantity(Math.max(1, Math.min(99, Math.round(Number(e.target.value)) || 1)));
                    setConfirmations({ buyer: false, seller: false });
                  }}
                />
              </label>
              <div>
                <span>Discount</span>
                <b>{appliedDiscount}%</b>
              </div>
              <div className="deal-total">
                <span>Final total</span>
                <b>{money(price * quantity)}</b>
              </div>
              <div>
                <span>Return / warranty</span>
                <b>{config.policy}</b>
              </div>
            </div>
            <div className="confirm-grid">
              {(["buyer", "seller"] as const).map((side) => (
                <button
                  key={side}
                  className={`confirm-button ${confirmations[side] ? "confirmed" : ""}`}
                  aria-pressed={confirmations[side]}
                  onClick={() => setConfirmations((c) => ({ ...c, [side]: !c[side] }))}
                >
                  {confirmations[side] ? <CheckCheck /> : <Check />}
                  <b>
                    {side === "buyer" ? "Buyer" : "Seller"}{" "}
                    {confirmations[side] ? "confirmed" : "confirm"}
                  </b>
                  <small>
                    {side === "buyer" ? "I accept the price & terms" : "I can honour this deal"}
                  </small>
                </button>
              ))}
            </div>
            <button
              className="button primary full"
              disabled={!confirmations.buyer || !confirmations.seller}
              onClick={commitDeal}
            >
              <LockKeyhole size={18} />
              Lock deal & create demo receipt
            </button>
            <small className="modal-foot">
              Both parties must confirm. This is a frontend demo, not a purchase.
            </small>
          </section>
        </div>
      )}
    </>
  );
}

export default function App() {
  const [account, setAccount] = useState<Account | null>(() => readSession());

  function leavePortal() {
    clearSession();
    setAccount(null);
  }

  if (!account) return <AuthScreen onEnter={setAccount} />;

  if (account.role === "customer") {
    return <CustomerPortal account={account} onLogout={leavePortal} onSwitchRole={leavePortal} />;
  }

  const business = account as BusinessAccount;
  function persistCounterSetup(setup: Setup) {
    const updated: BusinessAccount = {
      ...business,
      sellerLanguage: setup.seller,
      category: setup.shop,
      rules: {
        offer: setup.offer,
        discountCap: setup.cap,
        policy: setup.policy,
        audioMode: setup.audio === "Dual-channel preview" ? "Dual-channel preview" : "Single-device demo",
      },
    };
    saveAccount(updated);
    setAccount(updated);
  }

  function persistDeal(deal: DealReceipt) {
    saveDeal(deal);
  }

  return (
    <BusinessPortal
      key={business.id}
      account={business}
      onAccountChange={setAccount}
      onLogout={leavePortal}
      onSwitchRole={leavePortal}
    >
      <CounterDemo
        key={business.id}
        account={business}
        onConfigSaved={persistCounterSetup}
        onDealLocked={persistDeal}
      />
    </BusinessPortal>
  );
}


