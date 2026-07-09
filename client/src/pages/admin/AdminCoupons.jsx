import { useState } from 'react'
import { toast } from 'sonner'
import { useAdminCoupons, useCreateCoupon, useUpdateCoupon, useDeleteCoupon } from '../../api/coupons.js'
import { usePagination } from '../../hooks/usePagination.js'
import PaginationControls, { PageSizeSelect } from '../../components/ui/PaginationControls.jsx'
import { SkeletonRows } from '../../components/ui/Skeleton.jsx'

const emptyForm = { code: '', type: 'percent', value: '', minOrder: '', maxUses: '', expiresAt: '' }

export default function AdminCoupons() {
  const { data: coupons = [], isLoading } = useAdminCoupons()
  const createCoupon = useCreateCoupon()
  const updateCoupon = useUpdateCoupon()
  const deleteCoupon = useDeleteCoupon()
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const pager = usePagination(coupons)

  const handleCreate = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await createCoupon.mutateAsync({
        code: form.code,
        type: form.type,
        value: Number(form.value),
        ...(form.minOrder && { minOrder: Number(form.minOrder) }),
        ...(form.maxUses && { maxUses: Number(form.maxUses) }),
        ...(form.expiresAt && { expiresAt: form.expiresAt }),
      })
      setForm(emptyForm)
      toast.success('Coupon created')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create coupon')
    }
  }

  if (isLoading) return <SkeletonRows count={5} className="h-14" />

  return (
    <div>
      <h1 className="font-display text-3xl">Coupons</h1>

      <form onSubmit={handleCreate} className="mt-6 flex flex-wrap items-end gap-3 rounded-xl border border-cream/10 bg-ink-soft p-5">
        <input
          required
          value={form.code}
          onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
          placeholder="CODE"
          className="rounded-lg border border-cream/20 bg-ink px-3 py-2 text-sm uppercase"
        />
        <select
          value={form.type}
          onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
          aria-label="Discount type"
          className="rounded-lg border border-cream/20 bg-ink px-3 py-2 text-sm"
        >
          <option value="percent">% off</option>
          <option value="fixed">$ off</option>
        </select>
        <input
          required
          type="number"
          min="0"
          value={form.value}
          onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))}
          placeholder="Value"
          className="w-24 rounded-lg border border-cream/20 bg-ink px-3 py-2 text-sm"
        />
        <input
          type="number"
          min="0"
          value={form.minOrder}
          onChange={(e) => setForm((f) => ({ ...f, minOrder: e.target.value }))}
          placeholder="Min order"
          className="w-28 rounded-lg border border-cream/20 bg-ink px-3 py-2 text-sm"
        />
        <input
          type="number"
          min="1"
          value={form.maxUses}
          onChange={(e) => setForm((f) => ({ ...f, maxUses: e.target.value }))}
          placeholder="Max uses"
          className="w-24 rounded-lg border border-cream/20 bg-ink px-3 py-2 text-sm"
        />
        <input
          type="date"
          value={form.expiresAt}
          onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))}
          className="rounded-lg border border-cream/20 bg-ink px-3 py-2 text-sm"
        />
        <button type="submit" className="rounded-full bg-saffron px-5 py-2 text-sm font-semibold text-ink">
          Add coupon
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}

      <div className="mt-6 flex justify-end">
        <PageSizeSelect {...pager} />
      </div>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-cream/50">
            <tr className="border-b border-cream/10">
              <th className="py-3 pr-4">Code</th>
              <th className="py-3 pr-4">Discount</th>
              <th className="py-3 pr-4">Uses</th>
              <th className="py-3 pr-4">Source</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 pr-4" />
            </tr>
          </thead>
          <tbody>
            {pager.pageItems.map((c) => (
              <tr key={c._id} className="border-b border-cream/5 text-cream/80">
                <td className="py-3 pr-4 font-mono">{c.code}</td>
                <td className="py-3 pr-4">{c.type === 'percent' ? `${c.value}%` : `$${c.value}`}</td>
                <td className="py-3 pr-4">
                  {c.usedCount}
                  {c.maxUses ? ` / ${c.maxUses}` : ''}
                </td>
                <td className="py-3 pr-4 capitalize">{c.source}</td>
                <td className="py-3 pr-4">
                  <button
                    onClick={() =>
                      updateCoupon.mutate(
                        { id: c._id, isActive: !c.isActive },
                        { onSuccess: () => toast.success(c.isActive ? 'Coupon deactivated' : 'Coupon activated') },
                      )
                    }
                    className={`rounded-full px-3 py-1 text-xs ${c.isActive ? 'border border-sage text-sage' : 'border border-cream/30 text-cream/50'}`}
                  >
                    {c.isActive ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td className="py-3 pr-4">
                  <button
                    onClick={() => deleteCoupon.mutate(c._id, { onSuccess: () => toast.success('Coupon deleted') })}
                    className="text-xs text-cream/40 underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {coupons.length === 0 && <p className="mt-6 text-cream/60">No coupons yet.</p>}
        <PaginationControls {...pager} />
      </div>
    </div>
  )
}
