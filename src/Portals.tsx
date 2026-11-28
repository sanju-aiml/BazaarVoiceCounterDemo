import { Component, useEffect, useState, type ErrorInfo, type ReactNode } from "react";
import {
  ArrowRight, AudioLines, BadgeCheck, Bell, Cake, Check, CircleHelp, Footprints,
  Gem, Headphones, LockKeyhole, LogOut, Megaphone, Mic, PackageCheck, Pencil,
  Play, Plus, ReceiptText, RefreshCw, Send, Settings2, ShieldCheck, Shirt,
  ShoppingBag, Smartphone, Store, Trash2, Users, Volume2, Wallet, Wheat, Wrench, Pill, MessageCircle,
} from "lucide-react";
import {
  addOfferNotifications, buildOfferNotifications, claimOfferNotification, readAccounts, readPaidDeals,
  readActiveItem, readConnections, readDeals, readOfferNotifications, readPendingDeal, readStoreItems,
  removeStoreItem, saveAccount, saveStoreItem, toggleItemOffer, updateOfferNotificationStatus,
  writeActiveItem, writeBuyerAcceptance, writeConnection, type Account, type BusinessAccount,
  type CounterConnection, type CustomerAccount, type DealReceipt, type OfferNotification,
  type RegisteredCustomer, type RetailCategory, type StoreItem, type StoreRules,
  retailCategories,
} from "./authStore";
import { Logo } from "./components";
import StoreItemsManager from "./StoreItemsManager";

const categoryIcons = { wheat: Wheat, shirt: Shirt, smartphone: Smartphone, pill: Pill, cake: Cake, "cake-slice": Cake, footprints: Footprints, wrench: Wrench, gem: Gem };
function categoryIcon(category: string) {
  const iconName = retailCategories.find((entry) => entry.id === category)?.icon as keyof typeof categoryIcons | undefined;
  return (iconName && categoryIcons[iconName]) || PackageCheck;
}
const money = (value: number) => `₹${value.toLocaleString("en-IN")}`;

class PortalErrorBoundary extends Component<{ children: ReactNode }, { message: string | null }> {
  state = { message: null as string | null };
  static getDerivedStateFromError(error: unknown) {
    return { message: error instanceof Error ? error.message : "Unexpected rendering error" };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("BazaarVoice portal section failed to render", error, info.componentStack);
  }
  render() {
    return this.state.message ? <section className="portal-empty" role="alert"><span><PackageCheck size={24}/></span><b>This section needs a refresh</b><p>{this.state.message}</p></section> : this.props.children;
  }
}

type PortalTab = "live" | "rules" | "inventory" | "ledger" | "shop" | "receipts";

function portalDate(date: string) {
  return new Date(date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

function useDeals(refreshEvent: string) {
  const [deals, setDeals] = useState<DealReceipt[]>(() => readDeals());
  useEffect(() => {
    const refresh = () => setDeals(readDeals());
    window.addEventListener("storage", refresh);
    window.addEventListener(refreshEvent, refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(refreshEvent, refresh);
    };
  }, [refreshEvent]);
  return deals;
}

function PortalFrame({
  account, active, items, onSelect, onLogout, onSwitchRole, notificationCount = 0, children,
}: {
  account: Account;
  active: PortalTab;
  items: { id: PortalTab; label: string; icon: typeof Store }[];
  onSelect: (tab: PortalTab) => void;
  onLogout: () => void;
  onSwitchRole: () => void;
  notificationCount?: number;
  children: ReactNode;
}) {
  const name = account.role === "business" ? account.shopName : account.name;
  return (
    <div className={`portal-shell portal-${account.role}`}>
      <header className="portal-header">
        <Logo onClick={onSwitchRole} />
        <div className="portal-identity">
          <span className="portal-avatar">{name.slice(0, 1)}</span>
          <span><b>{name}</b><small>{account.role === "business" ? "Business owner" : "Customer account"}</small></span>
        </div>
        <div className="portal-header-actions">
          {account.role === "customer" && <button className="portal-notification-bell" type="button" aria-label={`${notificationCount} new offer alerts`} onClick={() => onSelect("shop")}><Bell size={16}/>{notificationCount > 0 && <i>{notificationCount > 9 ? "9+" : notificationCount}</i>}</button>}
          <button className="portal-role-switch" onClick={onSwitchRole}><RefreshCw size={15} /> Switch role</button>
          <button className="portal-logout" onClick={onLogout}><LogOut size={16} /><span>Logout</span></button>
        </div>
      </header>
      <nav className="portal-nav" aria-label={`${account.role} portal navigation`}>
        {items.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" className={active === id ? "active" : ""} aria-current={active === id ? "page" : undefined} onClick={() => onSelect(id)}>
            <Icon size={17} /><span>{label}</span>{active === id && <i />}
          </button>
        ))}
      </nav>
      <div className="portal-content">{children}</div>
      <div className="portal-footnote"><ShieldCheck size={14} /> BazaarVoice frontend demo · Translation and sales suggestions are simulated</div>
    </div>
  );
}

