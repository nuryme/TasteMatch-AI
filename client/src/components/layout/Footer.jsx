export default function Footer() {
  return (
    <footer className="border-t border-cream/10 px-6 py-12 text-sm text-cream/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <p className="font-display text-lg text-cream">Saffron House</p>
        <p>123 Saffron Lane, City · Open daily 11am – 11pm</p>
        <p>&copy; {new Date().getFullYear()} Saffron House. All rights reserved.</p>
      </div>
    </footer>
  )
}
