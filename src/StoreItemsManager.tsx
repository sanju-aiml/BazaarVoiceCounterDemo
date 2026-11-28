import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight, BadgeCheck, Cake, Check, Footprints, Gem, Megaphone, Mic, PackageCheck,
  Pencil, Pill, Plus, Send, Shirt, Smartphone, Store, Trash2, Users, Volume2, Wheat, Wrench,
} from "lucide-react";
import {
  addOfferNotifications, buildOfferNotifications, readOfferNotifications, readRegisteredCustomers,
  readStoreItems, removeStoreItem, saveStoreItem, toggleItemOffer, updateOfferNotificationStatus,
  type BusinessAccount, type OfferNotification, type RegisteredCustomer, type RetailCategory, type StoreItem,
  retailCategories,
} from "./authStore";

const validityOptions: StoreItem["validity"][] = ["Today Only — Ends Tonight", "Next 6 Hours", "Weekend Special"];
const icons = { wheat: Wheat, shirt: Shirt, smartphone: Smartphone, pill: Pill, cake: Cake, "cake-slice": Cake, footprints: Footprints, wrench: Wrench, gem: Gem };
const money = (value: number) => `₹${value.toLocaleString("en-IN")}`;

function categoryIcon(category: string) {
  const config = retailCategories.find((item) => item.id === category);
  const name = config?.icon as keyof typeof icons | undefined;
  return (name && icons[name]) || PackageCheck;
}

