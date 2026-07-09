import { useState } from 'react'
import { toast } from 'sonner'
import { useCreateReview } from '../../api/reviews.js'

const REVIEWED_KEY = 'tastematch_reviewed'

// eslint-disable-next-line react-refresh/only-export-components
export function hasReviewedLocally(orderId, itemId) {
  try {
    return (JSON.parse(localStorage.getItem(REVIEWED_KEY)) || []).includes(`${orderId}:${itemId}`)
  } catch {
    return false
  }
}

function markReviewedLocally(orderId, itemId) {
  const list = (() => {
    try {
      return JSON.parse(localStorage.getItem(REVIEWED_KEY)) || []
    } catch {
      return []
    }
  })()
  localStorage.setItem(REVIEWED_KEY, JSON.stringify([...list, `${orderId}:${itemId}`]))
}

export default function ReviewForm({ orderId, menuItemId, prompt = 'You ordered this — how was it?', onDone }) {
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const createReview = useCreateReview()

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await createReview.mutateAsync({ orderId, menuItemId, rating, text: text || undefined })
      toast.success('Review submitted — thanks!')
    } catch {
      // 409 = already reviewed elsewhere; either way, stop prompting for this order+item
    }
    markReviewedLocally(orderId, menuItemId)
    onDone()
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 rounded-xl border border-cream/10 bg-ink-soft p-5">
      <p className="text-sm text-cream/70">{prompt}</p>
      <div className="mt-3 flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            type="button"
            key={n}
            onClick={() => setRating(n)}
            aria-label={`${n} star`}
            className={`text-2xl ${n <= rating ? 'text-saffron' : 'text-cream/20'}`}
          >
            ★
          </button>
        ))}
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Tell us what you thought (optional)"
        rows={2}
        className="mt-3 w-full rounded-lg border border-cream/20 bg-ink px-3 py-2 text-sm placeholder:text-cream/40"
      />
      <button
        type="submit"
        disabled={createReview.isPending}
        className="mt-3 rounded-full bg-saffron px-5 py-2 text-sm font-semibold text-ink disabled:opacity-50"
      >
        {createReview.isPending ? 'Submitting…' : 'Submit review'}
      </button>
    </form>
  )
}
