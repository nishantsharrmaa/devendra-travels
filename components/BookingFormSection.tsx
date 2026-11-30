"use client";

import { FormEvent, useState } from "react";

interface BookingRequest {
  name: string;
  phone: string;
  destination: string;
  travelDate: string;
  pickupLocation: string;
  passengers: string;
  tripDetails: string;
}

const initialBooking: BookingRequest = {
  name: "",
  phone: "",
  destination: "",
  travelDate: "",
  pickupLocation: "",
  passengers: "1",
  tripDetails: "",
};

const inputClasses = "w-full rounded-xl border border-earth-200 bg-white px-4 py-3 text-earth-900 outline-none transition placeholder:text-earth-400 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-100";

export default function BookingFormSection() {
  const [booking, setBooking] = useState(initialBooking);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function updateField(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setBooking((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const message = [
      booking.travelDate ? `Preferred travel date: ${booking.travelDate}` : "",
      booking.tripDetails.trim(),
    ].filter(Boolean).join("\n\n");

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: booking.name,
          phone: booking.phone,
          tour: booking.destination,
          pickupLocation: booking.pickupLocation,
          passengers: booking.passengers,
          message,
        }),
      });
      const result = await response.json().catch(() => null) as { error?: string } | null;
      if (!response.ok) {
        setError(result?.error || "We couldn't send your request. Please try again.");
        return;
      }
      setSubmitted(true);
    } catch (requestError) {
      console.error("Unable to submit booking request:", requestError);
      setError("Unable to connect right now. Please try again or call us.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="booking" className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="overflow-hidden rounded-[2rem] border border-earth-100 bg-gradient-to-br from-cream via-white to-saffron-50 shadow-xl">
          <div className="grid items-start gap-8 p-5 sm:p-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12 lg:p-12">
            <div className="lg:sticky lg:top-28">
              <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-saffron-700">
                Quick booking request
              </p>
              <h2 className="font-display text-3xl font-bold leading-tight text-earth-900 sm:text-4xl">
                Let&apos;s plan your next journey
              </h2>
              <p className="mt-4 text-base leading-7 text-earth-600 sm:text-lg sm:leading-8">
                Share a few trip details and Devendra Travels will follow up to help shape a comfortable itinerary.
              </p>
              <div className="mt-6 rounded-2xl border border-saffron-100 bg-white/80 p-4">
                <p className="text-sm font-semibold text-earth-900">What happens next?</p>
                <p className="mt-1 text-sm leading-6 text-earth-600">
                  Your request is sent to our team. We&apos;ll contact you to confirm availability and discuss your plans.
                </p>
              </div>
            </div>

            {submitted ? (
              <div role="status" className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-green-200 bg-green-50 p-8 text-center">
                <span aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl text-green-800">✓</span>
                <h3 className="mt-5 text-2xl font-bold text-earth-900">Request received</h3>
                <p className="mt-2 max-w-md leading-7 text-earth-700">
                  Thanks, {booking.name}. We&apos;ll be in touch to discuss your trip.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBooking(initialBooking);
                    setSubmitted(false);
                  }}
                  className="mt-6 rounded-xl border border-earth-200 bg-white px-5 py-3 text-sm font-semibold text-earth-800 transition hover:border-saffron-400 hover:text-saffron-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-600"
                >
                  Send another request
                </button>
              </div>
            ) : (
              <form onSubmit={submitBooking} className="space-y-4 rounded-3xl border border-earth-100 bg-white p-5 shadow-sm sm:p-7">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="booking-name" className="mb-2 block text-sm font-semibold text-earth-800">Full name *</label>
                    <input id="booking-name" name="name" value={booking.name} onChange={updateField} required maxLength={120} autoComplete="name" className={inputClasses} placeholder="Your name" />
                  </div>
                  <div>
                    <label htmlFor="booking-phone" className="mb-2 block text-sm font-semibold text-earth-800">Phone number *</label>
                    <input id="booking-phone" name="phone" type="tel" value={booking.phone} onChange={updateField} required minLength={5} maxLength={40} autoComplete="tel" className={inputClasses} placeholder="+91 98765 43210" />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="booking-destination" className="mb-2 block text-sm font-semibold text-earth-800">Destination or tour *</label>
                    <input id="booking-destination" name="destination" value={booking.destination} onChange={updateField} required maxLength={120} className={inputClasses} placeholder="e.g. Agra or Rajasthan" />
                  </div>
                  <div>
                    <label htmlFor="booking-date" className="mb-2 block text-sm font-semibold text-earth-800">Preferred travel date</label>
                    <input id="booking-date" name="travelDate" type="date" value={booking.travelDate} onChange={updateField} className={inputClasses} />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="booking-pickup" className="mb-2 block text-sm font-semibold text-earth-800">Pickup city or address</label>
                    <input id="booking-pickup" name="pickupLocation" value={booking.pickupLocation} onChange={updateField} maxLength={200} autoComplete="street-address" className={inputClasses} placeholder="e.g. Ghaziabad" />
                  </div>
                  <div>
                    <label htmlFor="booking-passengers" className="mb-2 block text-sm font-semibold text-earth-800">Number of travellers</label>
                    <input id="booking-passengers" name="passengers" type="number" value={booking.passengers} onChange={updateField} min="1" max="99" className={inputClasses} />
                  </div>
                </div>

                <div>
                  <label htmlFor="booking-details" className="mb-2 block text-sm font-semibold text-earth-800">Anything else we should know?</label>
                  <textarea id="booking-details" name="tripDetails" rows={3} value={booking.tripDetails} onChange={updateField} maxLength={4500} className={inputClasses} placeholder="Trip length, interests, or special requests (optional)" />
                </div>

                {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-saffron-600 px-5 py-3.5 font-semibold text-white transition hover:bg-saffron-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-700 disabled:cursor-wait disabled:opacity-60"
                >
                  {loading ? "Sending request…" : "Request my itinerary"}
                </button>
                <p className="text-center text-xs leading-5 text-earth-500">No payment is taken here. We&apos;ll contact you to confirm the details.</p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
