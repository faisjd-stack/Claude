import SignupForm from "@/components/SignupForm";
import { formatCents, MONTHLY_PRICE_CENTS, PRICE_PER_LOAF_CENTS } from "@/lib/pricing";

export default function HomePage() {
  return (
    <>
      <h1>Neighborhood Sourdough</h1>
      <p className="tagline">Fresh-baked sourdough, delivered to your door.</p>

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

      <div className="card">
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