export function BusinessPortal({
  account, onAccountChange, onLogout, onSwitchRole, children,
}: {
  account: BusinessAccount;
  onAccountChange: (account: BusinessAccount) => void;
  onLogout: () => void;
  onSwitchRole: () => void;
  children: ReactNode;
}) {
  const [tab, setTab] = useState<PortalTab>("live");
  const deals = useDeals("bazaarvoice:deal-saved");
  const shopDeals = deals.filter((deal) => deal.shopCode === account.shopCode);
  const rules = account.rules;
  const saveRules = (next: StoreRules) => {
    const updated = { ...account, rules: next };
    saveAccount(updated);
    onAccountChange(updated);
  };
  const items = [
    { id: "live" as const, label: "Live counter", icon: AudioLines },
    { id: "rules" as const, label: "Store rules", icon: Settings2 },
    { id: "inventory" as const, label: "My Store Items", icon: PackageCheck },
    { id: "ledger" as const, label: "Deals & receipts", icon: ReceiptText },
  ];
  return (
    <PortalFrame account={account} active={tab} items={items} onSelect={setTab} onLogout={onLogout} onSwitchRole={onSwitchRole}>
      {tab === "live" && <>
        <div className="portal-page-heading business-heading">
          <div><span className="portal-eyebrow">SELLER CO-PILOT</span><h1>Your counter is ready.</h1><p>Let BazaarVoice keep the conversation clear and your private rules close.</p></div>
          <div className="shop-code-card"><Store size={17} /><span><small>SHOP COUNTER CODE</small><b>{account.shopCode}</b></span><span className="code-live-dot" /></div>
        </div>
        <div className="business-live-note"><LockKeyhole size={15} /> Purple coaching and discount limits are private to your seller view.</div>
        {children}
      </>}
      {tab === "rules" && <>
        <div className="portal-page-heading"><div><span className="portal-eyebrow">PRIVATE CONFIGURATION</span><h1>Store rules & margins</h1><p>Only you can see your offer limit and seller notes.</p></div><span className="private-badge"><LockKeyhole size={14} /> Seller only</span></div>
        <StoreRulesEditor rules={rules} onSave={saveRules} />
      </>}
      {tab === "inventory" && <PortalErrorBoundary><StoreItemsManager account={account} /></PortalErrorBoundary>}
      {tab === "ledger" && <>
        <div className="portal-page-heading"><div><span className="portal-eyebrow">SALES LEDGER</span><h1>Deals & voice receipts</h1><p>Every deal you lock appears here with its final terms.</p></div><div className="ledger-count"><b>{shopDeals.length}</b><span>saved receipts</span></div></div>
        <DealList deals={shopDeals} role="business" emptyText="Locked deals from this shop will appear here." />
      </>}
    </PortalFrame>
  );
}

