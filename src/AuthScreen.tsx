import { useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, Headphones, Mic2, ShieldCheck, Store, UserRound } from "lucide-react";
import BazaarIllustration from "./BazaarIllustration";
import {
  findAccount,
  makeShopCode,
  phoneAlreadyRegistered,
  readAccounts,
  saveAccount,
  writeSession,
  retailCategories,
  type Account,
  type BusinessAccount,
  type CustomerAccount,
  type Role,
} from "./authStore";
import { Logo } from "./components";

const shopCategories = retailCategories.map((category) => category.id);
const sellerLanguages = ["తెలుగు Telugu", "हिन्दी Hindi", "தமிழ் Tamil", "मराठी Marathi", "ಕನ್ನಡ Kannada", "বাংলা Bengali"];
const dialects = ["भोजपुरी Bhojpuri", "मैथिली Maithili", "हिन्दी Hindi", "தமிழ் Tamil", "मराठी Marathi", "తెలుగు Telugu"];

function playChime() {
  try {
    const Context = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Context) return;
    const context = new Context();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(660, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(880, context.currentTime + 0.11);
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.055, context.currentTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.22);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.23);
    oscillator.onended = () => void context.close();
  } catch {
    // Audio is optional; the visual interaction still provides feedback.
  }
}

function sellerLanguageValue(label: string) {
  return label.split(" ").at(-1) || "Telugu";
}

function dialectValue(label: string) {
  const value = label.split(" ").at(-1) || "Bhojpuri";
  return value === "Bhojpuri" ? "Bhojpuri / Regional Hindi" : value;
}

