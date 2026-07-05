import Order from '../models/Order.js'

export const PAID_STATUSES = ['paid', 'preparing', 'ready', 'out_for_delivery', 'completed']

export function rangeStart(range) {
  const now = new Date()
  if (range === '7d') return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  if (range === '30d') return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()) // today
}

export async function getSummary(range) {
  const since = rangeStart(range)
  const orders = await Order.find({ status: { $in: PAID_STATUSES }, createdAt: { $gte: since } })

  const ordersCount = orders.length
  const revenue = orders.reduce((sum, o) => sum + o.total, 0)
  const aov = ordersCount ? revenue / ordersCount : 0

  const userIds = [...new Set(orders.map((o) => String(o.userId)))]
  let returningCount = 0
  if (userIds.length) {
    const priorCustomerIds = await Order.distinct('userId', {
      status: { $in: PAID_STATUSES },
      createdAt: { $lt: since },
      userId: { $in: userIds },
    })
    returningCount = priorCustomerIds.length
  }
  const returningPercent = userIds.length ? (returningCount / userIds.length) * 100 : 0

  return { ordersCount, revenue, aov, returningPercent }
}

export async function getTopItems(range) {
  const since = rangeStart(range)
  const results = await Order.aggregate([
    { $match: { status: { $in: PAID_STATUSES }, createdAt: { $gte: since } } },
    { $unwind: '$items' },
    { $group: { _id: '$items.name', qty: { $sum: '$items.qty' }, revenue: { $sum: { $multiply: ['$items.unitPrice', '$items.qty'] } } } },
    { $sort: { qty: -1 } },
  ])

  return {
    topItems: results.slice(0, 5).map((r) => ({ name: r._id, qty: r.qty, revenue: r.revenue })),
    leastItems: results
      .slice(-5)
      .reverse()
      .map((r) => ({ name: r._id, qty: r.qty, revenue: r.revenue })),
  }
}

export async function getPeakHours(range) {
  const since = rangeStart(range)
  const results = await Order.aggregate([
    { $match: { status: { $in: PAID_STATUSES }, createdAt: { $gte: since } } },
    { $group: { _id: { $hour: '$createdAt' }, count: { $sum: 1 } } },
  ])
  const countByHour = new Map(results.map((r) => [r._id, r.count]))
  return Array.from({ length: 24 }, (_, hour) => ({ hour, count: countByHour.get(hour) || 0 }))
}
