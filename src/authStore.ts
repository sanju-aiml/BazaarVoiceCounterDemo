export type Role = "business" | "customer";

export type RetailCategory =
  | "Kirana & Groceries"
  | "Clothing & Textiles"
  | "Electronics & Mobile Accessories"
  | "Pharmacy & Medical Store"
  | "Bakery, Sweets & Dairy"
  | "Footwear & Bags"
  | "Hardware & Electricals"
  | "Gold, Silver & Ornaments";

export type StoreItem = {
  id: string;
  shopCode: string;
  name: string;
  category: RetailCategory;
  unit: string;
  marketPrice: number;
  regularPrice: number;
  offerPrice: number;
  offerEnabled: boolean;
  validity: "Today Only — Ends Tonight" | "Next 6 Hours" | "Weekend Special";
  createdAt: string;
  updatedAt: string;
};

export type OfferNotification = {
  id: string;
  offerId: string;
  shopCode: string;
  shopName: string;
  itemId: string;
  itemName: string;
  marketPrice: number;
  regularPrice: number;
  offerPrice: number;
  savings: number;
  discount: number;
  validity: StoreItem["validity"];
  recipientName: string;
  recipientPhone: string;
  recipientDialect: string;
  message: string;
  status: "sending" | "sent" | "delivered";
  createdAt: string;
  claimed?: boolean;
};

export type RegisteredCustomer = {
  id: string;
  name: string;
  phone: string;
  dialect: string;
  visits: number;
  demo?: boolean;
};

export type StoreRules = {
  offer: string;
  discountCap: number;
  policy: string;
  audioMode: "Single-device demo" | "Dual-channel preview";
};

export type BusinessAccount = {
  id: string;
  role: "business";
  shopName: string;
  ownerName: string;
  phone: string;
  pin: string;
  category: string;
  sellerLanguage: string;
  shopCode: string;
  rules: StoreRules;
  isDemo?: boolean;
};

export type CustomerAccount = {
  id: string;
  role: "customer";
  name: string;
  phone: string;
  pin: string;
  dialect: string;
  isDemo?: boolean;
};

export type Account = BusinessAccount | CustomerAccount;

export type DealReceipt = {
  id: string;
  shopCode: string;
  shopName: string;
  ownerName: string;
  buyerName: string;
  buyerPhone: string;
  buyerDialect: string;
  sellerLanguage: string;
  originalPrice: number;
  marketPrice?: number;
  itemName?: string;
  finalPrice: number;
  quantity: number;
  discount: number;
  policy: string;
  createdAt: string;
  demoSample?: boolean;
};

export type CounterConnection = {
  shopCode: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  dialect: string;
  connectedAt: string;
};

const ACCOUNTS_KEY = "bazaarvoice.accounts.v1";
const SESSION_KEY = "bazaarvoice.session.v1";
const DEALS_KEY = "bazaarvoice.deals.v1";
const CONNECTIONS_KEY = "bazaarvoice.connections.v1";
const PENDING_DEAL_KEY = "bazaarvoice.pending-deal.v1";
const ACCEPTED_DEAL_KEY = "bazaarvoice.accepted-deal.v1";
const ITEMS_KEY = "bazaarvoice.store-items.v1";
const NOTIFICATIONS_KEY = "bazaarvoice.offer-notifications.v1";
const ACTIVE_ITEM_KEY = "bazaarvoice.active-item.v1";
const PAID_DEALS_KEY = "bazaarvoice.paid-deals.v1";

export const storageKeys = {
  deals: DEALS_KEY,
  connections: CONNECTIONS_KEY,
  pendingDeal: PENDING_DEAL_KEY,
  acceptedDeal: ACCEPTED_DEAL_KEY,
  items: ITEMS_KEY,
  notifications: NOTIFICATIONS_KEY,
  activeItem: ACTIVE_ITEM_KEY,
  paidDeals: PAID_DEALS_KEY,
  accounts: ACCOUNTS_KEY,
};

