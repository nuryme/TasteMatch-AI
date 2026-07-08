import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import welcomeBg from "../assets/welcome_bg.png";
import dishImg from "../assets/menu_dish.png";
import FireGlowSection from "../components/ui/FireGlowSection.jsx";

const values = [
  {
    title: "Halal-friendly, always",
    body: "Every dish is prepared with halal-friendly ingredients and clearly labeled.",
  },
  {
    title: "Full transparency",
    body: "Allergens, diet tags, and nutrition on every dish — no surprises.",
  },
  {
    title: "Fusion, done properly",
    body: "Bangladeshi heritage recipes alongside modern American comfort food.",
  },
];

const stats = [
  { value: "45+", label: "Dishes on the menu" },
  { value: "12k+", label: "Happy guests served" },
  { value: "20+", label: "Years of spice heritage" },
  { value: "4.8★", label: "Average guest rating" },
];

function PageBanner() {
  return (
    <section className="relative flex h-[45vh] items-center justify-center overflow-hidden">
      <img
        src={welcomeBg}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-ink/80" />
      <div className="relative text-center">
        <h1 className="font-display text-[clamp(2.5rem,6vw,4.5rem)] italic">
          About Us
        </h1>
        <p className="mt-3 text-sm uppercase tracking-[0.25em] text-cream/60">
          <Link to="/" className="transition-colors hover:text-saffron">
            Home
          </Link>
          <span className="mx-2 text-saffron">·</span>
          About Us
        </p>
      </div>
    </section>
  );
}

function StorySection() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
      <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-2">
        {/* staggered image collage */}
        <div className="relative">
          <img
            src={welcomeBg}
            alt="The Saffron House garden terrace"
            loading="lazy"
            className="aspect-[4/5] w-4/5 rounded-2xl object-cover"
          />
          <img
            src={dishImg}
            alt="Signature kebab platter"
            loading="lazy"
            className="absolute -bottom-10 right-0 w-1/2 select-none drop-shadow-2xl"
          />
        </div>

        <div>
          <p className="font-display text-lg italic text-saffron">
            About Saffron House
          </p>
          <h2 className="mt-1 font-display text-3xl md:text-4xl">
            Halal-Friendly Fusion, Done Properly
          </h2>
          <p className="mt-6 text-cream/70">
            Saffron House began with a simple idea: halal-friendly food
            doesn&apos;t have to choose between tradition and craft. We blend
            Bangladeshi spice heritage with modern technique — slow-cooked
            biryanis next to wood-fired pizza, kacchi alongside grilled salmon.
          </p>
          <p className="mt-4 text-cream/70">
            Every dish is halal-friendly by default, with full ingredient,
            allergen, and nutrition transparency — because knowing what&apos;s
            on your plate shouldn&apos;t require guesswork.
          </p>

          <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6">
            {stats.map((s) => (
              <div key={s.label} className="border-l border-saffron/40 pl-4">
                <dt className="text-sm text-cream/60">{s.label}</dt>
                <dd className="font-display text-2xl text-saffron">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex flex-wrap items-center gap-6">
            <Link
              to="/menu"
              className="rounded-md border border-saffron px-6 py-3 text-saffron transition-colors hover:bg-saffron hover:text-ink"
            >
              Browse Our Menu
            </Link>
            <p className="text-cream/70">
              <span className="block text-sm uppercase tracking-[0.2em] text-cream/50">
                Call for order
              </span>
              (555) 019-2837
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function ValuesSection() {
  return (
    <FireGlowSection className="border-t border-cream/10 bg-ink-soft/40">
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="font-display text-lg italic text-saffron">
              Our values
            </p>
            <h2 className="mt-1 font-display text-3xl md:text-4xl">
              Why Guests Choose Saffron House
            </h2>
            <p className="mt-6 text-cream/70">
              A kitchen built on heritage, honesty, and an AI assistant that
              makes sure every guest finds a dish they&apos;ll love.
            </p>
            <Link
              to="/assistant"
              className="mt-8 inline-block rounded-md border border-cream/30 px-6 py-3 text-sm transition-colors hover:border-saffron hover:text-saffron"
            >
              Ask our AI Assistant
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 md:col-span-8">
            {values.map((v) => (
              <div
                key={v.title}
                className="rounded-xl border border-cream/10 bg-ink-soft p-5"
              >
                <div className="rounded-lg bg-ink p-3">
                  <img
                    src={dishImg}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="w-full select-none object-contain"
                  />
                </div>
                <h3 className="mt-4 font-display text-lg">{v.title}</h3>
                <p className="mt-2 text-sm text-cream/60">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </FireGlowSection>
  );
}

function GalleryStrip() {
  // ponytail: seeded DB images are non-food placeholders — use local assets until real dish photos exist
  const cells = [dishImg, welcomeBg, dishImg, welcomeBg, dishImg];

  return (
    <section className="grid grid-cols-2 sm:grid-cols-5">
      {cells.map((src, i) => (
        <div
          key={i}
          className={`flex h-40 items-center justify-center overflow-hidden bg-ink-soft md:h-48 ${i >= 4 ? "hidden sm:flex" : ""}`}
        >
          <img
            src={src}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className={
              src === dishImg
                ? "h-4/5 w-auto select-none object-contain"
                : "h-full w-full object-cover"
            }
          />
        </div>
      ))}
    </section>
  );
}

export default function About() {
  return (
    <main>
      <Helmet>
        <title>About Us — Saffron House</title>
        <meta
          name="description"
          content="The story behind Saffron House — halal-friendly fusion blending Bangladeshi spice heritage with modern technique."
        />
      </Helmet>
      <PageBanner />
      <StorySection />
      <ValuesSection />
      <GalleryStrip />
    </main>
  );
}
