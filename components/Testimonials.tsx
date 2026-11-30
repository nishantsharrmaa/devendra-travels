const testimonials = [
  {
    name: "Rahul & Priya Gupta",
    city: "Delhi",
    tour: "Himachal Paradise",
    rating: 5,
    text: "Devendra ji picked us up right from our home in Delhi. His driving in the hills is incredibly smooth and safe. He showed us local dhabas we would have never found on our own. Felt like travelling with a family member!",
    initials: "RG",
  },
  {
    name: "Sunita Agarwal",
    city: "Lucknow",
    tour: "Rajasthan Royale",
    rating: 5,
    text: "Travelling with kids can be stressful, but having a private car made all the difference. We could stop for bathroom breaks and photos whenever we wanted. The car was spotless and very comfortable.",
    initials: "SA",
  },
  {
    name: "Mohit Sharma",
    city: "Muradnagar",
    tour: "Uttarakhand Pilgrimage",
    rating: 5,
    text: "Devendra sir is not just a driver; he's a wonderful guide. He knew exactly where to avoid traffic and which temples to visit at what time. Highly recommend his door-to-door service!",
    initials: "MS",
  },
];

export default function Testimonials() {
  return (
    <section aria-labelledby="testimonials-title" className="bg-cream py-16 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 text-center sm:mb-14 lg:mb-16">
          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-saffron-700">
            Real Experiences
          </p>
          <h2 id="testimonials-title" className="font-display text-3xl font-bold text-earth-900 sm:text-4xl lg:text-5xl">
            What Our Travellers Say
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-earth-600 sm:text-lg">
            Don&apos;t just take our word for it — hear from the people who&apos;ve journeyed with us.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {testimonials.map((t) => (
            <article
              key={t.name}
              className="flex flex-col rounded-3xl border border-earth-100 bg-white p-6 shadow-md transition-shadow duration-300 hover:shadow-xl sm:p-8"
            >
              <div aria-label={`${t.rating} out of 5 stars`} role="img" className="mb-5 flex gap-1">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <span key={i} aria-hidden="true" className="text-lg text-saffron-500">★</span>
                ))}
              </div>

              <blockquote className="flex-1 text-sm leading-7 text-earth-700">
                &ldquo;{t.text}&rdquo;
              </blockquote>

              <div className="mt-6 flex items-center gap-4 border-t border-earth-100 pt-5">
                <div aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-saffron-400 to-earth-600 font-display font-bold text-white">
                  {t.initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-earth-900">{t.name}</p>
                  <p className="mt-1 text-xs text-earth-500">
                    {t.city} · {t.tour}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