const demoBusiness: BusinessAccount = {
  id: "demo-shopkeeper-ramesh",
  role: "business",
  shopName: "Sri Lakshmi General & Retail Mart",
  ownerName: "Ramesh",
  phone: "9999999999",
  pin: "4029",
  category: "Kirana & Groceries",
  sellerLanguage: "Telugu",
  shopCode: "SHOP-4029",
  rules: {
    offer: "10% off until tonight.",
    discountCap: 15,
    policy: "7-day exchange, no cash refund.",
    audioMode: "Single-device demo",
  },
  isDemo: true,
};

const demoCustomer: CustomerAccount = {
  id: "demo-customer-vikash",
  role: "customer",
  name: "Vikash Kumar",
  phone: "8888888888",
  pin: "4029",
  dialect: "Bhojpuri / Regional Hindi",
  isDemo: true,
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function readAccounts(): Account[] {
  const accounts = readJson<Account[]>(ACCOUNTS_KEY, []);
  const seeds = [demoBusiness, demoCustomer];
  const merged = [...accounts];
  for (const seed of seeds) {
    if (!merged.some((account) => account.id === seed.id)) merged.push(seed);
  }
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(merged));
  } catch {
    // Private browsing may disable persistence; the app still runs with in-memory demo records.
  }
  return merged;
}

