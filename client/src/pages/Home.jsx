import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import { useMenuItems } from "../api/menu.js";
import { useHomeRecommendation } from "../api/ai.js";
import { useReviews } from "../api/reviews.js";
import { useAuth } from "../context/AuthProvider.jsx";
import FireGlowSection from "../components/ui/FireGlowSection.jsx";
import heroVideo from "../assets/hero_video.mp4";
import dishImg from "../assets/menu_dish.png";
import { cld } from "../lib/cloudinary.js";
import { SkeletonCards } from "../components/ui/Skeleton.jsx";

// ponytail: demo — user-generated assets dropped in later; glob tolerates their absence
const optionalAssets = import.meta.glob(
  "../assets/{welcome_bg,cloud1,cloud2,cloud3,menu_bg,dishes_bg}.png",
  { eager: true, query: "?url", import: "default" },
);
const welcomeBg = optionalAssets["../assets/welcome_bg.png"];
const menuBg = optionalAssets["../assets/menu_bg.png"];
const dishesBg = optionalAssets["../assets/dishes_bg.png"];
const cloudSrcs = ["cloud1", "cloud2", "cloud3"].map(
  (n) => optionalAssets[`../assets/${n}.png`],
);

const MotionDiv = motion.div;
const MotionImg = motion.img;

const restaurantJsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: "Saffron House",
  servesCuisine: "Halal-friendly fusion",
  address: {
    "@type": "PostalAddress",
    streetAddress: "123 Saffron Lane",
    addressLocality: "City",
  },
  telephone: "(555) 019-2837",
  openingHours: "Mo-Su 11:00-23:00",
};

const serviceIcons = {
  assistant: (
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />
  ),
  reserve: (
    <path d="M7 3v3M17 3v3M4 9h16M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z" />
  ),
  delivery: (
    <path d="M3 7h11v8H3zM14 10h4l3 3v2h-7zM6.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM17.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
  ),
};

function ServiceIcon({ name }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-7 w-7"
      aria-hidden="true"
    >
      {serviceIcons[name]}
    </svg>
  );
}

/** Full-bleed decorative background image behind a section, dimmed for readability. */
function SectionBg({ src }) {
  if (!src) return null;
  return (
    <>
      <img
        src={src}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-ink/80" />
    </>
  );
}

function SectionHeading({ eyebrow, title, className = "" }) {
  return (
    <div className={className}>
      <p className="font-display text-lg italic text-saffron">{eyebrow}</p>
      <h2 className="font-display text-3xl md:text-4xl">{title}</h2>
    </div>
  );
}

/**
 * Full-bleed section: background image + "Welcome back" copy, hidden behind
 * separated cloud cutouts that drift apart one by one as the user scrolls.
 */
function WelcomeBack() {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const { user } = useAuth();
  const { data } = useHomeRecommendation();
  // time-based drift triggered as soon as the section starts entering the
  // viewport: slow enough (~5s) that the clouds are still visibly moving
  // for a few seconds after the section is fully on screen
  const startedEntering = useInView(ref, { amount: 0.15 });

  const cloudExit = [{ x: "-140%" }, { x: "90%", y: "-120%" }, { x: "140%" }];
  const cloudPos = [
    "left-[-10%] top-[-5%] w-[75%]",
    "left-[15%] top-[20%] w-[85%]",
    "right-[-10%] bottom-[-5%] w-[75%]",
  ];

  return (
    <section ref={ref} className="relative overflow-hidden">
      {welcomeBg ? (
        <img
          src={welcomeBg}
          alt=""
          className="h-[75vh] w-full object-cover"
          loading="lazy"
        />
      ) : (
        <div className="h-[75vh] w-full bg-ink-soft" />
      )}
      <div className="absolute inset-0 bg-ink/60" />

      <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
        <div>
          <h2 className="font-display text-[clamp(2.5rem,6vw,4.5rem)] italic leading-tight">
            Welcome back
          </h2>
          <p className="mx-auto mt-4 max-w-md text-lg text-cream/90">
            {user && data?.message
              ? data.message
              : "The clouds part, and your table is waiting."}
          </p>
          <Link
            to="/reserve"
            className="mt-8 inline-block rounded-md border border-cream/60 px-6 py-3 text-cream transition-colors hover:border-saffron hover:text-saffron"
          >
            Reserve your table
          </Link>
        </div>
      </div>

      {!prefersReducedMotion &&
        cloudSrcs.map(
          (src, i) =>
            src && (
              <MotionImg
                key={i}
                src={src}
                alt=""
                aria-hidden="true"
                initial={false}
                animate={startedEntering ? cloudExit[i] : { x: "0%", y: "0%" }}
                transition={{
                  duration: 5,
                  delay: startedEntering ? i * 0.6 : 0,
                  ease: "easeInOut",
                }}
                className={`pointer-events-none absolute select-none ${cloudPos[i]}`}
              />
            ),
        )}
    </section>
  );
}

