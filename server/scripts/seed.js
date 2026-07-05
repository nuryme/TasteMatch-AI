import 'dotenv/config'
import mongoose from 'mongoose'
import Category from '../src/models/Category.js'
import MenuItem from '../src/models/MenuItem.js'
import User from '../src/models/User.js'
import Settings from '../src/models/Settings.js'
import Coupon from '../src/models/Coupon.js'
import Order from '../src/models/Order.js'
import Review from '../src/models/Review.js'
import { slugify } from '../src/utils/slugify.js'
import { generateOrderNumber } from '../src/utils/orderNumber.js'
import { categories, menuItems } from './seedData.js'

const COUPONS = [
  { code: 'WELCOME10', type: 'percent', value: 10, minOrder: 15, isActive: true, source: 'admin' },
  { code: 'SAVE5', type: 'fixed', value: 5, minOrder: 20, isActive: true, source: 'admin' },
  { code: 'FUSION20', type: 'percent', value: 20, minOrder: 30, maxUses: 100, isActive: true, source: 'admin' },
]

const REVIEWERS = [
  { email: 'seed.amelia@example.com', name: 'Amelia R.' },
  { email: 'seed.jon@example.com', name: 'Jon K.' },
  { email: 'seed.priya@example.com', name: 'Priya S.' },
  { email: 'seed.malik@example.com', name: 'Malik T.' },
  { email: 'seed.grace@example.com', name: 'Grace L.' },
  { email: 'seed.omar@example.com', name: 'Omar H.' },
]

const REVIEW_TEXTS = {
  5: ['Absolutely loved this!', 'Best dish on the menu, hands down.', 'Will order again for sure.', 'Perfectly seasoned and a generous portion.'],
  4: ['Really good, would recommend.', 'Tasty and filling.', 'Great flavor, just slightly pricey.'],
  3: ['Decent, nothing special.', 'Good but a bit too salty for my taste.'],
}

function weightedRating() {
  const r = Math.random()
  if (r < 0.55) return 5
  if (r < 0.85) return 4
  return 3
}

async function seedReviews(menuItemDocs) {
  const reviewers = []
  for (const r of REVIEWERS) {
    const user = await User.findOneAndUpdate({ email: r.email }, { $set: { name: r.name } }, { upsert: true, new: true, setDefaultsOnInsert: true })
    reviewers.push(user)
  }

  let count = 0
  for (const item of menuItemDocs) {
    if (Math.random() < 0.3) continue // leave some items unreviewed
    const reviewCount = 1 + Math.floor(Math.random() * 3)
    for (let i = 0; i < reviewCount; i++) {
      const reviewer = reviewers[Math.floor(Math.random() * reviewers.length)]
      const rating = weightedRating()
      const existing = await Review.findOne({ userId: reviewer._id, menuItemId: item._id })
      if (existing) continue

      const order = await Order.create({
        orderNumber: generateOrderNumber(),
        userId: reviewer._id,
        items: [{ menuItemId: item._id, name: item.name, unitPrice: item.price, qty: 1 }],
        subtotal: item.price,
        total: item.price,
        fulfillment: 'pickup',
        status: 'completed',
      })
      const texts = REVIEW_TEXTS[rating]
      await Review.create({
        userId: reviewer._id,
        menuItemId: item._id,
        orderId: order._id,
        rating,
        text: texts[Math.floor(Math.random() * texts.length)],
      })
      count++
    }

    const [stats] = await Review.aggregate([
      { $match: { menuItemId: item._id, isApproved: true } },
      { $group: { _id: null, avgRating: { $avg: '$rating' }, reviewCount: { $sum: 1 } } },
    ])
    if (stats) {
      await MenuItem.findByIdAndUpdate(item._id, {
        'stats.avgRating': stats.avgRating,
        'stats.reviewCount': stats.reviewCount,
      })
    }
  }
  const restaurantTexts = [
    'Wonderful atmosphere and even better food — will be back with friends.',
    'Everything we tried was fresh and full of flavor. Great date night spot.',
    'Service was warm and attentive, and the fusion menu is genuinely creative.',
    'A go-to spot now — consistent quality every visit.',
  ]
  for (const text of restaurantTexts) {
    const reviewer = reviewers[Math.floor(Math.random() * reviewers.length)]
    const rating = weightedRating()
    const existing = await Review.findOne({ userId: reviewer._id, menuItemId: null, text })
    if (existing) continue
    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      userId: reviewer._id,
      items: [{ menuItemId: menuItemDocs[0]._id, name: menuItemDocs[0].name, unitPrice: menuItemDocs[0].price, qty: 1 }],
      subtotal: menuItemDocs[0].price,
      total: menuItemDocs[0].price,
      fulfillment: 'pickup',
      status: 'completed',
    })
    await Review.create({ userId: reviewer._id, menuItemId: null, orderId: order._id, rating, text })
    count++
  }
  console.log(`Seeded ${count} reviews from ${reviewers.length} reviewers.`)
}

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI)

  const upsertOpts = { upsert: true, new: true, setDefaultsOnInsert: true }

  const categoryIdBySlug = {}
  for (const cat of categories) {
    const doc = await Category.findOneAndUpdate({ slug: cat.slug }, { $set: cat }, upsertOpts)
    categoryIdBySlug[cat.slug] = doc._id
  }

  const menuItemDocs = []
  for (const { categorySlug, ...item } of menuItems) {
    const slug = slugify(item.name)
    const categoryId = categoryIdBySlug[categorySlug]
    const doc = await MenuItem.findOneAndUpdate({ slug }, { $set: { ...item, slug, categoryId } }, upsertOpts)
    menuItemDocs.push(doc)
  }

  await Settings.findOneAndUpdate({}, { $inc: { menuVersion: 1 } }, { upsert: true })

  for (const coupon of COUPONS) {
    await Coupon.findOneAndUpdate({ code: coupon.code }, { $set: coupon }, upsertOpts)
  }
  console.log(`Seeded ${COUPONS.length} coupons.`)

  await seedReviews(menuItemDocs)

  if (process.env.ADMIN_EMAIL) {
    await User.findOneAndUpdate(
      { email: process.env.ADMIN_EMAIL.toLowerCase() },
      { $set: { role: 'admin' } },
      { upsert: true },
    )
    console.log(`Promoted ${process.env.ADMIN_EMAIL} to admin.`)
  }

  console.log(`Seeded ${categories.length} categories and ${menuItems.length} menu items.`)
  await mongoose.disconnect()
}

seed().catch((err) => {
  console.error(err)
  process.exit(1)
})
