export type Role = "business" | "customer";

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

export const storageKeys = {
  deals: DEALS_KEY,
  connections: CONNECTIONS_KEY,
  pendingDeal: PENDING_DEAL_KEY,
  acceptedDeal: ACCEPTED_DEAL_KEY,
};

const demoBusiness: BusinessAccount = {
  id: "demo-shopkeeper-ramesh",
  role: "business",
  shopName: "Sri Lakshmi Retail & Jewels",
  ownerName: "Ramesh",
  phone: "9999999999",
  pin: "4029",
  category: "Jewelry",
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
  name: "Vikash",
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

