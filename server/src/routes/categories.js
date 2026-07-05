import { Router } from 'express'
import { z } from 'zod'
import Category from '../models/Category.js'
import { verifyToken } from '../middleware/verifyToken.js'
import { verifyAdmin } from '../middleware/verifyAdmin.js'
import { validate } from '../middleware/validate.js'
import { slugify } from '../utils/slugify.js'
import { bumpMenuVersion } from '../services/settings.service.js'

const router = Router()

const categorySchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1).optional(),
  sortOrder: z.number().optional(),
  isActive: z.boolean().optional(),
})

router.get('/', async (req, res, next) => {
  try {
    res.json(await Category.find().sort('sortOrder'))
  } catch (err) {
    next(err)
  }
})

router.post('/', verifyToken, verifyAdmin, validate(categorySchema), async (req, res, next) => {
  try {
    const slug = req.body.slug || slugify(req.body.name)
    const category = await Category.create({ ...req.body, slug })
    await bumpMenuVersion()
    res.status(201).json(category)
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Slug already exists' })
    next(err)
  }
})

router.patch('/:id', verifyToken, verifyAdmin, validate(categorySchema.partial()), async (req, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!category) return res.status(404).json({ message: 'Category not found' })
    await bumpMenuVersion()
    res.json(category)
  } catch (err) {
    next(err)
  }
})

export default router