function StoreRulesEditor({ rules, onSave }: { rules: StoreRules; onSave: (rules: StoreRules) => void }) {
  const [draft, setDraft] = useState(rules);
  const [saved, setSaved] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState("");
  const update = <K extends keyof StoreRules>(key: K, value: StoreRules[K]) => {
    setDraft((old) => ({ ...old, [key]: value }));
    setSaved(false);
  };
  function dictate(apply: (transcript: string) => void) {
    const Constructor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Constructor) {
      setVoiceNotice("Voice dictation is unavailable in this browser. Use the form fields instead.");
      return;
    }
    const recognition = new Constructor();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      apply(event.results[0][0].transcript);
      setVoiceNotice("Dictation captured by your browser. Review it before saving.");
    };
    recognition.onerror = () => setVoiceNotice("Voice dictation did not start. You can still edit the form.");
    try {
      recognition.start();
      setVoiceNotice("Listening on this device…");
    } catch {
      setVoiceNotice("Could not start voice dictation. You can still edit the form.");
    }
  }
  return (
    <form className="rules-layout" onSubmit={(event) => { event.preventDefault(); onSave(draft); setSaved(true); }}>
      <section className="rules-main">
        <div className="rules-section-title"><span className="rules-icon offer-rule"><ShoppingBag size={19} /></span><span><b>Active limited-time offer</b><small>What the buyer may hear · demo offer</small></span></div>
        <label className="portal-input-label"><span className="rule-label-row">Offer wording<button type="button" className="rule-voice" onClick={() => dictate((transcript) => update("offer", transcript))}><Mic size={13} /> Dictate</button></span><input value={draft.offer} maxLength={120} onChange={(event) => update("offer", event.target.value)} placeholder="10% off until tonight" /></label>
        <div className="rules-divider" />
        <div className="rules-section-title"><span className="rules-icon margin-rule"><LockKeyhole size={19} /></span><span><b>Maximum discount cap</b><small>Private limit · never shown to buyers</small></span><strong className="cap-value">{draft.discountCap}%</strong></div>
        <label className="portal-input-label"><span className="rule-label-row">Set your maximum discount<button type="button" className="rule-voice" onClick={() => dictate((transcript) => { const match = transcript.match(/\d{1,2}/); if (match) update("discountCap", Math.max(0, Math.min(30, Number(match[0])))); else setVoiceNotice("Say a number from 0 to 30 for the discount cap."); })}><Mic size={13} /> Say percent</button></span><input className="cap-range" type="range" min="0" max="30" value={draft.discountCap} onChange={(event) => update("discountCap", Number(event.target.value))} /><small className="rule-help">Any offer above this cap is automatically reduced to {draft.discountCap}% in the demo.</small></label>
        <div className="rules-divider" />
        <div className="rules-section-title"><span className="rules-icon policy-rule"><ShieldCheck size={19} /></span><span><b>Return & warranty policy</b><small>Clear terms shown on both demo views</small></span></div>
        <label className="portal-input-label"><span className="rule-label-row">Your policy<button type="button" className="rule-voice" onClick={() => dictate((transcript) => update("policy", transcript))}><Mic size={13} /> Dictate</button></span><input value={draft.policy} maxLength={160} onChange={(event) => update("policy", event.target.value)} placeholder="7-day exchange, no cash refund" /></label>
        <div className="rules-divider" />
        <div className="rules-section-title"><span className="rules-icon audio-rule"><Headphones size={19} /></span><span><b>Audio preview mode</b><small>Visual routing preview only — no actual Bluetooth routing</small></span></div>
        <div className="audio-mode-options">
          <button type="button" className={draft.audioMode === "Single-device demo" ? "selected" : ""} onClick={() => update("audioMode", "Single-device demo")}><Volume2 size={18} /><span><b>Single-device</b><small>Demo playback from this device</small></span></button>
          <button type="button" className={draft.audioMode === "Dual-channel preview" ? "selected" : ""} onClick={() => update("audioMode", "Dual-channel preview")}><Headphones size={18} /><span><b>Dual-channel</b><small>Ear-split visual preview</small></span></button>
        </div>
        <div className="rules-actions"><span role="status" className="rules-saved">{saved ? <><Check size={15} /> Rules saved on this device</> : voiceNotice || "Changes are private to this shop"}</span><button className="rules-save" type="submit">Save store rules <ArrowRight size={17} /></button></div>
      </section>
      <aside className="rules-side"><span className="private-badge"><LockKeyhole size={14} /> PRIVATE TO YOU</span><h3>Your margin stays yours.</h3><p>Customers see only the final price, your active offer, and the return policy you choose to share.</p><div className="rules-side-price"><small>BUYER DISPLAY</small><s>₹1,200</s><b>₹1,080</b><span>10% offer applied</span></div><div className="rules-side-foot"><ShieldCheck size={15} /> Discount cap stays hidden from buyer view.</div></aside>
    </form>
  );
}

