import {
  AudioLines,
  ArrowUpRight,
  LockKeyhole,
  Volume2,
  Check,
  ShieldCheck,
  RefreshCw,
  Tag,
} from "lucide-react";
import type { ReactNode } from "react";

export function Logo({ light = false, onClick }: { light?: boolean; onClick?: () => void }) {
  return (
    <button
      className={`logo ${light ? "light" : ""}`}
      onClick={onClick}
      aria-label="BazaarVoice home"
    >
      <span className="logo-icon">
        <AudioLines size={24} strokeWidth={2.3} />
      </span>
      <span>
        Bazaar<span className="voice">Voice</span>
        <span className="logo-dot">.</span>
      </span>
    </button>
  );
}
export function ArrowButton({
  children,
  onClick,
  className = "",
}: {
  children: ReactNode;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button className={`button primary ${className}`} onClick={onClick}>
      {children}
      <ArrowUpRight size={18} />
    </button>
  );
}
export function Wave({ small = false }: { small?: boolean }) {
  return (
    <div className={`wave ${small ? "small" : ""}`} aria-hidden="true">
      {Array.from({ length: small ? 13 : 29 }, (_, i) => (
        <i
          key={i}
          style={{
            height: `${8 + Math.abs(Math.sin(i * 1.7)) * (small ? 23 : 38)}px`,
            animationDelay: `${i * 0.08}s`,
          }}
        />
      ))}
    </div>
  );
}
export function PreviewCards() {
  return (
    <div className="preview-cards">
      <div className="mini-buyer">
        <div className="mini-top">
          <span>
            <span className="status-dot" /> BUYER VIEW
          </span>
          <span>हिन्दी</span>
        </div>
        <div className="mini-price">
          <s>₹1,200</s>
          <strong>
            ₹1,080<span>.00</span>
          </strong>
          <span className="discount">
            <Tag size={12} /> A little less. A lot happier.
          </span>
        </div>
        <div className="hindi-offer">आपके लिए, एक खास कीमत।</div>
        <div className="mini-policy">
          <RefreshCw size={13} /> 7-day exchange <span>•</span> No cash refund
        </div>
        <div className="mini-secure">
          <ShieldCheck size={13} /> Clear terms. No surprises.
        </div>
      </div>
      <div className="mini-seller">
        <div className="mini-top">
          <span>
            <LockKeyhole size={12} /> ONLY FOR THE SELLER
          </span>
          <span>తెలుగు</span>
        </div>
        <div className="mini-intent">
          <span>CUSTOMER INTENT</span>
          <p>They like it. The price needs a little love.</p>
        </div>
        <div className="mini-tip">
          <div>
            <span>
              <AudioLines size={13} /> YOUR PRIVATE WHISPER
            </span>
            <Volume2 size={15} />
          </div>
          <p>Offer ₹1,080. You’re within your margin. Or show the ₹900 alternative.</p>
        </div>
        <div className="mini-footer">
          <span>
            <Check size={12} /> Tone Shield on
          </span>
          <span className="mini-bars">
            <AudioLines size={25} />
          </span>
        </div>
      </div>
    </div>
  );
}
