import SignupForm from "@/components/SignupForm";
import BreadIllustration from "@/components/BreadIllustration";
import { formatCents, MONTHLY_PRICE_CENTS, PRICE_PER_LOAF_CENTS } from "@/lib/pricing";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <span className="eyebrow">🥖 Small-batch &middot; Baked in the neighborhood</span>
          <h1>Neighborhood Sourdough</h1>
          <p className="tagline">
            Real sourdough, mixed and baked a few blocks away, delivered still
            warm from the oven to your door.
          </p>
          <div className="trust-pills">
            <span className="pill">🌾 Wild-yeast starter, no shortcuts</span>
            <span className="pill">🚚 Tuesday &amp; Thursday delivery</span>
            <span className="pill">📍 Frisco neighborhood only</span>
          </div>
          <a href="#signup" className="cta">
            Get on the list
          </a>
        </div>
        <BreadIllustration className="hero-art" />
      </section>

      <div className="card">
        <h2>Sourdough Loaf</h2>
        <div className="price-row">
          <span className="price">{formatCents(PRICE_PER_LOAF_CENTS)}</span>
          <span className="price-unit">per loaf</span>
        </div>
        <ul className="details">
          <li>Delivered Tuesdays and Thursdays</li>
          <li>Choose weekly or every-other-week delivery</li>
          <li>Billed monthly once your account is approved</li>
          <li>
            Weekly plan: {formatCents(MONTHLY_PRICE_CENTS.WEEKLY)}/month &middot;
            Biweekly plan: {formatCents(MONTHLY_PRICE_CENTS.BIWEEKLY)}/month
          </li>
        </ul>
      </div>

      <div className="card story-card">
        <div className="story-avatar" aria-hidden="true">
          🍞
        </div>
        <div>
          <h2>Meet the Baker</h2>
          <p>
            Hi, I&apos;m the baker behind Neighborhood Sourdough. What started
            as feeding my own family turned into feeding the block &mdash;
            friends kept asking for extra loaves until I was baking every
            Tuesday and Thursday anyway. Every loaf is still mixed, shaped,
            and baked right here in the neighborhood using a starter
            I&apos;ve kept alive for years, in small batches so it&apos;s
            always fresh when it reaches your door.
          </p>
        </div>
      </div>

      <div className="card" id="signup">
        <h2>Request an account</h2>
        <p className="muted">
          Tell us where to deliver. We review every new address before
          starting deliveries and payments &mdash; you&apos;ll get a link to
          check your status right after you submit.
        </p>
        <SignupForm />
      </div>

      <p className="footer-note">
        Already signed up? Use the status link we gave you to check your
        account or set up payment.
      </p>
    </>
  );
}