export default function AuthScreen({ onEnter }: { onEnter: (account: Account) => void }) {
  const [role, setRole] = useState<Role>("business");
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState("");
  const [createdBusiness, setCreatedBusiness] = useState<BusinessAccount | null>(null);
  const [form, setForm] = useState({
    shopName: "",
    ownerName: "",
    customerName: "",
    phone: "",
    pin: "",
    category: shopCategories[0],
    sellerLanguage: sellerLanguages[0],
    dialect: dialects[0],
  });
  const update = (key: keyof typeof form, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  function enter(account: Account) {
    writeSession(account);
    playChime();
    onEnter(account);
  }

  function chooseRole(next: Role) {
    if (next === role) return;
    setRole(next);
    setError("");
    setCreatedBusiness(null);
    playChime();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!/^\d{10}$/.test(form.phone)) {
      setError("Enter a 10-digit mobile number.");
      return;
    }
    if (!/^\d{4}$/.test(form.pin)) {
      setError("Your PIN must contain exactly 4 digits.");
      return;
    }
    if (mode === "signin") {
      const account = findAccount(role, form.phone, form.pin);
      if (!account) {
        setError("We couldn’t match those details for this role. Try the demo login or create an account.");
        return;
      }
      enter(account);
      return;
    }
    if (phoneAlreadyRegistered(form.phone)) {
      setError("This mobile number already has an account. Sign in with its account type.");
      return;
    }
    const id = `account-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    if (role === "business") {
      if (!form.shopName.trim() || !form.ownerName.trim()) {
        setError("Add your shop name and owner name to continue.");
        return;
      }
      const account: BusinessAccount = {
        id,
        role,
        shopName: form.shopName.trim(),
        ownerName: form.ownerName.trim(),
        phone: form.phone,
        pin: form.pin,
        category: form.category.replace(" / ", "/"),
        sellerLanguage: sellerLanguageValue(form.sellerLanguage),
        shopCode: makeShopCode(),
        rules: {
          offer: "10% off until tonight.",
          discountCap: 15,
          policy: "7-day exchange, no cash refund.",
          audioMode: "Single-device demo",
        },
      };
      saveAccount(account);
      setCreatedBusiness(account);
      playChime();
      return;
    }
    if (!form.customerName.trim()) {
      setError("Add your name to create a customer account.");
      return;
    }
    const account: CustomerAccount = {
      id,
      role,
      name: form.customerName.trim(),
      phone: form.phone,
      pin: form.pin,
      dialect: dialectValue(form.dialect),
    };
    saveAccount(account);
    enter(account);
  }

  function demoLogin(demoRole: Role) {
    const account = readAccounts().find((item) => item.isDemo && item.role === demoRole);
    if (account) enter(account);
  }

  const title = role === "business" ? "Good to see you." : "Welcome to the counter.";

  return (
    <main className={`auth-root auth-theme-${role}`}>
      <div className="auth-atmosphere" aria-hidden="true"><i /><i /><i /></div>
      <section className="auth-showcase">
        <div className="auth-brand"><Logo light onClick={() => { setMode("signin"); setCreatedBusiness(null); }} /></div>
        <div className="showcase-copy">
          <span className="auth-kicker"><span className="auth-kicker-dot" /> A VOICE-FIRST COUNTER CO-PILOT</span>
          <h1>Every counter<br />conversation,<br /><em>understood.</em></h1>
          <p>Private support for the seller. Clear promises for the buyer. Built for the way India does business.</p>
          <div className="showcase-proof"><span><ShieldCheck size={16} /> Private seller coaching</span><span><Headphones size={16} /> Two sides, one conversation</span></div>
        </div>
        <BazaarIllustration role={role} />
        <div className="showcase-footer"><span>BAZAARVOICE · BUILT FOR REAL COUNTERS</span><span>Translation & AI suggestions are simulated demo features</span></div>
      </section>

      <section className="auth-side">
        <div className="auth-card-wrap">
          <div className="auth-card">
            <div className="auth-card-topline"><span>YOUR COUNTER, CONNECTED</span><span className="privacy-note"><ShieldCheck size={14} /> Private by design</span></div>
            <h2>{createdBusiness ? "Your shop is ready." : title}</h2>
            <p className="auth-intro">{createdBusiness ? "Your unique counter code is ready. Keep it handy for customer connections." : "Choose how you want to use BazaarVoice."}</p>

            {createdBusiness ? (
              <div className="created-code-panel" key={createdBusiness.shopCode}>
                <span className="auth-label">YOUR SHOP COUNTER CODE</span>
                <strong>{createdBusiness.shopCode}</strong>
                <small>Share this code with customers so they can connect to your counter.</small>
                <button className="auth-submit" type="button" onClick={() => enter(createdBusiness)}>Continue to your shop <ArrowRight size={17} /></button>
                <button className="auth-text-link" type="button" onClick={() => setCreatedBusiness(null)}>Back to sign in</button>
              </div>
            ) : (
              <>
                <div className="role-switch" role="group" aria-label="Choose account type">
                  <button type="button" className={role === "business" ? "selected" : ""} aria-pressed={role === "business"} onClick={() => chooseRole("business")}><Store size={16} /> Business <small>Shopkeeper</small></button>
                  <button type="button" className={role === "customer" ? "selected" : ""} aria-pressed={role === "customer"} onClick={() => chooseRole("customer")}><UserRound size={16} /> Customer <small>Shopper</small></button>
                </div>

                <div className="auth-mode-switch" role="tablist" aria-label="Account access">
                  <button type="button" role="tab" aria-selected={mode === "signin"} className={mode === "signin" ? "active" : ""} onClick={() => { setMode("signin"); setError(""); }}>Sign in</button>
                  <button type="button" role="tab" aria-selected={mode === "register"} className={mode === "register" ? "active" : ""} onClick={() => { setMode("register"); setError(""); }}>Create account</button>
                </div>

                <form className="auth-form" onSubmit={submit} key={`${role}-${mode}`}>
                  {mode === "register" && role === "business" && <>
                    <label className="auth-field"><span>Shop name</span><input required value={form.shopName} onChange={(e) => update("shopName", e.target.value)} placeholder="Sri Lakshmi General & Retail Mart" autoComplete="organization" /></label>
                    <label className="auth-field"><span>Owner name</span><input required value={form.ownerName} onChange={(e) => update("ownerName", e.target.value)} placeholder="Your name" autoComplete="name" /></label>
                  </>}
                  {mode === "register" && role === "customer" && <label className="auth-field"><span>Your name</span><input required value={form.customerName} onChange={(e) => update("customerName", e.target.value)} placeholder="Your name" autoComplete="name" /></label>}

                  <label className="auth-field"><span>Mobile number</span><div className="auth-input-with-prefix"><span>+91</span><input required type="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} value={form.phone} onChange={(e) => update("phone", e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10-digit mobile number" autoComplete="tel-national" /></div></label>
                  <label className="auth-field"><span>4-digit PIN</span><div className="auth-pin-wrap"><input required type={showPin ? "text" : "password"} inputMode="numeric" pattern="[0-9]{4}" maxLength={4} value={form.pin} onChange={(e) => update("pin", e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="••••" autoComplete={mode === "signin" ? "current-password" : "new-password"} /><button type="button" aria-label={showPin ? "Hide PIN" : "Show PIN"} onClick={() => setShowPin(!showPin)}>{showPin ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>

                  {mode === "register" && role === "business" && <>
                    <fieldset className="auth-choice-group"><legend>Shop category</legend><div className="auth-chip-grid">{shopCategories.map((item) => <button key={item} type="button" className={`auth-chip ${form.category === item ? "active" : ""}`} onClick={() => update("category", item)}>{item}</button>)}</div></fieldset>
                    <fieldset className="auth-choice-group"><legend>Seller language</legend><div className="auth-chip-grid auth-language-grid">{sellerLanguages.map((item) => <button key={item} type="button" className={`auth-chip ${form.sellerLanguage === item ? "active" : ""}`} onClick={() => update("sellerLanguage", item)}>{item}</button>)}</div></fieldset>
                  </>}
                  {mode === "register" && role === "customer" && <fieldset className="auth-choice-group"><legend>Preferred spoken dialect</legend><div className="auth-chip-grid auth-language-grid">{dialects.map((item) => <button key={item} type="button" className={`auth-chip ${form.dialect === item ? "active" : ""}`} onClick={() => update("dialect", item)}>{item}</button>)}</div></fieldset>}

                  {error && <p className="auth-error" role="alert">{error}</p>}
                  <button className="auth-submit" type="submit">{mode === "signin" ? "Sign in securely" : "Create my account"}<ArrowRight size={17} /></button>
                </form>

                <div className="judge-login">
                  <div className="judge-heading"><span className="judge-spark">✦</span><span><b>1-Click Hackathon Judge Demo</b><small>Jump in instantly. No account setup needed.</small></span></div>
                  <button type="button" className="judge-button shop-demo" onClick={() => demoLogin("business")}><Store size={17} /><span><b>Enter as Shopkeeper</b><small>Ramesh · Telugu · SHOP-4029</small></span><ArrowRight size={16} /></button>
                  <button type="button" className="judge-button buyer-demo" onClick={() => demoLogin("customer")}><Mic2 size={17} /><span><b>Enter as Customer</b><small>Vikash · Bhojpuri · SHOP-4029</small></span><ArrowRight size={16} /></button>
                </div>
                <p className="storage-note">Frontend demo accounts are saved in this browser only. No OTP, API key, or server required.</p>
              </>
            )}
          </div>
          <div className="auth-bottom-note"><span><ShieldCheck size={14} /> Your role sets what you can see</span><span><Headphones size={14} /> Voice features are clearly marked demo</span></div>
        </div>
      </section>
    </main>
  );
}

