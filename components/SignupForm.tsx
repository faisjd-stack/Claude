"use client";

import { useState, FormEvent } from "react";

export default function SignupForm() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: data.get("name"),
      email: data.get("email"),
      phone: data.get("phone"),
      address: data.get("address"),
      deliveryDay: data.get("deliveryDay"),
      frequency: data.get("frequency"),
    };

    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const body = await res.json();

      if (!res.ok) {
        setError(body.error ?? "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }

      window.location.href = `/status/${body.accessToken}`;
    } catch {
      setError("Could not reach the server. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="name">Full name</label>
      <input id="name" name="name" type="text" required autoComplete="name" />

      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" required autoComplete="email" />

      <label htmlFor="phone">Phone (optional)</label>
      <input id="phone" name="phone" type="tel" autoComplete="tel" />

      <label htmlFor="address">Delivery address</label>
      <textarea id="address" name="address" required autoComplete="street-address" />

      <label>Delivery day</label>
      <div className="radio-group">
        <label className="radio-option">
          <input type="radio" name="deliveryDay" value="TUESDAY" defaultChecked />
          Tuesday
        </label>
        <label className="radio-option">
          <input type="radio" name="deliveryDay" value="THURSDAY" />
          Thursday
        </label>
      </div>

      <label>Delivery frequency</label>
      <div className="radio-group">
        <label className="radio-option">
          <input type="radio" name="frequency" value="WEEKLY" defaultChecked />
          Weekly
        </label>
        <label className="radio-option">
          <input type="radio" name="frequency" value="BIWEEKLY" />
          Every 2 weeks
        </label>
      </div>

      {error && <p className="error">{error}</p>}

      <button type="submit" disabled={submitting}>
        {submitting ? "Submitting..." : "Request an account"}
      </button>
    </form>
  );
}
