import { AudioLines, Headphones, ShieldCheck, Sparkles, Store } from "lucide-react";
import type { Role } from "./authStore";

export default function BazaarIllustration({ role }: { role: Role }) {
  return (
    <div className={`bazaar-art bazaar-art-${role}`} aria-label="Illustration of two people sharing a clear counter conversation">
      <div className="art-lamp lamp-one" />
      <div className="art-lamp lamp-two" />
      <div className="art-shelf">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="art-shop-sign"><Store size={13} /> SRI LAKSHMI STORES</div>
      <div className="art-counter-back" />
      <div className="voice-bridge" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((i) => (
          <i key={i} style={{ "--bar": `${12 + ((i * 23) % 35)}px`, "--delay": `${i * -0.11}s` } as React.CSSProperties} />
        ))}
      </div>
      <div className="art-person merchant">
        <div className="person-head"><span className="hair" /><i className="earpiece" /></div>
        <div className="person-body"><span className="apron-mark">BV</span></div>
      </div>
      <div className="art-person buyer">
        <div className="person-head"><span className="hair" /></div>
        <div className="person-body buyer-shirt" />
      </div>
      <div className="art-display"><span>YOUR CLEAR PRICE</span><b>₹1,080</b><small>7-day exchange</small></div>
      <div className="art-speaker"><AudioLines size={24} /></div>
      <div className="role-callout">
        {role === "business" ? (
          <><span><Sparkles size={13} /> PRIVATE AI WHISPER · DEMO</span><b>Pitch tonight’s 10% offer</b><small>₹1,080 · within your store rule</small></>
        ) : (
          <><span><ShieldCheck size={13} /> DEAL LOCKED · DEMO</span><b>₹1,080 · 7-day exchange</b><small>Your voice receipt is ready</small></>
        )}
      </div>
      <span className="art-badge badge-language"><AudioLines size={13} /> Bhojpuri <i>↔</i> Telugu</span>
      <span className="art-badge badge-shield"><ShieldCheck size={13} /> Tone Shield active</span>
      <span className="art-badge badge-voice"><Headphones size={13} /> 100% voice-first</span>
      <div className="art-caption">A better conversation, from both sides of the counter.</div>
    </div>
  );
}

