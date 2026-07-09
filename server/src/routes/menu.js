import { Router } from 'express'
import { z } from 'zod'
import MenuItem, { ALLERGENS, DIET_TAGS, MEAL_TYPES } from '../models/MenuItem.js'
import Category from '../models/Category.js'
import Order from '../models/Order.js'
import { verifyToken } from '../middleware/verifyToken.js'
import { verifyAdmin } from '../middleware/verifyAdmin.js'
import { validate } from '../middleware/validate.js'
import { slugify } from '../utils/slugify.js'
import { bumpMenuVersion } from '../services/settings.service.js'
import cloudinary from '../config/cloudinary.js'

const router = Router()

const toArray = (v) => (Array.isArray(v) ? v : typeof v === 'string' ? v.split(',').filter(Boolean) : [])

const sortMap = {
  priceAsc: { price: 1 },
  priceDesc: { price: -1 },
  popular: { 'stats.totalOrdered': -1 },
}

router.get('/', async (req, res, next) => {
  try {
    const { category, dietTags, maxPrice, spiceMax, mealType, excludeAllergens, search, sort, isSignature, isChefsPick, limit } =
      req.query
    const filter = { isAvailable: true }

    if (typeof category === 'string' && category) {
      const cat = await Category.findOne({ slug: category })
      filter.categoryId = cat ? cat._id : null // unknown slug -> empty result, don't silently ignore
    }
    const diet = toArray(dietTags)
    if (diet.length) filter.dietTags = { $all: diet }
    if (maxPrice) filter.price = { $lte: Number(maxPrice) }
    if (spiceMax !== undefined) filter.spiceLevel = { $lte: Number(spiceMax) }
    if (typeof mealType === 'string' && mealType) filter.mealTypes = mealType
    const excluded = toArray(excludeAllergens)
    if (excluded.length) filter.allergens = { $nin: excluded }
    if (typeof search === 'string' && search) filter.$text = { $search: search }
    if (isSignature === 'true') filter.isSignature = true
    if (isChefsPick === 'true') filter.isChefsPick = true

    let query = MenuItem.find(filter).sort(sortMap[sort] || { createdAt: -1 })
    if (limit) query = query.limit(Number(limit))
    return res.json(await query)

  } catch (err) {
    next(err)
  }
})

router.post('/upload-signature', verifyToken, verifyAdmin, (req, res) => {
  const timestamp = Math.round(Date.now() / 1000)
  const folder = 'tastematch/menu'
  const signature = cloudinary.utils.api_sign_request({ timestamp, folder }, process.env.CLOUDINARY_API_SECRET)
  res.json({ signature, timestamp, folder, apiKey: process.env.CLOUDINARY_API_KEY, cloudName: process.env.CLOUDINARY_CLOUD_NAME })
})

router.get('/admin/all', verifyToken, verifyAdmin, async (req, res, next) => {
  try {
    res.json(await MenuItem.find({}).sort({ createdAt: -1 }).populate('categoryId', 'name slug'))
  } catch (err) {
    next(err)
  }
})

router.get('/:slug', async (req, res, next) => {
  try {
    const item = await MenuItem.findOne({ slug: req.params.slug }).populate('categoryId', 'name slug')
    if (!item) return res.status(404).json({ message: 'Menu item not found' })
    res.json(item)
  } catch (err) {
    next(err)
  }
})

const menuItemSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1).optional(),
  description: z.string().optional(),
  categoryId: z.string().min(1),
  price: z.number().positive(),
  images: z.array(z.string()).optional(),
  ingredients: z.array(z.string()).optional(),
  allergens: z.array(z.enum(ALLERGENS)).optional(),
  spiceLevel: z.number().min(0).max(3).optional(),
  calories: z.number().optional(),
  proteinGrams: z.number().optional(),
  dietTags: z.array(z.enum(DIET_TAGS)).optional(),
  mealTypes: z.array(z.enum(MEAL_TYPES)).optional(),
  isAvailable: z.boolean().optional(),
  isSignature: z.boolean().optional(),
  isChefsPick: z.boolean().optional(),
  isSeasonal: z.boolean().optional(),
  customizations: z
    .array(z.object({ name: z.string(), options: z.array(z.object({ label: z.string(), priceDelta: z.number() })) }))
    .optional(),
})

router.post('/', verifyToken, verifyAdmin, validate(menuItemSchema), async (req, res, next) => {
  try {
    const slug = req.body.slug || slugify(req.body.name)
    const item = await MenuItem.create({ ...req.body, slug })
    await bumpMenuVersion()
    res.status(201).json(item)
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Slug already exists' })
    next(err)
  }
})

router.patch('/:id', verifyToken, verifyAdmin, validate(menuItemSchema.partial()), async (req, res, next) => {
  try {
    const item = await MenuItem.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!item) return res.status(404).json({ message: 'Menu item not found' })
    await bumpMenuVersion()
    res.json(item)
  } catch (err) {
    next(err)
  }
})

router.delete('/:id', verifyToken, verifyAdmin, async (req, res, next) => {
  try {
    const referenced = await Order.exists({ 'items.menuItemId': req.params.id })
    const item = referenced
      ? await MenuItem.findByIdAndUpdate(req.params.id, { isAvailable: false }, { new: true })
      : await MenuItem.findByIdAndDelete(req.params.id)
    if (!item) return res.status(404).json({ message: 'Menu item not found' })
    await bumpMenuVersion()
    res.json({ softDeleted: Boolean(referenced), item })
  } catch (err) {
    next(err)
  }
})

export default router