function makeItem(account: BusinessAccount, fields: Pick<StoreItem, "name" | "category" | "unit" | "marketPrice" | "regularPrice" | "offerPrice" | "validity">, current?: StoreItem): StoreItem {
  const now = new Date().toISOString();
  return {
    id: current?.id || `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    shopCode: account.shopCode,
    ...fields,
    offerEnabled: current?.offerEnabled ?? true,
    createdAt: current?.createdAt || now,
    updatedAt: now,
  };
}

function categoryFromSpeech(text: string): RetailCategory {
  const input = text.toLowerCase();
  if (/gold|silver|ornament|anklet|jewel|ring/.test(input)) return "Gold, Silver & Ornaments";
  if (/shirt|saree|cloth|textile|wear|fabric/.test(input)) return "Clothing & Textiles";
  if (/phone|charger|neckband|watch|electronic|mobile/.test(input)) return "Electronics & Mobile Accessories";
  if (/medicine|pharmacy|tablet|strip|bp monitor|first.?aid/.test(input)) return "Pharmacy & Medical Store";
  if (/cake|sweet|dairy|ghee|paneer|bakery/.test(input)) return "Bakery, Sweets & Dairy";
  if (/shoe|sandal|footwear|bag|backpack/.test(input)) return "Footwear & Bags";
  if (/hardware|bulb|fan|tool|electrical/.test(input)) return "Hardware & Electricals";
  return "Kirana & Groceries";
}

function parseVoiceItem(account: BusinessAccount, transcript: string): StoreItem | null {
  const name = transcript
    .replace(/^\s*(please\s+)?add\s+/i, "")
    .split(/[,;]|\b(?:market(?:\s+(?:price|rate))?|outside market|offer price|today(?:'s)? discount|regular(?: shop)? price)\b/i)[0]
    ?.trim();
  const market = transcript.match(/(?:market(?:\s+(?:price|rate))?|outside\s+market(?:\s+(?:price|rate))?)\D*(\d{2,8})/i);
  const offer = transcript.match(/(?:offer\s+price|today(?:'s)?\s+discount|discount price|today(?:'s)?\s+offer(?:\s+price)?)\D*(\d{2,8})/i);
  const regular = transcript.match(/(?:regular(?:\s+shop)?\s+price|shop price|our price)\D*(\d{2,8})/i);
  if (!name || !market || !offer) return null;
  const category = categoryFromSpeech(transcript);
  const unitToken = transcript.match(/\b\d+(?:\.\d+)?\s*(kg|g|litre|liter|l|ml|metre|meter|pack|piece|strip|bottle|box|pair|gram)s?\b/i)?.[1]?.toLowerCase();
  const unit = unitToken || retailCategories.find((item) => item.id === category)?.units[0] || "piece";
  const marketPrice = Number(market[1]);
  const offerPrice = Number(offer[1]);
  const regularPrice = Number(regular?.[1] || marketPrice);
  if (![marketPrice, regularPrice, offerPrice].every(Number.isFinite) || offerPrice > regularPrice) return null;
  return makeItem(account, {
    name: name.replace(/\s+/g, " "), category, unit, marketPrice, regularPrice, offerPrice,
    validity: "Today Only — Ends Tonight",
  });
}

function playChime() {
  try {
    const Ctx = window.AudioContext;
    if (!Ctx) return;
    const context = new Ctx();
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(740, context.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1040, context.currentTime + 0.12);
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.07, context.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.26);
    osc.connect(gain).connect(context.destination);
    osc.start(); osc.stop(context.currentTime + 0.27);
    osc.onended = () => void context.close();
  } catch { /* Chime is an optional visual demo enhancement. */ }
}

export default function StoreItemsManager({ account }: { account: BusinessAccount }) {
  const [items, setItems] = useState<StoreItem[]>(() => readStoreItems(account.shopCode));
  const [customers, setCustomers] = useState<RegisteredCustomer[]>(() => readRegisteredCustomers());
  const [notifications, setNotifications] = useState<OfferNotification[]>(() => readOfferNotifications().filter((item) => item.shopCode === account.shopCode));
  const [pane, setPane] = useState<"items" | "customers">("items");
  const [category, setCategory] = useState<"All categories" | RetailCategory>("All categories");
  const [editing, setEditing] = useState<StoreItem | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [voiceBusy, setVoiceBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [activeBroadcast, setActiveBroadcast] = useState("");
  const [previewPhone, setPreviewPhone] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<StoreItem | null>(null);
  const visibleItems = useMemo(() => category === "All categories" ? items : items.filter((item) => item.category === category), [items, category]);
  const currentBroadcast = notifications.find((item) => item.offerId === activeBroadcast) || notifications[0];
  const previewNotification = notifications.find((item) => item.recipientPhone === previewPhone && item.offerId === activeBroadcast) || currentBroadcast;

  function refresh() {
    setItems(readStoreItems(account.shopCode));
    setCustomers(readRegisteredCustomers());
    setNotifications(readOfferNotifications().filter((item) => item.shopCode === account.shopCode));
  }
  useEffect(() => {
    const localRefresh = () => refresh();
    const storageRefresh = (event: StorageEvent) => {
      if (!event.key || ["bazaarvoice.store-items.v1", "bazaarvoice.offer-notifications.v1", "bazaarvoice.accounts.v1"].includes(event.key)) refresh();
    };
    window.addEventListener("storage", storageRefresh);
    window.addEventListener("bazaarvoice:items", localRefresh);
    window.addEventListener("bazaarvoice:offer-notification", localRefresh);
    window.addEventListener("bazaarvoice:deal-paid", localRefresh);
    return () => {
      window.removeEventListener("storage", storageRefresh);
      window.removeEventListener("bazaarvoice:items", localRefresh);
      window.removeEventListener("bazaarvoice:offer-notification", localRefresh);
      window.removeEventListener("bazaarvoice:deal-paid", localRefresh);
    };
  }, [account.shopCode]);

  function broadcast(item: StoreItem, reason = "Offer shared") {
    const recipients = buildOfferNotifications(account, item);
    if (!recipients.length) { setNotice("No registered customers are available yet."); return; }
    addOfferNotifications(recipients);
    const offerId = recipients[0]?.offerId || "";
    setActiveBroadcast(offerId);
    setPreviewPhone(recipients[0]?.recipientPhone || "");
    setNotice(`${reason} · ${recipients.length} customers · in-app alert simulated, WhatsApp messages open only when you choose a customer.`);
    playChime();
    window.setTimeout(() => updateOfferNotificationStatus(offerId, "sent"), 850);
    window.setTimeout(() => updateOfferNotificationStatus(offerId, "delivered"), 1850);
  }

  function saveItem(item: StoreItem) {
    const previous = items.find((current) => current.id === item.id);
    saveStoreItem(item);
    setItems(readStoreItems(account.shopCode));
    setEditing(null); setShowForm(false);
    setNotice(previous ? "Item updated and synced to the customer counter shelf." : "Item saved and synced to the customer counter shelf.");
    const isNewOffer = item.offerEnabled && (!previous || !previous.offerEnabled || item.offerPrice !== previous.offerPrice);
    if (isNewOffer) broadcast(item, previous ? "Offer updated" : "New offer created");
  }

  function startVoiceAdd() {
    const Constructor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Constructor) { setNotice("Voice item entry is unavailable in this browser. Use + Add Item to open the quick form."); return; }
    const recognition = new Constructor();
    recognition.lang = account.sellerLanguage === "Telugu" ? "te-IN" : "en-IN";
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const spoken = event.results[0][0].transcript;
      const parsed = parseVoiceItem(account, spoken);
      if (parsed) saveItem(parsed);
      else {
        const draftName = spoken.replace(/^\s*(please\s+)?add\s+/i, "").split(/[,;]|\bmarket\b|\boffer\b/i)[0]?.trim() || "";
        setEditing(makeItem(account, { name: draftName, category: categoryFromSpeech(spoken), unit: "piece", marketPrice: 0, regularPrice: 0, offerPrice: 0, validity: "Today Only — Ends Tonight" }));
        setShowForm(true);
        setNotice("We heard the item name. Add or review the prices in the quick form, then save.");
      }
      setVoiceBusy(false);
    };
    recognition.onerror = () => { setVoiceBusy(false); setNotice("Voice input did not start. You can add the item in the form."); };
    recognition.onend = () => setVoiceBusy(false);
    try { recognition.start(); setVoiceBusy(true); setNotice("Listening. Try: Add Basmati Rice 5kg, market price 650, offer price 540."); }
    catch { setVoiceBusy(false); setNotice("Could not start the microphone. Use the quick form instead."); }
  }

  function openWhatsApp(customer: RegisteredCustomer, notification?: OfferNotification) {
    const message = notification?.message || currentBroadcast?.message || `Namaste ${customer.name}! Visit ${account.shopName} today for our latest counter offers.`;
    window.open(`https://wa.me/91${customer.phone}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  }

  return <>
    <div className="portal-page-heading inventory-heading"><div><span className="portal-eyebrow">ONE SHOP. EVERY KIND OF GOOD</span><h1>My Store Items</h1><p>Price everyday products, turn offers on, and sync them to the customer counter.</p></div><span className="inventory-count"><b>{items.length}</b><small>items in your store</small></span></div>
    <div className="inventory-toolbar">
      <div className="inventory-tabs" role="tablist" aria-label="Store workspace"><button type="button" role="tab" aria-selected={pane === "items"} className={pane === "items" ? "active" : ""} onClick={() => setPane("items")}><PackageCheck size={15} /> Items</button><button type="button" role="tab" aria-selected={pane === "customers"} className={pane === "customers" ? "active" : ""} onClick={() => { setPane("customers"); setCustomers(readRegisteredCustomers()); }}><Users size={15} /> Registered customers <span>{customers.length}</span></button></div>
      <div className="inventory-actions"><button type="button" className="voice-add-button" onClick={startVoiceAdd} disabled={voiceBusy}><Mic size={16} /> {voiceBusy ? "Listening…" : "Add item by voice"}</button><button type="button" className="add-item-button" onClick={() => { setEditing(null); setShowForm(true); }}><Plus size={17} /> Add Item</button></div>
    </div>
    {notice && <div className="inventory-notice" role="status"><Volume2 size={14} />{notice}<button type="button" onClick={() => setNotice("")}>Dismiss</button></div>}
    {pane === "items" ? <>
      <div className="category-filter"><button type="button" className={category === "All categories" ? "active" : ""} onClick={() => setCategory("All categories")}>All categories</button>{retailCategories.map((entry) => { const Icon = icons[entry.icon as keyof typeof icons] || PackageCheck; return <button type="button" key={entry.id} className={category === entry.id ? "active" : ""} onClick={() => setCategory(entry.id)}><Icon size={14} />{entry.id}</button>; })}</div>
      <div className="inventory-layout">
        <div className="inventory-grid">
          {visibleItems.map((item) => {
            const Icon = categoryIcon(item.category);
            const savings = Math.max(0, item.regularPrice - (item.offerEnabled ? item.offerPrice : item.regularPrice));
            const pct = item.regularPrice ? Math.round((savings / item.regularPrice) * 100) : 0;
            return <article className="inventory-item-card" key={item.id}>
              <div className="item-card-top"><span className="item-category-icon"><Icon size={20} /></span><span className={`offer-state ${item.offerEnabled ? "on" : "off"}`}>{item.offerEnabled ? "OFFER LIVE" : "OFFER OFF"}</span></div>
              <span className="item-category-name">{item.category}</span><h3>{item.name}</h3><small className="item-unit">Sold per {item.unit}</small>
              <div className="item-prices"><span><small>MARKET RATE</small><s>{money(item.marketPrice)}</s></span><span><small>OUR PRICE</small><b>{money(item.regularPrice)}</b></span><span><small>TODAY’S OFFER</small><b className="item-offer-price">{money(item.offerEnabled ? item.offerPrice : item.regularPrice)}</b></span></div>
              {item.offerEnabled ? <div className="item-saving-strip"><span>Save {money(Math.max(0, item.marketPrice - item.offerPrice))} vs market</span><b>{pct}% off our price</b></div> : <div className="item-saving-strip muted">No customer offer is active</div>}
              <div className="item-validity">{item.validity}</div>
              <div className="item-card-actions"><button type="button" onClick={() => { setEditing(item); setShowForm(true); }}><Pencil size={14} /> Edit</button><button type="button" className={item.offerEnabled ? "item-toggle enabled" : "item-toggle"} onClick={() => { toggleItemOffer(item.id, !item.offerEnabled); const next = { ...item, offerEnabled: !item.offerEnabled }; setItems(readStoreItems(account.shopCode)); if (next.offerEnabled) broadcast(next, "Discount switched on"); }}><span />Offer {item.offerEnabled ? "ON" : "OFF"}</button><button type="button" className="delete-item-button" aria-label={`Delete ${item.name}`} onClick={() => setConfirmDelete(item)}><Trash2 size={14} /></button></div>
              {item.offerEnabled && <button type="button" className="item-broadcast-button" onClick={() => broadcast(item, "Offer sent to registered customers") }><Megaphone size={14} /> Notify registered customers on WhatsApp</button>}
            </article>;
          })}
          {!visibleItems.length && <div className="portal-empty"><span><PackageCheck size={25} /></span><b>No items in this category</b><p>Add an item to make it visible on the customer counter shelf.</p></div>}
        </div>
        <aside className="broadcast-preview-panel"><span className="private-badge"><Megaphone size={13} /> OFFER BROADCAST</span><h3>Today’s offer, in their language.</h3><p>Registered customers receive a live in-app demo alert. Open WhatsApp for a real, prefilled message when you choose.</p>
          {currentBroadcast ? <div className="broadcast-phone-preview"><div className="phone-preview-top"><span className="phone-camera"/><span>WhatsApp · preview</span><span>•••</span></div><div className="phone-shop-row"><span className="phone-shop-avatar"><Store size={14}/></span><span><b>{previewNotification?.shopName || account.shopName}</b><small>Business message · demo</small></span></div><div className="phone-message-bubble">{previewNotification?.message || currentBroadcast.message}<small>{new Date(currentBroadcast.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })} <BadgeCheck size={12}/></small></div><div className="delivery-tracker"><span><i className="tracker-dot sending"/>Sending</span><span className={currentBroadcast.status !== "sending" ? "done" : ""}><i className="tracker-dot"/>Sent ✓</span><span className={currentBroadcast.status === "delivered" ? "done" : ""}><i className="tracker-dot"/>Delivered ✓✓</span></div><label className="preview-recipient">Preview customer<select value={previewPhone} onChange={(event) => setPreviewPhone(event.target.value)}>{notifications.filter((item) => item.offerId === activeBroadcast).map((item) => <option key={item.recipientPhone} value={item.recipientPhone}>{item.recipientName} · {item.recipientDialect}</option>)}</select></label></div> : <div className="broadcast-empty"><span><Send size={18}/></span><b>No offer broadcast yet</b><small>Turn on a discount or tap Notify to preview it here.</small></div>}
          {currentBroadcast && <button type="button" className="broadcast-main-button" onClick={() => { const item = items.find((candidate) => candidate.id === currentBroadcast.itemId); if (item) broadcast(item, "Offer broadcast restarted"); }}><Send size={15}/> Broadcast Offer Now</button>}
          <small className="broadcast-boundary">WhatsApp opening is user initiated. In-app sending/delivery statuses are simulated; no API or background message is used.</small>
        </aside>
      </div>
    </> : <section className="customer-directory-panel"><div className="directory-heading"><span><Users size={19}/></span><div><b>Registered customers</b><small>Demo profiles plus every customer account saved in this browser.</small></div><strong>{customers.length}</strong></div><div className="directory-list">{customers.map((customer) => { const notification = notifications.find((item) => item.recipientPhone === customer.phone && item.status !== "sending"); return <article className="directory-customer" key={customer.id}><span className="directory-avatar">{customer.name.slice(0,1)}</span><span className="directory-person"><b>{customer.name}</b><small>{customer.dialect} · {customer.visits} visits</small></span><code>+91 {customer.phone}</code><span className="customer-live-status">{notification ? <><BadgeCheck size={13}/> {notification.status === "delivered" ? "Delivered · demo" : "Sent · demo"}</> : "Registered"}</span><a className="customer-wa-button" href={`https://wa.me/91${customer.phone}?text=${encodeURIComponent(notification?.message || currentBroadcast?.message || `Namaste ${customer.name}! Visit ${account.shopName} today for our latest offers.`)}`} target="_blank" rel="noreferrer" onClick={() => setNotice(`WhatsApp opened with a ${customer.dialect} message draft for ${customer.name}. Review and send it in WhatsApp.`)}><Send size={14}/> Send on real WhatsApp</a></article>; })}</div><p className="crm-note"><Check size={14}/> New customer registrations automatically appear in this local customer directory.</p></section>}
    {confirmDelete && <div className="inventory-modal-backdrop" onClick={() => setConfirmDelete(null)}><section className="inventory-modal delete-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="delete-item-title" onClick={(event) => event.stopPropagation()}><span className="portal-eyebrow">REMOVE FROM CATALOG</span><h2 id="delete-item-title">Delete {confirmDelete.name}?</h2><p>This removes the item from this browser’s store and counter shelf.</p><div className="item-form-actions"><button type="button" onClick={() => setConfirmDelete(null)}>Keep item</button><button type="button" onClick={() => { removeStoreItem(confirmDelete.id); setItems(readStoreItems(account.shopCode)); setNotice(`${confirmDelete.name} removed from your shelf.`); setConfirmDelete(null); }}>Delete item</button></div></section></div>}
    {showForm && <StoreItemForm account={account} item={editing} onCancel={() => { setEditing(null); setShowForm(false); }} onSave={saveItem} />}
  </>;
}

function StoreItemForm({ account, item, onCancel, onSave }: { account: BusinessAccount; item: StoreItem | null; onCancel: () => void; onSave: (item: StoreItem) => void }) {
  const [draft, setDraft] = useState(() => item || makeItem(account, { name: "", category: "Kirana & Groceries", unit: "kg", marketPrice: 0, regularPrice: 0, offerPrice: 0, validity: "Today Only — Ends Tonight" }));
  const savings = Math.max(0, draft.regularPrice - draft.offerPrice);
  const discount = draft.regularPrice ? Math.round((savings / draft.regularPrice) * 100) : 0;
  const invalidOffer = draft.offerPrice > draft.regularPrice;
  function update<K extends keyof StoreItem>(key: K, value: StoreItem[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }
  function setCategory(value: RetailCategory) {
    const units = retailCategories.find((entry) => entry.id === value)?.units || ["piece"];
    setDraft((current) => ({ ...current, category: value, unit: units.includes(current.unit) ? current.unit : units[0] || "piece" }));
  }
  return <div className="inventory-modal-backdrop" onClick={onCancel}><section className="inventory-modal" role="dialog" aria-modal="true" aria-labelledby="item-form-title" onClick={(event) => event.stopPropagation()}>
    <button type="button" className="inventory-modal-close" aria-label="Close item form" onClick={onCancel}>×</button><span className="portal-eyebrow">STORE CATALOG</span><h2 id="item-form-title">{item ? "Edit store item" : "Add a new item"}</h2><p>Set the market reference, your normal price, and today’s offer.</p>
    <form onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); onSave({ ...draft, name: draft.name.trim(), updatedAt: new Date().toISOString() }); }}>
      <label>Item name<input required value={draft.name} onChange={(event) => update("name", event.target.value)} placeholder="Fortune Sunflower Oil 5L" autoFocus /></label>
      <div className="item-form-grid"><label>Business category<select value={draft.category} onChange={(event) => setCategory(event.target.value as RetailCategory)}>{retailCategories.map((entry) => <option key={entry.id}>{entry.id}</option>)}</select></label><label>Unit<select value={draft.unit} onChange={(event) => update("unit", event.target.value)}>{(retailCategories.find((entry) => entry.id === draft.category)?.units || ["piece"]).map((unit) => <option key={unit}>{unit}</option>)}</select></label></div>
      <div className="item-form-grid"><label>Outside market rate (₹)<input required type="number" min="0" step="1" value={draft.marketPrice || ""} onChange={(event) => update("marketPrice", Number(event.target.value))} /></label><label>Our regular price (₹)<input required type="number" min="0" step="1" value={draft.regularPrice || ""} onChange={(event) => update("regularPrice", Number(event.target.value))} /></label></div>
      <div className="item-form-grid"><label>Today’s special offer (₹)<input required type="number" min="0" step="1" value={draft.offerPrice || ""} onChange={(event) => update("offerPrice", Number(event.target.value))} /></label><label>Offer validity<select value={draft.validity} onChange={(event) => update("validity", event.target.value as StoreItem["validity"])}>{validityOptions.map((validity) => <option key={validity}>{validity}</option>)}</select></label></div>
      <div className="item-form-preview"><span>Buyer savings vs regular<b>{money(savings)}</b></span><strong>{discount}% off</strong></div>
      {invalidOffer && <p className="item-form-warning" role="alert">Offer price must be at or below your regular price. Adjust the value to create a customer discount.</p>}
      {draft.offerPrice > draft.marketPrice && <p className="item-form-warning" role="alert">Offer price is above the outside market rate. Check the values before saving.</p>}
      <div className="item-form-actions"><button type="button" onClick={onCancel}>Cancel</button><button type="submit" disabled={invalidOffer}><Check size={15}/>{item ? "Save item changes" : "Add item to store"}</button></div>
    </form>
  </section></div>;
}

