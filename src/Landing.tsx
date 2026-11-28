import {
  ArrowRight,
  ArrowUpRight,
  Headphones,
  Languages,
  Store,
  ShieldCheck,
  LockKeyhole,
  ReceiptText,
  Mic,
  MessageCircle,
  Check,
  Globe2,
  Sparkles,
  ShoppingBag,
  Gem,
  Shirt,
  Cpu,
  Pill,
  Play,
  AudioLines,
} from "lucide-react";
import { ArrowButton, Logo, PreviewCards } from "./components";

export default function Landing({ onDemo }: { onDemo: () => void }) {
  const scroll = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  return (
    <div className="landing">
      <header className="site-header wrap">
        <Logo onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
        <nav aria-label="Main navigation">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <button onClick={onDemo}>
            Live demo <span className="nav-dot" />
          </button>
        </nav>
        <ArrowButton onClick={onDemo}>Try BazaarVoice</ArrowButton>
      </header>
      <main>
        <section className="hero wrap">
          <div
            className="hero-photo"
            role="img"
            aria-label="A friendly shopkeeper helping a customer at an Indian market counter"
          />
          <div className="hero-shade" />
          <div className="hero-copy">
            <span className="eyebrow hero-eyebrow">
              <span className="status-dot" /> GOOD CONVERSATIONS. BETTER BUSINESS.
            </span>
            <h1>
              Every counter
              <br />
              conversation,
              <br />
              <em>understood.</em>
            </h1>
            <p>
              Different languages. Same understanding.
              <br />
              Your hands-free voice co-pilot for private seller
              <br className="desktop-br" /> coaching and clearer customer conversations.
            </p>
            <div className="hero-actions">
              <ArrowButton onClick={onDemo}>Try the demo</ArrowButton>
              <button className="text-button" onClick={() => scroll("how-it-works")}>
                <span className="play-icon">
                  <Play size={12} fill="currentColor" />
                </span>
                See how it works
              </button>
            </div>
            <div className="hero-proof">
              <span className="tiny-avatars">
                <i>ర</i>
                <i>हि</i>
                <i>En</i>
              </span>
              <span>Built for the way India does business.</span>
            </div>
          </div>
          <div className="hero-preview">
            <div className="preview-caption">
              <span className="live-pill">
                <span className="status-dot" /> A LITTLE PREVIEW
              </span>
              <span>One conversation. Two clear sides.</span>
            </div>
            <PreviewCards />
            <div className="preview-footnote">
              <LockKeyhole size={12} /> Your buyer hears the offer. Only you hear the advice.
            </div>
          </div>
          <div className="hero-bottom-note">
            <span className="status-dot" /> MADE FOR REAL COUNTERS. NOT CALL CENTRES.
          </div>
        </section>

        <div className="trust-strip wrap">
          <span>
            A local touch.
            <br />
            <strong>In every language.</strong>
          </span>
          <div>
            <Languages />
            <span>6 Indian languages</span>
          </div>
          <div>
            <Headphones />
            <span>Hands-free by design</span>
          </div>
          <div>
            <ShieldCheck />
            <span>Private stays private</span>
          </div>
          <div>
            <Store />
            <span>Made for your counter</span>
          </div>
        </div>

        <section className="section wrap" id="features">
          <div className="section-heading">
            <div>
              <span className="eyebrow orange">LESS FRICTION. MORE CONNECTION.</span>
              <h2>
                Your best sales skill?
                <br />
                Being <span className="serif">understood.</span>
              </h2>
            </div>
            <p>
              A little help behind the counter.
              <br />A whole lot of confidence in front of it.
            </p>
          </div>
          <div className="feature-grid">
            <article className="feature-card violet-card">
              <span className="feature-icon">
                <Headphones size={23} />
              </span>
              <h3>A whisper, just for you.</h3>
              <p>
                Get private, margin-aware suggestions in your language. Your customer hears none of
                it.
              </p>
              <span className="feature-tag">
                <LockKeyhole size={12} /> SELLER EYES & EARS ONLY
              </span>
              <div className="feature-illustration whisper">
                <span>
                  <AudioLines size={18} /> Your next best move
                </span>
                <div className="skeleton" />
                <div className="skeleton short" />
                <span className="suggestion-check">
                  <Check size={12} /> Safely within your margin
                </span>
              </div>
            </article>
            <article className="feature-card peach-card">
              <span className="feature-icon">
                <MessageCircle size={23} />
              </span>
              <h3>
                Keep the meaning.
                <br />
                Lose the friction.
              </h3>
              <p>
                Tone Shield turns rough bargaining into polite intent. More understanding, less
                awkwardness.
              </p>
              <div className="chat-art">
                <span>“Itna mehenga kyun?”</span>
                <div>
                  <Sparkles size={13} /> TONE SHIELD
                </div>
                <span>“Could you offer a better price?”</span>
              </div>
            </article>
            <article className="feature-card green-card">
              <span className="feature-icon">
                <Store size={23} />
              </span>
              <h3>Speaks fluent retail.</h3>
              <p>
                From “a little less” to “last piece.” Built around the words your counter hears
                every day.
              </p>
              <div className="word-art">
                <span>थोड़ा कम?</span>
                <span>చివరి ధర</span>
                <span>Best price</span>
                <span>एक्सचेंज</span>
                <span>ఉత్తమ నాణ్యత</span>
              </div>
            </article>
            <article className="feature-card yellow-card">
              <span className="feature-icon">
                <ReceiptText size={23} />
              </span>
              <h3>Close with clarity.</h3>
              <p>
                Price, quantity, and promises. Lock in the deal with a simple receipt in both
                languages.
              </p>
              <div className="receipt-art">
                <span>
                  <Check size={13} /> DEAL LOCKED
                </span>
                <div>
                  <span>Final price / अंतिम कीमत</span>
                  <b>₹1,080</b>
                </div>
                <div className="receipt-line" />
                <small>One deal. Two languages. Zero doubt.</small>
              </div>
            </article>
          </div>
        </section>

        <section className="how-section" id="how-it-works">
          <div className="wrap section">
            <div className="center-heading">
              <span className="eyebrow orange">AS NATURAL AS A CONVERSATION</span>
              <h2>
                Listen. Respond. <span className="serif">Done deal.</span>
              </h2>
              <p>No typing. No app juggling. Just keep the conversation going.</p>
            </div>
            <div className="steps">
              <article>
                <div className="step-icon">
                  <Mic />
                  <span>01</span>
                </div>
                <h3>You talk. We listen.</h3>
                <p>Pick your languages and let the counter conversation flow naturally.</p>
              </article>
              <span className="step-arrow">
                <ArrowRight />
              </span>
              <article>
                <div className="step-icon">
                  <Headphones />
                  <span>02</span>
                </div>
                <h3>A private nudge. A clear reply.</h3>
                <p>
                  Hear a helpful suggestion, then give your customer a polite, translated response.
                </p>
              </article>
              <span className="step-arrow">
                <ArrowRight />
              </span>
              <article>
                <div className="step-icon">
                  <ShieldCheck />
                  <span>03</span>
                </div>
                <h3>Shake on the same deal.</h3>
                <p>Both sides confirm. Get a bilingual receipt with every promise in one place.</p>
              </article>
            </div>
            <button className="button outlined" onClick={onDemo}>
              Take it for a spin <ArrowUpRight size={17} />
            </button>
          </div>
        </section>

        <section className="section wrap local-section">
          <div>
            <span className="eyebrow orange">MANY LANGUAGES. EVERYDAY BUSINESS.</span>
            <h2>
              Right at home.
              <br />
              At <span className="serif">your counter.</span>
            </h2>
            <p>
              From the neighbourhood kirana to the busy bazaar,
              <br />
              good business starts with a shared language.
            </p>
            <div className="language-pills">
              {["తెలుగు", "हिन्दी", "English", "தமிழ்", "ಕನ್ನಡ", "मराठी"].map((l) => (
                <span key={l}>{l}</span>
              ))}
            </div>
            <small>
              <Globe2 size={13} /> Six languages. One connected conversation.
            </small>
          </div>
          <div className="shop-grid">
            {[
              {
                name: "Kirana & Bazaar",
                Icon: ShoppingBag,
                text: "Everyday essentials, effortless chats.",
              },
              { name: "Jewelry", Icon: Gem, text: "Trust in every little detail." },
              { name: "Clothing", Icon: Shirt, text: "The right fit, the right words." },
              { name: "Electronics", Icon: Cpu, text: "Specs and promises, made clear." },
              { name: "Pharmacy", Icon: Pill, text: "Clearer everyday conversations." },
            ].map(({ name, Icon, text }) => (
              <button onClick={onDemo} key={name}>
                <Icon size={22} />
                <div>
                  <h4>{name}</h4>
                  <span>{text}</span>
                </div>
                <ArrowUpRight size={16} />
              </button>
            ))}
          </div>
        </section>

        <section className="privacy-section wrap">
          <div className="privacy-art">
            <div className="privacy-lock">
              <LockKeyhole size={35} />
            </div>
            <span className="privacy-bubble">
              <ShieldCheck size={15} /> Between you and your business.
            </span>
          </div>
          <div>
            <span className="eyebrow">A CLEAR LINE. ALWAYS.</span>
            <h2>
              Some things stay
              <br />
              <span className="serif">on your side of the counter.</span>
            </h2>
            <p>
              Your margin. Your discount limit. Your private advice.
              <br />
              Buyer-facing screens never show seller-only information.
            </p>
            <div className="privacy-checks">
              <span>
                <Check size={15} /> Private seller suggestions
              </span>
              <span>
                <Check size={15} /> No accounts needed
              </span>
              <span>
                <Check size={15} /> Your rules, your control
              </span>
            </div>
            <small>This demo runs in your browser. No conversations are stored.</small>
          </div>
        </section>

        <section className="final-cta wrap">
          <span className="eyebrow orange">YOUR NEXT CONVERSATION COULD BE EASIER.</span>
          <h2>
            A little less lost in translation.
            <br />A little more <span className="serif">“deal done.”</span>
          </h2>
          <ArrowButton onClick={onDemo}>Step behind the counter</ArrowButton>
          <p>Free to explore. No sign-up. Just a good conversation.</p>
        </section>
      </main>
      <footer className="site-footer wrap">
        <div>
          <Logo onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
          <span>Good conversations. Better business.</span>
        </div>
        <p>Made for the heart of Indian retail.</p>
        <span>
          © {new Date().getFullYear()} BazaarVoice{" "}
          <span className="footer-demo">Frontend demo</span>
        </span>
      </footer>
    </div>
  );
}