export function saveAccount(account: Account): void {
  const accounts = readAccounts().filter((item) => item.id !== account.id);
  accounts.push(account);
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function findAccount(role: Role, phone: string, pin: string): Account | undefined {
  return readAccounts().find(
    (account) => account.role === role && account.phone === phone && account.pin === pin,
  );
}

export function phoneAlreadyRegistered(phone: string): boolean {
  return readAccounts().some((account) => account.phone === phone);
}

export function makeShopCode(): string {
  const used = new Set(
    readAccounts()
      .filter((account): account is BusinessAccount => account.role === "business")
      .map((account) => account.shopCode),
  );
  for (let i = 0; i < 5000; i += 1) {
    const code = `SHOP-${String(Math.floor(1000 + Math.random() * 9000))}`;
    if (!used.has(code)) return code;
  }
  return `SHOP-${String(Date.now()).slice(-4)}`;
}

export function writeSession(account: Account): void {
  localStorage.setItem(SESSION_KEY, account.id);
}

export function readSession(): Account | null {
  const id = localStorage.getItem(SESSION_KEY);
  if (!id) return null;
  return readAccounts().find((account) => account.id === id) ?? null;
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

function demoSampleReceipt(): DealReceipt {
  const now = new Date();
  return {
    id: "demo-receipt-001",
    shopCode: "SHOP-4029",
    shopName: demoBusiness.shopName,
    ownerName: "Ramesh",
    buyerName: "Vikash",
    buyerPhone: demoCustomer.phone,
    buyerDialect: demoCustomer.dialect,
    sellerLanguage: "Telugu",
    originalPrice: 1200,
    finalPrice: 1080,
    quantity: 1,
    discount: 10,
    policy: demoBusiness.rules.policy,
    createdAt: now.toISOString(),
    demoSample: true,
  };
}

export function readDeals(): DealReceipt[] {
  const stored = readJson<DealReceipt[] | null>(DEALS_KEY, null);
  if (stored) return stored;
  const seed = [demoSampleReceipt()];
  try {
    localStorage.setItem(DEALS_KEY, JSON.stringify(seed));
  } catch {
    // The demo receipt is still shown during the current session if storage is unavailable.
  }
  return seed;
}

export function saveDeal(deal: DealReceipt): void {
  const deals = readDeals().filter((item) => item.id !== deal.id);
  deals.unshift(deal);
  localStorage.setItem(DEALS_KEY, JSON.stringify(deals));
  window.dispatchEvent(new CustomEvent("bazaarvoice:deal-saved", { detail: deal }));
}

export function readConnections(): CounterConnection[] {
  return readJson<CounterConnection[]>(CONNECTIONS_KEY, []);
}

export function writeConnection(connection: CounterConnection): void {
  const next = readConnections().filter(
    (item) => item.customerId !== connection.customerId || item.shopCode !== connection.shopCode,
  );
  next.unshift(connection);
  localStorage.setItem(CONNECTIONS_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("bazaarvoice:connection", { detail: connection }));
}

export function readPendingDeal(): DealReceipt | null {
  return readJson<DealReceipt | null>(PENDING_DEAL_KEY, null);
}

export function writePendingDeal(deal: DealReceipt): void {
  localStorage.setItem(PENDING_DEAL_KEY, JSON.stringify(deal));
  window.dispatchEvent(new CustomEvent("bazaarvoice:deal-pending", { detail: deal }));
}

export function writeBuyerAcceptance(dealId: string, customerId: string): void {
  localStorage.setItem(ACCEPTED_DEAL_KEY, JSON.stringify({ dealId, customerId, at: Date.now() }));
  window.dispatchEvent(new CustomEvent("bazaarvoice:buyer-accepted", { detail: { dealId } }));
}

export const retailCategories: { id: RetailCategory; icon: string; examples: string; units: string[] }[] = [
  { id: "Kirana & Groceries", icon: "wheat", examples: "Rice, Cooking Oil, Dal, Sugar", units: ["kg", "litre", "pack"] },
  { id: "Clothing & Textiles", icon: "shirt", examples: "Cotton Shirts, Sarees, Kids Wear", units: ["piece", "metre"] },
  { id: "Electronics & Mobile Accessories", icon: "smartphone", examples: "Neckband, Fast Charger, Smart Watch", units: ["piece"] },
  { id: "Pharmacy & Medical Store", icon: "pill", examples: "Supplements, BP Monitor, First-Aid Kit", units: ["strip", "bottle", "piece"] },
  { id: "Bakery, Sweets & Dairy", icon: "cake-slice", examples: "Ghee Sweets, Fresh Cake, Paneer", units: ["kg", "box"] },
  { id: "Footwear & Bags", icon: "footprints", examples: "Daily Sandals, School Backpack", units: ["pair", "piece"] },
  { id: "Hardware & Electricals", icon: "wrench", examples: "LED Bulbs, Ceiling Fan, Tool Kit", units: ["piece", "box"] },
  { id: "Gold, Silver & Ornaments", icon: "gem", examples: "916 Gold Ring, Silver Anklets", units: ["gram"] },
];

const demoItems: StoreItem[] = [
  ["Basmati Rice 5kg", "Kirana & Groceries", "pack", 650, 620, 540],
  ["Cotton Shirt", "Clothing & Textiles", "piece", 900, 799, 699],
  ["Fast Charger 25W", "Electronics & Mobile Accessories", "piece", 699, 649, 549],
  ["First-Aid Kit", "Pharmacy & Medical Store", "box", 449, 399, 349],
  ["Pure Ghee Sweets 1kg", "Bakery, Sweets & Dairy", "kg", 580, 520, 480],
  ["School Backpack", "Footwear & Bags", "piece", 1200, 999, 899],
  ["LED Bulbs 4-pack", "Hardware & Electricals", "pack", 450, 399, 349],
  ["Silver Anklets", "Gold, Silver & Ornaments", "gram", 3200, 3000, 2800],
].map(([name, category, unit, market, regular, offer], index) => ({
  id: `demo-item-${index + 1}`,
  shopCode: "SHOP-4029",
  name: name as string,
  category: category as RetailCategory,
  unit: unit as string,
  marketPrice: market as number,
  regularPrice: regular as number,
  offerPrice: offer as number,
  offerEnabled: true,
  validity: "Today Only — Ends Tonight" as const,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}));

export function readStoreItems(shopCode?: string): StoreItem[] {
  let items = readJson<StoreItem[] | null>(ITEMS_KEY, null);
  if (!items) {
    items = demoItems;
    try { localStorage.setItem(ITEMS_KEY, JSON.stringify(items)); } catch { /* Session uses the seed in memory. */ }
  }
  return shopCode ? items.filter((item) => item.shopCode === shopCode) : items;
}

export function saveStoreItem(item: StoreItem): void {
  const items = readStoreItems().filter((existing) => existing.id !== item.id);
  items.unshift(item);
  localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent("bazaarvoice:items", { detail: item }));
}

export function removeStoreItem(itemId: string): void {
  localStorage.setItem(ITEMS_KEY, JSON.stringify(readStoreItems().filter((item) => item.id !== itemId)));
  window.dispatchEvent(new CustomEvent("bazaarvoice:items", { detail: { id: itemId, deleted: true } }));
}

export function toggleItemOffer(itemId: string, enabled: boolean): void {
  const item = readStoreItems().find((candidate) => candidate.id === itemId);
  if (item) saveStoreItem({ ...item, offerEnabled: enabled, updatedAt: new Date().toISOString() });
}

const demoCustomers: RegisteredCustomer[] = [
  { id: "demo-customer-vikash", name: "Vikash Kumar", phone: "8888888888", dialect: "Bhojpuri / Regional Hindi", visits: 12, demo: true },
  { id: "demo-customer-lakshmi", name: "Lakshmi Devi", phone: "9000000001", dialect: "Telugu", visits: 8, demo: true },
  { id: "demo-customer-murugan", name: "Murugan S", phone: "9000000002", dialect: "Tamil", visits: 6, demo: true },
  { id: "demo-customer-suresh", name: "Suresh Patil", phone: "9000000003", dialect: "Marathi", visits: 9, demo: true },
  { id: "demo-customer-raju", name: "Raju Yadav", phone: "9000000004", dialect: "Hindi", visits: 4, demo: true },
];

export function readRegisteredCustomers(): RegisteredCustomer[] {
  const byPhone = new Map(demoCustomers.map((customer) => [customer.phone, customer]));
  for (const account of readAccounts()) {
    if (account.role !== "customer") continue;
    const previous = byPhone.get(account.phone);
    byPhone.set(account.phone, {
      id: account.id,
      name: account.name,
      phone: account.phone,
      dialect: account.dialect,
      visits: previous?.visits ?? 0,
      demo: account.isDemo,
    });
  }
  return [...byPhone.values()];
}

function notificationGreeting(dialect: string, customer: string, shopName: string, item: StoreItem, savings: number) {
  const rupees = (value: number) => value.toLocaleString("en-IN");
  const hi = `Namaste ${customer}! Aaj ${shopName} par ${item.name} par ₹${rupees(savings)} ki khaas bachat hai. Bazaar rate ₹${rupees(item.marketPrice)}, aaj aapke liye ₹${rupees(item.offerPrice)}. Offer aaj raat tak hi hai!`;
  if (/telugu/i.test(dialect)) return `Namaste ${customer}! ${shopName} lo ivaale ${item.name} paina ₹${rupees(savings)} special discount undhi! Bayata market rate ₹${rupees(item.marketPrice)}, kaani meeku ivaale ₹${rupees(item.offerPrice)} mathrame. Offer tonight varake — ventane randi!`;
  if (/tamil/i.test(dialect)) return `வணக்கம் ${customer}! ${shopName} இல் இன்று ${item.name} மீது ₹${rupees(savings)} சிறப்பு தள்ளுபடி. சந்தை விலை ₹${rupees(item.marketPrice)}, உங்களுக்கு இன்று ₹${rupees(item.offerPrice)} மட்டும். சலுகை இன்று இரவு வரை!`;
  if (/marathi/i.test(dialect)) return `Namaskar ${customer}! Aaj ${shopName} madhye ${item.name} var ₹${rupees(savings)} khas bachat. Bazaar bhav ₹${rupees(item.marketPrice)}, tumchyasathi aaj ₹${rupees(item.offerPrice)}. Aaj ratriparyant offer!`;
  if (/english/i.test(dialect)) return `Hello ${customer}! ${shopName} has a special on ${item.name}: save ₹${rupees(savings)} today. Market rate ₹${rupees(item.marketPrice)}, your offer price ₹${rupees(item.offerPrice)}. Valid today only.`;
  return hi;
}

export function buildOfferNotifications(shop: BusinessAccount, item: StoreItem): OfferNotification[] {
  const now = new Date().toISOString();
  const offerId = `offer-${item.id}-${Date.now()}`;
  const discount = item.regularPrice > 0 ? Math.round(((item.regularPrice - item.offerPrice) / item.regularPrice) * 100) : 0;
  return readRegisteredCustomers().map((customer) => ({
    id: `notification-${Date.now()}-${customer.id}-${Math.random().toString(36).slice(2, 6)}`,
    offerId,
    shopCode: shop.shopCode,
    shopName: shop.shopName,
    itemId: item.id,
    itemName: item.name,
    marketPrice: item.marketPrice,
    regularPrice: item.regularPrice,
    offerPrice: item.offerPrice,
    savings: Math.max(0, item.marketPrice - item.offerPrice),
    discount,
    validity: item.validity,
    recipientName: customer.name,
    recipientPhone: customer.phone,
    recipientDialect: customer.dialect,
    message: notificationGreeting(customer.dialect, customer.name, shop.shopName, item, Math.max(0, item.marketPrice - item.offerPrice)),
    status: "sending",
    createdAt: now,
  }));
}

export function readOfferNotifications(): OfferNotification[] {
  return readJson<OfferNotification[]>(NOTIFICATIONS_KEY, []);
}

export function addOfferNotifications(notifications: OfferNotification[]): void {
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify([...notifications, ...readOfferNotifications()]));
  window.dispatchEvent(new CustomEvent("bazaarvoice:offer-notification", { detail: notifications }));
}