function DealList({ deals, role, emptyText }: { deals: DealReceipt[]; role: "business" | "customer"; emptyText: string }) {
  const [notice, setNotice] = useState("");
  const [paidDeals, setPaidDeals] = useState<string[]>(() => readPaidDeals());
  useEffect(() => {
    const refresh = () => setPaidDeals(readPaidDeals());
    const storage = (event: StorageEvent) => { if (!event.key || event.key === "bazaarvoice.paid-deals.v1") refresh(); };
    window.addEventListener("storage", storage);
    window.addEventListener("bazaarvoice:deal-paid", refresh);
    return () => { window.removeEventListener("storage", storage); window.removeEventListener("bazaarvoice:deal-paid", refresh); };
  }, []);
  const replay = (deal: DealReceipt) => {
    const dialectText = deal.buyerDialect.toLowerCase().includes("tamil") ? "ஒப்புக்கொண்ட விலை" : deal.buyerDialect.toLowerCase().includes("telugu") ? "అంగీకరించిన ధర" : "Haan, final price";
    const message = `${deal.shopName}. ${deal.itemName || "Item"}. ${dialectText} ${deal.finalPrice} rupees. Quantity ${deal.quantity}. ${deal.policy}. Voice receipt demo.`;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.lang = deal.buyerDialect.toLowerCase().includes("tamil") ? "ta-IN" : deal.buyerDialect.toLowerCase().includes("telugu") ? "te-IN" : "hi-IN";
      window.speechSynthesis.speak(utterance);
      setNotice("Playing a scripted bilingual voice receipt with your browser voice.");
    } else setNotice("Browser audio playback is unavailable on this device.");
  };
  if (!deals.length) return <div className="portal-empty"><span><ReceiptText size={25} /></span><b>No receipts yet</b><p>{emptyText}</p></div>;
  return <>
    <div className="deal-list">
      {deals.map((deal) => {
        const text = `BazaarVoice demo voice receipt · ${deal.shopName} · ${deal.itemName || "Item"} · market ${deal.marketPrice ?? deal.originalPrice} rupees · final ${deal.finalPrice} rupees · quantity ${deal.quantity} · ${deal.policy} · demo only, not a tax invoice.`;
        return <article className="receipt-card" key={deal.id}>
          <div className="receipt-head"><span className="receipt-icon"><ReceiptText size={19} /></span><div><b>{deal.shopName}</b><small>{deal.shopCode} · {portalDate(deal.createdAt)}</small></div><span className="receipt-demo-label">{deal.demoSample ? "SAMPLE" : "LOCKED"}</span></div>
          <div className="receipt-product-line"><span>ITEM</span><b>{deal.itemName || "Counter purchase"}</b><small>Outside market ₹{(deal.marketPrice ?? deal.originalPrice).toLocaleString("en-IN")} · Regular ₹{deal.originalPrice.toLocaleString("en-IN")}</small></div>
          {paidDeals.includes(deal.id) && <div className="receipt-paid"><BadgeCheck size={14}/> Payment received · simulated PhonePe / UPI</div>}
          <div className="receipt-details"><div><small>{role === "business" ? "BUYER" : "YOU PAID"}</small><b>{role === "business" ? deal.buyerName : `₹${deal.finalPrice.toLocaleString("en-IN")}`}</b></div>{role === "business" && <div><small>BUYER DIALECT</small><b>{deal.buyerDialect}</b></div>}<div><small>FINAL PRICE</small><b className="receipt-price">₹{(deal.finalPrice * deal.quantity).toLocaleString("en-IN")}</b></div><div><small>OFFER APPLIED</small><b>{deal.discount}% off</b></div></div>
          <div className="receipt-policy"><PackageCheck size={16} /><span><b>Exchange & warranty</b><small>{deal.policy}</small></span></div>
          <div className="receipt-actions"><button type="button" onClick={() => replay(deal)}><Play size={15} /> {role === "customer" ? "Play bilingual audio proof" : "Replay voice receipt"}</button><a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer"><MessageCircle size={15} /> Share on WhatsApp · demo</a></div>
        </article>;
      })}
    </div>
    {notice && <div className="portal-live-notice" role="status">{notice}<button type="button" onClick={() => setNotice("")}>Dismiss</button></div>}
  </>;
}

