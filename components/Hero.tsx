import Image from "next/image";
import Link from "next/link";
import { CONTACT_INFO } from "@/lib/config";

const pickupAreas = ["Muradnagar", "Ghaziabad", "Noida", "Delhi"];

export default function Hero() {
  return (
    <section
      aria-labelledby="home-hero-title"
      className="relative isolate flex min-h-screen items-center overflow-hidden bg-earth-900 pb-20 pt-28 sm:pt-32 lg:pb-24 lg:pt-28"
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-br from-earth-900 via-earth-900 to-earth-800" />
      <div aria-hidden="true" className="absolute -right-36 top-8 -z-10 h-96 w-96 rounded-full bg-saffron-500/15 blur-3xl sm:right-0" />
      <div aria-hidden="true" className="absolute bottom-0 left-0 -z-10 h-80 w-80 rounded-full bg-earth-600/20 blur-3xl" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-texture opacity-20" />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-16">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-saffron-300/30 bg-white/10 px-4 py-2 text-sm font-medium text-saffron-100 backdrop-blur-sm">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-saffron-400" />
            Your local travel partner since 2005
          </div>

          <h1 id="home-hero-title" className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl xl:text-7xl">
            Private Taxi &amp; Tours
            <span className="mt-2 block text-saffron-300">from Ghaziabad &amp; Delhi NCR</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-7 text-earth-200 sm:text-lg sm:leading-8">
            Explore India with Devendra Sharma, your experienced local chauffeur and tour guide. Enjoy comfortable rides, thoughtful itineraries, and pickup from your doorstep.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/tours"
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-saffron-500 px-7 py-3.5 text-center font-semibold text-white shadow-lg shadow-saffron-950/20 transition hover:bg-saffron-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Explore tour packages
            </Link>
            <a
              href={`tel:${CONTACT_INFO.phone.replace(/[^0-9+]/g, "")}`}
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/30 bg-white/10 px-7 py-3.5 text-center font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Call to plan your trip
            </a>
          </div>

          <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/15 pt-6">
            <div>
              <p className="text-2xl font-bold text-white sm:text-3xl">20+</p>
              <p className="mt-1 text-xs leading-5 text-earth-300 sm:text-sm">years on the road</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white sm:text-3xl">Door-to-door</p>
              <p className="mt-1 text-xs leading-5 text-earth-300 sm:text-sm">convenient pickup</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white sm:text-3xl">Your plan</p>
              <p className="mt-1 text-xs leading-5 text-earth-300 sm:text-sm">flexible itineraries</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-earth-300">Pickup in</span>
            {pickupAreas.map((area) => (
              <span key={area} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/90">
                {area}
              </span>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div aria-hidden="true" className="absolute -inset-3 rotate-3 rounded-[2rem] bg-gradient-to-br from-saffron-400/70 to-saffron-700/40 sm:-inset-4" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-white/20 bg-earth-700 shadow-2xl shadow-black/30">
            <Image
              src="/car-photo.jpg"
              alt="Comfortable private vehicle for tours and taxi travel with Devendra Travels"
              fill
              priority
              sizes="(max-width: 1023px) 90vw, 42vw"
              className="object-contain object-center bg-white"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-earth-900/90 via-transparent to-earth-900/5" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron-300">Travel with a local</p>
              <p className="mt-2 text-2xl font-bold sm:text-3xl">Devendra Sharma</p>
              <p className="mt-1 text-sm text-white/80">Your driver, guide, and trip planner</p>
            </div>
          </div>
          <div className="absolute -bottom-5 right-3 rounded-2xl border border-earth-100 bg-white px-4 py-3 shadow-xl sm:-right-5 sm:px-5">
            <p className="text-xs font-medium text-earth-600">Start your journey</p>
            <Link href="/contact" className="mt-1 inline-flex items-center gap-2 text-sm font-bold text-earth-900 hover:text-saffron-700">
              Plan a trip <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
