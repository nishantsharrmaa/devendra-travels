import Hero from "@/components/Hero";
import FeaturedTours from "@/components/FeaturedTours";
import WhyChooseUs from "@/components/WhyChooseUs";
import Stats from "@/components/Stats";
import Testimonials from "@/components/Testimonials";
import CallToAction from "@/components/CallToAction";
import HowItWorks from "@/components/HowItWorks";
import FAQ from "@/components/FAQ";
import { faqs } from "@/lib/faq-data";
import SeasonalBanner from "@/components/SeasonalBanner";
import TravelRoutesSection from "@/components/TravelRoutesSection";
import TripPlannerSection from "@/components/TripPlannerSection";
import BookingFormSection from "@/components/BookingFormSection";
import Image from "next/image";
import Link from "next/link";
import { getBlogPosts } from "@/lib/get-blog-posts";

export const revalidate = 300;

export default async function Home() {
  const blogPosts = await getBlogPosts();
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <SeasonalBanner />
      <Hero />
      <Stats />
      <HowItWorks />
      <TravelRoutesSection />
      <TripPlannerSection />
      <BookingFormSection />
      <FeaturedTours />
      {blogPosts.length > 0 && (
        <section className="bg-white py-20">
          <div className="mx-auto max-w-6xl px-6">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-widest text-saffron-700">Travel Guides</p>
                <h2 className="mt-2 text-3xl font-bold text-earth-900">Tips for your next journey</h2>
              </div>
              <Link href="/blog" className="font-semibold text-saffron-700 hover:underline">View all guides →</Link>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {blogPosts.slice(0, 3).map((post) => (
                <article key={post.slug} className="overflow-hidden rounded-2xl border border-earth-100 bg-earth-50">
                  {post.image && <Image src={post.image} alt={post.imageAlt || post.title} width={900} height={500} unoptimized className="h-48 w-full object-cover" />}
                  <div className="p-5">
                    <p className="text-xs font-bold uppercase tracking-wide text-saffron-700">{post.category}</p>
                    <h3 className="mt-2 text-xl font-bold text-earth-900">
                      <Link href={`/blog/${post.slug}`} className="hover:text-saffron-700">{post.title}</Link>
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-earth-600">{post.excerpt}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
      <WhyChooseUs />
      <Testimonials />
      <FAQ />
      <CallToAction />
    </>
  );
}