function MenuFeatureRow({ item, reverse }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="grid grid-cols-1 items-center gap-8 py-12 md:grid-cols-12 md:gap-10">
      <div className={`md:col-span-7 ${reverse ? "md:order-2" : ""}`}>
        <MotionImg
          src={cld(item.images?.[0], 800) || dishImg}
          alt={item.name}
          loading="lazy"
          width={800}
          height={800}
          initial={
            prefersReducedMotion ? false : { rotate: reverse ? 45 : -45 }
          }
          whileInView={{ rotate: 0 }}
          viewport={{ amount: 0.5 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="mx-auto aspect-square w-full max-w-sm select-none rounded-full border-8 border-ink-soft object-cover ring-1 ring-cream/20"
        />
      </div>
      <div
        className={`md:col-span-5 ${reverse ? "md:order-1 md:text-right" : ""}`}
      >
        <h3 className="font-display text-2xl italic md:text-3xl">
          {item.name}
        </h3>
        <p
          className={`mt-4 max-w-sm text-cream/70 ${reverse ? "md:ml-auto" : ""}`}
        >
          {item.description}
        </p>
        <Link
          to={`/menu/${item.slug}`}
          className="mt-6 inline-flex items-center gap-2 rounded-md border border-cream/30 px-6 py-3 text-sm transition-colors hover:border-saffron hover:text-saffron"
        >
          View Menu
        </Link>
      </div>
    </div>
  );
}

function MenuTeaser({ items }) {
  if (!items.length) return null;
  return (
    <section className="relative isolate overflow-hidden">
      <SectionBg src={menuBg} />
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <SectionHeading
            eyebrow="Discover"
            title="Our Menu"
            className="md:col-span-5"
          />
          <p className="text-cream/70 md:col-span-6 md:col-start-7">
            Every dish is built from real ingredients and real prep — our AI
            assistant just helps you find the one that fits your craving,
            budget, and diet.
          </p>
        </div>
        <div className="mt-4 divide-y divide-cream/10">
          {items.map((item, i) => (
            <MenuFeatureRow key={item._id} item={item} reverse={i % 2 === 1} />
          ))}
        </div>
      </div>
    </section>
  );
}

function DishGrid({ title, items, isLoading }) {
  if (isLoading) {
    return (
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <SkeletonCards count={3} className="h-80" />
      </section>
    );
  }
  if (!items.length) return null;
  return (
    <section className="relative isolate overflow-hidden">
      <SectionBg src={dishesBg} />
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <SectionHeading eyebrow="Discover" title={title} />
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Link
              key={item._id}
              to={`/menu/${item.slug}`}
              className="group overflow-hidden rounded-xl border border-cream/10 bg-ink-soft transition-colors hover:border-saffron/50"
            >
              <div className="aspect-4/3 overflow-hidden bg-ink">
                <img
                  src={cld(item.images?.[0], 400) || dishImg}
                  alt={item.name}
                  loading="lazy"
                  width={400}
                  height={300}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-lg">{item.name}</h3>
                  <span className="whitespace-nowrap text-saffron">
                    ${item.price.toFixed(2)}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-cream/60">
                  {item.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function Services() {
  const services = [
    {
      key: "assistant",
      label: "AI Assistant",
      copy: "Answer a few questions, get a dish match",
      to: "/assistant",
    },
    {
      key: "reserve",
      label: "Reservations",
      copy: "Book a table in under a minute",
      to: "/reserve",
    },
    {
      key: "delivery",
      label: "Delivery & Pickup",
      copy: "Order ahead, skip the wait",
      to: "/menu",
    },
  ];
  return (
    <section className="border-t border-cream/10 bg-ink-soft/40">
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <SectionHeading
          eyebrow="What we offer"
          title="Our Great Services"
          className="text-center"
        />
        <div className="mt-12 grid grid-cols-1 gap-10 sm:grid-cols-3">
          {services.map((s) => (
            <Link key={s.key} to={s.to} className="group text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-saffron/40 text-saffron transition-colors group-hover:bg-saffron/10">
                <ServiceIcon name={s.key} />
              </span>
              <p className="mt-4 font-display text-lg">{s.label}</p>
              <p className="mt-1 text-sm text-cream/60">{s.copy}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function ReviewHighlights() {
  const { data: reviews = [] } = useReviews(null);
  const highlights = reviews.filter((r) => r.rating >= 4 && r.text).slice(0, 3);
  if (highlights.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
      <SectionHeading
        eyebrow="Learn more about"
        title="What Our Visitors Say"
      />
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
        {highlights.map((r) => (
          <div
            key={r._id}
            className="rounded-xl border border-cream/10 bg-ink-soft p-6"
          >
            <span className="text-saffron">{"★".repeat(r.rating)}</span>
            <p className="mt-3 text-cream/80">&ldquo;{r.text}&rdquo;</p>
            <p className="mt-3 text-sm text-cream/60">
              {r.userId?.name || "Guest"}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function VisitBar() {
  return (
    <FireGlowSection className="border-t border-cream/10">
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <SectionHeading eyebrow="Visit us" title="Reserve Your Table" />
        <div className="mt-10 flex flex-col gap-8 rounded-2xl border border-cream/10 bg-ink-soft p-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-saffron">
              Locate Us
            </p>
            <p className="mt-1 text-cream/80">123 Saffron Lane, City</p>
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-saffron">
              Open Hours
            </p>
            <p className="mt-1 text-cream/80">Daily, 11am – 11pm</p>
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-saffron">
              Reservation
            </p>
            <p className="mt-1 text-cream/80">(555) 019-2837</p>
          </div>
          <Link
            to="/reserve"
            className="inline-flex items-center justify-center rounded-md border border-saffron px-6 py-3 text-saffron transition-colors hover:bg-saffron hover:text-ink"
          >
            Book a Table
          </Link>
        </div>
      </div>
    </FireGlowSection>
  );
}

export default function Home() {
  const { data: signature = [], isLoading: signatureLoading } = useMenuItems({
    isSignature: "true",
    limit: 3,
  });
  // most-ordered dishes (stats.totalOrdered), not a hand-picked flag
  const { data: popular = [], isLoading: popularLoading } = useMenuItems({
    sort: "popular",
    limit: 3,
  });
  const prefersReducedMotion = useReducedMotion();

  return (
    <main>
      <Helmet>
        <title>Saffron House — Modern Halal-Friendly Fusion</title>
        <meta
          name="description"
          content="Saffron House — modern halal-friendly fusion. Find your perfect meal with our AI food assistant."
        />
        <meta property="og:title" content="Saffron House" />
        <meta
          property="og:description"
          content="Modern halal-friendly fusion. Our AI food assistant finds the perfect dish for your craving, budget, and diet."
        />
        <meta property="og:type" content="restaurant.restaurant" />
        <script type="application/ld+json">
          {JSON.stringify(restaurantJsonLd)}
        </script>
      </Helmet>
      <div className="relative flex min-h-[calc(100vh-5rem)] items-center overflow-hidden">
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={heroVideo}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
        />
        <div className="absolute inset-0 bg-ink/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/30" />

        <section className="relative mx-auto w-full max-w-6xl px-6 py-24">
          <MotionDiv
            className="max-w-xl"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <h1 className="font-display text-[clamp(2.5rem,6vw,5rem)] italic leading-tight">
              Welcome to Saffron House
            </h1>
            <p className="mt-6 max-w-xl text-lg text-cream/70">
              Modern halal-friendly fusion. Our AI food assistant finds the
              perfect dish for your craving, budget, and diet.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                to="/assistant"
                className="rounded-full bg-saffron px-6 py-3 font-semibold text-ink"
              >
                Ask our AI assistant
              </Link>
              <Link
                to="/reserve"
                className="rounded-md border border-cream/30 px-6 py-3 text-cream transition-colors hover:border-saffron hover:text-saffron"
              >
                Reservation
              </Link>
            </div>
          </MotionDiv>
        </section>
      </div>

      <WelcomeBack />

      {signatureLoading ? (
        <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
          <SkeletonCards count={3} className="h-96" />
        </section>
      ) : (
        <MenuTeaser items={signature} />
      )}
      <DishGrid title="Our Popular Dishes" items={popular} isLoading={popularLoading} />

      <Services />
      <ReviewHighlights />
      <VisitBar />
    </main>
  );
}