export function updateOfferNotificationStatus(offerId: string, status: OfferNotification["status"]): void {
  const next = readOfferNotifications().map((notification) => notification.offerId === offerId ? { ...notification, status } : notification);
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("bazaarvoice:offer-notification", { detail: { offerId, status } }));
}

export function claimOfferNotification(notificationId: string): OfferNotification | null {
  let claimed: OfferNotification | null = null;
  const next = readOfferNotifications().map((notification) => {
    if (notification.id !== notificationId) return notification;
    claimed = { ...notification, claimed: true };
    return claimed;
  });
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(next));
  if (claimed) window.dispatchEvent(new CustomEvent("bazaarvoice:offer-notification", { detail: claimed }));
  return claimed;
}

export function writeActiveItem(shopCode: string, itemId: string): void {
  localStorage.setItem(ACTIVE_ITEM_KEY, JSON.stringify({ shopCode, itemId }));
  window.dispatchEvent(new CustomEvent("bazaarvoice:active-item", { detail: { shopCode, itemId } }));
}

export function readActiveItem(shopCode: string): string | null {
  const active = readJson<{ shopCode: string; itemId: string } | null>(ACTIVE_ITEM_KEY, null);
  return active?.shopCode === shopCode ? active.itemId : null;
}

export function markDealPaid(dealId: string): void {
  const paid = readJson<string[]>(PAID_DEALS_KEY, []);
  if (!paid.includes(dealId)) paid.unshift(dealId);
  localStorage.setItem(PAID_DEALS_KEY, JSON.stringify(paid));
  window.dispatchEvent(new CustomEvent("bazaarvoice:deal-paid", { detail: { dealId } }));
}

export function readPaidDeals(): string[] {
  return readJson<string[]>(PAID_DEALS_KEY, []);
}

