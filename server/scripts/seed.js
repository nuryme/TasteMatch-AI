import 'dotenv/config'
import mongoose from 'mongoose'
import Category from '../src/models/Category.js'
import MenuItem from '../src/models/MenuItem.js'
import User from '../src/models/User.js'
import Settings from '../src/models/Settings.js'
import { slugify } from '../src/utils/slugify.js'
import { categories, menuItems } from './seedData.js'

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI)

  const upsertOpts = { upsert: true, new: true, setDefaultsOnInsert: true }

  const categoryIdBySlug = {}
  for (const cat of categories) {
    const doc = await Category.findOneAndUpdate({ slug: cat.slug }, { $set: cat }, upsertOpts)
    categoryIdBySlug[cat.slug] = doc._id
  }

  for (const { categorySlug, ...item } of menuItems) {
    const slug = slugify(item.name)
    const categoryId = categoryIdBySlug[categorySlug]
    await MenuItem.findOneAndUpdate({ slug }, { $set: { ...item, slug, categoryId } }, upsertOpts)
  }

  await Settings.findOneAndUpdate({}, { $inc: { menuVersion: 1 } }, { upsert: true })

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
