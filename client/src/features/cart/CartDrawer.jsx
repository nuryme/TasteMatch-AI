import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartProvider.jsx'
import { cld } from '../../lib/cloudinary.js'

const MotionDiv = motion.div
const MotionAside = motion.aside

export default function CartDrawer() {
  const { items, isOpen, close, updateQty, removeItem, subtotal } = useCart()
  const closeButtonRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return
    closeButtonRef.current?.focus()
    const onKeyDown = (e) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isOpen, close])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <MotionDiv
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 z-50 bg-ink/70"
          />
          <MotionAside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label="Your cart"
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-sm flex-col bg-ink-soft"
          >
            <div className="flex items-center justify-between border-b border-cream/10 px-6 py-5">
              <h2 className="font-display text-xl">Your cart</h2>
              <button ref={closeButtonRef} onClick={close} aria-label="Close cart" className="text-cream/60 hover:text-cream">
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <p className="mt-10 text-center text-cream/50">Your cart is empty.</p>
              ) : (
                <ul className="space-y-5">
                  {items.map((item) => (
                    <li key={item.key} className="flex gap-3">
                      <img src={cld(item.image, 200)} alt={item.name} width={64} height={64} className="h-16 w-16 rounded-lg object-cover" />
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-display">{item.name}</p>
                          <span className="whitespace-nowrap text-sm text-saffron">
                            ${(item.unitPrice * item.qty).toFixed(2)}
                          </span>
                        </div>
                        {item.customizations?.length > 0 && (
                          <p className="mt-1 text-xs text-cream/50">
                            {item.customizations.map((c) => c.option).join(', ')}
                          </p>
                        )}
                        <div className="mt-2 flex items-center gap-3 text-sm">
                          <button
                            onClick={() => updateQty(item.key, item.qty - 1)}
                            aria-label="Decrease quantity"
                            className="h-6 w-6 rounded-full border border-cream/20 text-cream/70"
                          >
                            −
                          </button>
                          <span>{item.qty}</span>
                          <button
                            onClick={() => updateQty(item.key, item.qty + 1)}
                            aria-label="Increase quantity"
                            className="h-6 w-6 rounded-full border border-cream/20 text-cream/70"
                          >
                            +
                          </button>
                          <button onClick={() => removeItem(item.key)} className="ml-auto text-xs text-cream/40 underline">
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-cream/10 px-6 py-5">
                <div className="flex justify-between text-cream/80">
                  <span>Subtotal</span>
                  <span className="text-saffron">${subtotal.toFixed(2)}</span>
                </div>
                <Link
                  to="/checkout"
                  onClick={close}
                  className="mt-4 block rounded-full bg-saffron px-6 py-3 text-center font-semibold text-ink"
                >
                  Checkout
                </Link>
              </div>
            )}
          </MotionAside>
        </>
      )}
    </AnimatePresence>
  )
}
