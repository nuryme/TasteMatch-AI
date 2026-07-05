import { useState } from 'react'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAnalyticsSummary, useTopItems, usePeakHours } from '../../api/analytics.js'

const RANGES = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
]

function StatCard({ label, value }) {
  return (
    <div className="rounded-xl border border-cream/10 bg-ink-soft p-5">
      <p className="text-xs uppercase tracking-wide text-cream/50">{label}</p>
      <p className="mt-2 font-display text-2xl text-saffron">{value}</p>
    </div>
  )
}

function ItemList({ title, items }) {
  return (
    <div className="rounded-xl border border-cream/10 bg-ink-soft p-5">
      <h3 className="text-sm uppercase tracking-wide text-cream/50">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-cream/50">No data yet.</p>
      ) : (
        <ul className="mt-3 space-y-2 text-sm">
          {items.map((i) => (
            <li key={i.name} className="flex justify-between text-cream/80">
              <span>{i.name}</span>
              <span className="text-saffron">{i.qty} sold</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function AdminDashboard() {
  const [range, setRange] = useState('7d')
  const { data: summary } = useAnalyticsSummary(range)
  const { data: topItemsData } = useTopItems(range)
  const { data: peakHours = [] } = usePeakHours(range)

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl">Dashboard</h1>
        <div className="flex gap-2">
          {RANGES.map((r) => (
            <button
              key={r.value}
              onClick={() => setRange(r.value)}
              className={`rounded-full px-4 py-2 text-sm ${range === r.value ? 'bg-saffron text-ink' : 'border border-cream/20 text-cream/70'}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Orders" value={summary?.ordersCount ?? '—'} />
        <StatCard label="Revenue" value={summary ? `$${summary.revenue.toFixed(2)}` : '—'} />
        <StatCard label="Avg order value" value={summary ? `$${summary.aov.toFixed(2)}` : '—'} />
        <StatCard label="Returning customers" value={summary ? `${summary.returningPercent.toFixed(0)}%` : '—'} />
      </div>

      <div className="mt-6 rounded-xl border border-cream/10 bg-ink-soft p-5">
        <h3 className="text-sm uppercase tracking-wide text-cream/50">Peak hours</h3>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={peakHours}>
              <XAxis dataKey="hour" tickFormatter={(h) => `${h}:00`} stroke="#F4EFE680" fontSize={12} />
              <YAxis allowDecimals={false} stroke="#F4EFE680" fontSize={12} />
              <Tooltip
                contentStyle={{ background: '#151517', border: '1px solid #F4EFE61A', borderRadius: 8 }}
                labelFormatter={(h) => `${h}:00`}
              />
              <Bar dataKey="count" fill="#D4A24E" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ItemList title="Top sellers" items={topItemsData?.topItems || []} />
        <ItemList title="Least sellers" items={topItemsData?.leastItems || []} />
      </div>
    </div>
  )
}
