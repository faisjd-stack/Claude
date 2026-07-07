import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE_NAME, isValidAdminSessionValue } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCents, MONTHLY_PRICE_CENTS } from "@/lib/pricing";
import { distanceFromOriginMiles, DELIVERY_RADIUS_MILES } from "@/lib/deliveryZone";
import AdminCustomerActions from "@/components/AdminCustomerActions";

function dayLabel(day: string) {
  return day === "TUESDAY" ? "Tue" : "Thu";
}

function frequencyLabel(frequency: "WEEKLY" | "BIWEEKLY") {
  return frequency === "WEEKLY" ? "Weekly" : "Biweekly";
}

function distanceLabel(distanceMiles: number | null) {
  if (distanceMiles === null) return "Unknown";
  const label = `${distanceMiles.toFixed(1)} mi`;
  return distanceMiles <= DELIVERY_RADIUS_MILES ? `${label} ✅` : label;
}

export default async function AdminDashboardPage() {
  const sessionCookie = cookies().get(ADMIN_COOKIE_NAME)?.value;
  if (!isValidAdminSessionValue(sessionCookie)) {
    redirect("/admin");
  }

  const customers = await prisma.customer.findMany({
    orderBy: { createdAt: "desc" },
  });

  const pending = customers.filter((c) => c.status === "PENDING");
  const approved = customers.filter((c) => c.status === "APPROVED");
  const others = customers.filter((c) => !["PENDING", "APPROVED"].includes(c.status));

  const pendingDistances = new Map(
    await Promise.all(
      pending.map(
        async (c) =>
          [
            c.id,
            await distanceFromOriginMiles(
              c.latitude !== null && c.longitude !== null
                ? { lat: c.latitude, lng: c.longitude }
                : null
            ),
          ] as const
      )
    )
  );

  return (
    <>
      <h1>Admin Dashboard</h1>
      <p className="tagline">Review new signups and manage active accounts.</p>

      <div className="card">
        <h2>Pending review ({pending.length})</h2>
        {pending.length === 0 && <p className="muted">No accounts waiting on review.</p>}
        {pending.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Address</th>
                <th>Distance</th>
                <th>Day</th>
                <th>Plan</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pending.map((c) => (
                <tr key={c.id}>
                  <td>
                    {c.name}
                    <div className="muted">{c.email}</div>
                  </td>
                  <td>{c.address}</td>
                  <td>{distanceLabel(pendingDistances.get(c.id) ?? null)}</td>
                  <td>{dayLabel(c.deliveryDay)}</td>
                  <td>
                    {frequencyLabel(c.frequency)}
                    <div className="muted">{formatCents(MONTHLY_PRICE_CENTS[c.frequency])}/mo</div>
                  </td>
                  <td>
                    <AdminCustomerActions customerId={c.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h2>Approved, awaiting payment ({approved.length})</h2>
        {approved.length === 0 && <p className="muted">No accounts waiting on payment setup.</p>}
        {approved.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Address</th>
                <th>Day</th>
                <th>Plan</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {approved.map((c) => (
                <tr key={c.id}>
                  <td>
                    {c.name}
                    <div className="muted">{c.email}</div>
                    {c.autoApproved && <span className="badge approved">Auto-approved</span>}
                  </td>
                  <td>{c.address}</td>
                  <td>{dayLabel(c.deliveryDay)}</td>
                  <td>{frequencyLabel(c.frequency)}</td>
                  <td>
                    <AdminCustomerActions customerId={c.id} allowApprove={false} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h2>All other accounts ({others.length})</h2>
        {others.length === 0 && <p className="muted">Nothing here yet.</p>}
        {others.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Status</th>
                <th>Day</th>
                <th>Plan</th>
              </tr>
            </thead>
            <tbody>
              {others.map((c) => (
                <tr key={c.id}>
                  <td>
                    {c.name}
                    <div className="muted">{c.email}</div>
                  </td>
                  <td>
                    <span className={`badge ${c.status.toLowerCase()}`}>{c.status}</span>
                  </td>
                  <td>{dayLabel(c.deliveryDay)}</td>
                  <td>{frequencyLabel(c.frequency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