export function CustomerPortal({
  account, onLogout, onSwitchRole,
}: {
  account: CustomerAccount;
  onLogout: () => void;
  onSwitchRole: () => void;
}) {
  const [tab, setTab] = useState<PortalTab>("shop");
  const businessAccounts = readAccounts().filter((item): item is BusinessAccount => item.role === "business");
  const demoShop = businessAccounts.find((item) => item.shopCode === "SHOP-4029") || businessAccounts[0];
  const oldConnection = readConnections().find((connection) => connection.customerId === account.id);
  const initialShopCode = oldConnection?.shopCode || (account.isDemo ? demoShop?.shopCode || "SHOP-4029" : "");
  const demoConnection: CounterConnection | null = account.isDemo && demoShop ? {
    shopCode: demoShop.shopCode,
    customerId: account.id,
    customerName: account.name,
    customerPhone: account.phone,
    dialect: account.dialect,
    connectedAt: new Date().toISOString(),
  } : null;
  const initialConnection = oldConnection || demoConnection;
  const [shopCode, setShopCode] = useState(initialShopCode);
  const [connected, setConnected] = useState<CounterConnection | null>(initialConnection);
  const [storeItems, setStoreItems] = useState<StoreItem[]>(() => readStoreItems(initialShopCode));
  const [selectedItemId, setSelectedItemId] = useState(() => readActiveItem(initialShopCode) || readStoreItems(initialShopCode).find((item) => item.offerEnabled)?.id || "");
  const [offerNotifications, setOfferNotifications] = useState<OfferNotification[]>(() => readOfferNotifications());
  const [alertsOpen, setAlertsOpen] = useState(true);
  const [connectionError, setConnectionError] = useState("");
  const [pendingDeal, setPendingDeal] = useState<DealReceipt | null>(() => readPendingDeal());
  const [micText, setMicText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [buyerNotice, setBuyerNotice] = useState("");
  const deals = useDeals("bazaarvoice:deal-saved");
  const unreadOfferNotifications = offerNotifications.filter((item) => item.recipientPhone === account.phone && !item.claimed && item.status !== "sending");
  const customerNotifications = offerNotifications.filter((item) => item.recipientPhone === account.phone).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  useEffect(() => {
    const eventHandler = (event: Event) => {
      const detail = (event as CustomEvent<DealReceipt>).detail;
      if (detail?.buyerPhone === account.phone) setPendingDeal(detail);
    };
    const storageHandler = (event: StorageEvent) => {
      if (event.key !== "bazaarvoice.pending-deal.v1") return;
      const next = readPendingDeal();
      if (next?.buyerPhone === account.phone) setPendingDeal(next);
    };
    window.addEventListener("bazaarvoice:deal-pending", eventHandler);
    window.addEventListener("storage", storageHandler);
    return () => {
      window.removeEventListener("bazaarvoice:deal-pending", eventHandler);
      window.removeEventListener("storage", storageHandler);
    };
  }, [account.phone]);

  useEffect(() => {
    const refresh = () => {
      setOfferNotifications(readOfferNotifications());
      if (connected?.shopCode) setStoreItems(readStoreItems(connected.shopCode));
    };
    const storage = (event: StorageEvent) => {
      if (event.key === "bazaarvoice.offer-notifications.v1") setOfferNotifications(readOfferNotifications());
      if (event.key === "bazaarvoice.store-items.v1" && connected?.shopCode) setStoreItems(readStoreItems(connected.shopCode));
      if (event.key === "bazaarvoice.active-item.v1" && connected?.shopCode) setSelectedItemId(readActiveItem(connected.shopCode) || "");
    };
    const activeItem = (event: Event) => {
      const detail = (event as CustomEvent<{shopCode: string; itemId: string}>).detail;
      if (detail?.shopCode === connected?.shopCode) setSelectedItemId(detail.itemId);
    };
    window.addEventListener("storage", storage);
    window.addEventListener("bazaarvoice:offer-notification", refresh);
    window.addEventListener("bazaarvoice:items", refresh);
    window.addEventListener("bazaarvoice:active-item", activeItem);
    return () => {
      window.removeEventListener("storage", storage);
      window.removeEventListener("bazaarvoice:offer-notification", refresh);
      window.removeEventListener("bazaarvoice:items", refresh);
      window.removeEventListener("bazaarvoice:active-item", activeItem);
    };
  }, [connected?.shopCode]);

  useEffect(() => {
    if (!connected) return;
    const match = businessAccounts.find((shop) => shop.shopCode === connected.shopCode);
    if (!match) return;
    writeConnection({
      shopCode: match.shopCode,
      customerId: account.id,
      customerName: account.name,
      customerPhone: account.phone,
      dialect: account.dialect,
      connectedAt: new Date().toISOString(),
    });
  // This is a one-time account/shop synchronization; changes are driven by Connect below.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connected?.shopCode]);

  const shop = businessAccounts.find((item) => item.shopCode === connected?.shopCode);
  const shopRules = shop?.rules;
  const selectedItem = storeItems.find((item) => item.id === selectedItemId) || storeItems.find((item) => item.offerEnabled) || storeItems[0];
  const marketPrice = selectedItem?.marketPrice ?? 1200;
  const regularPrice = selectedItem?.regularPrice ?? 1200;
  const costFloor = Math.round(regularPrice * (1 - (shopRules?.discountCap ?? 100) / 100));
  const price = selectedItem?.offerEnabled ? Math.max(selectedItem.offerPrice, costFloor) : regularPrice;
  const discount = selectedItem?.offerEnabled && regularPrice > 0 ? Math.round(((regularPrice - price) / regularPrice) * 100) : 0;
  const savings = Math.max(0, marketPrice - price);
  const buyerDeals = deals.filter((deal) => deal.buyerPhone === account.phone);
  const objections = ["Thoda kam ho sakta hai?", "Last price entha?", "Final price please?", "ఇంకొంచెం తగ్గుతుందా?"];
  const [objectionIndex, setObjectionIndex] = useState(0);

  function connectShop(code = shopCode) {
    const normalized = code.trim().toUpperCase();
    const match = businessAccounts.find((item) => item.shopCode.toUpperCase() === normalized);
    if (!match) {
      setConnectionError("We couldn’t find that shop code. Check it with the shopkeeper and try again.");
      return;
    }
    const connection = {
      shopCode: match.shopCode,
      customerId: account.id,
      customerName: account.name,
      customerPhone: account.phone,
      dialect: account.dialect,
      connectedAt: new Date().toISOString(),
    };
    writeConnection(connection);
    setConnected(connection);
    setShopCode(match.shopCode);
    const nextItems = readStoreItems(match.shopCode);
    setStoreItems(nextItems);
    const nextItem = nextItems.find((item) => item.offerEnabled) || nextItems[0];
    setSelectedItemId(nextItem?.id || "");
    setConnectionError("");
    setBuyerNotice(`Connected to ${match.shopName}.`);
  }

  function listenBuyer() {
    const Constructor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Constructor) {
      setBuyerNotice("Microphone speech recognition is unavailable here. Try a sample objection instead.");
      return;
    }
    const recognition = new Constructor();
    recognition.lang = account.dialect.toLowerCase().includes("tamil") ? "ta-IN" : account.dialect.toLowerCase().includes("telugu") ? "te-IN" : "hi-IN";
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const phrase = event.results[0][0].transcript;
      setMicText(phrase);
      setBuyerNotice("Speech captured by your browser. Translation is simulated in this demo.");
    };
    recognition.onerror = () => setBuyerNotice("Microphone unavailable. Use the demo objection button instead.");
    recognition.onend = () => setIsListening(false);
    try { recognition.start(); setIsListening(true); setBuyerNotice("Listening on this device…"); }
    catch { setBuyerNotice("Could not start the microphone. Use the demo objection button instead."); }
  }

  function acceptDeal() {
    if (!pendingDeal || pendingDeal.buyerPhone !== account.phone) return;
    writeBuyerAcceptance(pendingDeal.id, account.id);
    setBuyerNotice("Haan, confirmed. Your acceptance is shared with the shopkeeper demo.");
    if ("speechSynthesis" in window) {
      const speech = new SpeechSynthesisUtterance("Haan, main is deal se sehmat hoon. Dhanyavaad.");
      speech.lang = "hi-IN";
      window.speechSynthesis.speak(speech);
    }
  }

  function claimOffer(notification: OfferNotification) {
    const claimed = claimOfferNotification(notification.id);
    if (!claimed) return;
    const offerShop = businessAccounts.find((item) => item.shopCode === claimed.shopCode);
    if (offerShop) {
      const connection = { shopCode: offerShop.shopCode, customerId: account.id, customerName: account.name, customerPhone: account.phone, dialect: account.dialect, connectedAt: new Date().toISOString() };
      writeConnection(connection);
      setConnected(connection);
      setShopCode(offerShop.shopCode);
      setStoreItems(readStoreItems(offerShop.shopCode));
      setSelectedItemId(claimed.itemId);
      writeActiveItem(offerShop.shopCode, claimed.itemId);
    }
    setAlertsOpen(false);
    setTab("shop");
    setBuyerNotice(`${claimed.itemName} is ready on the counter shelf at ${claimed.shopName}.`);
  }

  const items = [
    { id: "shop" as const, label: "Shop at counter", icon: ShoppingBag },
    { id: "receipts" as const, label: "My voice receipts", icon: Wallet },
  ];
  return (
    <PortalFrame account={account} active={tab} items={items} onSelect={setTab} onLogout={onLogout} onSwitchRole={onSwitchRole} notificationCount={unreadOfferNotifications.length}>
      {alertsOpen && unreadOfferNotifications[0] && <section className="offer-alert-banner" role="status"><span className="offer-alert-icon"><Megaphone size={18}/></span><span className="offer-alert-copy"><b>WhatsApp offer from {unreadOfferNotifications[0].shopName}</b><small>{unreadOfferNotifications[0].message}</small><em>In-app offer alert · WhatsApp delivery is a user-opened message draft</em></span><button type="button" onClick={() => claimOffer(unreadOfferNotifications[0])}>Claim offer at counter <ArrowRight size={15}/></button><button type="button" className="offer-alert-dismiss" aria-label="Dismiss offer alert" onClick={() => setAlertsOpen(false)}>×</button></section>}
      {tab === "shop" && <>
        <div className="portal-page-heading customer-heading"><div><span className="portal-eyebrow">BUYER MODE</span><h1>Shop with confidence.</h1><p>See your price and terms clearly, in the language you speak.</p></div><span className="dialect-badge"><AudioLines size={15} /> {account.dialect}</span></div>
        <section className="connect-shop-bar"><div><Store size={18} /><span><b>Connect to a shop counter</b><small>Enter the code from the shopkeeper.</small></span></div><form onSubmit={(event) => { event.preventDefault(); connectShop(); }}><input value={shopCode} onChange={(event) => setShopCode(event.target.value.toUpperCase())} placeholder="SHOP-4029" aria-label="Shop counter code" /><button type="submit">Connect <ArrowRight size={16} /></button></form></section>
        {connectionError && <p className="connection-error" role="alert">{connectionError}</p>}
        {shop ? <section className="buyer-counter-view">
          <div className="buyer-counter-top"><span><span className={`buyer-listening-ring ${isListening ? "listening" : ""}`}><AudioLines size={19} /></span><span><b>{shop.shopName}</b><small>{connected ? "Connected counter" : "Demo counter"} · {shop.shopCode}</small></span></span><span className="buyer-dialect-display">{account.dialect}</span></div>
          <section className="customer-shelf"><div className="customer-shelf-heading"><span><PackageCheck size={17}/><b>Customer counter shelf</b></span><small>Tap a product to see its live offer</small></div><div className="customer-shelf-items">{storeItems.map((item) => { const Icon = categoryIcon(item.category); const chosen = selectedItem?.id === item.id; const itemFloor = Math.round(item.regularPrice * (1 - (shopRules?.discountCap ?? 100) / 100)); const itemPrice = item.offerEnabled && item.offerPrice < item.regularPrice ? Math.max(item.offerPrice, itemFloor) : item.regularPrice; return <button type="button" key={item.id} className={`customer-shelf-item ${chosen ? "selected" : ""}`} onClick={() => { setSelectedItemId(item.id); writeActiveItem(shop.shopCode, item.id); }}><span className="customer-product-icon"><Icon size={17}/></span><span className="customer-product-copy"><b>{item.name}</b><small>{item.category} · per {item.unit}</small></span><strong>{money(itemPrice)}</strong></button>; })}</div></section>
          {selectedItem && <div className="selected-product-label"><span>{selectedItem.category}</span><b>{selectedItem.name}</b></div>}
          <div className="buyer-offer-area"><span className="buyer-offer-label">{selectedItem?.offerEnabled ? "TODAY’S OFFER PRICE" : "CURRENT COUNTER PRICE"}</span><div className="buyer-oversized-price">{selectedItem?.offerEnabled && price < marketPrice && <s>{money(marketPrice)}</s>}<b>{money(price)}</b></div><span className="buyer-price-unit">per {selectedItem?.unit || "item"} · {selectedItem?.validity || "counter demo"}</span>{selectedItem?.offerEnabled && <span className="buyer-offer-pill"><ShoppingBag size={14} /> {discount}% offer · Save {money(savings)} vs market</span>}</div>
          <div className="buyer-trust-meter"><span><small>OUTSIDE MARKET</small><s>{money(marketPrice)}</s></span><span><small>OUR REGULAR PRICE</small><b>{money(regularPrice)}</b></span><span className="trust-today"><small>TODAY’S OFFER</small><b>{money(price)}</b></span><strong>Save {money(savings)}</strong></div>
          <div className="buyer-policy-row"><span><PackageCheck size={18} /><span><b>Exchange & warranty</b><small>{shopRules?.policy}</small></span></span><span><ShieldCheck size={18} /><span><b>Clear price</b><small>No hidden terms in this demo.</small></span></span></div>
          <div className="buyer-voice-line"><span className={`buyer-wave ${isListening ? "active" : ""}`}><i/><i/><i/><i/><i/></span><span>{micText || (pendingDeal?.buyerPhone === account.phone ? "The shop has sent a deal for your confirmation." : "Your counter voice assistant is ready.")}</span></div>
          <div className="buyer-actions"><button type="button" className="buyer-mic-button" onClick={listenBuyer}><Mic size={18} />{isListening ? "Listening…" : "Buyer mic"}</button><button type="button" className="buyer-objection-button" onClick={() => { const text = objections[objectionIndex % objections.length]; setObjectionIndex((i) => i + 1); setMicText(text); setBuyerNotice("Example buyer phrase loaded. Translation is simulated in this demo."); }}><CircleHelp size={17} /> Simulate objection</button></div>
          <small className="buyer-privacy"><LockKeyhole size={13} /> This buyer view never displays the seller’s discount cap or private coaching.</small>
        </section> : <div className="portal-empty"><span><Store size={25} /></span><b>Connect to a counter</b><p>Enter a valid shop code above to see the buyer price and shared terms.</p></div>}
        {pendingDeal?.buyerPhone === account.phone && <section className="buyer-confirm-panel" role="status"><span className="confirm-icon"><Check size={21} /></span><span><b>Price ready for your yes</b><small>₹{pendingDeal.finalPrice.toLocaleString("en-IN")} · {pendingDeal.policy}</small></span><button type="button" onClick={acceptDeal}>Haan / Yes <AudioLines size={17} /></button></section>}
        {buyerNotice && <div className="buyer-notice" role="status">{buyerNotice}<button type="button" onClick={() => setBuyerNotice("")}>Dismiss</button></div>}
      </>}
      {tab === "receipts" && <>
        <div className="portal-page-heading"><div><span className="portal-eyebrow">BUYER PROTECTION WALLET</span><h1>My voice receipts</h1><p>Your deal terms, saved for when you need them.</p></div><div className="ledger-count"><b>{buyerDeals.length}</b><span>receipts saved</span></div></div>
        <DealList deals={buyerDeals} role="customer" emptyText="Confirmed demo purchases will be saved here for you." />
      </>}
    </PortalFrame>
  );
}


