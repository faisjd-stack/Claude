"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminCustomerActions({
  customerId,
  allowApprove = true,
}: {
  customerId: string;
  allowApprove?: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState<"approve" | "reject" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function act(action: "approve" | "reject") {
    setPending(action);
    setError(null);
    try {
      const res = await fetch(`/api/admin/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerId }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error ?? "Action failed.");
        setPending(null);
        return;
      }
      router.refresh();
    } catch {
      setError("Could not reach the server.");
      setPending(null);
    }
  }

  return (
    <div>
      <div className="actions">
        {allowApprove && (
          <button onClick={() => act("approve")} disabled={pending !== null}>
            {pending === "approve" ? "Approving..." : "Approve"}
          </button>
        )}
        <button
          className="danger"
          onClick={() => act("reject")}
          disabled={pending !== null}
        >
          {pending === "reject" ? "Rejecting..." : "Reject"}
        </button>
      </div>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
