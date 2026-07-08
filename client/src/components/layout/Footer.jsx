import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

const footerLinks = [
  { to: '/about', label: 'About Us' },
  { to: '/menu', label: 'Menu' },
  { to: '/events', label: 'Events' },
  { to: '/reserve', label: 'Reservations' },
  { to: '/assistant', label: 'AI Assistant' },
]

// tabletop skyline, left to right: stacked bowls, teapot, wine glass, cloche, tagine, pepper mill, fruit bowl
const SKYLINE =
  'M0,100 L90,100 Q100,100 102,92 L106,78 Q108,72 120,72 L160,72 Q172,72 174,78 L178,92 Q180,100 190,100 L240,100 ' +
  'Q252,100 254,90 Q230,88 228,72 Q228,58 250,52 Q252,38 268,38 L308,38 Q324,38 326,52 Q348,58 348,72 Q346,88 322,90 Q324,100 336,100 L420,100 ' +
  'Q432,100 434,92 L446,60 Q448,52 444,44 Q440,34 452,34 L470,34 Q482,34 478,44 Q474,52 476,60 L488,92 Q490,100 502,100 L560,100 ' +
  'Q574,100 578,88 Q582,72 600,56 Q622,38 656,32 L656,22 Q656,14 668,14 Q680,14 680,22 L680,32 Q714,38 736,56 Q754,72 758,88 Q762,100 776,100 L830,100 ' +
  'Q842,100 846,90 Q850,78 872,62 L888,50 Q894,46 900,50 L916,62 Q938,78 942,90 Q946,100 958,100 L1010,100 ' +
  'Q1020,100 1022,92 L1026,66 Q1028,54 1040,54 Q1036,44 1046,40 Q1056,36 1062,44 Q1068,50 1062,54 Q1074,54 1076,66 L1080,92 Q1082,100 1092,100 L1150,100 ' +
  'Q1160,100 1164,92 Q1170,80 1186,76 Q1188,64 1200,64 Q1206,56 1216,60 Q1226,54 1232,62 Q1244,62 1246,72 Q1262,76 1268,88 Q1272,100 1284,100 L1440,100'

function SocialCircle({ href, label, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/25 text-cream/70 transition-colors hover:border-saffron hover:text-saffron"
    >
      {children}
    </a>
  )
}

function Newsletter() {
  const [email, setEmail] = useState('')

  // ponytail: no newsletter backend yet — confirm locally; wire to a provider (Mailchimp/Resend) when one exists
  function handleSubmit(e) {
    e.preventDefault()
    toast.success("You're on the list — see you at the table.")
    setEmail('')
  }

  return (
    <div className="text-center">
      <h2 className="font-display text-3xl text-cream">Get Updates</h2>
      <p className="mx-auto mt-3 max-w-xs font-display italic text-cream/60">
        Subscribe for seasonal menus, events and special announcements.
      </p>
      <form onSubmit={handleSubmit} className="mx-auto mt-6 flex max-w-sm gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          aria-label="Email address"
          className="w-full rounded-md border border-cream/20 bg-transparent px-4 py-2.5 text-sm text-cream placeholder:text-cream/40 focus:border-saffron focus:outline-none"
        />
        <button
          type="submit"
          className="whitespace-nowrap rounded-md bg-saffron px-5 py-2.5 text-sm font-semibold text-ink transition-opacity hover:opacity-90"
        >
          Sign up
        </button>
      </form>
    </div>
  )
}

export default function Footer() {
  return (
    <footer className="mt-16 bg-ink">
      {/* tabletop skyline divider — saffron contour over ink-soft fill */}
      <svg viewBox="0 0 1440 120" className="block w-full" aria-hidden="true" preserveAspectRatio="none">
        <path d={`${SKYLINE} L1440,120 L0,120 Z`} className="fill-ink-soft" />
        <path d={SKYLINE} fill="none" stroke="var(--color-saffron)" strokeOpacity="0.45" strokeWidth="1.5" />
      </svg>

      <div className="bg-ink-soft">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 divide-y divide-cream/10 px-6 py-14 md:grid-cols-3 md:gap-0 md:divide-x md:divide-y-0">
          {/* explore */}
          <nav aria-label="Footer" className="md:pr-12">
            <ul className="space-y-4">
              {footerLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm uppercase tracking-wide text-cream/70 transition-colors hover:text-saffron"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex gap-3">
              <SocialCircle href="https://facebook.com" label="Facebook">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.2-1.5 1.5-1.5h1.4V4.9c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4V11H7.8v3h2.4v7h3.3z" />
                </svg>
              </SocialCircle>
              <SocialCircle href="https://instagram.com" label="Instagram">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
                </svg>
              </SocialCircle>
            </div>
          </nav>

          {/* newsletter */}
          <div className="order-first pt-0 md:order-none md:px-12 md:pt-0">
            <Newsletter />
          </div>

          {/* contact */}
          <div className="pt-10 text-left md:pl-12 md:pt-0 md:text-right">
            <a
              href="mailto:hello@saffronhouse.com"
              className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-cream transition-colors hover:text-saffron"
            >
              Send us a message
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M4 12h16m0 0l-6-6m6 6l-6 6" />
              </svg>
            </a>
            <div className="mt-6 space-y-2 text-sm text-cream/60">
              <p>
                <a href="tel:+15550123456" className="transition-colors hover:text-cream">
                  (555) 012-3456
                </a>
              </p>
              <p>123 Saffron Lane, City</p>
              <p>Open daily 11am – 11pm</p>
            </div>
            <div className="mt-8 inline-flex h-16 w-16 items-center justify-center rounded-full border border-cream/25 md:ml-auto">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-cream/15 font-display text-lg italic text-saffron">
                SH
              </span>
            </div>
          </div>
        </div>

        {/* bottom bar */}
        <div className="bg-ink/60">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-4 text-xs text-cream/45 md:flex-row md:items-center md:justify-between">
            <p>&copy; {new Date().getFullYear()} Saffron House. All rights reserved.</p>
            <p>Modern halal-friendly fusion &middot; Powered by TasteMatch AI</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
