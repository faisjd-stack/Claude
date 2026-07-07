import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCents, MONTHLY_PRICE_CENTS } from "@/lib/pricing";

const STATUS_COPY: Record<string, { label: string; badgeClass: string; message: string }> = {
  PENDING: {
    label: "Pending review",
    badgeClass: "pending",
    message:
      "We're reviewing your address to confirm it's within our delivery route. We'll update this page once a decision is made.",
  },
  APPROVED: {
    label: "Approved",
    badgeClass: "approved",
    message:
      "Good news — your address is approved! Set up monthly payment below to start your deliveries.",
  },
  ACTIVE: {
    label: "Active",
    badgeClass: "active",
    message: "Your subscription is active. Deliveries are on their way.",
  },
  REJECTED: {
    label: "Not approved",
    badgeClass: "rejected",
    message:
      "Unfortunately we're not able to deliver to this address right now. Contact us if you have questions.",
  },
  CANCELED: {
    label: "Canceled",
    badgeClass: "canceled",
    message: "This subscription has been canceled.",
  },
};

export default async function StatusPage({
  params,
}: {
  params: { token: string };
}) {
  const customer = await prisma.customer.findUnique({
    where: { accessToken: params.token },
  });

  if (!customer) {
    notFound();
  }

  const copy = STATUS_COPY[customer.status];
  const monthlyPrice = MONTHLY_PRICE_CENTS[customer.frequency];

  return (
    <>
      <h1>Your Sourdough Account</h1>
      <p className="tagline">Hi {customer.name}, here&apos;s your account status.</p>

      <div className="card">
        <span className={`badge ${copy.badgeClass}`}>{copy.label}</span>
        <p style={{ marginTop: "1rem" }}>{copy.message}</p>

        <table>
          <tbody>
            <tr>
              <th>Delivery day</th>
              <td>{customer.deliveryDay === "TUESDAY" ? "Tuesday" : "Thursday"}</td>
            </tr>
            <tr>
              <th>Frequency</th>
              <td>{customer.frequency === "WEEKLY" ? "Weekly" : "Every 2 weeks"}</td>
            </tr>
            <tr>
              <th>Address</th>
              <td>{customer.address}</td>
            </tr>
            <tr>
              <th>Monthly price</th>
              <td>{formatCents(monthlyPrice)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {customer.status === "APPROVED" && (
        <div className="card">
          <h2>Set up payment</h2>
          <p className="muted">
            You&apos;ll be charged {formatCents(monthlyPrice)}/month starting
            today. Deliveries begin once payment is confirmed.
          </p>
          <form method="POST" action="/api/checkout">
            <input type="hidden" name="token" value={customer.accessToken} />
            <button type="submit">Set up monthly payment</button>
          </form>
        </div>
      )}

      <p className="footer-note">Bookmark this page to check your status anytime.</p>
    </>
  );
}
