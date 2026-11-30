"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

export interface TourPackage {
  id: number;
  title: string;
  locations: string;
  duration: string;
  price: string;
  emoji: string;
  tag: string;
  tagColor: string;
  category: string;
  desc: string;
  highlights: string[];
}

type SortOrder = "featured" | "price-low" | "price-high";

export default function TourPackageBrowser({ tours }: { tours: TourPackage[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All tour types");
  const [sortOrder, setSortOrder] = useState<SortOrder>("featured");

  const categories = useMemo(() => Array.from(new Set(tours.map((tour) => tour.category))), [tours]);
  const filteredTours = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const matchingTours = tours.filter((tour) => {
      const matchesCategory = category === "All tour types" || tour.category === category;
      const matchesQuery = !normalizedQuery || [tour.title, tour.locations, tour.category, tour.desc]
        .some((value) => value.toLowerCase().includes(normalizedQuery));
      return matchesCategory && matchesQuery;
    });

    if (sortOrder === "featured") return matchingTours;
    return [...matchingTours].sort((first, second) => {
      const firstPrice = Number(first.price.replace(/\D/g, "")) || Number.POSITIVE_INFINITY;
      const secondPrice = Number(second.price.replace(/\D/g, "")) || Number.POSITIVE_INFINITY;
      if (!Number.isFinite(firstPrice)) return Number.isFinite(secondPrice) ? 1 : 0;
      if (!Number.isFinite(secondPrice)) return -1;
      return sortOrder === "price-low" ? firstPrice - secondPrice : secondPrice - firstPrice;
    });
  }, [category, query, sortOrder, tours]);

  function clearFilters() {
    setQuery("");
    setCategory("All tour types");
    setSortOrder("featured");
  }

  return (
    <div>
      <div className="mb-6 grid gap-4 rounded-2xl border border-earth-100 bg-white p-4 shadow-sm sm:p-5 lg:grid-cols-[1fr_0.7fr_0.7fr]">
        <div>
          <label htmlFor="tour-search" className="mb-2 block text-sm font-semibold text-earth-800">Search tours</label>
          <input
            id="tour-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try Agra, mountains, or pilgrimage"
            className="w-full rounded-xl border border-earth-200 px-4 py-3 text-sm text-earth-900 outline-none transition placeholder:text-earth-400 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-100"
          />
        </div>
        <div>
          <label htmlFor="tour-category" className="mb-2 block text-sm font-semibold text-earth-800">Trip type</label>
          <select
            id="tour-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="w-full rounded-xl border border-earth-200 bg-white px-4 py-3 text-sm text-earth-900 outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-100"
          >
            <option>All tour types</option>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="tour-sort" className="mb-2 block text-sm font-semibold text-earth-800">Sort packages</label>
          <select
            id="tour-sort"
            value={sortOrder}
            onChange={(event) => {
              const value = event.target.value;
              if (value === "featured" || value === "price-low" || value === "price-high") {
                setSortOrder(value);
              }
            }}
            className="w-full rounded-xl border border-earth-200 bg-white px-4 py-3 text-sm text-earth-900 outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-100"
          >
            <option value="featured">Featured</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p role="status" aria-live="polite" className="text-sm text-earth-600">
          Showing <span className="font-semibold text-earth-900">{filteredTours.length}</span> of {tours.length} packages
        </p>
        {(query || category !== "All tour types" || sortOrder !== "featured") && (
          <button type="button" onClick={clearFilters} className="text-sm font-semibold text-saffron-700 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-700">
            Clear filters
          </button>
        )}
      </div>

      {filteredTours.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-earth-300 bg-white px-6 py-14 text-center">
          <p className="text-lg font-semibold text-earth-900">No tours match those filters</p>
          <p className="mt-2 text-sm text-earth-600">Try another destination or choose a different trip type.</p>
          <button type="button" onClick={clearFilters} className="mt-5 rounded-xl bg-earth-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-earth-900">
            Show all packages
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTours.map((tour) => (
            <article key={tour.id} className="overflow-hidden rounded-3xl border border-earth-100 bg-white shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="relative min-h-52 bg-gradient-to-br from-earth-700 to-earth-900 p-7">
                <span className={`absolute right-4 top-4 rounded-full ${tour.tagColor} px-3 py-1 text-xs font-semibold text-white`}>
                  {tour.tag}
                </span>
                <span aria-hidden="true" className="mb-4 block text-5xl">{tour.emoji}</span>
                <p className="text-xs font-semibold uppercase tracking-wide text-saffron-300">{tour.category}</p>
                <h2 className="mt-1 text-2xl font-bold text-white">{tour.title}</h2>
                <p className="mt-1 text-sm text-earth-200">{tour.locations}</p>
              </div>
              <div className="flex h-full flex-col p-6">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-earth-600">◷ {tour.duration}</span>
                  <span className="font-bold text-earth-900">{tour.price}</span>
                </div>
                <p className="mt-4 text-sm leading-6 text-earth-700">{tour.desc}</p>
                <ul className="mt-4 space-y-2">
                  {tour.highlights.map((highlight) => (
                    <li key={highlight} className="flex gap-2 text-sm text-earth-800">
                      <span aria-hidden="true" className="font-bold text-saffron-600">✓</span>
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/contact?tour=${encodeURIComponent(tour.title)}`}
                  className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-saffron-600 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-saffron-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-700"
                  aria-label={`Enquire about ${tour.title}`}
                >
                  Enquire about this tour
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
